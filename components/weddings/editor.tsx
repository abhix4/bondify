"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Eye, Monitor, Smartphone, X } from "lucide-react";
import {
  emptyInvitation,
  idSchema,
  invitationSchema,
  slugSchema,
  suggestedSlug,
  themeList,
  type Draft,
  type Invitation,
  type Website,
} from "@/lib/weddings/model";
import { readDraft, removeDraft, saveDraft } from "@/lib/weddings/local";
import { Login, ownerRequest, signOut, useAccount } from "./account";
import Fields, { tabs, type Tab } from "./fields";
import InvitationPage from "./invitation";
import css from "./studio.module.css";

function Publish({
  draft,
  update,
  close,
}: {
  draft: Draft;
  update: (draft: Draft) => void;
  close: () => void;
}) {
  const session = useAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [address, setAddress] = useState(draft.slug || suggestedSlug(draft.invitation));
  const valid = slugSchema.safeParse(address).success;
  async function publish() {
    setBusy(true);
    setError("");
    try {
      await ownerRequest<Website>("", "POST", { ...draft, slug: address });
      await removeDraft(draft.id).catch(() => {});
      window.location.assign("/weddings/dashboard?published=" + draft.id);
    } catch (error) {
      setError((error as Error).message);
      setBusy(false);
    }
  }
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className={css.overlay} />
        <Dialog.Content className={css.dialog}>
          <Dialog.Close className={css.cross} aria-label="Close" disabled={busy}>
            <X />
          </Dialog.Close>
          <Dialog.Title>Publish your invitation</Dialog.Title>
          <Dialog.Description>
            Anyone with the link can see your invitation and photos. We’ll ask search engines to
            leave it out of results.
          </Dialog.Description>
          <label>
            Your link
            <span className={css.address}>
              <span>bondify.art/w/</span>
              <input
                required
                maxLength={60}
                placeholder="your-names"
                value={address}
                readOnly={!!draft.revision || busy}
                onChange={(e) => {
                  const slug = e.target.value.toLowerCase();
                  setAddress(slug);
                  update({ ...draft, slug });
                }}
              />
            </span>
          </label>
          {!valid && (
            <p role="alert">
              Use at least three lowercase letters or numbers, separated with single hyphens if
              needed.
            </p>
          )}
          {session === undefined ? (
            <p>Checking account…</p>
          ) : session ? (
            <>
              <p>
                Signed in as {session.user.email} ·{" "}
                <button className={css.link} disabled={busy} onClick={() => void signOut()}>
                  Sign out
                </button>
              </p>
              {error && <p role="alert">{error}</p>}
              <button className={css.action} disabled={busy || !valid} onClick={publish}>
                {busy ? "Publishing…" : draft.revision ? "Publish changes" : "Publish website"}
              </button>
            </>
          ) : (
            <>
              <p>Verify your email to manage your invitation and see replies.</p>
              <Login />
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function Editor({ id, theme }: { id?: string; theme?: string }) {
  const [draft, setDraft] = useState<Draft>();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"publish" | "preview">();
  const [tab, setTab] = useState<Tab>("Details");
  const [busy, setBusy] = useState(false);
  const [narrow, setNarrow] = useState(true);
  const form = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const lastSave = useRef(0);

  useEffect(() => {
    let active = true;
    async function start() {
      const key = themeList.find((item) => item === theme) || "udaipur";
      if (!id) {
        setDraft({
          id: crypto.randomUUID(),
          revision: null,
          slug: "",
          invitation: emptyInvitation(key),
        });
        return;
      }
      if (!idSchema.safeParse(id).success) throw new Error("Invalid invitation.");
      const local = await readDraft(id).catch(() => undefined);
      const source = local || (await ownerRequest<Draft>("/" + id));
      if (active) {
        setDraft(source);
        setStatus(local ? "Saved on this device" : "Loaded from your account");
      }
    }
    start().catch((error) => {
      if (active) setError(error.message);
    });
    return () => {
      active = false;
    };
  }, [id, theme]);
  function update(next: Draft) {
    setDraft(next);
    setStatus("Saving…");
    const save = ++lastSave.current;
    if (!id && !window.location.search.includes("id="))
      window.history.replaceState(null, "", "/weddings/create?id=" + next.id);
    saveDraft(next)
      .then(() => {
        if (lastSave.current === save) setStatus("Saved on this device");
      })
      .catch(() => {
        setStatus("Couldn’t save. Keep this tab open.");
      });
  }
  function go(next: Tab) {
    setTab(next);
    setError("");
    form.current?.scrollTo(0, 0);
    const preview = view.current;
    if (preview) {
      if (next === "Events")
        preview.querySelector('[data-part="events"]')?.scrollIntoView({ block: "start" });
      else preview.scrollTo(0, 0);
    }
  }
  function review() {
    if (!draft) return;
    const result = invitationSchema.safeParse(draft.invitation);
    if (result.success) {
      setError("");
      setModal("publish");
      return;
    }
    const field = result.error.issues[0].path[0];
    const events = field === "ceremony" || field === "events";
    go(events ? "Events" : "Details");
    setError(
      events
        ? "Add a name, valid date, time and full venue for every event."
        : "Add both partners’ names to publish.",
    );
  }
  if (!draft)
    return (
      <main className={css.loading}>
        {error || "Opening your invitation…"}{" "}
        <Link className={css.link} href="/weddings/dashboard">
          My invitations
        </Link>
      </main>
    );
  const data = draft.invitation;
  const index = tabs.indexOf(tab);
  function change(patch: Partial<Invitation>) {
    if (!draft) return;
    setError("");
    update({ ...draft, invitation: { ...draft.invitation, ...patch } });
  }
  return (
    <main className={css.workspace}>
      <header className={css.tools}>
        <Link aria-label="My invitations" href="/weddings/dashboard">
          <ArrowLeft size={18} />
          <span>My invitations</span>
        </Link>
        <div>
          <h1>Wedding website</h1>
          <p role="status">{status || "Saves on this device"}</p>
        </div>
        <button className={css.secondary} onClick={() => setModal("preview")}>
          <Eye size={16} /> Preview
        </button>
        <button className={css.action} disabled={busy} onClick={review}>
          Publish
        </button>
      </header>
      <div className={css.side}>
        <nav aria-label="Invitation editor">
          {tabs.map((item) => (
            <button key={item} disabled={busy} aria-pressed={item === tab} onClick={() => go(item)}>
              {item}
            </button>
          ))}
        </nav>
        <div className={css.panel} ref={form}>
          {error && <p role="alert">{error}</p>}
          <Fields tab={tab} change={change} data={data} busy={busy} setBusy={setBusy} />
        </div>
        <div className={css.next}>
          <button
            className={css.link}
            disabled={busy || !index}
            onClick={() => go(tabs[index - 1])}
          >
            <ArrowLeft size={16} />
            Back
          </button>
          <button
            className={css.action}
            disabled={busy}
            onClick={() => (index === tabs.length - 1 ? setModal("preview") : go(tabs[index + 1]))}
          >
            {tabs[index + 1] || "Preview"} <ArrowRight size={16} />
          </button>
        </div>
      </div>
      <div className={css.stage}>
        <div>
          Live preview
          <button aria-label="Phone preview" aria-pressed={narrow} onClick={() => setNarrow(true)}>
            <Smartphone size={18} />
          </button>
          <button aria-label="Wide preview" aria-pressed={!narrow} onClick={() => setNarrow(false)}>
            <Monitor size={18} />
          </button>
        </div>
        <div className={css.device} data-narrow={narrow} ref={view}>
          <InvitationPage data={data} />
        </div>
      </div>
      {modal === "publish" && (
        <Publish draft={draft} update={update} close={() => setModal(undefined)} />
      )}
      <Dialog.Root
        open={modal === "preview"}
        onOpenChange={(open) => {
          if (!open) setModal(undefined);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className={css.overlay} />
          <Dialog.Content className={css.fullPreview} aria-describedby={undefined}>
            <header className={css.previewBar}>
              <Dialog.Close>
                <ArrowLeft size={16} /> Edit
              </Dialog.Close>
              <Dialog.Title>Guest preview</Dialog.Title>
              <button
                className={css.action}
                disabled={busy}
                onClick={() => {
                  setModal(undefined);
                  review();
                }}
              >
                Publish
              </button>
            </header>
            <InvitationPage data={data} open={false} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
}
