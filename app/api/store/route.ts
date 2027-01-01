import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { database, owner, Problem, endpoint, body } from "@/lib/weddings/server";
import { catalog, products } from "@/lib/store/catalog";
import { enabled, admin } from "@/lib/store/access";
import { active, type Order } from "@/lib/store/model";
import { access, createOrder, downloads, type Visitor } from "@/lib/store/checkout";
import {
  matches,
  reconcile,
  checkoutEnabled,
  razor,
  settle,
  type Payment,
} from "@/lib/store/gateway";

const scope = z.object({
  key: z.string().max(100),
  site: z.string().uuid().optional(),
  slug: z.string().max(60).optional(),
});
const input = z.discriminatedUnion("action", [
  z.object({ action: z.literal("catalog") }),
  z.object({ action: z.literal("access"), scope }),
  z.object({
    action: z.literal("checkout"),
    scope,
    amount: z.number().int().positive(),
    email: z.string().trim().email().max(254).toLowerCase(),
  }),
  z.object({
    action: z.literal("verify"),
    id: z.string().uuid(),
    payment: z.string().regex(/^pay_[A-Za-z0-9]+$/),
    signature: z.string().length(64),
  }),
  z.object({ action: z.literal("delivered"), id: z.string().uuid() }),
  z.object({ action: z.literal("history") }),
  z.object({
    action: z.literal("admin"),
    query: z.string().max(254).optional(),
    page: z.number().int().min(0).max(10000),
  }),
  z.object({
    action: z.literal("price"),
    keys: z.array(z.string()).min(1).max(500),
    amount: z.number().int().min(0).max(10000000),
  }),
  z.object({ action: z.literal("sync"), id: z.string().uuid() }),
  z.object({ action: z.literal("refund"), id: z.string().uuid() }),
]);

async function visitor(request: Request): Promise<Visitor> {
  if (request.headers.has("Authorization")) {
    const context = await owner(request);
    if (!context.email) throw new Problem("Verify your email.", 401);
    return { user: context.user, email: context.email.toLowerCase(), guest: "" };
  }
  const jar = await cookies();
  const secure = new URL(request.url).protocol === "https:";
  const name = secure ? "__Host-bondify-checkout" : "bondify-checkout";
  let session = jar.get(name)?.value;
  if (!session || !/^[0-9a-f]{64}$/.test(session)) {
    session = randomBytes(32).toString("hex");
    jar.set(name, session, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 86400,
    });
  }
  return { guest: createHash("sha256").update(session).digest("hex") };
}
const fields =
  "id,sku,site,email,provider_order,payment,amount,refunded,created_at,paid_at,failed_at,delivered_at,expires_at,receipt_at";

