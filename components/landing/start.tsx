"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Download, Globe, FileText } from "lucide-react";
import { HeroTitle } from "./sunshine";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DRAFT_KEY, draftSettings, hasDraftContent, parseDraft } from "@/lib/biodata-draft";
import { buildScene } from "@/lib/editor-scene";

function FreshStart() {
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function download() {
    setBusy(true);
    setError("");
    try {
      const draft = parseDraft(snapshot!);
      if (!draft) throw new Error();
      const scene = buildScene(
        draft.data,
        draftSettings(draft),
        draft.template,
        draft.photos,
        draft.layouts[draft.template],
      );
      const { downloadBiodata } = await import("@/lib/export-biodata");
      await downloadBiodata(scene);
    } catch {
      setError("The download failed. You can keep this draft and try again in the editor.");
    } finally {
      setBusy(false);
    }
  }
  function clear() {
    try {
      if (!snapshot || localStorage.getItem(DRAFT_KEY) !== snapshot) {
        setError("The draft has changed. Close this window and check the latest version first.");
        return;
      }
      localStorage.removeItem(DRAFT_KEY);
      window.location.assign("/create");
    } catch {
      setError("Unable to clear the draft. Check your browser storage settings.");
    }
  }
  return (
    <Dialog.Root
      onOpenChange={(open) => {
        if (open) {
          setError("");
          try {
            setSnapshot(localStorage.getItem(DRAFT_KEY));
          } catch {
            setError("Your browser blocked access to the draft.");
          }
        } else setSnapshot(null);
      }}
    >
      <Dialog.Trigger type="button">Start fresh</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="preview-veil" />
        <Dialog.Content className="ui-dialog fresh-dialog">
          <Dialog.Title>Start a new biodata?</Dialog.Title>
          <Dialog.Description>
            This will delete the current draft and its photos from this browser. You can download a
            PDF first. Saved templates will stay.
          </Dialog.Description>
          <button
            className="text-action"
            type="button"
            disabled={busy || !snapshot}
            onClick={download}
          >
            <Download size={16} /> {busy ? "Preparing PDF…" : "Download current PDF"}
          </button>
          {error && <p role="alert">{error}</p>}
          <div>
            <Dialog.Close className="app-button is-secondary">Keep draft</Dialog.Close>
            <button
              className="app-button is-danger"
              type="button"
              disabled={busy || !snapshot}
              onClick={clear}
            >
              Delete &amp; start fresh
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function Start() {
  const [resume, setResume] = useState(false);
  useEffect(() => {
    function checkDraft() {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        const draft = raw ? parseDraft(raw) : null;
        setResume(!!draft && hasDraftContent(draft));
      } catch {
        setResume(false);
      }
    }
    checkDraft();
    window.addEventListener("pageshow", checkDraft);
    window.addEventListener("storage", checkDraft);
    return () => {
      window.removeEventListener("pageshow", checkDraft);
      window.removeEventListener("storage", checkDraft);
    };
  }, []);
  return (
    <section className="welcome sun-hero">
      <HeroTitle lead="From introductions" title="to invitations" />
      <p className="promise">
        Share your marriage biodata as a PDF or invite guests and collect RSVPs with a wedding
        website.
      </p>
      <div className="start-actions">
        <Link className="app-button is-large" href="/create">
          <FileText size={18} /> {resume ? "Continue biodata" : "Create biodata"}
        </Link>
        <Link className="app-button is-large is-secondary" href="/weddings/create">
          <Globe size={18} /> Create wedding website
        </Link>
      </div>
      {resume && (
        <div className="privacy-note">
          Biodata saved in this browser <span>·</span> <FreshStart />
        </div>
      )}
    </section>
  );
}
