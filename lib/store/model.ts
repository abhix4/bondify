export type Product = {
  key: string;
  name: string;
  group: string;
  price: number;
  eligible: boolean;
  owned?: boolean;
  privateArt?: boolean;
  customCover?: boolean;
};
export type Scope = { key: string; site?: string; slug?: string };
export type Order = {
  id: string;
  sku: string;
  site: string | null;
  owner_id?: string | null;
  email: string;
  provider_order: string | null;
  payment: string | null;
  amount: number;
  refunded: number;
  created_at: string;
  paid_at: string | null;
  failed_at?: string | null;
  delivered_at: string | null;
  expires_at: string | null;
  receipt_at: string | null;
};
export function active(order: Order, now = Date.now()) {
  return (
    !!order.paid_at &&
    order.refunded < order.amount &&
    (!order.expires_at || Date.parse(order.expires_at) > now)
  );
}
export function rupees(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: paise % 100 ? 2 : 0,
  }).format(paise / 100);
}
export function editor(key: string, site?: string | null) {
  const [kind, id] = key.split(":");
  if (kind === "website")
    return (
      "/weddings/create?" + new URLSearchParams(site ? { id: site, theme: id } : { theme: id })
    );
  return (
    (kind === "video" ? "/videos/create" : "/create") + "?" + new URLSearchParams({ template: id })
  );
}
export type Grant = { order?: string; assets?: Record<string, string> };
export type Checkout = Grant & {
  ready: boolean;
  amount: number;
  id?: string;
  provider?: string;
  keyId?: string;
  pending?: boolean;
};
