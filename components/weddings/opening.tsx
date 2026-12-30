"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "motion/react";
import { envelopeTitle, formatTime, themes, type Invitation } from "@/lib/weddings/model";
import { copy } from "@/lib/weddings/translations";
import { Garland, InkHeart, Peacocks, Plate } from "./classic";
import css from "./opening.module.css";

type Props = { data: Invitation; onFinish: () => void };
type Paper = { data: Invitation; progress: MotionValue<number> };

function DateLine({ data }: { data: Invitation }) {
  if (!data.ceremony.time || data.looks?.date?.hidden) return null;
  return <time className={css.date}>{formatTime(data.ceremony.time, false, data.language)}</time>;
}

function Legend({ data }: { data: Invitation }) {
  return (
    <span
      className={css.title}
      dir="auto"
      data-long={envelopeTitle(data).length > 14}
      data-script={/[^\u0000-\u024f]/u.test(envelopeTitle(data))}
    >
      {envelopeTitle(data)}
    </span>
  );
}

// Two impressions of one continuous painting are trimmed at the centre fold.
function Gates({ data, progress }: Paper) {
  const left = useTransform(progress, [0, 0.11, 0.53, 0.93], [0, -2, -59, -103]);
  const right = useTransform(progress, [0, 0.15, 0.55, 0.96], [0, 1, 54, 105]);
  const approach = useTransform(progress, [0, 0.62, 1], [1, 1.14, 1.4]);
  const lamp = useTransform(progress, [0, 0.09, 0.34], [1, 1, 0]);
  const bloom = useTransform(progress, [0, 0.1, 0.42], [1, 0.96, 1.75]);
  const spin = useTransform(progress, [0, 0.4], [0, data.theme === "pheras" ? 43 : 0]);
  const lift = useTransform(progress, [0, 0.36], [0, -28]);
  const lake = data.theme === "udaipur";
  return (
    <>
      <motion.div className={css.gates} style={{ scale: approach }}>
        {[left, right].map((rotateY, i) => (
          <motion.div key={i} style={{ rotateY }} className={css.gate}>
            <div className={css.painting}>
              {lake ? (
                <img alt="" src={themes.udaipur.art} />
              ) : data.theme === "pichwai" ? (
                <Peacocks />
              ) : (
                <Plate art="sapta" />
              )}
            </div>
            <span className={css.brass} />
          </motion.div>
        ))}
      </motion.div>
      <motion.div
        className={css.cartouche}
        style={{ opacity: lamp, y: lift, scale: bloom, rotate: spin }}
      >
        <Plate art={lake ? "jharokha" : data.theme === "pheras" ? "sapta" : "lotus"} />
        <Legend data={data} />
        <DateLine data={data} />
      </motion.div>
    </>
  );
}

function Post({ data, progress }: Paper) {
  const note = data.theme === "sangeet";
  const ticket = data.theme === "baraat";
  const angle = useTransform(progress, [0.02, 0.55], [0, ticket ? -140 : 174]);
  const bow = useTransform(progress, [0.04, 0.41], [0, -83]);
  const leave = useTransform(
    progress,
    [0, 0.18, 0.34, 0.92],
    ["0%", "3%", "0%", ticket ? "-110svh" : "110svh"],
  );
  const rock = useTransform(progress, [0, 0.24, 0.96], [0, note ? 5 : -3, ticket ? 13 : -12]);
  const opacity = useTransform(progress, [0, 0.16, 0.37], [1, 1, 0]);
  const rise = useTransform(progress, [0.18, 0.51, 0.9], ["0%", "-88%", "-160%"]);
  const reveal = useTransform(progress, [0.18, 0.34, 0.56, 0.7], [0, 1, 1, 0]);
  const dip = useTransform(progress, [0, 0.18, 0.4, 0.78, 1], [1, 0.965, 1.05, 1.16, 1.22]);
  const stub = useTransform(progress, [0, 0.26, 0.46, 0.83], ["0%", "4%", "180%", "176svh"]);
  return (
    <motion.div className={css.letter} style={{ y: leave, rotate: rock, scale: dip }}>
      {ticket ? (
        <>
          <div className={css.postmark}>{copy(data.language).invited}</div>
          <img alt="" className={css.car} src={themes.baraat.art} />
          <Legend data={data} />
          <DateLine data={data} />
          <motion.div className={css.tear} style={{ rotateX: angle, y: stub }}>
            <i />
            <InkHeart />
          </motion.div>
        </>
      ) : (
        <>
          <motion.div className={css.insert} style={{ y: rise, opacity: reveal }}>
            <img
              alt=""
              src={
                note
                  ? themes.sangeet.art
                  : !data.looks?.portrait?.hidden && data.cover
                    ? data.cover
                    : "/weddings/photographs/flowers.webp"
              }
            />
          </motion.div>
          <div className={css.pocket} />
          <motion.div className={css.flap} style={{ rotateX: angle }} />
          <motion.div className={css.ink} style={{ opacity, rotateY: bow }}>
            {note ? <InkHeart /> : <Plate art="bow" />}
            <Legend data={data} />
            <DateLine data={data} />
          </motion.div>
        </>
      )}
    </motion.div>
  );
}

