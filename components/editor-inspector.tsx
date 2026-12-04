"use client";

import type { ReactNode } from "react";
import { toast } from "sonner";
import { readDraftImage } from "@/lib/draft-image";
import { ArrowDownToLine, ArrowUpToLine, Lock, X } from "lucide-react";
import { PAGE_HEIGHT, PAGE_WIDTH, type NodeEdit, type SceneNode } from "@/lib/editor-scene";
import { layerName } from "./editor-layers";

const inputClass =
  "w-full min-w-0 rounded-none border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-900";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-1 text-xs text-neutral-600">
      {label}
      {children}
    </label>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <Field label={label}>
      <input
        key={value}
        className={inputClass}
        type="number"
        min={min}
        max={max}
        step="any"
        defaultValue={Number(value.toFixed(1))}
        onBlur={(event) => {
          const n = event.currentTarget.valueAsNumber;
          if (!Number.isFinite(n)) {
            event.currentTarget.value = String(Number(value.toFixed(1)));
            return;
          }
          const next = Math.min(max, Math.max(min, n));
          event.currentTarget.value = String(next);
          if (next !== Number(value.toFixed(1))) onChange(next);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
      />
    </Field>
  );
}

export default function EditorInspector({
  node,
  onEdit,
  onClear,
  onRemove,
  onStack,
}: {
  node?: SceneNode;
  onEdit: (edit: NodeEdit) => void;
  onClear: () => void;
  onRemove?: () => void;
  onStack: (front: boolean) => void;
}) {
  return (
    <aside aria-label="Layer inspector" className="flex h-full min-h-0 flex-col bg-white">
      <div className="flex shrink-0 items-center border-b border-neutral-200 px-3">
        <h2 className="px-1 py-3 text-sm font-semibold">Properties</h2>
        {node && (
          <button
            type="button"
            aria-label="Deselect"
            onClick={onClear}
            className="ml-auto rounded-none p-1.5 hover:bg-neutral-100"
          >
            <X size={15} />
          </button>
        )}
      </div>
      <div className="min-h-0 overflow-y-auto overscroll-contain text-sm">
        {!node ? (
          <p className="p-4 text-xs leading-5 text-neutral-600">
            Select a layer or an item on the canvas to edit its properties.
          </p>
        ) : (
          <div key={node.id}>
            <div
              className="truncate border-b border-neutral-200 px-4 py-3 text-sm font-semibold"
              title={layerName(node)}
            >
              {layerName(node)}
            </div>
            {node.locked ? (
              <p className="flex items-start gap-2 p-4 text-xs text-neutral-600">
                <Lock size={14} className="shrink-0" /> Change this layer in the document settings.
              </p>
            ) : (
              <>
                {node.kind !== "rect" && (
                  <section className="border-b border-neutral-200 p-4">
                    {node.kind === "text" ? (
                      <Field label="Text">
                        <textarea
                          key={node.text}
                          className={inputClass}
                          rows={3}
                          defaultValue={node.text ?? ""}
                          onBlur={(event) => {
                            if (event.target.value !== node.text)
                              onEdit({ text: event.target.value });
                          }}
                        />
                      </Field>
                    ) : node.kind === "image" ? (
                      <Field label="Replace image">
                        <input
                          type="file"
                          accept="image/*"
                          className={inputClass}
                          onChange={async (event) => {
                            const file = event.currentTarget.files?.[0];
                            event.currentTarget.value = "";
                            if (!file) return;
                            try {
                              onEdit({ src: await readDraftImage(file) });
                            } catch {
                              toast.error("Could not read the image.");
                            }
                          }}
                        />
                      </Field>
                    ) : null}
                  </section>
                )}
                {node.kind === "text" && (
                  <section className="grid gap-3 border-b border-neutral-200 p-4">
                    <h3 className="text-xs font-semibold">Typography</h3>
                    <Field label="Typeface">
                      <select
                        className={inputClass}
                        value={node.fontFamily}
                        onChange={(event) => onEdit({ fontFamily: event.target.value })}
                      >
                        {["Arial", "Georgia", "Times New Roman", "Courier New", "Verdana"].map(
                          (font) => (
                            <option key={font}>{font}</option>
                          ),
                        )}
                      </select>
                    </Field>
                    <div className="grid grid-cols-2 gap-2">
                      <NumberField
                        label="Font size"
                        value={node.fontSize ?? 12}
                        min={6}
                        max={200}
                        onChange={(fontSize) =>
                          onEdit({ fontSize, height: Math.max(node.height, fontSize * 1.3) })
                        }
                      />
                      <Field label="Style">
                        <select
                          className={inputClass}
                          value={node.fontStyle ?? "normal"}
                          onChange={(event) => onEdit({ fontStyle: event.target.value })}
                        >
                          <option value="normal">Regular</option>
                          <option value="bold">Bold</option>
                          <option value="italic">Italic</option>
                          <option value="italic bold">Bold italic</option>
                        </select>
                      </Field>
                    </div>
                    <Field label="Alignment">
                      <select
                        className={inputClass}
                        value={node.align ?? "left"}
                        onChange={(event) =>
                          onEdit({ align: event.target.value as SceneNode["align"] })
                        }
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </Field>
                  </section>
                )}
                <section className="grid gap-3 p-4">
                  <h3 className="text-xs font-semibold">Appearance</h3>
                  <NumberField
                    label="Opacity (%)"
                    value={(node.opacity ?? 1) * 100}
                    min={0}
                    max={100}
                    onChange={(opacity) => onEdit({ opacity: opacity / 100 })}
                  />
                  {node.kind === "image" ? (
                    <Field label="Image fit">
                      <select
                        className={inputClass}
                        value={node.fit ?? "contain"}
                        onChange={(event) =>
                          onEdit({ fit: event.target.value as SceneNode["fit"] })
                        }
                      >
                        <option value="contain">Fit</option>
                        <option value="cover">Fill</option>
                        <option value="stretch">Stretch</option>
                      </select>
                    </Field>
                  ) : (
                    <Field label={node.kind === "text" ? "Text color" : "Fill color"}>
                      <input
                        type="color"
                        className="h-8 w-full"
                        value={node.fill ?? "#000000"}
                        onChange={(event) => onEdit({ fill: event.target.value })}
                      />
                    </Field>
                  )}
                  {node.kind === "rect" && (
                    <>
                      <Field label="Border color">
                        <input
                          type="color"
                          className="h-8 w-full"
                          value={node.stroke ?? "#000000"}
                          onChange={(event) => onEdit({ stroke: event.target.value })}
                        />
                      </Field>
                      <NumberField
                        label="Border width"
                        value={node.strokeWidth ?? 0}
                        min={0}
                        max={30}
                        onChange={(strokeWidth) =>
                          onEdit({ strokeWidth, stroke: node.stroke ?? "#000000" })
                        }
                      />
                    </>
                  )}
                </section>
                <section className="grid gap-3 border-t border-neutral-200 p-4">
                  <h3 className="text-xs font-semibold">
                    Position and size <span className="font-normal text-neutral-500">(pt)</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <NumberField
                      label="X"
                      value={node.x}
                      min={0}
                      max={PAGE_WIDTH - node.width}
                      onChange={(x) => onEdit({ x })}
                    />
                    <NumberField
                      label="Y"
                      value={node.y}
                      min={0}
                      max={PAGE_HEIGHT - node.height}
                      onChange={(y) => onEdit({ y })}
                    />
                    <NumberField
                      label="Width"
                      value={node.width}
                      min={8}
                      max={PAGE_WIDTH}
                      onChange={(width) => onEdit({ width })}
                    />
                    <NumberField
                      label="Height"
                      value={node.height}
                      min={8}
                      max={PAGE_HEIGHT}
                      onChange={(height) => onEdit({ height })}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1 text-xs">
                    <button
                      type="button"
                      className="flex items-center gap-1 rounded-none px-2 py-1.5 hover:bg-neutral-100"
                      onClick={() => onStack(true)}
                    >
                      <ArrowUpToLine size={13} /> To front
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-1 rounded-none px-2 py-1.5 hover:bg-neutral-100"
                      onClick={() => onStack(false)}
                    >
                      <ArrowDownToLine size={13} /> To back
                    </button>
                  </div>
                </section>
              </>
            )}
            {onRemove && (
              <button
                type="button"
                className="mx-4 mb-4 rounded-none px-2 py-1.5 text-xs text-red-700 hover:bg-red-50"
                onClick={onRemove}
              >
                Delete layer
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
