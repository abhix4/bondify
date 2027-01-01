import { database, endpoint, Problem } from "@/lib/weddings/server";
import { reconcile, sendReceipt } from "@/lib/store/gateway";
import type { Order } from "@/lib/store/model";

export const maxDuration = 60;
export function GET(request: Request) {
  return endpoint(async () => {
    if (
      !process.env.CRON_SECRET ||
      request.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
    )
      throw new Problem("Forbidden.", 403);
    const db = database();
    const [pending, receipts] = await Promise.all([
      db
        .from("store_orders")
        .select("*")
        .not("provider_order", "is", null)
        .is("paid_at", null)
        .gte("created_at", new Date(Date.now() - 7 * 86400000).toISOString())
        .order("checked_at", { nullsFirst: true })
        .limit(10),
      db
        .from("store_orders")
        .select("*")
        .not("paid_at", "is", null)
        .is("receipt_at", null)
        .eq("refunded", 0)
        .order("created_at")
        .limit(10),
    ]);
    if (pending.error || receipts.error) throw pending.error || receipts.error;
    const jobs = await Promise.allSettled([
      ...(pending.data as Order[]).map((o) => reconcile(db, o)),
      ...(receipts.data as Order[]).map((o) => sendReceipt(db, o)),
    ]);
    return { checked: jobs.length, failed: jobs.filter((j) => j.status === "rejected").length };
  });
}
