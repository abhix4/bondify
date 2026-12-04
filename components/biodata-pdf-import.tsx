"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { FileText, FileUp, LoaderCircle } from "lucide-react";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { fieldKey, type ImportField } from "@/lib/biodata-import";

type ReviewedField = ImportField & { id: string; existing?: string };

const sections = [
  { id: "personalDetails", label: "Personal" },
  { id: "familyDetails", label: "Family" },
  { id: "contactDetails", label: "Contact" },
] as const;

export default function BiodataPdfImport({
  getValues,
  onImport,
}: {
  getValues: () => BiodataForm;
  onImport: (fields: ImportField[]) => void;
}) {
  const [open, setOpen] = useState(false);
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
      setError("Choose a PDF file.");
      return;
    }

    resetImport();
    setFilename(file.name);
    const controller = new AbortController();
    request.current = controller;
    setMessage("Opening PDF…");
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
          found.length
            ? "These fields already match your form."
            : "No biodata fields found. Try a clearer copy with labeled fields.",
        );
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        const detail = cause instanceof Error ? cause.message : "";
        setError(
          detail.startsWith("Choose a PDF") || detail.startsWith("This PDF")
            ? detail
            : "Could not read this PDF. Try another copy.",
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
      setError("Choose one PDF at a time.");
      return;
    }
    void readFile(files[0]);
  };

  return (
    <Sheet open={open} onOpenChange={changeOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Import PDF"
          title="Import PDF"
          className="flex h-9 items-center gap-1.5 border border-neutral-200 px-2.5 text-xs font-medium text-neutral-800 hover:border-yellow-400 hover:bg-yellow-50 sm:text-sm"
        >
          <FileUp size={15} /> <span className="hidden min-[360px]:inline">Import PDF</span>
        </button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 rounded-none sm:max-w-lg">
        <SheetHeader className="shrink-0 border-b border-neutral-200 px-4 py-5 pr-12 sm:px-6">
          <SheetTitle>Import biodata PDF</SheetTitle>
          <SheetDescription>
            {fields.length
              ? "Check the extracted values before adding them to your biodata."
              : "Fill in your details from an existing biodata PDF."}
          </SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <input
            ref={input}
            type="file"
            accept="application/pdf,.pdf"
            aria-label="Upload biodata PDF"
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
              className={`border border-dashed px-4 py-8 text-center ${dragging ? "border-yellow-500 bg-yellow-50" : "border-neutral-300 bg-neutral-50"}`}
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
              <FileUp size={24} className="mx-auto mb-3 text-neutral-600" />
              <Button
                type="button"
                className="rounded-none border border-yellow-400 bg-yellow-300 text-neutral-950 shadow-none hover:bg-yellow-400"
                onClick={() => input.current?.click()}
              >
                Choose PDF
              </Button>
              <p className="mt-2 hidden text-xs text-neutral-600 sm:block">Or drop a PDF here</p>
              <p className="mt-4 text-xs text-neutral-500">Up to 10 pages and 20 MB</p>
            </div>
          )}

          {filename && (
            <div className="flex min-w-0 items-center gap-2.5 border border-neutral-200 bg-neutral-50 p-2.5">
              <FileText size={17} className="shrink-0 text-neutral-500" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium" title={filename}>
                {filename}
              </span>
              {reading ? (
                <button
                  type="button"
                  onClick={resetImport}
                  className="shrink-0 px-2 py-1.5 text-xs font-medium hover:bg-neutral-200"
                >
                  Cancel reading
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  className="shrink-0 px-2 py-1.5 text-xs font-medium hover:bg-neutral-200"
                >
                  Change file
                </button>
              )}
            </div>
          )}

          {reading && (
            <div
              role="status"
              className="mt-5 flex items-center gap-3 border border-yellow-200 bg-yellow-50 px-3 py-4 text-sm text-neutral-700"
            >
              <LoaderCircle size={18} className="shrink-0 animate-spin text-yellow-800" />
              {message}
            </div>
          )}
          {error && (
            <p
              role="status"
              className="mt-3 border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-700"
            >
              {error}
            </p>
          )}
          {!filename && (
            <p className="mt-3 text-xs leading-5 text-neutral-600">
              The file stays in your browser. For scanned pages, clear English text works best.
            </p>
          )}

          {fields.length > 0 && (
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Review fields</h3>
                <div className="flex gap-1">
                  <button
                    type="button"
                    className="px-2 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                    onClick={() => setSelected(new Set(newFields.map((field) => field.id)))}
                    disabled={!newFields.length}
                  >
                    Select new fields
                  </button>
                  <button
                    type="button"
                    className="px-2 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
                    onClick={() => setSelected(new Set())}
                    disabled={!selected.size}
                  >
                    Clear selection
                  </button>
                </div>
              </div>
              {hasConflict && (
                <p className="border-l-2 border-yellow-400 bg-yellow-50 px-3 py-2 text-xs leading-5 text-neutral-800">
                  Existing values are skipped by default. Check a field to replace its current
                  value.
                </p>
              )}
              {sections.map((section) => {
                const rows = fields.filter((field) => field.section === section.id);
                if (!rows.length) return null;
                return (
                  <fieldset key={section.id}>
                    <legend className="mb-2 text-xs font-semibold text-neutral-700">
                      {section.label}
                    </legend>
                    <div className="divide-y divide-neutral-200 border border-neutral-200">
                      {rows.map((field) => (
                        <div
                          key={field.id}
                          className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 px-3 py-2.5"
                        >
                          <input
                            type="checkbox"
                            id={`import-${field.id}`}
                            className="mt-0.5 size-4 accent-yellow-500"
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
                              aria-label={`Extracted ${field.label}`}
                              rows={1}
                              value={field.value}
                              className="block field-sizing-content w-full min-w-0 resize-y rounded-none border border-neutral-200 px-2 py-1.5 text-base leading-5 text-neutral-800 focus-visible:border-yellow-600 focus-visible:ring-1 focus-visible:ring-yellow-600 focus-visible:outline-none sm:text-sm"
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
                              <p className="text-xs break-words text-neutral-600">
                                Current: {field.existing}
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
        {!!fields.length && (
          <div className="shrink-0 border-t border-neutral-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
            <p className="mb-2 text-xs text-neutral-600" aria-live="polite">
              {ready.length} of {fields.length} fields ready to fill
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-none"
                onClick={() => changeOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="flex-1 rounded-none border border-yellow-400 bg-yellow-300 text-neutral-950 shadow-none hover:bg-yellow-400"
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
                Fill {ready.length} {ready.length === 1 ? "field" : "fields"}
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
