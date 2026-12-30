"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Copy, Download, ExternalLink, Plus, Send } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { toast } from "sonner";
import Signature from "@/components/signature";
import { listDrafts, removeDraft } from "@/lib/weddings/local";
import type { Draft, Guest, Website } from "@/lib/weddings/model";
import { Login, ownerRequest, signOut, useAccount } from "./account";
import css from "./studio.module.css";

function Share({ site }: { site: Website }) {
  const qr = useRef<HTMLCanvasElement>(null);
  const url = window.location.origin + "/w/" + site.slug;
  const message = site.title + " · You’re invited to our wedding! " + url;
  function download() {
    if (!qr.current) return;
    const anchor = document.createElement("a");
    anchor.href = qr.current.toDataURL();
    anchor.download = site.slug + "-qr.png";
    anchor.click();
  }
  return (
    <section className={css.share}>
      <div>
        <a href={url} rel="noreferrer" target="_blank">
          {url} <ExternalLink size={15} />
        </a>
        <div className={css.buttons}>
          <button
            className={`app-button is-secondary ${css.secondary}`}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                toast.success("Link copied");
              } catch {
                toast.error("Select the link above to copy it.");
              }
            }}
          >
            <Copy size={15} />
            Copy link
          </button>
          <a
            className={`app-button is-secondary ${css.secondary}`}
            target="_blank"
            rel="noreferrer"
            href={"https://wa.me/?text=" + encodeURIComponent(message)}
          >
            <Send size={15} />
            WhatsApp
          </a>
          <button onClick={download} className={`app-button is-secondary ${css.secondary}`}>
            <Download size={15} />
            Save QR
          </button>
        </div>
      </div>
      <QRCodeCanvas
        value={url}
        size={600}
        marginSize={4}
        ref={qr}
        title={"QR code for " + site.title}
      />
    </section>
  );
}

