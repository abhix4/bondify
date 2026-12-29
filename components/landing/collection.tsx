"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Expand,
  Heart,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { styles, templateNames, templates, type DesignStyle } from "@/lib/templates";
import { useSavedDesigns } from "@/hooks/use-saved-designs";
import SampleDownload from "./sample-download";
import Showcase, { Sample, showcaseDesigns } from "./showcase";

type SampleProps = { name: string; withPhoto: boolean };

function LargeSample({ name, withPhoto }: SampleProps) {
  const [zoomed, setZoomed] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const origin = useRef({ x: 0.5, y: 0.4 });
  useEffect(() => setZoomed(false), [name]);
  useEffect(() => {
    const paper = area.current!;
    if (zoomed) {
      paper.scrollTo(
        paper.scrollWidth * origin.current.x - paper.clientWidth / 2,
        paper.scrollHeight * origin.current.y - paper.clientHeight / 2,
      );
    }
  }, [zoomed]);
  return (
    <div className="relative">
      <div className="preview-body" ref={area}>
        <div className="zoom-paper" data-zoomed={zoomed}>
          <Sample name={name} withPhoto={withPhoto} />
          <button
            type="button"
            aria-label={zoomed ? "Fit page" : "Zoom in"}
            aria-pressed={zoomed}
            onKeyDown={(event) => {
              if (!zoomed || !event.key.startsWith("Arrow")) return;
              event.preventDefault();
              event.stopPropagation();
              const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
              const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
              area.current?.scrollBy(
                horizontal ? direction * 60 : 0,
                horizontal ? 0 : direction * 60,
              );
            }}
            onClick={(event) => {
              if (!zoomed) {
                const rect = event.currentTarget.getBoundingClientRect();
                origin.current = event.detail
                  ? {
                      x: (event.clientX - rect.left) / rect.width,
                      y: (event.clientY - rect.top) / rect.height,
                    }
                  : { x: 0.5, y: 0.4 };
              }
              setZoomed(!zoomed);
            }}
          />
        </div>
      </div>
      <span className="magnifier" aria-hidden="true">
        {zoomed ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
      </span>
    </div>
  );
}

function browseKey(event: React.KeyboardEvent, step: (by: number) => void) {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }
}

