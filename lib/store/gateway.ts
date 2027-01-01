import { createHmac, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Problem } from "../weddings/server";
import { products } from "./catalog";
import { rupees, type Order } from "./model";

export function matches(message: string | Buffer, signature: string | null, secret?: string) {
  if (!secret || !signature || !/^([a-f0-9]{64})$/i.test(signature)) return false;
  return timingSafeEqual(
    createHmac("sha256", secret).update(message).digest(),
    Buffer.from(signature, "hex"),
  );
}
export function checkoutEnabled() {
  const mode = process.env.STORE_MODE;
  const key = process.env.RAZORPAY_KEY_ID;
  return (
    (mode === "test" || mode === "live") &&
    key?.startsWith("rzp_" + mode + "_") &&
    !!process.env.RAZORPAY_KEY_SECRET &&
    !!process.env.RAZORPAY_WEBHOOK_SECRET &&
    (mode === "test" ||
      !!(
        process.env.RESEND_API_KEY &&
        process.env.STORE_FROM &&
        process.env.CRON_SECRET &&
        process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")
      ))
  );
}
export async function razor<T>(
  path: string,
  body?: unknown,
  headers?: Record<string, string>,
): Promise<T> {
  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret } = process.env;
  if (!id || !secret) throw new Problem("Payment service unavailable.", 503);
  const response = await fetch("https://api.razorpay.com/v1/" + path, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: "Basic " + Buffer.from(id + ":" + secret).toString("base64"),
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok)
    throw new Problem("Payment provider unavailable. Check your order before retrying.", 502);
  return response.json();
}
export type Payment = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  captured: boolean;
  amount_refunded: number;
};
export function validPayment(order: Order, p: Payment) {
  return (
    !!order.provider_order &&
    order.provider_order === p.order_id &&
    p.currency === "INR" &&
    p.amount === order.amount &&
    /^pay_[A-Za-z0-9]+$/.test(p.id) &&
    (!order.payment || p.id === order.payment) &&
    p.captured === true &&
    (p.status === "captured" || p.status === "refunded") &&
    Number.isSafeInteger(p.amount_refunded) &&
    p.amount_refunded >= 0 &&
    p.amount_refunded <= p.amount
  );
}

export async function sendReceipt(db: SupabaseClient, o: Order) {
  const { STORE_FROM: from, RESEND_API_KEY: token, NEXT_PUBLIC_SITE_URL: url } = process.env;
  if (!o.paid_at || o.refunded >= o.amount || o.receipt_at || !from || !token || !url) return;
  const name = products.get(o.sku)?.name ?? o.sku;
  const link = new URL("/purchases", url);
  const result = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(6000),
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      "Idempotency-Key": "receipt-" + o.id,
    },
    body: JSON.stringify({
      from,
      to: [o.email],
      subject: "Your Bondify receipt · " + name,
      text: [
        "Thank you for choosing " + name + ".",
        "Paid " + rupees(o.amount) + " (INR)",
        "Payment " + o.payment,
        "Order " + o.provider_order,
        o.site
          ? "Includes 12 months from first publication. No automatic renewal."
          : "Includes personal edits and repeat exports with this template.",
        "Open " +
          link.href +
          " and verify this email to recover your purchase. Your local draft stays on your device.",
        "Questions? hello@bondify.art",
      ].join("\n\n"),
    }),
  });
  if (!result.ok) throw new Error("Receipt unavailable");
  const { error } = await db
    .from("store_orders")
    .update({ receipt_at: new Date().toISOString() })
    .eq("id", o.id);
  if (error) throw error;
}

// Both callback and webhook paths fetch provider state. A refund arriving before
// a capture notification must never be undone by replaying that notification.
export async function settle(db: SupabaseClient, o: Order, p: Payment) {
  if (!validPayment(o, p)) throw new Problem("Payment details do not match this order.", 409);
  const { data, error } = await db
    .rpc("store_settle", {
      provider: o.provider_order,
      charge: p.id,
      paid: p.amount,
      returned: p.amount_refunded,
    })
    .single<Order>();
  if (error || !data) throw error || new Error("No settlement");
  await sendReceipt(db, data).catch(() => console.error("Receipt queued for retry", o.id));
  return data;
}
export async function recordFailure(db: SupabaseClient, o: Order) {
  const { error } = await db
    .from("store_orders")
    .update({ failed_at: new Date().toISOString() })
    .eq("id", o.id)
    .is("paid_at", null);
  if (error) throw error;
}
export async function reconcile(db: SupabaseClient, o: Order) {
  if (!o.provider_order) throw new Problem("Order is still being prepared. Please retry.", 409);
  const { items } = await razor<{ items: Payment[] }>("orders/" + o.provider_order + "/payments");
  const p = items.find((p) => p.captured);
  if (p) return settle(db, o, p);
  if (o.paid_at) throw new Problem("Could not confirm the payment status.", 502);
  if (items.some((p) => p.status === "failed")) await recordFailure(db, o);
  if (items.some((p) => p.status === "authorized"))
    throw new Problem("Payment is awaiting capture. Check My purchases before paying again.", 409);
  await db.from("store_orders").update({ checked_at: new Date().toISOString() }).eq("id", o.id);
  return o;
}
