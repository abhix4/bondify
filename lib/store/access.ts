import type { SupabaseClient } from "@supabase/supabase-js";
import { active, type Order } from "./model";
export function enabled() {
  return !!(process.env.STORE_MODE || process.env.RAZORPAY_KEY_ID || process.env.STORE_ADMIN_IDS);
}
export async function listing(db: SupabaseClient, sku: string) {
  const { data, error } = await db
    .from("store_prices")
    .select("amount,edition")
    .eq("sku", sku)
    .single();
  if (error || !Number.isInteger(data?.amount)) throw error || new Error("Missing price");
  return data as { amount: number; edition?: string | null };
}
export async function price(db: SupabaseClient, sku: string) {
  return (await listing(db, sku)).amount;
}
export function admin(user: string) {
  return !!process.env.STORE_ADMIN_IDS?.split(",")
    .map((id) => id.trim())
    .includes(user);
}
export async function siteAccess(db: SupabaseClient, user: string, site: string, sku: string) {
  const { data, error } = await db
    .from("store_orders")
    .select("*")
    .eq("owner_id", user)
    .eq("site", site)
    .eq("sku", sku)
    .not("paid_at", "is", null);
  if (error) throw error;
  return (data as Order[]).find((o) => active(o));
}
