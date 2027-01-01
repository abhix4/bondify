"use client";
import { auth } from "../weddings/account";
import { useEffect, useState } from "react";
import { rupees, type Order } from "@/lib/store/model";
import { store } from "./client";
import { date, status } from "./account";
import { useShop } from "./shop";
import css from "./store.module.css";

type Sale = { sku: string; orders: number; gross: number; refunds: number; awaiting: number };
type Audit = {
  sku: string;
  old_amount: number;
  new_amount: number;
  changed_at: string;
  actor: string;
};
type Report = { orders: Order[]; total: number; history: Audit[]; sales: Sale[] };
const tabs = ["Templates", "Orders", "Revenue", "Price history"];
export default function Admin() {
  const { data, refresh, error: catalogError } = useShop();
  const [tab, setTab] = useState(tabs[0]);
  const [report, setReport] = useState<Report>();
  const [revision, setRevision] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const [selected, select] = useState<string[]>([]);
  const [price, setPrice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let current = true;
    store<Report>("admin", { page, query })
      .then((r) => {
        if (current) setReport(r);
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [page, revision, query]);
  async function run(action: string, params: Record<string, unknown>, message: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await store(action, params);
      setNotice(message);
      setRevision((v) => v + 1);
      if (action === "price") {
        refresh();
        select([]);
        setPrice("");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(sku: string, file: File) {
    if (file.size > 2_000_000) {
      setError("Choose an image under 2 MB.");
      return;
    }
    if (
      !confirm(
        "Use " +
          file.name +
          " as the private original for " +
          sku +
          "? This can be set once. Check its size and framing before continuing.",
      )
    )
      return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const session = (await auth()?.getSession())?.data.session;
      if (!session) throw new Error("Sign in again to upload.");
      const result = await fetch("/api/store/art?sku=" + encodeURIComponent(sku), {
        method: "POST",
        headers: { "x-bondify": "1", Authorization: "Bearer " + session.access_token },
        body: file,
      });
      const value = await result.json();
      if (!result.ok) throw new Error(value.error || "Upload failed.");
      setNotice("Private artwork saved. Check its preview before setting the price.");
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (!report || !data) return <p role="status">{error || catalogError || "Loading store…"}</p>;
  const name = (sku: string) => data.items.find((t) => t.key === sku)?.name || sku;
  const sum = (key: keyof Omit<Sale, "sku">) =>
    report.sales.reduce((n, s) => n + Number(s[key]), 0);
  const matches = data.items.filter(
    (t) =>
      (group === "All" || t.group === group) &&
      (t.name + " " + t.key).toLowerCase().includes(search.toLowerCase()),
  );
  const eligible = matches.filter((t) => t.eligible).map((t) => t.key);
  return (
    <>
      <div className={css.stats}>
        <div>
          Net sales<strong>{rupees(sum("gross") - sum("refunds"))}</strong>
        </div>
        <div>
          Paid orders<strong>{sum("orders")}</strong>
        </div>
        <div>
          Refunded<strong>{rupees(sum("refunds"))}</strong>
        </div>
        <div>
          Awaiting delivery<strong>{sum("awaiting")}</strong>
        </div>
      </div>
      <nav className={css.tabs}>
        {tabs.map((v) => (
          <button
            key={v}
            onClick={() => {
              setTab(v);
              setNotice("");
            }}
            aria-pressed={tab === v}
          >
            {v}
          </button>
        ))}
      </nav>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {!data.open && (
        <p>New payments are paused. Check your store configuration before setting prices.</p>
      )}
      {tab === "Templates" && (
        <>
          <div className={css.tools}>
            <input
              type="search"
              placeholder="Find a design"
              aria-label="Find a design"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                select([]);
              }}
            />
            <select
              aria-label="Product"
              value={group}
              onChange={(e) => {
                setGroup(e.target.value);
                select([]);
              }}
            >
              {["All", ...new Set(data.items.map((t) => t.group))].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const amount = Math.round(Number(price) * 100);
                if (
                  confirm(
                    "Set " +
                      selected.length +
                      " designs to " +
                      (amount ? rupees(amount) : "Free") +
                      "? Existing purchases will remain valid.",
                  )
                )
                  void run(
                    "price",
                    { keys: selected, amount },
                    "Prices saved for " + selected.length + " designs.",
                  );
              }}
            >
              <input
                type="number"
                step="1"
                required
                min="0"
                max="100000"
                placeholder="₹ 0 = free"
                aria-label="Price in rupees"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
              <button className="app-button" disabled={busy || !selected.length}>
                Set price ({selected.length})
              </button>
            </form>
          </div>
          <p>
            {matches.length} designs · Add an exclusive image to price a shared design. Use a WebP,
            PNG or JPEG under 2 MB.
          </p>
          <div className={css.table}>
            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      aria-label="Select all eligible results"
                      checked={!!eligible.length && eligible.length === selected.length}
                      onChange={(e) => select(e.target.checked ? eligible : [])}
                    />
                  </th>
                  <th>Design</th>
                  <th>Collection</th>
                  <th>Price</th>
                  <th>Private artwork</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((t) => (
                  <tr key={t.key}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={t.name}
                        disabled={!t.eligible || busy}
                        checked={selected.includes(t.key)}
                        onChange={(e) =>
                          select(
                            e.target.checked
                              ? [...selected, t.key]
                              : selected.filter((k) => k !== t.key),
                          )
                        }
                      />
                    </td>
                    <td>
                      {t.name}
                      <small>{t.key}</small>
                    </td>
                    <td>{t.group}</td>
                    <td>{t.price ? rupees(t.price) : t.eligible ? "Free" : "Shared · free"}</td>
                    <td>
                      {t.group === "Websites" ? (
                        "—"
                      ) : t.privateArt ? (
                        <a
                          href={"/api/store/preview/edition/" + t.key}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View proof ↗
                        </a>
                      ) : t.price ? (
                        "Bundled"
                      ) : (
                        <label className={css.upload}>
                          Upload image
                          <input
                            disabled={busy}
                            aria-label={"Upload artwork for " + t.name}
                            type="file"
                            accept="image/webp,image/jpeg,image/png"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void upload(t.key, file);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {tab === "Orders" && (
        <>
          <form
            className={css.tools}
            onSubmit={(e) => {
              e.preventDefault();
              setPage(0);
              setQuery(String(new FormData(e.currentTarget).get("lookup")).trim());
            }}
          >
            <input
              name="lookup"
              type="search"
              placeholder="Email or payment ID"
              aria-label="Customer email or payment ID"
            />
            <button className="app-button">Find orders</button>
          </form>
          <div className={css.table}>
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Design</th>
                  <th>Payment</th>
                  <th>Delivery</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {report.orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      {o.email}
                      <small>{date(o.created_at)}</small>
                    </td>
                    <td>
                      {name(o.sku)}
                      <small>{o.sku}</small>
                    </td>
                    <td>
                      {rupees(o.amount)}
                      <small>{o.payment || o.provider_order}</small>
                    </td>
                    <td>
                      {status(o)}
                      <small>
                        {o.receipt_at ? "Receipt sent" : o.paid_at ? "Receipt pending" : ""}
                      </small>
                    </td>
                    <td>
                      {o.provider_order && (
                        <button
                          disabled={busy}
                          onClick={() => run("sync", { id: o.id }, "Provider status refreshed.")}
                        >
                          Sync
                        </button>
                      )}
                      {o.paid_at && !o.refunded && (
                        <button
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm(
                                "Refund " +
                                  rupees(o.amount) +
                                  " to " +
                                  o.email +
                                  "? This revokes access and unpublishes any linked live website.",
                              )
                            )
                              void run(
                                "refund",
                                { id: o.id },
                                "Refund submitted. Sync to check its status.",
                              );
                          }}
                        >
                          Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={css.tools}>
            <button disabled={!page} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span>
              Page {page + 1} · {report.total} orders
            </span>
            <button disabled={report.total <= (page + 1) * 50} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </div>
        </>
      )}
      {tab === "Revenue" && (
        <div className={css.table}>
          <table>
            <thead>
              <tr>
                <th>Template</th>
                <th>Paid</th>
                <th>Gross</th>
                <th>Refunds</th>
                <th>Net</th>
              </tr>
            </thead>
            <tbody>
              {report.sales.map((s) => (
                <tr key={s.sku}>
                  <td>
                    {name(s.sku)}
                    <small>{s.sku}</small>
                  </td>
                  <td>{s.orders}</td>
                  <td>{rupees(s.gross)}</td>
                  <td>{rupees(s.refunds)}</td>
                  <td>{rupees(s.gross - s.refunds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!report.sales.length && <p>No payments received yet.</p>}
        </div>
      )}
      {tab === "Price history" && (
        <div className={css.table}>
          <table>
            <thead>
              <tr>
                <th>Latest changes</th>
                <th>Design</th>
                <th>Previous</th>
                <th>New</th>
              </tr>
            </thead>
            <tbody>
              {report.history.map((h) => (
                <tr key={h.sku + h.changed_at}>
                  <td>
                    {date(h.changed_at)}
                    <small>Admin {h.actor.slice(0, 8)}</small>
                  </td>
                  <td>{name(h.sku)}</td>
                  <td>{rupees(h.old_amount)}</td>
                  <td>{rupees(h.new_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
