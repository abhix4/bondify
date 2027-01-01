import { auth } from "../weddings/account";
import type { Checkout } from "@/lib/store/model";

export async function store<T>(action: string, params: Record<string, unknown> = {}): Promise<T> {
  const session = (await auth()?.getSession())?.data.session;
  const response = await fetch("/api/store", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-bondify": "1",
      ...(session ? { Authorization: "Bearer " + session.access_token } : {}),
    },
    body: JSON.stringify({ action, ...params }),
    cache: "no-store",
  });
  const value = await response.json().catch(() => null);
  if (!response.ok || !value)
    throw new Error(value?.error || "Could not reach the store. Retry in a moment.");
  return value;
}
export function delivered(id?: string) {
  if (id) void store("delivered", { id }).catch(() => {});
}
type Result = { razorpay_payment_id: string; razorpay_signature: string };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}
let script: Promise<void> | undefined;
async function sdk() {
  if (!window.Razorpay) {
    script ??= new Promise<void>((resolve, reject) => {
      const tag = document.createElement("script");
      tag.src = "https://checkout.razorpay.com/v1/checkout.js";
      tag.onload = () => resolve();
      tag.onerror = () => {
        script = undefined;
        reject(new Error("Unable to load Razorpay. Check your connection."));
      };
      document.head.appendChild(tag);
    });
    await script;
  }
  if (!window.Razorpay) throw new Error("Razorpay is unavailable.");
  return window.Razorpay;
}

export async function pay(
  order: Checkout,
  email: string,
  name: string,
  show: (visible: boolean) => void,
) {
  const Razorpay = await sdk();
  const result = await new Promise<Result | null>((resolve, reject) => {
    const popup = new Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: "INR",
      name: "Bondify",
      description: name,
      prefill: { email },
      order_id: order.provider,
      theme: { color: "#ae3b13" },
      handler: (payment: Result) => resolve(payment),
      modal: { ondismiss: () => resolve(null) },
    });
    show(false);
    requestAnimationFrame(() => {
      try {
        popup.open();
      } catch (e) {
        reject(e);
      }
    });
  }).finally(() => show(true));
  if (!result) return false;
  for (let attempt = 0; attempt < 5; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 2200));
    const status = await store<{ ok?: boolean }>("verify", {
      id: order.id,
      payment: result.razorpay_payment_id,
      signature: result.razorpay_signature,
    });
    if (status.ok) return true;
  }
  throw new Error("Payment is pending. Check My purchases before trying again.");
}