function Canopy({ data, progress }: Paper) {
  const angle = useTransform(progress, [0, 0.55, 0.99], [0, 15, 85]);
  const y = useTransform(progress, [0.12, 0.97], ["0%", "-115%"]);
  const fall = useTransform(progress, [0, 0.11, 0.81], ["0%", "-3%", "82svh"]);
  return (
    <>
      <motion.div className={css.canopy} style={{ rotateX: angle, y }}>
        <Garland />
      </motion.div>
      <motion.div className={css.marigold} style={{ y: fall }}>
        <div className={css.postmark}>{copy(data.language).invited}</div>
        <Legend data={data} />
        <DateLine data={data} />
        <Plate art="genda" />
      </motion.div>
    </>
  );
}

export function Opening({ data, onFinish }: Props) {
  const progress = useMotionValue(0);
  const active = useRef(false);
  const origin = useRef<{ x: number; y: number; width: number } | null>(null);
  const dragged = useRef(false);
  const gates = ["pheras", "pichwai", "udaipur"].includes(data.theme);
  const dim = useTransform(progress, [0, gates ? 0.04 : 0.37, gates ? 0.4 : 0.85], [1, 1, 0]);
  const run = useTransform(
    progress,
    [0, 0.2, 0.83],
    [1, 1.01, data.theme === "romance" ? 1.35 : 1.18],
  );
  const hint = useTransform(progress, [0, 0.22], [1, 0]);
  const theme = data.theme;
  // Move the live page from the depth of the painted panels to the glass.
  const stage = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLElement | null>(null);
  const plane = useTransform(
    progress,
    [0, 0.23, 0.52, 0.82, 1],
    gates ? [0.79, 0.81, 0.9, 0.983, 1] : [0.72, 0.72, 0.83, 0.976, 1],
  );
  useMotionValueEvent(plane, "change", (scale) => {
    if (cover.current) cover.current.style.scale = String(scale);
  });
  useEffect(() => {
    const target = stage.current?.nextElementSibling;
    if (target instanceof HTMLElement) {
      cover.current = target;
      target.style.transformOrigin = "50% 44svh";
      target.style.scale = String(plane.get());
    }
    return () => {
      progress.stop();
      cover.current?.style.removeProperty("scale");
      cover.current?.style.removeProperty("transform-origin");
      cover.current = null;
    };
  }, [progress, plane]);

  const finish = () => {
    if (active.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progress.stop();
      onFinish();
      return;
    }
    active.current = true;
    animate(progress, 1, {
      duration: (gates ? 1.89 : theme === "baraat" ? 1.48 : 1.76) * (1 - progress.get()),
      ease: gates ? [0.48, 0.06, 0.28, 1] : [0.39, 0.1, 0.26, 1],
      onComplete: onFinish,
    });
  };
  const release = (cancelled: boolean) => {
    if (!origin.current) return;
    origin.current = null;
    if (!dragged.current) return;
    if (!cancelled && progress.get() > 0.42) finish();
    else animate(progress, 0, { type: "spring", stiffness: 105, damping: 18 });
  };
  return (
    <div className={css.scene} data-kind={theme} ref={stage}>
      <motion.div className={css.stock} style={{ opacity: dim, scale: run }} />
      <div className={css.work} aria-hidden>
        {theme === "genda" ? (
          <Canopy data={data} progress={progress} />
        ) : theme === "udaipur" || theme === "pichwai" || theme === "pheras" ? (
          <Gates data={data} progress={progress} />
        ) : (
          <Post data={data} progress={progress} />
        )}
      </div>
      <button
        className={css.open}
        type="button"
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary || active.current) return;
          dragged.current = false;
          progress.stop();
          origin.current = { x: e.clientX, y: e.clientY, width: e.currentTarget.clientWidth };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const start = origin.current;
          if (
            !start ||
            !e.isPrimary ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            return;
          const drag = Math.max(Math.abs(e.clientX - start.x), start.y - e.clientY);
          if (drag > 6) dragged.current = true;
          if (dragged.current)
            progress.set(
              Math.min(
                0.97,
                drag / Math.max(0.68 * start.width, Math.min(390, 0.83 * start.width)),
              ),
            );
        }}
        onPointerUp={(e) => {
          if (e.isPrimary) release(false);
        }}
        onPointerCancel={() => release(true)}
        onLostPointerCapture={() => release(true)}
        onClick={(e) => {
          if (!dragged.current || e.detail === 0) finish();
          dragged.current = false;
        }}
      >
        <motion.span className={css.action} style={{ opacity: hint }}>
          {copy(data.language).open}
          <svg
            viewBox="0 0 34 13"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M1 6.5H32M24 1L32 6.5L24 12" />
          </svg>
        </motion.span>
      </button>
    </div>
  );
}
