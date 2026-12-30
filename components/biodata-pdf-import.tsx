"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { FileText, FileUp, LoaderCircle } from "lucide-react";
import { Button } from "./ui/button";
import { DialogPanel } from "@/components/ui/dialog-panel";
import * as Dialog from "@radix-ui/react-dialog";
import { fieldKey, type ImportField } from "@/lib/biodata-import";
import { useLocale } from "./locale-provider";

type ReviewedField = ImportField & { id: string; existing?: string };

export default function BiodataPdfImport({
  open,
  setOpen,
  getValues,
  onImport,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  getValues: () => BiodataForm;
  onImport: (fields: ImportField[]) => void;
}) {
  const { t } = useLocale();
  const sections = [
    { id: "personalDetails", label: t("steps.personal") },
    { id: "familyDetails", label: t("steps.family") },
    { id: "contactDetails", label: t("steps.contact") },
  ] as const;
  const [fields, setFields] = useState<ReviewedField[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const [filename, setFilename] = useState("");
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => () => request.current?.abort(), []);

  const resetImport = () => {
    request.current?.abort();
    request.current = null;
    dragDepth.current = 0;
    setDragging(false);
    setReading(false);
    setFilename("");
    setFields([]);
    setSelected(new Set());
    setError("");
    setMessage("");
  };

  const changeOpen = (next: boolean) => {
    if (!next) resetImport();
    setOpen(next);
  };

  const readFile = async (file: File) => {
    if (!(file.type === "application/pdf" || /\.pdf$/i.test(file.name))) {
      setError(t("import.choosePdf"));
      return;
    }

    resetImport();
    setFilename(file.name);
    const controller = new AbortController();
    request.current = controller;
    setMessage(t("import.opening"));
    setReading(true);

    try {
      const { readBiodataPdf } = await import("@/lib/read-biodata-pdf");
      controller.signal.throwIfAborted();
      const found = await readBiodataPdf(file, controller.signal, setMessage);
      if (controller.signal.aborted) return;
      const current = getValues();
      const reviewed = found.flatMap((field) => {
        const key = fieldKey(field.label);
        const existing = current[field.section]
          .find((row) => fieldKey(row.label) === key)
          ?.value.trim();
        if (existing === field.value) return [];
        return [{ ...field, id: `${field.section}:${key}`, existing }];
      });
      setFields(reviewed);
      setSelected(new Set(reviewed.filter((field) => !field.existing).map((field) => field.id)));
      if (!reviewed.length) {
        setError(
          found.length ? t("import.alreadyMatch") : t("import.noFields"),
        );
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        const detail = cause instanceof Error ? cause.message : "";
        setError(
          detail.startsWith("Choose a PDF") || detail.startsWith("This PDF")
            ? detail
            : t("import.couldNotRead"),
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setReading(false);
        setMessage("");
      }
    }
  };

  const ready = fields.filter((field) => selected.has(field.id) && field.value.trim());
  const newFields = fields.filter((field) => !field.existing && field.value.trim());
  const hasConflict = fields.some((field) => field.existing);

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (reading) return;
    const files = event.dataTransfer.files;
    if (files.length !== 1) {
      setError(t("import.chooseOne"));
      return;
    }
    void readFile(files[0]);
  };

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label={t("import.button")}
          title={t("import.button")}
          className="app-button is-secondary"
        >
          <FileUp size={15} /> <span className="hidden min-[370px]:inline">{t("import.button")}</span>
        </button>
      </Dialog.Trigger>
      <DialogPanel
        className="import-dialog"
        title={fields.length ? t("import.reviewTitle") : t("import.title")}
        description={fields.length ? t("import.reviewDescription") : t("import.description")}
        footer={
          !!fields.length && (
            <div>
              <p className="text-muted-foreground mb-2 text-[0.8125rem]" aria-live="polite">
                {t("import.ready", { ready: ready.length, total: fields.length })}
              </p>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => changeOpen(false)}>
                  {t("common.cancel")}
                </Button>
                <Button
                  type="button"
                  className="flex-1"
                  disabled={!ready.length}
                  onClick={() => {
                    onImport(
                      ready.map(({ section, label, value }) => ({
                        section,
                        label,
                        value: value.trim(),
                      })),
                    );
                    changeOpen(false);
                  }}
                >
                  {t("import.fill", {
                    count: ready.length,
                    label: ready.length === 1 ? t("create.field") : t("create.fields"),
                  })}
                </Button>
              </div>
            </div>
          )
        }
      >
        <div>
          <input
            ref={input}
            type="file"
            accept="application/pdf,.pdf"
            aria-label={t("import.uploadAria")}
            className="sr-only"
            tabIndex={-1}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void readFile(file);
            }}
          />

          {!filename && (
            <div
              className="pdf-drop"
              data-dragging={dragging}
              onDragEnter={(event) => {
                if (!event.dataTransfer.types.includes("Files")) return;
                event.preventDefault();
                dragDepth.current++;
                setDragging(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "copy";
              }}
              onDragLeave={() => {
                dragDepth.current = Math.max(0, dragDepth.current - 1);
                if (!dragDepth.current) setDragging(false);
              }}
              onDrop={onDrop}
            >
              <FileUp size={30} aria-hidden />
              <Button type="button" onClick={() => input.current?.click()}>
                {t("import.choose")}
              </Button>
              <p className="text-muted-foreground mt-2 hidden text-[0.8125rem] sm:block">
                {dragging ? t("images.orDrop") : t("import.dropHint")}
              </p>
              <p className="text-muted-foreground mt-4 text-[0.8125rem]">
                {t("import.limit")}
              </p>
            </div>
          )}

          {filename && (
            <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--vanilla)] p-2.5">
              <FileText size={17} className="text-muted-foreground shrink-0" />
              <span
                className="min-w-0 flex-1 text-sm font-medium [overflow-wrap:anywhere]"
                title={filename}
              >
                {filename}
              </span>
              {reading ? (
                <button
                  type="button"
                  onClick={resetImport}
                  className="shrink-0 rounded-full px-2 py-1.5 text-[0.8125rem] font-medium hover:bg-[var(--honey)]"
                >
                  {t("common.cancel")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  className="shrink-0 rounded-full px-2 py-1.5 text-[0.8125rem] font-medium hover:bg-[var(--honey)]"
                >
                  {t("import.changeFile")}
                </button>
              )}
            </div>
          )}

          {reading && (
            <div
              role="status"
              className="border-secondary text-foreground mt-5 flex items-center gap-3 rounded-xl border bg-[var(--vanilla)] px-3 py-4 text-sm"
            >
              <LoaderCircle size={18} className="text-primary shrink-0 animate-spin" />
              {message}
            </div>
          )}
          {error && (
            <p
              role="status"
              className="text-foreground mt-3 rounded-xl border border-[var(--border)] bg-[var(--vanilla)] px-3 py-2.5 text-sm"
            >
              {error}
            </p>
          )}
          {!filename && (
            <p className="text-muted-foreground mt-3 text-[0.8125rem] leading-5">
              {t("import.privacy")}
            </p>
          )}

          {fields.length > 0 && (
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{t("import.reviewFields")}</h3>
                <div className="flex gap-1">
                  <button
                    type="button"
                    className="text-foreground hover:bg-secondary px-2 py-1.5 text-[0.8125rem] font-medium"
                    onClick={() => setSelected(new Set(newFields.map((field) => field.id)))}
                    disabled={!newFields.length}
                  >
                    {t("import.selectNew")}
                  </button>
                  <button
                    type="button"
                    className="text-foreground hover:bg-secondary px-2 py-1.5 text-[0.8125rem] font-medium disabled:opacity-40"
                    onClick={() => setSelected(new Set())}
                    disabled={!selected.size}
                  >
                    {t("import.clearSelection")}
                  </button>
                </div>
              </div>
              {hasConflict && (
                <p className="border-primary text-foreground rounded-xl border-l-2 bg-[var(--vanilla)] px-3 py-2 text-[0.8125rem] leading-5">
                  {t("import.existingNote")}
                </p>
              )}
              {sections.map((section) => {
                const rows = fields.filter((field) => field.section === section.id);
                if (!rows.length) return null;
                return (
                  <fieldset key={section.id}>
                    <legend className="text-foreground mb-2 text-[0.8125rem] font-semibold">
                      {section.label}
                    </legend>
                    <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--vanilla)]">
                      {rows.map((field) => (
                        <div
                          key={field.id}
                          className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 px-3 py-2.5"
                        >
                          <input
                            type="checkbox"
                            id={`import-${field.id}`}
                            className="accent-primary size-5"
                            checked={selected.has(field.id)}
                            onChange={(event) => {
                              const checked = event.currentTarget.checked;
                              setSelected((previous) => {
                                const next = new Set(previous);
                                if (checked) next.add(field.id);
                                else next.delete(field.id);
                                return next;
                              });
                            }}
                          />
                          <label
                            htmlFor={`import-${field.id}`}
                            className="cursor-pointer text-sm font-medium"
                          >
                            {field.label}
                          </label>
                          <div className="col-start-2 min-w-0 space-y-1.5">
                            <textarea
                              aria-label={t("import.reviewField")}
                              rows={1}
                              value={field.value}
                              className="text-foreground focus-visible:border-primary focus-visible:ring-primary block field-sizing-content w-full min-w-0 resize-y rounded-xl border border-[var(--border)] px-2 py-1.5 text-base leading-5 focus-visible:ring-1 focus-visible:outline-none sm:text-sm"
                              onChange={(event) => {
                                const value = event.currentTarget.value;
                                setFields((previous) =>
                                  previous.map((item) =>
                                    item.id === field.id ? { ...item, value } : item,
                                  ),
                                );
                              }}
                            />
                            {field.existing && (
                              <p className="text-muted-foreground text-[0.8125rem] break-words">
                                {t("import.replaces", { value: field.existing })}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
            </div>
          )}
        </div>
      </DialogPanel>
    </Dialog.Root>
  );
}
