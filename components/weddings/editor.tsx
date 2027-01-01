"use client";
import { active as hasAccess, type Order } from "@/lib/store/model";
import { store } from "../store/client";
import { Price, useShop } from "@/components/store/shop";
import { readDetails, withDetails } from "@/lib/weddings/try-on";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { DialogPanel } from "@/components/ui/dialog-panel";
import { ArrowLeft } from "lucide-react";
import {
  emptyInvitation,
  guestView,
  idSchema,
  invitationSchema,
  slugSchema,
  suggestedSlug,
  themeList,
  type Draft,
  type Website,
} from "@/lib/weddings/model";
import { readDraft, removeDraft, saveDraft } from "@/lib/weddings/local";
import { Login, ownerRequest, signOut, useAccount } from "./account";
import Workspace from "./workspace";
import type { Tab } from "./fields";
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
  const { unlock } = useShop();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [address, setAddress] = useState(draft.slug || suggestedSlug(draft.invitation));
  const valid = slugSchema.safeParse(address).success;
  async function publish() {
    setBusy(true);
    setError("");
    try {
      const grant = await unlock({
        key: "website:" + draft.invitation.theme,
        site: draft.id,
        slug: address,
      });
      if (!grant) {
        setBusy(false);
        return;
      }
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
      open={!busy}
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <DialogPanel
        className={css.dialog}
        busy={busy}
        title="Publish your invitation"
        description="Anyone with the link can see your invitation and photos. We’ll ask search engines to leave it out of results."
      >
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
            <button
              className={`app-button ${css.action}`}
              disabled={busy || !valid}
              onClick={publish}
            >
              {busy ? "Publishing…" : draft.revision ? "Publish changes" : "Publish website"}
              <Price compact sku={"website:" + draft.invitation.theme} />
            </button>
          </>
        ) : (
          <>
            <p>Verify your email to manage your invitation and see replies.</p>
            <Login />
          </>
        )}
      </DialogPanel>
    </Dialog.Root>
  );
}

export default function Editor({ id, theme }: { id?: string; theme?: string }) {
  const [draft, setDraft] = useState<Draft>();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"publish" | "preview">();
  const [issue, setIssue] = useState<{ tab: Tab; message: string }>();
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
          invitation: withDetails(
            emptyInvitation(key),
            new URLSearchParams(window.location.search).get("personal") === "1"
              ? readDetails()
              : null,
          ),
        });
        return;
      }
      if (!idSchema.safeParse(id).success) throw new Error("Invalid invitation.");
      const local = await readDraft(id).catch(() => undefined);
      // A paid site can be recovered on a new device before its first publication.
      let source = local;
      if (!source) {
        try {
          source = await ownerRequest<Draft>("/" + id);
        } catch (error) {
          if (!theme || key !== theme) throw error;
          const { orders } = await store<{ orders: Order[] }>("history");
          if (
            !orders.some(
              (o) =>
                o.site === id && o.sku === "website:" + theme && !o.delivered_at && hasAccess(o),
            )
          )
            throw error;
          source = { id, slug: "", revision: null, invitation: emptyInvitation(key) };
        }
      }
      if (active) {
        setDraft(source);
        setStatus(
          local
            ? "Saved on this device"
            : source.revision
              ? "Loaded from your account"
              : "Purchase restored. Re-enter details or open the original device.",
        );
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
  function review() {
    if (!draft) return;
    const result = invitationSchema.safeParse(draft.invitation);
    if (result.success) {
      setIssue(undefined);
      setModal("publish");
      return;
    }
    const field = result.error.issues[0].path[0];
    const events = field === "ceremony" || field === "events";
    setIssue({
      tab: events ? "Events" : field === "photos" ? "Photos" : "Details",
      message: events
        ? "Add a name, valid date, time and full venue for every event."
        : field === "photos"
          ? "Use up to seven photos."
          : "Add both partners’ names to publish.",
    });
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
  return (
    <>
      <Workspace
        data={data}
        save={(invitation) => {
          setIssue(undefined);
          update({ ...draft, invitation });
        }}
        status={status}
        issue={issue}
        disabled={!!modal}
        preview={() => setModal("preview")}
        publish={review}
      />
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
          <Dialog.Overlay className={`ui-backdrop ${css.overlay}`} />
          <Dialog.Content
            className={`ui-enter ${css.fullPreview}`}
            aria-describedby={undefined}
            onEscapeKeyDown={(event) => {
              // Radix captures Escape before the browser handles the nested photo viewer.
              const viewer =
                event.target instanceof Element && event.target.closest("dialog[open]");
              if (viewer instanceof HTMLDialogElement) {
                event.preventDefault();
                viewer.close();
              }
            }}
          >
            <header className={css.previewBar}>
              <Dialog.Close className="app-button is-small is-quiet">
                <ArrowLeft size={16} /> Edit
              </Dialog.Close>
              <Dialog.Title>Guest preview</Dialog.Title>
              <button
                className={`app-button ${css.action}`}
                onClick={() => {
                  setModal(undefined);
                  review();
                }}
              >
                Publish
              </button>
            </header>
            <InvitationPage data={guestView(data)} open={false} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
