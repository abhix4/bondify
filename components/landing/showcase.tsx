"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Heart, ZoomIn } from "lucide-react";
import Link from "next/link";
import { memo, useRef, type CSSProperties, type RefObject } from "react";
import { templates } from "@/lib/templates";
import { exampleScene } from "@/lib/example-biodata";
import TemplatePreview from "../template-preview";
import css from "./showcase.module.css";

// Match the envelopes to the inks, including the designs with no printed border.
const papers: Record<string, string> = {
  heirloom: "#b63c13",
  jharokha: "#1e4164",
  pichwai: "#166056",
  palace: "#ad441b",
  kamal: "#a13e54",
  genda: "#bc620e",
  basic: "#92352a",
  "floral-lily": "#745376",
  "goth-border": "#43424c",
  "floral-border": "#946326",
  border3: "#9c1d35",
  "floral-lily-2": "#54613d",
  "bottom-flower": "#346177",
  petals: "#ae4329",
  "flowers-border": "#a53649",
  "flowers-border2": "#9a401d",
  christmas: "#205844",
  "minimal-flower": "#784059",
};

// Place Pichwai and Jharokha on either side of Heirloom.
export const showcaseDesigns = [...templates].sort(
  (a, b) => Number(a.name === "pichwai") - Number(b.name === "pichwai"),
);
const count = showcaseDesigns.length;
const wrap = (i: number) => (i + count) % count;

export const Sample = memo(function Sample({
  name,
  withPhoto,
}: {
  name: string;
  withPhoto: boolean;
}) {
  return <TemplatePreview page={exampleScene(name, withPhoto).pages[0]} />;
});

type ShowcaseProps = {
  index: number;
  onSelect: (index: number) => void;
  onPreview: (name: string, letter: DOMRect) => void;
  previewRef: RefObject<HTMLButtonElement | null>;
  withPhoto: boolean;
  saved: string[];
};

export default function Showcase({
  index,
  onSelect,
  onPreview,
  previewRef,
  withPhoto,
  saved,
}: ShowcaseProps) {
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const ignoreClick = useRef(false);
  const move = (by: number) => onSelect(wrap(index + by));

  return (
    <div
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
        if ((event.target as HTMLElement).closest("[data-position]")) {
          requestAnimationFrame(() => previewRef.current?.focus({ preventScroll: true }));
        }
      }}
    >
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {showcaseDesigns[index].title}, {index + 1} of {count}
      </span>
      <div className={css.tray}>
        <div
          className={css.letters}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            ignoreClick.current = false;
            gesture.current = { x: event.clientX, y: event.clientY };
            const button = (event.target as HTMLElement).closest("button");
            button?.setPointerCapture(event.pointerId);
          }}
          onPointerCancel={() => {
            gesture.current = null;
          }}
          onPointerUp={(event) => {
            const start = gesture.current;
            if (!start || !event.isPrimary) return;
            gesture.current = null;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            ignoreClick.current = Math.hypot(dx, dy) > 12;
            if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.25) {
              move(dx < 0 ? 1 : -1);
            }
          }}
        >
          {[-2, -1, 0, 1, 2].map((position) => {
            const { name, title, ink } = showcaseDesigns[wrap(index + position)];
            const favourite = saved.includes(name);
            return (
              <div
                key={name}
                className={css.envelope}
                data-position={position}
                inert={Math.abs(position) === 2}
                style={
                  { "--paper": papers[name] || ink, "--letters": title.length } as CSSProperties
                }
              >
                <span className={css.pocket} aria-hidden="true">
                  <span className={css.lining} />
                  <span className={css.insert}>
                    <span className={css.sheet} data-letter>
                      <Sample name={name} withPhoto={withPhoto} />
                    </span>
                  </span>
                  <span className={css.sleeve} />
                  <span className={css.seal}>
                    {favourite && <Heart aria-hidden="true" fill="currentColor" />}
                  </span>
                  <span className={css.title}>{title}</span>
                </span>
                <button
                  type="button"
                  className={css.open}
                  ref={position === 0 ? previewRef : undefined}
                  tabIndex={position === 0 ? 0 : -1}
                  aria-label={`Preview ${title}`}
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    if (ignoreClick.current && event.detail > 0) return;
                    onPreview(name, event.currentTarget.getBoundingClientRect());
                  }}
                >
                  <span className={css.peek}>
                    <ZoomIn size={16} />
                    <span>Preview</span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <div className={css.controls}>
        <button
          type="button"
          className="round-button"
          aria-label="Previous template"
          onClick={() => move(-1)}
        >
          <ArrowLeft size={17} />
        </button>
        <Link href="/templates" className="text-action">
          See all {count} templates <ArrowUpRight size={17} />
        </Link>
        <button
          type="button"
          className="round-button"
          aria-label="Next template"
          onClick={() => move(1)}
        >
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
