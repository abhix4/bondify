"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useForm } from "react-hook-form";
import { Provider, useAtomValue, useSetAtom } from "jotai";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Eye,
  Image as Photo,
  LoaderCircle,
  Palette,
  Phone,
  ShieldCheck,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  CustomAtom,
  EditorLayoutsAtom,
  EditorSceneAtom,
  LayoutEditingAtom,
  SelectedLayerAtom,
  TemplateAtom,
  UserAtom,
  UserImagesAtom,
} from "@/atoms/user";
import Signature from "@/components/signature";
import BiodataPdfImport from "@/components/biodata-pdf-import";
import EditorLayers from "@/components/editor-layers";
import ImageLayout, { PortraitButton } from "@/components/images";
import DocumentSettings from "@/components/personalize";
import Templates from "@/components/templates";
import Section from "@/components/section";
import styles from "@/components/editor-workspace.module.css";
import { useBiodataDraft } from "@/hooks/use-biodata-draft";
import { useIsMobile } from "@/hooks/use-mobile";
import { templates } from "@/lib/templates";
import { fieldKey, mergeBiodataFields } from "@/lib/biodata-import";
import { buildScene } from "@/lib/editor-scene";
import { exampleFor } from "@/lib/example-biodata";

const BiodataEditor = dynamic(() => import("@/components/biodata-editor"), {
  ssr: false,
  loading: () => (
    <div className="text-muted-foreground grid h-full place-content-center text-sm" role="status">
      Preparing preview…
    </div>
  ),
});

const detailSections = [
  { id: "personalDetails", label: "Personal", title: "Personal details", icon: UserRound },
  { id: "familyDetails", label: "Family", title: "Family details", icon: UsersRound },
  { id: "contactDetails", label: "Contact", title: "Contact details", icon: Phone },
] as const;
const steps = [
  ...detailSections,
  { id: "photos", label: "Photos", title: "Your photos", icon: Photo },
  { id: "templates", label: "Design", title: "Choose a design", icon: Palette },
] as const;
type Step = (typeof steps)[number]["id"];
const rows = (...labels: string[]) =>
  labels.map((label, index) => ({ label, editorId: String(index), value: "" }));
const defaults: BiodataForm = {
  personalDetails: rows(
    "Full Name",
    "Date of Birth",
    "Height",
    "Education",
    "Occupation",
    "Current City",
  ),
  familyDetails: rows(
    "Father Name",
    "Father Occupation",
    "Mother Name",
    "Mother Occupation",
    "Siblings",
  ),
  contactDetails: rows("Phone Number", "Resident Address", "Permanent Address"),
};

export default function CreateBiodata() {
  return (
    <Provider>
      <Workspace />
    </Provider>
  );
}

