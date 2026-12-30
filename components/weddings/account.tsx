"use client";
import { useEffect, useState, type FormEvent } from "react";
import { createClient, type SupabaseClient, type Session } from "@supabase/supabase-js";
import css from "./studio.module.css";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let client: SupabaseClient | undefined;
function auth() {
  if (!url || !key) return null;
  client ??= createClient(url, key);
  return client.auth;
}
export function useAccount() {
  const [session, setSession] = useState<Session | null>();
  useEffect(() => {
    const service = auth();
    if (!service) {
      setSession(null);
      return;
    }
    const listener = service.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.data.subscription.unsubscribe();
  }, []);
  return session;
}
export async function signOut() {
  await auth()?.signOut({ scope: "local" });
}

export function Login() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    const service = auth();
    if (!service || busy) return;
    setError("");
    setBusy(true);
    try {
      const result = sent
        ? await service.verifyOtp({ email, token: code.trim(), type: "email" })
        : await service.signInWithOtp({ email });
      if (result.error) setError(result.error.message);
      else setSent(true);
    } catch {
      setError("Unable to connect. Try again.");
    } finally {
      setBusy(false);
    }
  }
  if (!url || !key)
    return (
      <p className={css.notice}>
        Publishing isn’t configured here yet. You can design, save and preview invitations in this
        browser.
      </p>
    );
  return (
    <form className={css.login} onSubmit={submit}>
      {sent ? (
        <label>
          Enter the code sent to {email}
          <input
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
          />
        </label>
      ) : (
        <label>
          Email address
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value.trim())}
          />
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <button className={`app-button ${css.action}`} disabled={busy}>
        {busy ? "Please wait…" : sent ? "Verify code" : "Email me a code"}
      </button>
      {sent && (
        <button
          className={css.link}
          type="button"
          disabled={busy}
          onClick={() => {
            setSent(false);
            setCode("");
            setError("");
          }}
        >
          Change email or send again
        </button>
      )}
    </form>
  );
}

export async function ownerRequest<T>(path = "", method = "GET", body?: unknown): Promise<T> {
  const session = (await auth()?.getSession())?.data.session;
  if (!session) throw new Error("Sign in to access this invitation.");
  const response = await fetch("/api/weddings" + path, {
    method,
    cache: "no-store",
    headers: {
      Authorization: "Bearer " + session.access_token,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const value = await response.json().catch(() => null);
  if (!response.ok || !value)
    throw new Error(value?.error || "Unable to reach Bondify. Try again.");
  return value;
}