function Replies({ id }: { id: string }) {
  const [guests, setGuests] = useState<Guest[]>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function refresh() {
    setBusy(true);
    setError("");
    try {
      setGuests(await ownerRequest<Guest[]>("/" + id + "?responses"));
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details
      className={css.replies}
      onToggle={(event) => {
        if (event.currentTarget.open) void refresh();
      }}
    >
      <summary>RSVP responses</summary>
      {busy && <p role="status">Loading responses…</p>}
      {error && <p role="alert">{error}</p>}
      {guests && (
        <>
          <p>
            {guests.length} replies · {guests.reduce((total, r) => total + r.guests, 0)} guests
            attending
          </p>
          {guests.map(({ name, guests, attending, message }, i) => (
            <div key={i}>
              <strong>{name}</strong> · {attending ? "Attending (" + guests + ")" : "Declined"}
              {message && <p>{message}</p>}
            </div>
          ))}
        </>
      )}
    </details>
  );
}

function title(draft: Draft) {
  return (
    [draft.invitation.first, draft.invitation.second].filter(Boolean).join(" & ") ||
    "Untitled invitation"
  );
}
export default function Dashboard() {
  const session = useAccount();
  const [drafts, setDrafts] = useState<Draft[]>();
  const [sites, setSites] = useState<Website[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState("");
  const account = session?.user.id;

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setPublished(params.get("published") || "");
    if (params.has("published")) window.history.replaceState(null, "", "/weddings/dashboard");
    listDrafts()
      .then(setDrafts)
      .catch(() => {
        setDrafts([]);
        toast.error("Local drafts are unavailable in this browser.");
      });
  }, []);
  useEffect(() => {
    let active = true;
    setSites([]);
    setError("");
    if (account) {
      setBusy(true);
      ownerRequest<Website[]>()
        .then((data) => {
          if (active) setSites(data);
        })
        .catch((error) => {
          if (active) setError(error.message);
        })
        .finally(() => {
          if (active) setBusy(false);
        });
    } else setBusy(false);
    return () => {
      active = false;
    };
  }, [account]);

  async function discard(id: string) {
    if (!confirm("Delete the unsent edits on this device? This cannot be undone.")) return;
    try {
      await removeDraft(id);
      setDrafts((current) => current?.filter((item) => item.id !== id));
    } catch {
      toast.error("Unable to delete this draft.");
    }
  }
  async function change(site: Website, deleting: boolean) {
    if (
      !confirm(
        deleting
          ? "Permanently delete this invitation, its local draft, photos and all RSVPs?"
          : "Take this invitation offline? You can publish it again from the editor.",
      )
    )
      return;
    setBusy(true);
    try {
      await ownerRequest("/" + site.id, deleting ? "DELETE" : "PATCH");
      setPublished("");
      if (deleting) {
        setSites((current) => current.filter((item) => item.id !== site.id));
        await removeDraft(site.id);
        setDrafts((current) => current?.filter((item) => item.id !== site.id));
      } else
        setSites((current) =>
          current.map((item) => (item.id === site.id ? { ...item, published: false } : item)),
        );
      toast.success(deleting ? "Invitation deleted" : "Invitation unpublished");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const local = drafts?.filter((draft) => !sites.some((site) => site.id === draft.id));
  return (
    <div className={css.studio}>
      <header className={css.bar}>
        <Signature />
        <Link className={`app-button ${css.action}`} href="/weddings">
          <Plus size={17} />
          New invitation
        </Link>
      </header>
      <main className={css.dashboard}>
        <h1 className="ui-enter">My invitations</h1>
        {session && (
          <p>
            {session.user.email} ·{" "}
            <button disabled={busy} className={css.link} onClick={() => void signOut()}>
              Sign out
            </button>
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        {(!drafts || busy || session === undefined) && <p role="status">Loading invitations…</p>}
        {published && sites.some((site) => site.id === published) && (
          <p role="status" className={`ui-enter ${css.notice}`}>
            Your invitation is live. Share the link or download your QR code below.
          </p>
        )}
        {session &&
          [...sites]
            .sort((a, b) => Number(b.id === published) - Number(a.id === published))
            .map((site) => {
              const pending = drafts?.find((item) => item.id === site.id);
              return (
                <article className="ui-enter" key={site.id}>
                  <p>
                    {site.published ? "Published" : "Offline"}
                    {pending && " · Unpublished edits on this device"}
                  </p>
                  <h2>{site.title}</h2>
                  {site.published && <Share site={site} />}
                  <Replies id={site.id} />
                  <div className={css.buttons}>
                    <Link
                      className={`app-button ${css.action}`}
                      href={"/weddings/create?id=" + site.id}
                    >
                      {site.published ? "Edit" : "Edit & republish"}
                    </Link>
                    {pending && (
                      <button className={css.link} onClick={() => discard(site.id)}>
                        Discard local edits
                      </button>
                    )}
                    {site.published && (
                      <button
                        className={css.link}
                        disabled={busy}
                        onClick={() => change(site, false)}
                      >
                        Unpublish
                      </button>
                    )}
                    <button className={css.link} disabled={busy} onClick={() => change(site, true)}>
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
        {local?.map((draft) => (
          <article className="ui-enter" key={draft.id}>
            <p>Draft on this device</p>
            <h2>{title(draft)}</h2>
            <div className={css.buttons}>
              <Link className={`app-button ${css.action}`} href={"/weddings/create?id=" + draft.id}>
                Continue editing
              </Link>
              <button className={css.link} onClick={() => discard(draft.id)}>
                Delete local draft
              </button>
            </div>
          </article>
        ))}
        {local?.length === 0 && !busy && !sites.length && (
          <p>
            No invitations here yet.{" "}
            <Link href="/weddings" className={css.link}>
              Choose a design
            </Link>
          </p>
        )}
        {session === null && (
          <article>
            <h2>Already published?</h2>
            <p>Sign in to manage your invitations and see guest responses.</p>
            <Login />
          </article>
        )}
      </main>
    </div>
  );
}
