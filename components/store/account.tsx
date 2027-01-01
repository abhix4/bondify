"use client";
import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import Signature from "../signature";
import { Login, signOut, useAccount } from "../weddings/account";
import { useLocale } from "../locale-provider";
import { active, editor, rupees, type Order } from "@/lib/store/model";
import { store } from "./client";
import { useShop } from "./shop";
import css from "./store.module.css";

export function StoreAccount({
  admin = false,
  children,
}: {
  admin?: boolean;
  children: ReactNode;
}) {
  const session = useAccount();
  const { t } = useLocale();
  return (
    <main className={css.page}>
      <div className={css.header}>
        <Signature />
        <Link href={admin ? "/purchases" : "/pricing"}>
          {admin ? t("shop.purchases") : t("footer.pricing")} ↗
        </Link>
      </div>
      <div className={css.hero}>
        <h1>{admin ? "Template store" : t("shop.purchases")}</h1>
        <p>
          {admin
            ? "Pricing, payments and delivery"
            : "Use the email from checkout to find your designs. Photos and drafts stay on the device where you created them."}
        </p>
      </div>
      {session === undefined ? (
        <p role="status">Checking account…</p>
      ) : session ? (
        <div key={session.user.id}>
          <div className={css.user}>
            {session.user.email} <button onClick={() => void signOut()}>Sign out</button>
          </div>
          {children}
        </div>
      ) : (
        <section className={css.login}>
          <h2>{admin ? "Administrator sign-in" : "Find your purchases"}</h2>
          <Login />
        </section>
      )}
    </main>
  );
}

export function status(o: Order) {
  if (o.amount === o.refunded) return "Refunded";
  if (o.refunded) return "Partly refunded";
  if (!o.paid_at) return o.failed_at ? "Failed attempt" : "Pending";
  if (!active(o)) return "Expired";
  if (!o.delivered_at) return o.site ? "Ready to publish" : "Ready to export";
  return o.site ? "Published" : "Exported";
}
export const date = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

export function Purchases() {
  const { data, error: loadError } = useShop();
  const [orders, setOrders] = useState<Order[]>();
  const [error, setError] = useState("");
  useEffect(() => {
    store<{ orders: Order[] }>("history")
      .then((r) => setOrders(r.orders))
      .catch((e) => setError(e.message));
  }, []);
  if (error || loadError) return <p role="alert">{error || loadError}</p>;
  if (!orders || !data) return <p role="status">Loading orders…</p>;
  return (
    <>
      {!orders.length && (
        <section className={css.login}>
          <h2>No purchases yet</h2>
          <p>Payments made with this email will appear here after confirmation.</p>
          <Link href="/pricing">Explore designs ↗</Link>
        </section>
      )}
      <div className={css.cards}>
        {orders.map((o) => {
          const item = data.items.find((t) => t.key === o.sku);
          return (
            <article key={o.id}>
              <div className={css.total}>
                <span>{item?.group}</span>
                <span className={css.price}>{status(o)}</span>
              </div>
              <h2>{item?.name || o.sku}</h2>
              <p>
                {date(o.paid_at!)} · {rupees(o.amount)}{" "}
                {o.refunded > 0 ? " · " + rupees(o.refunded) + " refunded" : ""}
              </p>
              <small>Payment {o.payment}</small>
              {o.expires_at && <p>Hosting until {date(o.expires_at)}</p>}
              {active(o) && (
                <Link className="app-button" href={editor(o.sku, o.site)}>
                  {o.site ? "Manage website" : "Use template"} ↗
                </Link>
              )}
            </article>
          );
        })}
      </div>
      <p>
        Missing a purchase? <Link href="/contact-us">Contact support</Link> with your payment
        reference.
      </p>
    </>
  );
}