function openLetter(dialog: HTMLElement, letter: DOMRect) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const page = dialog.getBoundingClientRect();
  const x = letter.left + letter.width / 2 - (page.left + page.width / 2);
  const y = letter.top + letter.height / 2 - (page.top + page.height / 2);
  const scale = Math.min(1, letter.width / page.width);
  dialog.animate(
    [
      { transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale})` },
      { transform: "translate(-50%, -50%) scale(1)" },
    ],
    { duration: 420, easing: "cubic-bezier(.22,.78,.22,1)" },
  );
}

type Filter = DesignStyle | "All" | "Saved";

export default function Collection({ catalogue = false }: { catalogue?: boolean }) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const front = useRef<HTMLButtonElement>(null);
  const letter = useRef<DOMRect | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [withPhoto, setWithPhoto] = useState(false);
  const designLink = (name: string) =>
    `/create?template=${name}${withPhoto ? "&sample=photo" : ""}`;
  const togglePhoto = (
    <label className="sample-toggle">
      <input
        type="checkbox"
        role="switch"
        aria-label="Show example photos"
        checked={withPhoto}
        onChange={(e) => setWithPhoto(e.currentTarget.checked)}
      />
      <span aria-hidden="true" />
      Photo
    </label>
  );
  const { saved, toggle } = useSavedDesigns();
  const designs = catalogue
    ? templates.filter(
        (t) =>
          filter === "All" || filter === t.style || (filter === "Saved" && saved.includes(t.name)),
      )
    : showcaseDesigns;

  // Keep the preview sequence intact when a visitor removes a favourite in the dialog.
  const previewList = useRef<string[]>([]);
  const lastViewed = useRef("");
  const [active, setActive] = useState<string | null>(null);
  const savedFilter = useRef<HTMLButtonElement>(null);
  const allFilter = useRef<HTMLButtonElement>(null);

  function openPreview(name: string, origin?: DOMRect) {
    letter.current = origin ?? null;
    previewList.current = designs.map((t) => t.name);
    show(name);
  }

  function show(name: string) {
    lastViewed.current = name;
    setActive(name);
    if (!catalogue) setIndex(designs.findIndex((t) => t.name === name));
  }
  function stepPreview(by: number) {
    const list = previewList.current;
    show(list[(list.indexOf(lastViewed.current) + by + list.length) % list.length]);
  }

  function focusSample(i: number) {
    if (!catalogue) {
      front.current?.focus({ preventScroll: true });
      return;
    }
    const button = strip.current?.children[i]?.querySelector("button");
    if (!button) {
      savedFilter.current?.focus();
      return;
    }
    button.focus();
  }

  function heart(name: string) {
    const selected = saved.includes(name);
    return (
      <button
        className="save-design"
        type="button"
        aria-pressed={selected}
        aria-label={`Save ${templateNames[name]}`}
        title={selected ? "Remove from favourites" : "Save to favourites"}
        onClick={() => {
          if (filter === "Saved" && selected && !active)
            savedFilter.current?.focus({ preventScroll: true });
          toggle(name);
        }}
      >
        <Heart size={19} strokeWidth={1.65} fill={selected ? "currentColor" : "none"} />
      </button>
    );
  }

  return (
    <section
      id="templates"
      tabIndex={-1}
      className={catalogue ? "catalogue" : "collection"}
      aria-label="Biodata templates"
      aria-roledescription={catalogue ? undefined : "carousel"}
    >
      {catalogue ? (
        <>
          <div className="gallery-tools">
            <div className="design-filters" role="group" aria-label="Filter templates">
              {(["All", ...styles, "Saved"] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  ref={style === "Saved" ? savedFilter : style === "All" ? allFilter : undefined}
                  aria-pressed={filter === style}
                  onClick={() => setFilter(style)}
                >
                  {style === "Saved" && (
                    <Heart size={15} fill={saved.length ? "currentColor" : "none"} />
                  )}
                  {style}
                </button>
              ))}
              <span className="sr-only" role="status">
                {designs.length} templates
              </span>
            </div>
            {togglePhoto}
          </div>
          {designs.length === 0 && (
            <div className="empty-saved">
              <Heart size={28} strokeWidth={1.4} />
              <h2>Save a design for later</h2>
              <p>Tap the heart beside a template to keep it in this browser.</p>
              <button
                type="button"
                className="text-action"
                onClick={() => {
                  setFilter("All");
                  allFilter.current?.focus();
                }}
              >
                Browse all designs <ArrowRight size={16} />
              </button>
            </div>
          )}
          <div
            className="design-grid"
            ref={strip}
            onKeyDown={(event) => {
              const item = (event.target as HTMLElement).closest(".design");
              if (!item) return;
              const i = Array.from(strip.current!.children).indexOf(item);
              browseKey(event, (by) => focusSample((i + by + designs.length) % designs.length));
            }}
          >
            {designs.map(({ name, title }) => (
              <div key={name} className="design">
                <div className="sample">
                  <Sample name={name} withPhoto={withPhoto} />
                  <button
                    aria-label={`Preview ${title}`}
                    aria-haspopup="dialog"
                    onClick={() => openPreview(name)}
                  >
                    <span className="expand">
                      <Expand size={16} />
                    </span>
                  </button>
                </div>
                <div className="design-caption">
                  <Link href={designLink(name)}>
                    {title} <ArrowUpRight size={15} />
                  </Link>
                  {heart(name)}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <Showcase
          index={index}
          onSelect={setIndex}
          onPreview={openPreview}
          previewRef={front}
          withPhoto={withPhoto}
          saved={saved}
        />
      )}
      <Dialog.Root
        open={active !== null}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="preview-veil" />
          <Dialog.Content
            className="preview-sheet"
            aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              if (letter.current) openLetter(event.target as HTMLElement, letter.current);
            }}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              focusSample(designs.findIndex((t) => t.name === lastViewed.current));
            }}
            onKeyDown={(event) => browseKey(event, stepPreview)}
          >
            {active && (
              <>
                <div className="preview-title">
                  <Dialog.Title aria-live="polite">{templateNames[active]}</Dialog.Title>
                  {heart(active)}
                  <Dialog.Close className="round-button" aria-label="Close preview">
                    <X size={18} />
                  </Dialog.Close>
                </div>
                <LargeSample name={active} withPhoto={withPhoto} />
                <div className="preview-options">
                  {previewList.current.length > 1 && (
                    <button
                      className="round-button"
                      aria-label="Previous design"
                      onClick={() => stepPreview(-1)}
                    >
                      <ArrowLeft size={18} />
                    </button>
                  )}
                  <Link className="ink-button" href={designLink(active)}>
                    Use this design <ArrowRight size={17} />
                  </Link>
                  {previewList.current.length > 1 && (
                    <button
                      className="round-button"
                      aria-label="Next design"
                      onClick={() => stepPreview(1)}
                    >
                      <ArrowRight size={18} />
                    </button>
                  )}
                </div>
                <div className="preview-download">
                  {togglePhoto}
                  <SampleDownload template={active} withPhoto={withPhoto} />
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
