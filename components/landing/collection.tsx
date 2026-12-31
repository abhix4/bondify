"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Heart, X, ZoomIn, ZoomOut } from "lucide-react";
import Link from "next/link";
import ChoiceRow, { revealFirstRow } from "../ui/choice-row";
import { useRef, useState, useEffect } from "react";
import { styles, templateNames, templates, type Template, type DesignStyle } from "@/lib/templates";
import { useSavedDesigns } from "@/hooks/use-saved-designs";
import dynamic from "next/dynamic";
import SampleDownload from "./sample-download";
import Showcase, { DesignCard, Sample, WeddingCard, type Design } from "./showcase";
import { useLocale } from "../locale-provider";

const VideoInvitation = dynamic(() => import("./video-invitation"));

type SampleProps = { name: string; withPhoto: boolean };

function LargeSample({ name, withPhoto }: SampleProps) {
  const [zoomed, setZoomed] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const origin = useRef({ x: 0.5, y: 0.4 });
  const drag = useRef({ x: 0, y: 0, left: 0, top: 0, moved: false });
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
    <div className="preview-stage">
      <div className="preview-body ui-enter" ref={area}>
        <div className="zoom-paper" data-zoomed={zoomed}>
          <Sample name={name} withPhoto={withPhoto} />
          <button
            type="button"
            aria-label={zoomed ? "Fit page" : "Zoom in"}
            aria-pressed={zoomed}
            onPointerDown={(event) => {
              drag.current.moved = false;
              if (!zoomed || event.pointerType !== "mouse" || event.button !== 0) return;
              const paper = area.current!;
              drag.current = {
                x: event.clientX,
                y: event.clientY,
                left: paper.scrollLeft,
                top: paper.scrollTop,
                moved: false,
              };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (
                event.pointerType !== "mouse" ||
                !event.currentTarget.hasPointerCapture(event.pointerId)
              )
                return;
              const start = drag.current;
              const dx = start.x - event.clientX,
                dy = start.y - event.clientY;
              if (Math.hypot(dx, dy) > 4) start.moved = true;
              if (start.moved) area.current?.scrollTo(start.left + dx, start.top + dy);
            }}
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
              if (event.detail && drag.current.moved) return;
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

function animatePreview(dialog: HTMLElement, origin: DOMRect) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const page = dialog.getBoundingClientRect();
  const x = origin.left + origin.width / 2 - (page.left + page.width / 2);
  const y = origin.top + origin.height / 2 - (page.top + page.height / 2);
  const scale = Math.min(1, origin.width / page.width);
  dialog.animate(
    [{ transform: `translate(${x}px, ${y}px) scale(${scale})` }, { transform: "scale(1)" }],
    { duration: 420, easing: "cubic-bezier(.22,.78,.22,1)" },
  );
}

type Filter = DesignStyle | "All" | "Saved";

