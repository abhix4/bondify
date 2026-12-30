"use client";
import { useEffect, useId, useRef } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "motion/react";
import { formatTime, type Invitation } from "@/lib/weddings/model";
import { copy } from "@/lib/weddings/translations";
import css from "./arrival.module.css";

// The two openings are traced in the original 1536 × 1024 architectural elevations.
// The layer behind the doorway is the live invitation. The arch never covers it with a fade.
const temple = "M676 557H859V819H676Z";
const palace =
  "M578 929V636Q581 627 579 620L582 604Q596 594 593 576Q583 539 615 529Q608 490 650 486Q650 451 691 460Q695 431 736 439Q739 423 768 413Q797 423 800 439Q841 431 845 460Q886 451 886 486Q928 490 921 529Q953 539 943 576Q940 594 954 604L957 620Q955 627 958 636V929Z";
function initial(text: string) {
  if (!text) return "✦";
  return typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
        .segment(text)
        [Symbol.iterator]()
        .next().value?.segment
    : Array.from(text)[0];
}

export function Arrival({ data, onFinish }: { data: Invitation; onFinish: () => void }) {
  const garden = data.theme === "muhurtham";
  const path = garden ? temple : palace;
  const facade = "/weddings/arrival/" + (garden ? "temple" : "palace");
  const id = "entry" + useId().replace(/[^a-z0-9]/gi, "");
  const progress = useMotionValue(0);
  const stage = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const origin = useRef<{ x: number; y: number; width: number } | null>(null);
  const dragged = useRef(false);
  const label = data.language && data.language !== "en" ? copy(data.language).open : "Tap to open";
  // Acceleration increases as the near wall approaches the camera. The lens
  // recentres on the doorway while the court, further away, moves more slowly.
  const camera = useTransform(progress, (t) => {
    const approach = Math.min(1, t / 0.975);
    const z = approach * approach * (3 - 2 * approach);
    const scale = 1 / (1 - (garden ? 0.948 : 0.922) * z);
    const rise = Math.min(1, (scale - 1) * (garden ? 0.52 : 0.83));
    return (
      "translate3d(0,calc(" +
      rise * (garden ? 33 : 35) +
      "% - var(--height) * " +
      0.5 * rise +
      "),0) scale(" +
      scale +
      ")"
    );
  });
  const angle = useTransform(
    progress,
    [0, 0.12, 0.36, 0.52],
    [garden ? 55 : 0, garden ? 61 : 4, 87, 102],
  );
  const flip = useTransform(angle, (v) => -v);
  const opacity = useTransform(progress, [0, 0.08, 0.22], [1, 0.87, 0]);
  const press = useTransform(progress, [0, 0.055, 0.24], [1, 0.91, 0.78]);
  const lintel = useTransform(progress, [0, 0.14, 0.46], ["0%", "-7%", "-110%"]);
  const aperture = useTransform(progress, [0.59, 0.81], [1, 0]);
  const through = useTransform(progress, [0.91, 0.98], [1, 0]);
  const exit = useTransform(progress, [0, 0.44, 0.59], [0, -65, -134]);

  const frondLeft = useTransform(exit, (v) => v + "%");
  const frondRight = useTransform(exit, (v) => -v + "%");
  const near = useTransform(progress, [0, 0.55], [1, 1.35]);
  const depth = useTransform(
    progress,
    [0, 0.28, 0.55, 0.78, 0.91, 1],
    garden ? [0.51, 0.54, 0.65, 0.88, 0.978, 1] : [0.78, 0.81, 0.91, 0.986, 0.997, 1],
  );
  const view = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const entrance = stage.current;
    const landscape = entrance?.parentElement?.querySelector<HTMLElement>("[data-arrival-view]");
    const cover = landscape?.closest<HTMLElement>("[data-layer=cover]");
    if (!entrance || !landscape || !cover) return;
    view.current = landscape;
    landscape.style.scale = String(depth.get());
    // A cover portrait, wrapped navigation or long names may extend the cover.
    // Keep the courtyard in the doorway until the extra content can enter.
    const align = () => {
      const overflow =
        cover.getBoundingClientRect().bottom - entrance.getBoundingClientRect().bottom;
      cover.style.setProperty("--lift", Math.max(0, overflow) + "px");
    };
    align();
    const resize = new ResizeObserver(align);
    resize.observe(cover);
    resize.observe(entrance);
    return () => {
      resize.disconnect();
      progress.stop();
      landscape.style.removeProperty("scale");
      cover.style.removeProperty("--lift");
      view.current = null;
    };
  }, [depth, progress]);
  useMotionValueEvent(depth, "change", (v) => {
    if (view.current) view.current.style.scale = String(v);
  });

  function finish() {
    if (active.current) {
      progress.stop();
      onFinish();
      return;
    }
    active.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onFinish();
      return;
    }
    animate(progress, 1, {
      duration: 2.24 * (1 - progress.get()),
      ease: "linear",
      onComplete: onFinish,
    });
  }
  function cancel() {
    origin.current = null;
    if (!active.current) animate(progress, 0, { type: "spring", stiffness: 195, damping: 29 });
  }
  return (
    <div className={css.stage} data-kind={data.theme} ref={stage} dir="ltr">
      <link rel="preload" as="image" href={facade + "-sketch.webp"} fetchPriority="high" />
      <link rel="preload" as="image" href="/weddings/arrival/doors.webp" fetchPriority="high" />
      <link
        rel="preload"
        as="image"
        href={facade + "-mobile.webp"}
        media="(max-width:690px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href={facade + ".webp"}
        media="(width > 690px)"
        fetchPriority="high"
      />
      <svg aria-hidden width="0" height="0" className={css.cutout}>
        <defs>
          {["wall", "door"].map((key) => (
            <clipPath key={key} id={id + key} clipPathUnits="objectBoundingBox">
              <path
                clipRule="evenodd"
                transform="scale(.000651041667 .0009765625)"
                d={(key === "wall" ? "M0 0H1536V1024H0Z" : "") + path}
              />
            </clipPath>
          ))}
        </defs>
      </svg>
      <motion.div className={css.gate} aria-hidden style={{ transform: camera, opacity: through }}>
        <div className={css.sky} />
        <div className={css.masonry}>
          <div className={css.wing} />
          <div className={css.wing} />
          <div className={css.wall} style={{ clipPath: "url(#" + id + "wall)" }} />
        </div>
        <motion.div
          className={css.passage}
          style={{ opacity: aperture, clipPath: "url(#" + id + "door)" }}
        >
          <div className={css.jamb}>
            <motion.i style={{ rotateY: flip }} />
            <motion.i style={{ rotateY: angle }} />
          </div>
        </motion.div>
        {garden && <div className={css.pond} />}
      </motion.div>
      {garden && (
        <div aria-hidden className={css.foreground}>
          <motion.div style={{ x: frondLeft, scale: near }} />
          <motion.div style={{ x: frondRight, scale: near }} />
        </div>
      )}
      <motion.div className={css.lintel} aria-hidden style={{ y: lintel }} />
      <button
        type="button"
        className={css.enter}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || active.current) return;
          progress.stop();
          dragged.current = false;
          origin.current = { x: e.clientX, y: e.clientY, width: e.currentTarget.clientWidth };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const start = origin.current;
          if (!start || !e.isPrimary || active.current) return;
          const delta = Math.max(Math.abs(e.clientX - start.x), start.y - e.clientY);
          if (delta > 6) dragged.current = true;
          if (dragged.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
            progress.set(
              Math.min(
                0.95,
                delta / Math.max(start.width * 0.68, Math.min(start.width * 0.83, 370)),
              ),
            );
        }}
        onPointerUp={(e) => {
          if (!origin.current || !e.isPrimary) return;
          origin.current = null;
          if (dragged.current) {
            if (progress.get() > 0.4) finish();
            else cancel();
          }
        }}
        onPointerCancel={cancel}
        onLostPointerCapture={() => {
          if (origin.current) cancel();
        }}
        onClick={(e) => {
          if (!dragged.current || e.detail === 0) finish();
          dragged.current = false;
        }}
      >
        <motion.span className={css.seal} style={{ opacity, scale: press }}>
          <svg
            className={css.crest}
            aria-hidden
            viewBox="0 0 120 34"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          >
            {data.theme === "jaipur" ? (
              <path
                fill="currentColor"
                stroke="none"
                d="M71 23A14 14 0 1 1 54 2A13 13 0 0 0 71 23ZM66 3l1 6 5 1-5 1-1 6-1-6-5-1 5-1Z"
              />
            ) : (
              <path d="M60 27C54 22 52 12 60 2C68 12 66 22 60 27ZM60 27C49 25 45 20 45 10Q54 13 60 27Q66 13 75 10C75 20 71 25 60 27ZM60 27Q42 31 38 16Q47 19 53 27M60 27Q78 31 82 16Q73 19 67 27M53 31H67" />
            )}
            <path d="M7 20H33M87 20H113" />
            <circle cx="3" cy="20" r="1.4" fill="currentColor" />
            <circle cx="117" cy="20" r="1.4" fill="currentColor" />
          </svg>
          <span className={css.monogram}>
            <bdi>{initial(data.first)}</bdi>
            <i>&amp;</i>
            <bdi>{initial(data.second)}</bdi>
          </span>
          {data.ceremony.time && !data.looks?.date?.hidden && (
            <time>{formatTime(data.ceremony.time, false, data.language)}</time>
          )}
          <span className={css.hint}>
            {label}
            <svg
              aria-hidden
              viewBox="0 0 36 10"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
            >
              <path d="M1 5H34M28 1Q30 4 35 5Q30 6 28 9" />
            </svg>
          </span>
        </motion.span>
      </button>
    </div>
  );
}
