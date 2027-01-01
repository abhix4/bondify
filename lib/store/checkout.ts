import type { SupabaseClient } from "@supabase/supabase-js";
import { Problem } from "../weddings/server";
import { slugSchema } from "../weddings/model";
import { products, slot } from "./catalog";
import { listing, siteAccess } from "./access";
import { active, type Order, type Scope, type Checkout } from "./model";
import { delivery, privateImage } from "./assets";
import { checkoutEnabled, razor, reconcile } from "./gateway";

export type Visitor = { user?: string; email?: string; guest: string };
export async function downloads(db: SupabaseClient, v: Visitor, sku?: string) {
  let q = db.from("store_orders").select("*").is("site", null).not("paid_at", "is", null);
  q = v.email ? q.eq("email", v.email) : q.eq("guest_hash", v.guest);
  if (sku) q = q.eq("sku", sku);
  const { data, error } = await q.order("paid_at", { ascending: false });
  if (error) throw error;
  return (data as Order[]).filter((o) => active(o));
}

export async function website(db: SupabaseClient, v: Visitor, s: Scope) {
  if (!v.user || !s.site || !slugSchema.safeParse(s.slug).success)
    throw new Problem("Check your account and website address.", 401);
  const { data: existing, error } = await db
    .from("weddings")
    .select("owner_id,slug,free_theme")
    .eq("id", s.site)
    .maybeSingle();
  if (error) throw error;
  if (existing) {
    if (existing.owner_id !== v.user || existing.slug !== s.slug)
      throw new Problem("Check the site owner and address.", 409);
    if ("website:" + existing.free_theme === s.key) return true;
  } else {
    const check = await db.from("weddings").select("id").eq("slug", s.slug).maybeSingle();
    if (check.error) throw check.error;
    if (check.data) throw new Problem("This address is taken. Choose another before paying.", 409);
  }
  return !!(await siteAccess(db, v.user, s.site, s.key));
}

export async function access(db: SupabaseClient, v: Visitor, s: Scope): Promise<Checkout> {
  const item = products.get(s.key);
  if (!item || s.key.startsWith("website:") !== !!s.site) throw new Problem("Unknown design.");
  const { amount, edition } = await listing(db, s.key);
  if (!amount && !edition) return { ready: true, amount };
  if (!item.eligible && !edition) throw new Problem("This design is unavailable.", 503);
  if (s.site) return { ready: await website(db, v, s), amount };
  const order = (await downloads(db, v, s.key))[0];
  if (!order) return { ready: !amount, amount };
  const assets = await delivery(edition ? item.assets.slice(1) : item.assets);
  if (edition)
    assets[slot(item)] =
      "data:image/webp;base64," + (await privateImage(db, edition)).toString("base64");
  return { ready: true, amount, order: order.id, assets };
}

export async function createOrder(
  db: SupabaseClient,
  v: Visitor,
  s: Scope,
  quoted: number,
  email: string,
): Promise<Checkout> {
  const check = await access(db, v, s);
  if (check.ready) return check;
  if (check.amount !== quoted)
    throw new Problem("The price changed. Reopen checkout to review the new price.", 409);
  if (!checkoutEnabled()) throw new Problem("New payments are paused. Your draft is safe.", 503);
  // A typed email is only a receipt destination. Guest access requires the original cookie.
  const buyer = v.email || email;

  const { data, error } = await db
    .rpc("store_reserve", {
      item: s.key,
      quoted,
      buyer,
      account: v.user || null,
      browser: v.user ? null : v.guest,
      project: s.site || null,
    })
    .single<Order>();
  if (error || !data)
    throw new Problem("Order unavailable. Check the price or try again shortly.", 409);
  if (active(data)) return access(db, v, s);
  let provider = data.provider_order;
  if (provider) {
    const current = await reconcile(db, data);
    if (active(current)) return access(db, v, s);
    if (current.paid_at) throw new Problem("This order has been refunded.", 409);
  } else {
    // Claim the reservation before contacting Razorpay. Concurrent tabs cannot
    // receive two different payable orders for the same reservation.
    const claim = await db
      .from("store_orders")
      .update({ checked_at: new Date().toISOString() })
      .eq("id", data.id)
      .is("checked_at", null)
      .select("id")
      .maybeSingle();
    if (claim.error || !claim.data)
      throw new Problem("Checkout already started. Retry in a moment.", 409);
    const created = await razor<{ id: string; currency: string; amount: number }>("orders", {
      amount: quoted,
      currency: "INR",
      receipt: data.id,
    });
    if (
      !/^order_[A-Za-z0-9]+$/.test(created.id) ||
      created.currency !== "INR" ||
      created.amount !== quoted
    )
      throw new Problem("Unexpected payment order.", 502);
    provider = created.id;
    const saved = await db
      .from("store_orders")
      .update({ provider_order: provider })
      .eq("id", data.id)
      .select("id")
      .single();
    if (saved.error) throw saved.error;
  }
  return {
    ready: false,
    id: data.id,
    provider,
    amount: quoted,
    keyId: process.env.RAZORPAY_KEY_ID,
  };
}
