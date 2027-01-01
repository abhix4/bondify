"use client";
import { useEffect, useRef, useState } from "react";
import { DialogPanel } from "@/components/ui/dialog-panel";
import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { Copy, Download, ExternalLink, Plus, Send } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { toast } from "sonner";
import { PageHero } from "@/components/landing/sunshine";
import { listDrafts, removeDraft } from "@/lib/weddings/local";
import type { Draft, Guest, Website } from "@/lib/weddings/model";
import { Login, ownerRequest, signOut, useAccount } from "./account";
import css from "./studio.module.css";

function ConfirmAction({
  label,
  question,
  invitation,
  description,
  disabled,
  run,
}: {
  label: string;
  question: string;
  invitation: string;
  description: string;
  disabled?: boolean;
  run: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(value) => {
        if (!pending) setOpen(value);
      }}
    >
      <Dialog.Trigger className={css.link} disabled={disabled}>
        {label}
      </Dialog.Trigger>
      <DialogPanel
        title={question}
        busy={pending}
        description={
          <>
            <strong className="mb-2 block text-[var(--cocoa)]" dir="auto">
              {invitation}
            </strong>
            {description}
          </>
        }
        footer={
          <div className="dialog-actions">
            <Dialog.Close className="app-button is-secondary" disabled={pending}>
              Cancel
            </Dialog.Close>
            <button
              className="app-button is-danger"
              disabled={pending}
              onClick={async () => {
                setPending(true);
                try {
                  await run();
                  setOpen(false);
                } finally {
                  setPending(false);
                }
              }}
            >
              {pending ? "Working…" : label}
            </button>
          </div>
        }
      />
    </Dialog.Root>
  );
}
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
    try {
      await removeDraft(id);
      setDrafts((current) => current?.filter((item) => item.id !== id));
    } catch {
      toast.error("Unable to delete this draft.");
    }
  }
  async function change(site: Website, deleting: boolean) {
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
    <>
      <PageHero title="My invitations">
        <Link className={`app-button ${css.action}`} href="/weddings">
          <Plus size={17} />
          New invitation
        </Link>
      </PageHero>
      <div className={css.dashboard}>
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
              const expired = site.access_until && Date.parse(site.access_until) <= Date.now();
              const live = site.published && !expired;
              return (
                <article className="ui-enter" key={site.id}>
                  <p>
                    {expired ? "Hosting expired" : live ? "Published" : "Offline"}
                    {!expired &&
                      site.access_until &&
                      " · Hosting until " +
                        new Date(site.access_until).toLocaleDateString("en-IN", {
                          timeZone: "Asia/Kolkata",
                        })}
                    {pending && " · Unpublished edits on this device"}
                  </p>
                  <h2>{site.title}</h2>
                  {live && <Share site={site} />}
                  <Replies id={site.id} />
                  <div className={css.buttons}>
                    <Link
                      className={`app-button ${css.action}`}
                      href={"/weddings/create?id=" + site.id}
                    >
                      {live ? "Edit" : "Edit & republish"}
                    </Link>
                    {pending && (
                      <ConfirmAction
                        label="Discard local edits"
                        question="Discard these edits?"
                        invitation={site.title}
                        description="You’ll permanently lose the changes saved on this device. Your online version will stay the same."
                        run={() => discard(site.id)}
                      />
                    )}
                    {live && (
                      <ConfirmAction
                        label="Unpublish"
                        question="Take this invitation offline?"
                        invitation={site.title}
                        description="Guests won’t be able to view the link or send replies until you publish again."
                        disabled={busy}
                        run={() => change(site, false)}
                      />
                    )}
                    <ConfirmAction
                      label="Delete"
                      question="Delete this invitation?"
                      invitation={site.title}
                      description="This permanently deletes the invitation, local draft, photos and all guest replies. You can’t undo this."
                      disabled={busy}
                      run={() => change(site, true)}
                    />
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
              <ConfirmAction
                label="Delete local draft"
                question="Delete this draft?"
                invitation={title(draft)}
                description="This permanently removes the draft from this device. You can’t undo this."
                run={() => discard(draft.id)}
              />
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
      </div>
    </>
  );
}