export function POST(request: Request) {
  return endpoint(async () => {
    if (
      request.headers.get("x-bondify") !== "1" ||
      request.headers.get("sec-fetch-site") === "cross-site"
    )
      throw new Problem("Invalid origin.", 403);
    const parsed = input.safeParse(await body(request, 24000));
    if (!parsed.success) throw new Problem("Invalid store request.");
    const a = parsed.data;
    const items = catalog.map(({ assets, ...item }) => item);
    if (!enabled()) {
      if (a.action === "catalog") return { items, enabled: false };
      if (a.action === "access") return { ready: true, amount: 0 };
      throw new Problem("Purchases are not configured on this deployment.", 503);
    }
    const db = database();
    const v = await visitor(request);
    if (a.action === "catalog") {
      const [rows, owned] = await Promise.all([
        db.from("store_prices").select("sku,amount,edition"),
        downloads(db, v),
      ]);
      if (rows.error) throw rows.error;
      const prices = new Map(rows.data.map((row) => [row.sku, row]));
      if (items.some((t) => !prices.has(t.key)))
        throw new Problem("The catalog needs a database update.", 503);
      return {
        enabled: true,
        open: checkoutEnabled(),
        items: items.map((t) => ({
          ...t,
          price: prices.get(t.key)!.amount,
          privateArt: !!prices.get(t.key)?.edition,
          customCover: !!prices.get(t.key)?.edition && products.get(t.key)?.assets.length === 0,
          eligible: t.eligible || !!prices.get(t.key)?.edition,
          owned: owned.some((o) => o.sku === t.key),
        })),
      };
    }
    if (a.action === "access") return access(db, v, a.scope);
    if (a.action === "checkout") return createOrder(db, v, a.scope, a.amount, a.email);
    if (a.action === "verify" || a.action === "delivered") {
      const { data: o, error } = await db
        .from("store_orders")
        .select("*")
        .eq("id", a.id)
        .single<Order & { guest_hash: string }>();
      if (
        error ||
        !o ||
        !(v.user
          ? o.site
            ? o.owner_id === v.user
            : o.email === v.email
          : o.guest_hash === v.guest)
      )
        throw new Problem("Order unavailable.", 404);
      if (a.action === "delivered") {
        if (o.site || !active(o)) throw new Problem("Purchase required.", 403);
        const result = await db
          .from("store_orders")
          .update({ delivered_at: new Date().toISOString() })
          .eq("id", a.id)
          .is("delivered_at", null);
        if (result.error) throw result.error;
        return { ok: true };
      }
      if (
        !o.provider_order ||
        !matches(o.provider_order + "|" + a.payment, a.signature, process.env.RAZORPAY_KEY_SECRET)
      )
        throw new Problem("Payment signature mismatch.", 403);
      const p = await razor<Payment>("payments/" + a.payment);
      if (p.id !== a.payment || p.order_id !== o.provider_order)
        throw new Problem("Payment mismatch.", 409);
      if (!p.captured) return { pending: true };
      const paid = await settle(db, o, p);
      if (!active(paid)) throw new Problem("Payment refunded.", 409);
      return { ok: true };
    }
    if (!v.user || !v.email) throw new Problem("Please verify your email.", 401);
    if (a.action === "history") {
      const [files, sites] = await Promise.all([
        db
          .from("store_orders")
          .select(fields)
          .eq("email", v.email)
          .is("site", null)
          .not("paid_at", "is", null),
        db
          .from("store_orders")
          .select(fields)
          .eq("owner_id", v.user)
          .not("site", "is", null)
          .not("paid_at", "is", null),
      ]);
      if (files.error || sites.error) throw files.error || sites.error;
      return {
        orders: [...files.data, ...sites.data].sort((a, b) =>
          b.created_at.localeCompare(a.created_at),
        ),
      };
    }
    if (!admin(v.user)) throw new Problem("Administrator access required.", 403);
    if (a.action === "price") {
      const keys = [...new Set(a.keys)];
      if ((a.amount > 0 && a.amount < 100) || keys.some((k) => !products.has(k)))
        throw new Problem("Select eligible designs and a valid price.");
      const shared = keys.filter((k) => !products.get(k)?.eligible);
      if (a.amount && shared.length) {
        const art = await db
          .from("store_prices")
          .select("sku")
          .in("sku", shared)
          .not("edition", "is", null);
        if (art.error || art.data.length !== shared.length)
          throw new Problem("Add private artwork before pricing this design.");
      }
      const change = await db
        .from("store_prices")
        .update({ amount: a.amount, changed_by: v.user })
        .in("sku", keys)
        .select("sku");
      if (change.error || change.data.length !== keys.length)
        throw new Problem("Check the catalog and reload.", 409);
      return { ok: true };
    }
    if (a.action === "admin") {
      let orders = db.from("store_orders").select(fields, { count: "exact" });
      if (a.query)
        orders = orders.eq(
          a.query.includes("@")
            ? "email"
            : a.query.startsWith("pay_")
              ? "payment"
              : "provider_order",
          a.query.includes("@") ? a.query.toLowerCase() : a.query,
        );
      const [rows, history, sales] = await Promise.all([
        orders.order("created_at", { ascending: false }).range(a.page * 50, a.page * 50 + 49),
        db
          .from("store_price_history")
          .select("*")
          .order("changed_at", { ascending: false })
          .limit(30),
        db.rpc("store_sales"),
      ]);
      if (rows.error || history.error || sales.error)
        throw rows.error || history.error || sales.error;
      return { orders: rows.data, total: rows.count, history: history.data, sales: sales.data };
    }
    const { data: o, error } = await db
      .from("store_orders")
      .select("*")
      .eq("id", a.id)
      .single<Order>();
    if (error || !o) throw new Problem("Order unavailable.", 404);
    const latest = await reconcile(db, o);
    if (a.action === "refund") {
      if (!latest.payment || latest.refunded !== 0)
        throw new Problem("Review this payment in Razorpay.", 409);
      await razor(
        "payments/" + latest.payment + "/refund",
        { amount: latest.amount },
        { "X-Refund-Idempotency": latest.id },
      );
      await reconcile(db, latest);
    }
    return { ok: true };
  });
}
