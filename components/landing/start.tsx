"use client";

import { useShop } from "@/components/store/shop";
import { delivered } from "@/components/store/client";
import { DialogPanel } from "@/components/ui/dialog-panel";
import * as Dialog from "@radix-ui/react-dialog";
import { Clapperboard, Download, Globe, FileText } from "lucide-react";
import { HeroTitle } from "./sunshine";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DRAFT_KEY, draftSettings, hasDraftContent, parseDraft } from "@/lib/biodata-draft";
import { buildScene } from "@/lib/editor-scene";
import { useLocale } from "../locale-provider";

function FreshStart() {
  const { t } = useLocale();
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const { unlock } = useShop();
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
      const grant = await unlock({ key: "biodata:" + draft.template });
      if (!grant) return;
      await downloadBiodata(scene, undefined, grant.assets);
      delivered(grant.order);
    } catch {
      setError(t("home.downloadFailed"));
    } finally {
      setBusy(false);
    }
  }
  function clear() {
    try {
      if (!snapshot || localStorage.getItem(DRAFT_KEY) !== snapshot) {
        setError(t("home.draftChanged"));
        return;
      }
      localStorage.removeItem(DRAFT_KEY);
      window.location.assign("/create");
    } catch {
      setError(t("home.clearFailed"));
    }
  }
  return (
    <Dialog.Root
      modal={!busy}
      onOpenChange={(open) => {
        if (open) {
          setError("");
          try {
            setSnapshot(localStorage.getItem(DRAFT_KEY));
          } catch {
            setError(t("home.browserBlocked"));
          }
        } else setSnapshot(null);
      }}
    >
      <Dialog.Trigger type="button">{t("home.startFresh")}</Dialog.Trigger>
      <DialogPanel
        title={t("home.startNewTitle")}
        description={t("home.startNewDesc")}
        footer={
          <div className="dialog-actions">
            <Dialog.Close className="app-button is-secondary">{t("home.keepDraft")}</Dialog.Close>
            <button
              className="app-button is-danger"
              type="button"
              disabled={busy || !snapshot}
              onClick={clear}
            >
              {t("home.deleteStartFresh")}
            </button>
          </div>
        }
      >
        <button
          className="app-button is-secondary w-full"
          type="button"
          disabled={busy || !snapshot}
          onClick={download}
        >
          <Download size={16} /> {busy ? t("home.preparingPdf") : t("home.downloadCurrentPdf")}
        </button>
        {error && <p role="alert">{error}</p>}
      </DialogPanel>
    </Dialog.Root>
  );
}

export default function Start() {
  const { t } = useLocale();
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
      <HeroTitle lead={t("home.lead")} title={t("home.title")} />
      <p className="promise">{t("home.promise")}</p>
      <div className="start-actions">
        <Link className="app-button is-large" href="/create">
          <FileText size={18} /> {resume ? t("home.continueBiodata") : t("home.createBiodata")}
        </Link>
        <Link className="app-button is-large is-secondary" href="/weddings/create">
          <Globe size={18} /> {t("home.createWebsite")}
        </Link>
        <Link className="app-button is-large is-secondary" href="/videos">
          <Clapperboard size={18} /> {t("home.createVideo")}
        </Link>
      </div>
      {resume && (
        <div className="privacy-note">
          {t("home.savedInBrowser")} <span>·</span> <FreshStart />
        </div>
      )}
    </section>
  );
}
