"use client";
import {
  createContext,
  useState,
  useRef,
  useContext,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { DialogPanel } from "../ui/dialog-panel";
import { useAccount } from "../weddings/account";
import { useLocale } from "../locale-provider";
import { rupees, type Scope, type Product, type Grant, type Checkout } from "@/lib/store/model";
import { pay, store } from "./client";
import css from "./store.module.css";

type Catalog = { items: Product[]; enabled: boolean; open?: boolean };
type Request = {
  scope: Scope;
  name: string;
  amount: number;
  finish: (grant: Grant | null) => void;
};
type Shop = {
  data?: Catalog;
  error: string;
  refresh: () => void;
  unlock: (s: Scope) => Promise<Grant | null>;
};
const context = createContext<Shop | null>(null);
export function useShop() {
  return useContext(context)!;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const session = useAccount();
  const [data, setData] = useState<Catalog>();
  const [error, setError] = useState("");
  const [purchase, setPurchase] = useState<Request>();
  const [version, update] = useState(0);
  const refresh = useCallback(() => update((i) => i + 1), []);
  const lock = useRef(false);
  useEffect(() => {
    if (session === undefined || location.pathname.startsWith("/w/")) return;
    let current = true;
    setData(undefined);
    store<Catalog>("catalog")
      .then((c) => {
        if (current) {
          setData(c);
          setError("");
        }
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [session?.user.id, session === undefined, version]);
  async function unlock(scope: Scope) {
    if (lock.current) return null;
    lock.current = true;
    try {
      if (data && !data.enabled) return {};
      const access = await store<Checkout>("access", { scope });
      if (access.ready) return access;
      const name = data?.items.find((t) => t.key === scope.key)?.name || scope.key.split(":")[1];
      return await new Promise<Grant | null>((resolve) => {
        setPurchase({
          scope,
          name,
          amount: access.amount,
          finish: (grant) => {
            setPurchase(undefined);
            refresh();
            resolve(grant);
          },
        });
      });
    } finally {
      lock.current = false;
    }
  }
  return (
    <context.Provider value={{ data, error, refresh, unlock }}>
      {children}
      {purchase && (
        <CheckoutDialog
          request={purchase}
          account={session?.user.email}
          paused={data?.open === false}
        />
      )}
    </context.Provider>
  );
}

function CheckoutDialog({
  request,
  account,
  paused,
}: {
  request: Request;
  account?: string;
  paused: boolean;
}) {
  const { scope, name, amount, finish } = request;
  const [email, setEmail] = useState(account || "");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(true);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const { t } = useLocale();
  async function submit() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (!checking) {
        const order = await store<Checkout>("checkout", { scope, amount, email });
        if (order.ready) return finish(order);
        setChecking(true);
        if (!(await pay(order, email, name, setVisible))) {
          setChecking(false);
          return;
        }
      }
      const grant = await store<Checkout>("access", { scope });
      if (!grant.ready)
        throw new Error("We’re waiting for payment confirmation. Check again shortly.");
      finish(grant);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog.Root
      open={visible}
      onOpenChange={(open) => {
        if (!busy && !open) finish(null);
      }}
    >
      <DialogPanel
        title={t("shop.checkout")}
        description={scope.site ? t("shop.website") : t("shop.download")}
        busy={busy}
      >
        <form
          className={css.checkout}
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <div className={css.total}>
            <strong>{name}</strong>
            <strong>{rupees(amount)}</strong>
          </div>
          <label>
            {t("shop.email")}
            <input
              autoComplete="email"
              maxLength={254}
              type="email"
              readOnly={!!account || checking}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value.trim())}
            />
          </label>
          <p>
            {t("shop.recovery")}{" "}
            <a href="/purchases" target="_blank" rel="noreferrer">
              {t("shop.purchases")} ↗
            </a>
          </p>
          {error && <p role="alert">{error}</p>}
          {paused && <p role="status">New payments are paused.</p>}
          <button type="submit" className="app-button" disabled={busy || paused}>
            {busy
              ? t("common.preparing")
              : checking
                ? t("shop.check")
                : t("shop.pay") + " " + rupees(amount)}
          </button>
          <small>
            Razorpay · INR ·{" "}
            <a href="/refund-policy" target="_blank" rel="noreferrer">
              {t("footer.refund")}
            </a>
          </small>
        </form>
      </DialogPanel>
    </Dialog.Root>
  );
}

export function Price({ sku, compact = false }: { sku: string; compact?: boolean }) {
  const { data } = useShop();
  const { t } = useLocale();
  const item = data?.items.find((t) => t.key === sku);
  if (!data?.enabled || !item || (!item.price && compact)) return null;
  return (
    <span className={css.price} data-free={!item.price || item.owned}>
      {item.owned ? t("shop.owned") : item.price ? rupees(item.price) : t("shop.free")}
    </span>
  );
}