export default function Collection({
  catalogue = false,
  weddingDesigns = [],
}: {
  catalogue?: boolean;
  weddingDesigns?: Design[];
}) {
  const { t } = useLocale();
  const products = {
    weddings: t("home.weddingWebsites"),
    videos: t("footer.videos"),
    biodata: t("home.marriageBiodata"),
  };
  const [product, setProduct] = useState<keyof typeof products>(
    weddingDesigns.length ? "weddings" : "biodata",
  );
  const strip = useRef<HTMLDivElement>(null);
  const previewOrigin = useRef<DOMRect | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [withPhoto, setWithPhoto] = useState(false);
  const designLink = (name: string) =>
    `/create?template=${name}${withPhoto ? "&sample=photo" : ""}`;
  const photoToggle = (label: string) => (
    <label className="sample-toggle">
      <input
        type="checkbox"
        role="switch"
        aria-label={t("home.showExamplePhotos")}
        checked={withPhoto}
        onChange={(e) => setWithPhoto(e.currentTarget.checked)}
      />
      <span aria-hidden="true" />
      {label}
    </label>
  );
  const { saved, toggle } = useSavedDesigns();
  const designs = catalogue
    ? templates.filter(
        (t) =>
          filter === "All" || filter === t.style || (filter === "Saved" && saved.includes(t.name)),
      )
    : templates;

  // Keep the preview sequence intact when a visitor removes a favourite in the dialog.
  const previewList = useRef<string[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const savedFilter = useRef<HTMLButtonElement>(null);
  const allFilter = useRef<HTMLButtonElement>(null);

  function openPreview(name: string, origin?: DOMRect) {
    previewOrigin.current = origin ?? null;
    previewList.current = designs.map((t) => t.name);
    setActive(name);
    setPreviewOpen(true);
  }

  function stepPreview(by: number) {
    const list = previewList.current;
    if (active) setActive(list[(list.indexOf(active) + by + list.length) % list.length]);
  }

  function focusSample(i: number) {
    if (!catalogue) {
      strip.current?.children[i]?.querySelector("button")?.focus({ preventScroll: true });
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
        className="save-design ui-heart"
        type="button"
        aria-pressed={selected}
        aria-label={`${t("home.saveFavourite")} ${templateNames[name]}`}
        title={selected ? t("home.removeFavourite") : t("home.saveFavourite")}
        onClick={() => {
          if (filter === "Saved" && selected && !previewOpen)
            savedFilter.current?.focus({ preventScroll: true });
          toggle(name);
        }}
      >
        <Heart size={19} strokeWidth={1.65} fill={selected ? "currentColor" : "none"} />
      </button>
    );
  }

  function renderCard(design: Template) {
    return (
      <DesignCard
        key={design.name}
        design={design}
        withPhoto={withPhoto}
        href={designLink(design.name)}
        save={catalogue && heart(design.name)}
        onPreview={openPreview}
        catalogue={catalogue}
      />
    );
  }

  return (
    <section
      id="templates"
      tabIndex={-1}
      className={catalogue ? "catalogue ui-gallery" : "collection"}
      aria-label={products[product]}
      aria-roledescription={catalogue ? undefined : "carousel"}
    >
      {!catalogue && (
        <>
          <h2 className="sun-title">{t("home.findDesign")}</h2>
          <ChoiceRow className="product-switch" aria-label={t("home.chooseCollection")}>
            {(["weddings", "videos", "biodata"] as const).map((key) => (
              <button key={key} aria-pressed={product === key} onClick={() => setProduct(key)}>
                {products[key]}
              </button>
            ))}
          </ChoiceRow>
        </>
      )}
      {catalogue ? (
        <>
          <div className="gallery-tools ui-filters">
            <ChoiceRow className="design-filters" aria-label={t("home.chooseCollection")}>
              {(["All", ...styles, "Saved"] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  ref={style === "Saved" ? savedFilter : style === "All" ? allFilter : undefined}
                  aria-pressed={filter === style}
                  onClick={(event) => {
                    revealFirstRow(event.currentTarget);
                    setFilter(style);
                  }}
                >
                  {style === "Saved" && (
                    <Heart size={15} fill={saved.length ? "currentColor" : "none"} />
                  )}
                  <span>
                    {style === "All" ? t("home.all") : style === "Saved" ? t("home.saved") : style}
                  </span>
                </button>
              ))}
            </ChoiceRow>
            <span className="design-count" role="status">
              {designs.length} {t("home.designs")}
            </span>
            {photoToggle(t("home.showPhotos"))}
          </div>
          {designs.length === 0 && (
            <div className="empty-saved ui-enter">
              <Heart size={28} strokeWidth={1.4} />
              <h2>{t("home.saveForLater")}</h2>
              <p>{t("home.saveForLaterText")}</p>
              <button
                type="button"
                className="text-action"
                onClick={() => {
                  setFilter("All");
                  allFilter.current?.focus();
                }}
              >
                {t("home.browseAllDesigns")} <ArrowRight size={16} />
              </button>
            </div>
          )}
          <div
            className="design-grid ui-grid"
            ref={strip}
            onKeyDown={(event) => {
              const item = (event.target as HTMLElement).closest("[data-design]");
              if (!item) return;
              const i = Array.from(strip.current!.children).indexOf(item);
              browseKey(event, (by) => focusSample((i + by + designs.length) % designs.length));
            }}
          >
            {designs.map((design) => renderCard(design))}
          </div>
        </>
      ) : product === "videos" ? (
        <VideoInvitation />
      ) : product === "weddings" ? (
        <Showcase
          key="weddings"
          designs={weddingDesigns}
          renderCard={(design) => <WeddingCard design={design} />}
        />
      ) : (
        <Showcase
          trackRef={strip}
          previewOpen={previewOpen}
          designs={templates}
          renderCard={renderCard}
        />
      )}
      <Dialog.Root open={previewOpen} onOpenChange={setPreviewOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="ui-backdrop dialog-veil" />
          <Dialog.Content
            className="ui-dialog preview-sheet"
            aria-describedby={undefined}
            onOpenAutoFocus={(event) => {
              if (previewOrigin.current)
                animatePreview(event.target as HTMLElement, previewOrigin.current);
            }}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              focusSample(designs.findIndex((t) => t.name === active));
            }}
            onKeyDown={(event) => browseKey(event, stepPreview)}
          >
            {active && (
              <>
                <div className="dialog-heading">
                  <Dialog.Title aria-live="polite">{templateNames[active]}</Dialog.Title>
                  {heart(active)}
                  <Dialog.Close
                    className="app-button is-icon dialog-close"
                    aria-label={t("home.closePreview")}
                  >
                    <X size={18} />
                  </Dialog.Close>
                </div>
                <div className="preview-layout">
                  <div className="preview-canvas">
                    <LargeSample key={active} name={active} withPhoto={withPhoto} />
                  </div>
                  <div className="preview-controls">
                    <div className="preview-options">
                      {previewList.current.length > 1 && (
                        <button
                          className="app-button is-icon is-secondary"
                          aria-label={t("home.previousDesign")}
                          onClick={() => stepPreview(-1)}
                        >
                          <ArrowLeft size={18} />
                        </button>
                      )}
                      <span>
                        {previewList.current.indexOf(active) + 1} {t("home.showingOf")}{" "}
                        {previewList.current.length}
                      </span>
                      {previewList.current.length > 1 && (
                        <button
                          className="app-button is-icon is-secondary"
                          aria-label={t("home.nextDesign")}
                          onClick={() => stepPreview(1)}
                        >
                          <ArrowRight size={18} />
                        </button>
                      )}
                    </div>
                    {photoToggle(t("home.photo"))}
                  </div>
                  <div className="preview-download">
                    <Link className="app-button" href={designLink(active)}>
                      {t("home.useDesign")} <ArrowRight size={17} />
                    </Link>
                    <SampleDownload template={active} withPhoto={withPhoto} />
                  </div>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