function Workspace() {
  const [step, setStep] = useState<Step>("personalDetails");
  const current = steps.findIndex((item) => item.id === step);
  const next = steps[current + 1];
  const previous = steps[current - 1];
  const details = step !== "templates" && step !== "photos";
  const sidebarScroll = useRef<HTMLDivElement>(null);
  const previewOpener = useRef<HTMLElement | null>(null);
  const closingPreview = useRef(false);
  const pendingFocus = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [entryApplied, setEntryApplied] = useState(false);
  const [withSamplePhoto, setWithSamplePhoto] = useState(false);
  const [hideExample, setHideExample] = useState(false);
  const isMobile = useIsMobile(1080);
  const editing = useAtomValue(LayoutEditingAtom);
  const setEditing = useSetAtom(LayoutEditingAtom);
  const data = useAtomValue(UserAtom);
  const photos = useAtomValue(UserImagesAtom).url;
  const settings = useAtomValue(CustomAtom);
  const scene = useAtomValue(EditorSceneAtom);
  const layouts = useAtomValue(EditorLayoutsAtom);
  const selectedDesign = useAtomValue(TemplateAtom).name;
  const setTemplate = useSetAtom(TemplateAtom);
  const selectLayer = useSetAtom(SelectedLayerAtom);
  const { control, register, watch, getValues, reset } = useForm<BiodataForm>({
    defaultValues: defaults,
  });
  const draftStatus = useBiodataDraft(reset, getValues, watch);

  useEffect(() => {
    const params = new URL(window.location.href).searchParams;
    const template = templates.find(({ name }) => name === params.get("template"));
    if (template) {
      setTemplate({ name: template.name });
      selectLayer(null);
    }
    setWithSamplePhoto(params.get("sample") === "photo");
    if (params.get("view") === "templates") setStep("templates");
    if (params.get("import") === "pdf") setImportOpen(true);
    setEntryApplied(true);
  }, [setTemplate, selectLayer]);

  // Retain the deep link across route remounts until the user changes that choice.
  useEffect(() => {
    if (!entryApplied) return;
    const url = new URL(window.location.href);
    const params = url.searchParams;
    if (params.get("template") !== selectedDesign) params.delete("template");
    if (step !== "templates") params.delete("view");
    if (!importOpen) params.delete("import");
    if (url.href !== window.location.href)
      window.history.replaceState(window.history.state, "", url);
  }, [entryApplied, selectedDesign, step, importOpen]);

  useEffect(() => {
    if (isMobile && !expanded) setEditing(false);
  }, [isMobile, expanded, setEditing]);

  const hasContent =
    photos.length > 0 ||
    Object.values(data)
      .flat()
      .some((row) => row.value.trim()) ||
    !!(settings.headerText || settings.footerText || settings.imageUrl) ||
    Object.values(layouts).some((layout) => Object.keys(layout.present).length > 0);
  // The example never enters the form, layout history, draft or personal PDF.
  const canShowExample = !hasContent && !editing;
  const example = canShowExample && !hideExample;
  const sampleProfile = exampleFor(selectedDesign, withSamplePhoto);
  const preview = example
    ? buildScene(sampleProfile.data, settings, selectedDesign, sampleProfile.photos)
    : scene;

  const focusTarget = () => {
    const target = pendingFocus.current;
    if (!target) return;
    const element = target === "heading" ? heading.current : document.getElementById(target);
    element?.focus({ preventScroll: true });
    if (target !== "heading") element?.scrollIntoView({ block: "nearest" });
    pendingFocus.current = null;
  };
  useEffect(() => {
    sidebarScroll.current?.scrollTo({ top: 0 });
    if (!closingPreview.current) focusTarget();
  }, [step]);

  function expandPreview() {
    previewOpener.current =
      document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
    toast.dismiss("imported-fields");
    setExpanded(true);
  }

  function go(id: Step, target = "heading") {
    pendingFocus.current = target;
    if (expanded) {
      closingPreview.current = true;
      setExpanded(false);
    }
    if (step === id && !expanded) focusTarget();
    setStep(id);
  }
  function followNode(id: string) {
    if (id === "profile-photo" || /^(photograph|additional-photo):/.test(id)) {
      go("photos");
      return;
    }
    const [group, rowId] = id.split(":");
    const section = detailSections.find((item) => item.id === group);
    if (!section) return;
    const sampleRow = example ? sampleProfile.data[section.id][Number(rowId)] : null;
    const index = getValues(section.id).findIndex((row, i) =>
      sampleRow
        ? fieldKey(row.label) === fieldKey(sampleRow.label)
        : (row.editorId ?? String(i)) === rowId,
    );
    go(section.id, index < 0 ? "heading" : `${section.id}-value-${index}`);
  }

  const downloadPdf = async (sample = false) => {
    if (downloading) return;
    setDownloading(true);
    try {
      const { downloadBiodata } = await import("@/lib/export-biodata");
      await downloadBiodata(
        sample ? preview : scene,
        sample ? "sample-biodata.pdf" : "biodata.pdf",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to export PDF. Please try again.",
      );
    } finally {
      setDownloading(false);
    }
  };

  const download = (
    <button
      type="button"
      disabled={downloading}
      className={`app-button ${styles.primaryButton}`}
      aria-busy={downloading}
      onClick={example ? undefined : () => downloadPdf()}
    >
      {downloading ? <LoaderCircle size={16} className="animate-spin" /> : <Download size={16} />}
      <span>{downloading ? "Preparing…" : "Download PDF"}</span>
    </button>
  );
  const downloadButton = !example ? (
    download
  ) : (
    <Dialog.Root>
      <Dialog.Trigger asChild>{download}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={`ui-backdrop ${styles.downloadShade}`} />
        <Dialog.Content className={`ui-dialog ${styles.downloadDialog}`}>
          <Dialog.Title>Download PDF</Dialog.Title>
          <Dialog.Description>
            Your biodata is still blank. You can download a blank form or a sample with fictional
            details.
          </Dialog.Description>
          <Dialog.Close
            className={`app-button ${styles.downloadOption}`}
            onClick={() => {
              setHideExample(true);
              void downloadPdf();
            }}
          >
            <Download size={16} />
            Download blank form
          </Dialog.Close>
          <Dialog.Close
            className={`app-button is-secondary ${styles.downloadOption}`}
            disabled={downloading}
            onClick={() => downloadPdf(true)}
          >
            <Download size={16} />
            Download sample PDF
          </Dialog.Close>
          <Dialog.Close
            aria-label="Close download options"
            className={`app-button is-icon is-quiet ${styles.iconButton}`}
          >
            <X size={18} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
  const draftLabel = {
    saved: "Saved on this device",
    conflict: "Saving paused",
    error: "Unsaved changes",
    saving: "Saving…",
    idle: "Saves on this device",
  }[draftStatus];

  const editor = (
    <BiodataEditor
      example={example}
      scene={preview}
      canShowExample={canShowExample}
      onToggleExample={() => setHideExample(!hideExample)}
      onFollow={followNode}
      onDesign={() => go("templates")}
      onEditStart={() => setHideExample(true)}
      onExpand={expanded ? undefined : expandPreview}
    />
  );

  return (
    <main className={styles.workspace}>
      <header className={styles.header}>
        <Signature />
        <h1 className="sr-only">Marriage biodata editor</h1>
        <div className={styles.headerActions}>
          <span className={styles.draftStatus} role="status">
            {draftStatus === "saved" ? <Check size={15} /> : <ShieldCheck size={16} />} {draftLabel}
          </span>
          <BiodataPdfImport
            open={importOpen}
            setOpen={setImportOpen}
            getValues={getValues}
            onImport={(fields) => {
              reset(mergeBiodataFields(getValues(), fields, () => crypto.randomUUID()));
              setHideExample(true);
              go(fields[0].section);
              toast.success(
                `Imported ${fields.length} ${fields.length === 1 ? "field" : "fields"}.`,
                { id: "imported-fields" },
              );
            }}
          />
          {downloadButton}
        </div>
      </header>
      {draftStatus === "conflict" && (
        <p role="status" className="bg-secondary shrink-0 border-b px-4 py-2 text-center text-xs">
          The saved draft changed in another tab. Download this version as a PDF before reloading.
        </p>
      )}
      {draftStatus === "error" && (
        <p role="status" className="bg-secondary shrink-0 border-b px-4 py-2 text-center text-xs">
          Draft could not be saved or restored. Check browser storage or remove large photos, then
          edit again to retry.
        </p>
      )}

      <div className={styles.body} data-editing={editing && !expanded && !isMobile}>
        <aside
          aria-label="Biodata settings"
          className={styles.settings}
          hidden={editing && !expanded && !isMobile}
        >
          <nav aria-label="Biodata sections" className={`ui-tools ${styles.toolNav}`}>
            {steps.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-current={step === id ? "step" : undefined}
                onClick={() => go(id)}
              >
                <span>
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                {label}
              </button>
            ))}
          </nav>
          <div ref={sidebarScroll} className={styles.panel}>
            <div key={step} className={`ui-enter ${styles.panelHeading}`}>
              <div>
                <p className={styles.stepCount}>
                  Step {current + 1} of {steps.length}
                </p>
                <h2 tabIndex={-1} ref={heading}>
                  {steps[current].title}
                </h2>
                {details && (
                  <p>
                    {settings.emptyFields === "omit"
                      ? "Leave any field blank to skip it in your PDF."
                      : "Your PDF will also show empty fields."}
                  </p>
                )}
              </div>
              {step === "personalDetails" && <PortraitButton onManage={() => go("photos")} />}
            </div>
            <form
              hidden={!details}
              onSubmit={(event) => event.preventDefault()}
              aria-label={steps[current].title}
            >
              {detailSections.map(({ id }) => (
                <div key={id} className="ui-enter" hidden={step !== id}>
                  <Section
                    exampleRows={sampleProfile.data[id]}
                    name={id}
                    control={control}
                    register={register}
                    onEdit={() => setHideExample(true)}
                  />
                </div>
              ))}
            </form>
            {step === "photos" && <ImageLayout />}
            {step === "templates" && (
              <>
                <DocumentSettings />
                <Templates showSample={example} withSamplePhoto={withSamplePhoto} />
              </>
            )}
            {isMobile && (
              <span className={styles.mobileSave} role="status">
                <ShieldCheck size={14} />
                {draftLabel}
              </span>
            )}
          </div>
          <div className={styles.panelDock}>
            {previous && (!isMobile || !next) && (
              <button
                className={`app-button is-quiet ${styles.backButton}`}
                onClick={() => go(previous.id)}
              >
                <ArrowLeft size={16} /> Back
              </button>
            )}
            {isMobile && next && (
              <button
                type="button"
                className={`app-button is-secondary ${styles.previewButton}`}
                aria-label="Preview biodata"
                onClick={expandPreview}
              >
                <Eye size={17} /> Preview
              </button>
            )}
            {next ? (
              <button
                type="button"
                className={`app-button ${styles.nextStep}`}
                onClick={() => go(next.id)}
              >
                Next: {next.label} <ArrowRight size={17} />
              </button>
            ) : (
              <button className={`app-button ${styles.nextStep}`} onClick={expandPreview}>
                Review biodata <ArrowRight size={17} />
              </button>
            )}
          </div>
        </aside>
        {!isMobile && !expanded && (
          <>
            {editing && (
              <aside className={styles.layers}>
                <h2>Layers</h2>
                <EditorLayers />
              </aside>
            )}
            <section className={styles.canvasFrame} aria-label="Design workspace">
              {editor}
            </section>
          </>
        )}
      </div>
      <Dialog.Root
        open={expanded}
        onOpenChange={(open) => {
          setExpanded(open);
          if (!open) setEditing(false);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className={`ui-backdrop ${styles.backdrop}`} />
          <Dialog.Content
            className={`${styles.workspace} ${styles.fullPreview}`}
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              closingPreview.current = false;
              if (pendingFocus.current) focusTarget();
              else if (previewOpener.current?.isConnected)
                previewOpener.current.focus({ preventScroll: true });
              else
                document
                  .querySelector<HTMLButtonElement>(
                    '[aria-label="Preview biodata"], [aria-label="Expand preview"]',
                  )
                  ?.focus();
            }}
          >
            <div className={styles.previewHeader}>
              <Dialog.Title>{example ? "Sample preview" : "Your biodata"}</Dialog.Title>
              {downloadButton}
              <Dialog.Close
                aria-label="Close canvas"
                className={`app-button is-icon is-quiet ${styles.iconButton}`}
              >
                <X size={19} />
              </Dialog.Close>
            </div>
            <div className={`ui-enter ${styles.fullBody}`}>
              {editing && !isMobile && (
                <aside className={styles.layers}>
                  <h2>Layers</h2>
                  <EditorLayers />
                </aside>
              )}
              {editor}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
}
