"use client";

import type { ReactNode } from "react";
import { toast } from "sonner";
import { readDraftImage } from "@/lib/draft-image";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  ArrowDownToLine,
  ArrowUpToLine,
  Copy,
  ImageIcon,
  Lock,
  MousePointer2,
  Square,
  Trash2,
  Type,
  X,
} from "lucide-react";
import { PAGE_HEIGHT, PAGE_WIDTH, type NodeEdit, type SceneNode } from "@/lib/editor-scene";
import { alignNodeToPage, type PageAlignment } from "@/lib/editor-selection";
import { layerName } from "./editor-layers";
import styles from "./editor-inspector.module.css";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function NumberField({
  label,
  prefix,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  prefix?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const formatted = Number(value.toFixed(2));
  return (
    <label className={styles.numberField}>
      <span aria-hidden="true">{prefix ?? label}</span>
      <input
        key={value}
        aria-label={label}
        type="number"
        min={min}
        max={max}
        step="any"
        defaultValue={formatted}
        onBlur={(event) => {
          const n = event.currentTarget.valueAsNumber;
          if (!Number.isFinite(n)) {
            event.currentTarget.value = String(formatted);
            return;
          }
          const next = Math.min(max, Math.max(min, n));
          event.currentTarget.value = String(next);
          if (next !== formatted) onChange(next);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") event.currentTarget.value = String(formatted);
          if (event.key === "Enter" || event.key === "Escape") {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
      />
    </label>
  );
}

function normalizedHex(value: string) {
  const hex = value.replace(/^#/, "");
  if (/^[a-f\d]{6}$/i.test(hex)) return `#${hex.toLowerCase()}`;
  if (/^[a-f\d]{3}$/i.test(hex))
    return `#${[...hex]
      .map((c) => c + c)
      .join("")
      .toLowerCase()}`;
  return null;
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const color = normalizedHex(value) ?? "#000000";
  return (
    <div className={styles.colorField}>
      <span>{label}</span>
      <div className={styles.colorControl}>
        <input
          type="color"
          aria-label={label}
          value={color}
          onChange={(event) => onChange(event.target.value)}
        />
        <span className={styles.hexPrefix} aria-hidden="true">
          #
        </span>
        <input
          key={color}
          type="text"
          aria-label={`${label} hex`}
          defaultValue={color.slice(1).toUpperCase()}
          maxLength={7}
          spellCheck={false}
          onBlur={(event) => {
            const next = normalizedHex(event.currentTarget.value);
            event.currentTarget.value = (next ?? color).slice(1).toUpperCase();
            if (next && next !== color) onChange(next);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }}
        />
      </div>
    </div>
  );
}

const alignments: { value: PageAlignment; label: string; icon: typeof AlignLeft }[] = [
  { value: "left", label: "Align left on page", icon: AlignHorizontalJustifyStart },
  { value: "center", label: "Align center on page", icon: AlignHorizontalJustifyCenter },
  { value: "right", label: "Align right on page", icon: AlignHorizontalJustifyEnd },
  { value: "top", label: "Align top on page", icon: AlignVerticalJustifyStart },
  { value: "middle", label: "Align middle on page", icon: AlignVerticalJustifyCenter },
  { value: "bottom", label: "Align bottom on page", icon: AlignVerticalJustifyEnd },
];

export default function EditorInspector({
  node,
  onEdit,
  onClear,
  onRemove,
  onDuplicate,
  onStack,
}: {
  node?: SceneNode;
  onEdit: (edit: NodeEdit) => void;
  onClear: () => void;
  onRemove?: () => void;
  onDuplicate?: () => void;
  onStack: (front: boolean) => void;
}) {
  const Icon = node?.kind === "text" ? Type : node?.kind === "image" ? ImageIcon : Square;
  return (
    <aside aria-label="Layer inspector" className={styles.inspector}>
      <header className={styles.header}>
        <h2>Properties</h2>
        <span className={styles.designTab}>Design</span>
        {node && (
          <button type="button" aria-label="Deselect" title="Deselect" onClick={onClear}>
            <X size={14} />
          </button>
        )}
      </header>
      <div className={styles.scroll}>
        {!node ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>
              <MousePointer2 size={24} strokeWidth={1.4} />
            </span>
            <h3>Select an element</h3>
            <p>
              Click anything on the page to customize it. Double-click text to edit it in place.
            </p>
            <div className={styles.shortcut}>
              <kbd>↑ ↓ ← →</kbd>
              <span>Move 1 pt</span>
            </div>
            <div className={styles.shortcut}>
              <kbd>Shift + arrow</kbd>
              <span>Move 10 pt</span>
            </div>
          </div>
        ) : (
          <div key={node.id}>
            <div className={styles.layerHeading}>
              <span className={styles.layerIcon}>
                <Icon size={17} />
              </span>
              <div>
                <span>
                  {node.kind === "text" ? "Text" : node.kind === "image" ? "Image" : "Rectangle"}
                  {node.locked ? " · Locked" : ""}
                </span>
                <h3 title={layerName(node)}>{layerName(node)}</h3>
              </div>
            </div>
            {node.locked ? (
              <p className={styles.locked}>
                <Lock size={14} />
                Change this layer in the document settings.
              </p>
            ) : (
              <>
                <section className={styles.section}>
                  <div className={styles.sectionHeading}>
                    <h3>Layout</h3>
                    <span>pt</span>
                  </div>
                  <div
                    className={styles.alignmentRow}
                    role="group"
                    aria-label="Align element to page"
                  >
                    {alignments.map(({ value, label, icon: AlignIcon }) => (
                      <button
                        key={value}
                        type="button"
                        title={label}
                        aria-label={label}
                        onClick={() => onEdit(alignNodeToPage(node, value))}
                      >
                        <AlignIcon size={16} strokeWidth={1.6} />
                      </button>
                    ))}
                  </div>
                  <div className={styles.propertyGrid}>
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
                      prefix="W"
                      value={node.width}
                      min={8}
                      max={PAGE_WIDTH}
                      onChange={(width) => onEdit({ width })}
                    />
                    <NumberField
                      label="Height"
                      prefix="H"
                      value={node.height}
                      min={8}
                      max={PAGE_HEIGHT}
                      onChange={(height) => onEdit({ height })}
                    />
                  </div>
                </section>
                {node.kind === "text" && (
                  <section className={styles.section}>
                    <h3>Typography</h3>
                    <Field label="Typeface">
                      <select
                        aria-label="Typeface"
                        value={node.fontFamily}
                        onChange={(event) => onEdit({ fontFamily: event.target.value })}
                      >
                        {[
                          "Alex Brush",
                          "Bodoni Moda",
                          "Instrument Serif",
                          "Italiana",
                          "Eczar",
                          "DM Sans",
                          "Arial",
                          "Georgia",
                          "Times New Roman",
                          "Courier New",
                          "Verdana",
                        ].map((font) => (
                          <option key={font}>{font}</option>
                        ))}
                      </select>
                    </Field>
                    <div className={styles.propertyGrid}>
                      <Field label="Style">
                        <select
                          aria-label="Font style"
                          value={node.fontStyle ?? "normal"}
                          onChange={(event) => onEdit({ fontStyle: event.target.value })}
                        >
                          <option value="normal">Regular</option>
                          <option value="bold">Bold</option>
                          <option value="italic">Italic</option>
                          <option value="italic bold">Bold italic</option>
                        </select>
                      </Field>
                      <div className={styles.fontSize}>
                        <span>Size</span>
                        <NumberField
                          label="Font size"
                          prefix="T"
                          value={node.fontSize ?? 12}
                          min={6}
                          max={200}
                          onChange={(fontSize) =>
                            onEdit({ fontSize, height: Math.max(node.height, fontSize * 1.3) })
                          }
                        />
                      </div>
                    </div>
                    <div className={styles.segmented} role="group" aria-label="Text alignment">
                      {(
                        [
                          { value: "left", label: "Align text left", icon: AlignLeft },
                          { value: "center", label: "Align text center", icon: AlignCenter },
                          { value: "right", label: "Align text right", icon: AlignRight },
                        ] as const
                      ).map(({ value, label, icon: AlignIcon }) => (
                        <button
                          type="button"
                          key={value}
                          aria-label={label}
                          title={label}
                          aria-pressed={(node.align ?? "left") === value}
                          onClick={() => onEdit({ align: value })}
                        >
                          <AlignIcon size={16} />
                        </button>
                      ))}
                    </div>
                    <Field label="Text content">
                      <textarea
                        key={node.text}
                        aria-label="Text content"
                        rows={3}
                        defaultValue={node.text ?? ""}
                        onBlur={(event) => {
                          if (event.target.value !== (node.text ?? ""))
                            onEdit({ text: event.target.value });
                        }}
                      />
                    </Field>
                    <span className={styles.hint}>
                      You can also double-click text on the canvas.
                    </span>
                  </section>
                )}
                <section className={styles.section}>
                  <h3>Appearance</h3>
                  {node.kind !== "image" && (
                    <ColorField
                      label={node.kind === "text" ? "Text color" : "Fill color"}
                      value={node.fill ?? "#000000"}
                      onChange={(fill) => onEdit({ fill })}
                    />
                  )}
                  <NumberField
                    label="Opacity (%)"
                    prefix="%"
                    value={(node.opacity ?? 1) * 100}
                    min={0}
                    max={100}
                    onChange={(opacity) => onEdit({ opacity: opacity / 100 })}
                  />
                  {node.kind === "image" && (
                    <>
                      <Field label="Image fit">
                        <select
                          aria-label="Image fit"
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
                      <Field label="Replace image">
                        <input
                          type="file"
                          accept="image/*"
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
                    </>
                  )}
                </section>
                {node.kind === "rect" && (
                  <section className={styles.section}>
                    <h3>Stroke</h3>
                    <ColorField
                      label="Border color"
                      value={node.stroke ?? "#000000"}
                      onChange={(stroke) => onEdit({ stroke })}
                    />
                    <NumberField
                      label="Border width"
                      prefix="W"
                      value={node.strokeWidth ?? 0}
                      min={0}
                      max={30}
                      onChange={(strokeWidth) =>
                        onEdit({ strokeWidth, stroke: node.stroke ?? "#000000" })
                      }
                    />
                  </section>
                )}
                <section className={styles.section}>
                  <h3>Arrange</h3>
                  <div className={styles.arrangeRow}>
                    <button type="button" onClick={() => onStack(true)}>
                      <ArrowUpToLine size={14} />
                      To front
                    </button>
                    <button type="button" onClick={() => onStack(false)}>
                      <ArrowDownToLine size={14} />
                      To back
                    </button>
                  </div>
                  {onDuplicate && (
                    <button type="button" className={styles.actionButton} onClick={onDuplicate}>
                      <Copy size={14} />
                      Duplicate<span>Ctrl/⌘ D</span>
                    </button>
                  )}
                  {onRemove && (
                    <button type="button" className={styles.deleteButton} onClick={onRemove}>
                      <Trash2 size={14} />
                      Delete layer
                    </button>
                  )}
                </section>
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
