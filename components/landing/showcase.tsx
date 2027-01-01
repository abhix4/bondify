"use client";

import { Price } from "@/components/store/shop";
import { ArrowUpRight, ZoomIn } from "lucide-react";
import Link from "next/link";
import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { headingInk, type Template } from "@/lib/templates";
import { exampleScene } from "@/lib/example-biodata";

import TemplatePreview from "../template-preview";
import { useLocale } from "../locale-provider";
import css from "./showcase.module.css";

export type Design = Pick<Template, "name" | "title">;

export function WeddingCard({ design }: { design: Design }) {
  const { t } = useLocale();
  const { name, title } = design;
  return (
    <div className={css.card}>
      <Link
        className={css.preview}
        href={"/weddings/preview/" + name}
        draggable={false}
        aria-label={`${t("template.preview")} ${title}`}
      >
        <img
          className={css.paper}
          alt=""
          src={"/weddings/previews/" + name + ".webp"}
          width={300}
          height={444}
          loading="lazy"
          draggable={false}
        />
        <span className={css.zoom}>
          <ArrowUpRight size={20} />
        </span>
      </Link>
      <div className={css.caption}>
        <Link
          draggable={false}
          aria-label={`${t("template.createWebsite")} ${title}`}
          href={"/weddings/create?theme=" + name}
        >
          {title} <Price sku={"website:" + name} /> <ArrowUpRight size={18} />
        </Link>
      </div>
    </div>
  );
}

export const Sample = memo(function Sample({
  name,
  withPhoto,
}: {
  name: string;
  withPhoto: boolean;
}) {
  return <TemplatePreview page={exampleScene(name, withPhoto).pages[0]} />;
});

type CardProps = {
  design: Template;
  withPhoto: boolean;
  href: string;
  save: ReactNode;
  onPreview: (name: string, origin: DOMRect) => void;
  catalogue: boolean;
};

export function DesignCard({ design, withPhoto, href, save, onPreview, catalogue }: CardProps) {
  const { t } = useLocale();
  const { name, title } = design;
  return (
    <div
      className={css.card}
      data-design={name}
      style={catalogue ? ({ "--design-ink": headingInk(name) } as CSSProperties) : undefined}
    >
      <button
        className={css.preview}
        type="button"
        aria-label={`${t("template.preview")} ${title}`}
        aria-haspopup="dialog"
        onClick={(event) => onPreview(name, event.currentTarget.getBoundingClientRect())}
      >
        <span className={css.paper}>
          <Sample name={name} withPhoto={withPhoto} />
        </span>
        <span className={css.zoom}>
          <ZoomIn size={20} />
        </span>
      </button>
      <div className={css.caption}>
        <Link
          draggable={false}
          href={href}
          aria-label={catalogue ? undefined : `${t("template.createBiodata")} ${title}`}
        >
          {title} <Price sku={"biodata:" + name} /> <ArrowUpRight size={18} />
        </Link>
        {save}
      </div>
    </div>
  );
}

type ShowcaseProps<T extends Design> = {
  designs: readonly T[];
  previewOpen?: boolean;
  trackRef?: RefObject<HTMLDivElement | null>;
  renderCard: (design: T) => ReactNode;
};

export default function Showcase<T extends Design>({
  designs,
  previewOpen = false,
  trackRef,
  renderCard,
}: ShowcaseProps<T>) {
  const localTrack = useRef<HTMLDivElement>(null);
  const track = trackRef ?? localTrack;
  const position = useRef(0);
  const stride = useRef(0);
  const gesture = useRef<{ start: number; last: number } | null>(null);
  const dragged = useRef(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [playing, setPlaying] = useState(false);
  const count = designs.length;

  // Move one track, recycling cards only as they cross the edge. Keeping one
  // copy of each design also keeps the preview and keyboard targets unique.
  const advance = useCallback(
    (pixels: number) => {
      const row = track.current;
      const width = stride.current;
      if (!row || !width || !count) return;
      const previous = Math.floor(position.current);
      position.current = (position.current + pixels / width + count) % count;
      const first = Math.floor(position.current);
      if (first !== previous) {
        for (let i = 0; i < count; i++) {
          (row.children[i] as HTMLElement).style.order = i < first ? "1" : "0";
        }
      }
      row.style.transform = `translate3d(${-(position.current - first) * width}px,0,0)`;
    },
    [count, track],
  );

  useEffect(() => {
    const row = track.current!;
    const tray = row.parentElement!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => setPlaying(visible && !document.hidden && !motion.matches);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const resize = new ResizeObserver(() => {
      stride.current = row.firstElementChild?.getBoundingClientRect().width ?? 0;
      advance(0);
    });
    resize.observe(tray);
    observer.observe(tray);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
    };
  }, [advance, track]);

  useEffect(() => {
    if (!playing || hovered || focused || dragging || previewOpen) return;
    let last = performance.now();
    let frame = requestAnimationFrame(tick);
    function tick(now: number) {
      advance(Math.min(64, now - last) * 0.036);
      last = now;
      frame = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(frame);
  }, [advance, playing, hovered, focused, dragging, previewOpen]);

  function endDrag() {
    gesture.current = null;
    setDragging(false);
  }

  return (
    <div
      className={css.tray}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (!event.target.matches(":focus-visible")) return;
        setFocused(true);
        const slide = event.target.closest<HTMLElement>("[data-slide]");
        if (!slide) return;
        const frame = event.currentTarget.getBoundingClientRect();
        const card = slide.getBoundingClientRect();
        if (card.left < frame.left) advance(card.left - frame.left);
        else if (card.right > frame.right) advance(card.right - frame.right);
      }}
      onBlur={() => setFocused(false)}
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        const slide = (event.target as HTMLElement).closest<HTMLElement>("[data-slide]");
        if (!slide) return;
        event.preventDefault();
        const next = Number(slide.dataset.slide) + (event.key === "ArrowLeft" ? -1 : 1);
        track.current?.children[(next + count) % count]
          ?.querySelector<HTMLElement>("a,button")
          ?.focus({ preventScroll: true });
      }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        dragged.current = false;
        gesture.current = { start: event.clientX, last: event.clientX };
        setDragging(true);
        const target = (event.target as Element).closest("button,a") ?? event.currentTarget;
        target.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const drag = gesture.current;
        if (!drag || !event.isPrimary) return;
        if (!dragged.current && Math.abs(event.clientX - drag.start) < 6) return;
        dragged.current = true;
        advance(drag.last - event.clientX);
        drag.last = event.clientX;
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(event) => {
        if (dragged.current && event.detail > 0) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      <div className={css.track} ref={track}>
        {designs.map((design, i) => (
          <div className={css.slide} key={design.name} data-slide={i}>
            {renderCard(design)}
          </div>
        ))}
      </div>
    </div>
  );
}
