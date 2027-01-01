import { database, endpoint, Problem } from "@/lib/weddings/server";
import type { Order } from "@/lib/store/model";
import { matches, razor, settle, recordFailure, type Payment } from "@/lib/store/gateway";

export function POST(request: Request) {
  return endpoint(async () => {
    const raw = Buffer.from(await request.arrayBuffer());
    if (
      raw.length > 256000 ||
      !matches(
        raw,
        request.headers.get("x-razorpay-signature"),
        process.env.RAZORPAY_WEBHOOK_SECRET,
      )
    )
      throw new Problem("Invalid signature.", 403);
    const { event, payload } = JSON.parse(raw.toString("utf8"));
    if (
      ![
        "payment.failed",
        "payment.captured",
        "order.paid",
        "payment.refunded",
        "refund.processed",
      ].includes(event)
    )
      return { ignored: true };
    const id = payload?.payment?.entity?.id ?? payload?.refund?.entity?.payment_id;
    if (typeof id !== "string" || !/^pay_[A-Za-z0-9]+$/.test(id))
      throw new Problem("Missing payment.");
    const p = await razor<Payment>("payments/" + id);
    if (p.id !== id || !p.order_id) return { ignored: true };
    const db = database();
    const { data: order, error } = await db
      .from("store_orders")
      .select("*")
      .eq("provider_order", p.order_id)
      .maybeSingle<Order>();
    if (error) throw error;
    if (!order) return { ignored: true };
    if (p.status === "failed") await recordFailure(db, order);
    else await settle(db, order, p);
    return { ok: true };
  });
}
