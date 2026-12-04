"use client";
import { EditorSceneAtom, LayoutEditingAtom, UserAtom } from "@/atoms/user";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import styles from "@/components/editor-workspace.module.css";
import {
  ArrowLeft,
  Download,
  Eye,
  ImagePlus,
  LoaderCircle,
  Layers,
  Palette,
  X,
} from "lucide-react";

import { useAtomValue, useSetAtom } from "jotai";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import ImageSelector from "@/components/personalize";
import Templates from "@/components/templates";
import Section from "@/components/section";
import dynamic from "next/dynamic";
import { useBiodataDraft } from "@/hooks/use-biodata-draft";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import EditorLayers from "@/components/editor-layers";
import ImageLayout from "@/components/images";
import BiodataPdfImport from "@/components/biodata-pdf-import";
import { mergeBiodataFields } from "@/lib/biodata-import";
const BiodataEditor = dynamic(() => import("@/components/biodata-editor"), {
  ssr: false,
});

const detailSections = [
  { name: "personalDetails", label: "Personal", title: "Personal details" },
  { name: "familyDetails", label: "Family", title: "Family details" },
  { name: "contactDetails", label: "Contact", title: "Contact details" },
] as const;

export default function CreateBiodata() {
  const [sectionIndex, setSectionIndex] = useState(0);
  const sidebarScroll = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [requestedPanel, setPanel] = useState<"details" | "templates" | "photos" | "layers">(
    "details",
  );
  const setUserData = useSetAtom(UserAtom);
  const scene = useAtomValue(EditorSceneAtom);
  const isMobile = useIsMobile();
  const editingLayout = useAtomValue(LayoutEditingAtom);
  const setEditingLayout = useSetAtom(LayoutEditingAtom);
  const panel = requestedPanel === "layers" && !editingLayout ? "details" : requestedPanel;

  useEffect(() => {
    if (!editingLayout && requestedPanel === "layers") setPanel("details");
  }, [editingLayout, requestedPanel]);

  useEffect(() => {
    sidebarScroll.current?.scrollTo({ top: 0 });
  }, [panel, sectionIndex]);

  const { control, register, handleSubmit, watch, getValues, reset } = useForm<BiodataForm>({
    defaultValues: {
      personalDetails: [
        { label: "Full Name", value: "" },
        { label: "Date of Birth", value: "" },
        { label: "Place of Birth", value: "" },
        { label: "Rashi", value: "" },
        { label: "Nakshatra", value: "" },
        { label: "Complexion", value: "" },
        { label: "Height", value: "" },
        { label: "Weight", value: "" },
      ].map((row, index) => ({ ...row, editorId: String(index) })),
      familyDetails: [
        { label: "Father Name", value: "" },
        { label: "Father Occupation", value: "" },
        { label: "Mother Name", value: "" },
        { label: "Mother Occupation", value: "" },
        { label: "Siblings", value: "" },
      ].map((row, index) => ({ ...row, editorId: String(index) })),
      contactDetails: [
        { label: "Phone Number", value: "" },
        { label: "Resident Address", value: "" },
        { label: "Permanent Address", value: "" },
      ].map((row, index) => ({ ...row, editorId: String(index) })),
    },
  });

  const draftStatus = useBiodataDraft(reset, getValues, watch);

  const downloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const { exportBiodata } = await import("@/lib/export-biodata");
      const blob = await exportBiodata(scene);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "biodata.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to export PDF. Please try again.",
      );
    } finally {
      setDownloading(false);
    }
  };

  const onSubmit = (data: BiodataForm) => setUserData(data);

  return (
    <main className="flex h-dvh w-full flex-col overflow-hidden bg-white text-neutral-900">
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-neutral-200 bg-white px-3 sm:gap-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-1 sm:gap-3">
          <Link
            href="/"
            aria-label="Back to Bondify"
            className="flex h-9 items-center gap-2 rounded-none px-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Bondify</span>
          </Link>
          <div aria-hidden="true" className="hidden h-5 w-px bg-neutral-200 sm:block" />
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold">
              <span className="sm:hidden">Biodata</span>
              <span className="hidden sm:inline">Marriage biodata</span>
            </h1>
            <p role="status" className="truncate text-[11px] text-neutral-600">
              {draftStatus === "saving"
                ? "Saving draft…"
                : draftStatus === "saved"
                  ? "Draft saved on this device"
                  : ""}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <BiodataPdfImport
            getValues={getValues}
            onImport={(fields) => {
              reset(mergeBiodataFields(getValues(), fields, () => crypto.randomUUID()));
              toast.success(
                `Imported ${fields.length} ${fields.length === 1 ? "field" : "fields"}.`,
              );
            }}
          />
          <Button
            onClick={downloadPdf}
            disabled={downloading}
            className="h-9 shrink-0 gap-2 rounded-none border border-yellow-400 bg-yellow-300 px-2.5 text-xs text-neutral-950 shadow-none hover:bg-yellow-400 sm:px-3 sm:text-sm"
          >
            {downloading ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Download size={15} />
            )}
            <span>{downloading ? "Preparing…" : "Download PDF"}</span>
          </Button>
        </div>
      </header>

      {draftStatus === "error" && (
        <p
          role="status"
          className="shrink-0 border-b border-yellow-200 bg-yellow-50 px-4 py-2 text-xs"
        >
          Draft could not be saved or restored. Check browser storage or remove large photos, then
          edit again to retry.
        </p>
      )}
      <div className="flex min-h-0 flex-1">
        <aside
          aria-label="Biodata settings"
          className="flex w-full min-w-0 shrink-0 flex-col md:w-[300px] md:border-r md:border-neutral-200 xl:w-[340px]"
        >
          {panel === "details" ? (
            <nav
              aria-label="Biodata sections"
              className="grid shrink-0 grid-cols-3 border-b border-neutral-200 px-3"
            >
              {detailSections.map(({ name, label }, index) => (
                <button
                  key={name}
                  type="button"
                  aria-current={sectionIndex === index ? "step" : undefined}
                  onClick={() => setSectionIndex(index)}
                  className={`h-12 border-b-2 px-1 text-sm font-medium ${sectionIndex === index ? "border-yellow-400 text-neutral-950" : "border-transparent text-neutral-600 hover:bg-neutral-100"}`}
                >
                  {label}
                </button>
              ))}
            </nav>
          ) : (
            <div className="flex min-h-12 shrink-0 items-center gap-2 border-b border-neutral-200 px-4">
              <button
                type="button"
                aria-label="Back to biodata details"
                onClick={() => setPanel("details")}
                className="p-2 text-neutral-700 hover:bg-yellow-50"
              >
                <ArrowLeft size={16} />
              </button>
              <h2 className="text-sm font-semibold">
                {panel === "templates" ? "Templates" : panel === "photos" ? "Photos" : "Layers"}
              </h2>
            </div>
          )}

          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div
              ref={sidebarScroll}
              className={`${styles.panel} min-h-0 flex-1 overflow-y-auto overscroll-contain`}
            >
              <form
                hidden={panel !== "details"}
                onSubmit={handleSubmit(onSubmit)}
                aria-label={detailSections[sectionIndex].title}
                className="px-4 py-3"
              >
                {detailSections.map(({ name }, index) => (
                  <div key={name} hidden={sectionIndex !== index}>
                    <Section name={name} control={control} register={register} />
                  </div>
                ))}
              </form>
              <div hidden={panel !== "templates"}>
                <Templates />
                <ImageSelector />
              </div>
              {panel === "photos" && <ImageLayout />}
              {panel === "layers" && <EditorLayers />}
            </div>

            {panel === "details" && (
              <div className="flex shrink-0 items-center gap-1 border-t border-neutral-200 bg-white px-3 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={() => setPanel("templates")}
                  className="flex min-h-9 items-center gap-1.5 px-2 text-xs font-medium hover:bg-yellow-50"
                >
                  <Palette size={14} /> Templates
                </button>
                <button
                  type="button"
                  onClick={() => setPanel("photos")}
                  className="flex min-h-9 items-center gap-1.5 px-2 text-xs font-medium hover:bg-yellow-50"
                >
                  <ImagePlus size={14} /> Photos
                </button>
                {!isMobile && editingLayout && (
                  <button
                    type="button"
                    onClick={() => setPanel("layers")}
                    className="ml-auto flex min-h-9 items-center gap-1.5 px-2 text-xs font-medium hover:bg-yellow-50"
                  >
                    <Layers size={14} /> Edit layers
                  </button>
                )}
                {isMobile && (
                  <Drawer
                    onOpenChange={(open) => {
                      if (!open) setEditingLayout(false);
                    }}
                  >
                    <DrawerTrigger
                      aria-label="Preview biodata"
                      className="ml-auto flex min-h-9 items-center gap-1.5 bg-yellow-100 px-2.5 text-xs font-medium hover:bg-yellow-200"
                    >
                      <Eye size={14} /> Preview
                    </DrawerTrigger>
                    <DrawerContent className="h-[94dvh] !max-h-[94dvh] rounded-none [&>div:first-child]:rounded-none">
                      <DrawerHeader className="relative shrink-0 px-12 py-3">
                        <DrawerTitle>Biodata canvas</DrawerTitle>
                        <DrawerDescription className="sr-only">
                          Preview your biodata or open the layout tools.
                        </DrawerDescription>
                        <DrawerClose
                          aria-label="Close canvas"
                          className="absolute top-2 right-3 rounded-none p-2 text-neutral-600 hover:bg-neutral-100"
                        >
                          <X size={18} />
                        </DrawerClose>
                      </DrawerHeader>
                      <div className="min-h-0 flex-1 overflow-hidden">
                        <BiodataEditor />
                      </div>
                    </DrawerContent>
                  </Drawer>
                )}
              </div>
            )}
          </div>
        </aside>
        {!isMobile && (
          <section className="min-h-0 min-w-0 flex-1" aria-label="Design workspace">
            <BiodataEditor />
          </section>
        )}
      </div>
    </main>
  );
}
