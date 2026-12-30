"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { Heart, Plane, Star } from "lucide-react";
import { copy } from "@/lib/weddings/translations";
import { envelopeTitle, formatTime, themes, type Invitation } from "@/lib/weddings/model";
import css from "./reveal.module.css";

export function Rangoli() {
  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden
      className={css.rangoli}
      fill="none"
      stroke="currentColor"
      strokeWidth=".65"
    >
      <circle r="88" strokeDasharray="1 3" />
      <circle r="77" />
      <circle r="74" />
      <circle r="46" />
      <circle r="27" />
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} transform={"rotate(" + i * 15 + ")"}>
          <path d="M0 -47Q-16 -60 0 -74Q16 -60 0 -47ZM0 -53Q-7 -60 0 -68Q7 -60 0 -53Z" />
          <path d="M-10 -77Q-2 -82 0 -96Q2 -82 10 -77M0 -81v-8" />
          <circle cy="-60" r="1.7" fill="currentColor" />
          <circle cy="-98" r=".8" fill="currentColor" />
          <path d="M0 -26Q-10 -36 0 -46Q10 -36 0 -26ZM0 -32v-8" />
        </g>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} transform={"rotate(" + i * 30 + ")"} d="M0 -4Q-10 -14 0 -25Q10 -14 0 -4Z" />
      ))}
      <circle r="4" fill="currentColor" />
    </svg>
  );
}

// The track, illustration and shutters all follow one gesture, including the spring back.
export function Reveal({ data, onFinish }: { data: Invitation; onFinish: () => void }) {
  const { theme } = data;
  const photo = theme === "noor";
  const doors = theme === "gulab";
  const paper = theme === "letter";
  const fold = theme === "shubh";
  const t = copy(data.language);
  const openLabel = !data.language || data.language === "en" ? "Slide or tap to open" : t.open;
  const poster = theme === "filmy";
  const flight = theme === "goa";
  const postcard = theme === "shikara";
  const date =
    data.ceremony.time && !data.looks?.date?.hidden ? (
      <time>{formatTime(data.ceremony.time, false, data.language)}</time>
    ) : null;
  const art = photo ? (data.looks?.portrait?.hidden ? "" : data.cover) : themes[theme].art;
  const progress = useMotionValue(0);
  const track = useRef<HTMLButtonElement>(null);
  const start = useRef<number | null>(null);
  const tapped = useRef(true);
  const finishing = useRef(false);
  const reduced = useReducedMotion();
  const flap = useTransform(progress, [0, 0.4, 1], [0, 175, 180]);
  const withdraw = useTransform(progress, [0, 0.27, 0.62], ["0%", "0%", "-93%"]);
  const paperZoom = useTransform(progress, [0, 0.32, 0.6, 0.88, 1], [1, 1, 1.15, 1.52, 1.88]);
  const unseal = useTransform(progress, [0, 0.13, 0.29], [1, 0.95, 0]);
  const peel = useTransform(progress, [0, 0.065, 0.29], [0, -3, 18]);
  const stamp = useTransform(progress, [0, 0.07, 0.3], [1, 0.93, 1.55]);
  const letterFade = useTransform(progress, [0, 0.58, 0.77], [1, 1, 0]);
  const slip = useTransform(progress, [0, 0.36, 0.62, 1], ["0%", "0%", "45%", "230%"]);
  const fade = useTransform(progress, [0, 0.22, 0.64], [1, 1, 0]);
  // Clear the envelope lettering before the live names come through the aperture.
  const shutter = photo || doors || fold;
  const lettering = useTransform(
    progress,
    shutter ? [0, 0.019, 0.118] : [0, 0.044, 0.14],
    [1, 1, 0],
  );
  const clear = useTransform(progress, [0, 0.72, 1], [1, 1, 0]);
  const left = useTransform(progress, [0.12, fold ? 0.28 : 0.2, 1], [0, fold ? -2 : -4, -93]);
  const right = useTransform(progress, [0.12, fold ? 0.81 : 1], [0, 93]);
  const up = useTransform(progress, [photo ? 0.12 : 0, 1], ["0%", "-105%"]);
  const down = useTransform(progress, [photo ? 0.12 : 0, 1], ["0%", "105%"]);
  const spin = useTransform(progress, [0, 0.15, 1], [0, -4, 105]);
  const zoom = useTransform(progress, [0, 0.15, 0.49, 0.86], [1, 0.96, 2.1, 6.5]);
  const iris = useTransform(progress, (p) => {
    const radius = Math.max(0, p - 0.14) * 106;
    return (
      "radial-gradient(circle at 50% 30%,transparent " +
      radius +
      "vmax,black " +
      (radius + 0.35) +
      "vmax)"
    );
  });
  const splitZoom = useTransform(progress, [0, 0.15, 0.84, 1], [1, 1.03, photo ? 1.22 : 1.32, 1.4]);
  const far = useTransform(progress, [0, 0.14, 0.72], [1, 0.94, photo ? 0.8 : 1.32]);
  const stubTurn = useTransform(progress, [0, 0.12, 0.44, 0.76], [0, -5, 19, 55]);
  const stubFly = useTransform(progress, [0, 0.12, 0.45, 0.79], ["0%", "3%", "18%", "120svh"]);
  const kink = useTransform(progress, [0, 0.14, 0.33, 0.82], [0, 7, 32, -82]);
  const slide = useTransform(progress, [0, 1], ["0%", "100%"]);
  const drift = useTransform(
    progress,
    [0, 0.32, 1],
    [0, postcard ? 8 : flight ? -9 : 4, postcard ? -27 : flight ? 19 : 12],
  );
  const turn = useTransform(progress, [0, 0.36, 0.78, 1], [0, -24, -123, -151]);
  const cardZoom = useTransform(progress, [0, 0.28, 0.65, 1], [1, 1.095, 1.32, 1.8]);
  const cardFade = useTransform(progress, [0, 0.52, 0.83], [1, 1, 0]);
  const leave = useTransform(progress, [0, 0.28, 1], ["0%", "1%", "-110%"]);
  const posterLift = useTransform(progress, [0, 0.23, 1], ["0%", "5%", "-140%"]);
  const takeoff = useTransform(progress, [0, 0.36, 1], ["0%", "-15%", "-150%"]);
  const route = useTransform(progress, [0, 0.23, 0.5, 1], ["0%", "-4%", "16%", "112%"]);
  // Let the invitation itself rise from the envelope or settle behind the folds.
  // The same progress value drives the cover when a guest reverses the gesture.
  const page = useRef<HTMLElement | null>(null);
  const projection = useTransform(
    progress,
    paper ? [0, 0.48, 0.66, 0.84, 1] : [0, 0.16, 0.7, 0.92, 1],
    paper
      ? [0.42, 0.42, 0.65, 0.94, 1]
      : photo
        ? [1.085, 1.085, 1.027, 1.002, 1]
        : [0.81, 0.81, 0.92, 0.99, 1],
  );
  function position(scale: number) {
    if (page.current)
      page.current.style.transform =
        "scale(" + scale + ") rotate(" + (paper ? (scale - 1) * 8 : 0) + "deg)";
  }
  useEffect(() => {
    const target = track.current?.closest("[data-kind]")?.nextElementSibling;
    if (target instanceof HTMLElement) {
      page.current = target;
      target.style.transformOrigin = "50% 44svh";
      position(projection.get());
    }
    return () => {
      progress.stop();
      if (page.current) {
        page.current.style.removeProperty("transform");
        page.current.style.removeProperty("transform-origin");
        page.current = null;
      }
    };
  }, [fold, paper, progress, projection]);
  useMotionValueEvent(projection, "change", position);

  function finish() {
    // A tap raises pointerup on the stage and can also click the nested button.
    if (finishing.current) return;
    finishing.current = true;
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onFinish();
      return;
    }
    animate(progress, 1, {
      duration: Math.max(
        0.32,
        (paper
          ? 1.96
          : fold
            ? 1.72
            : postcard
              ? 1.64
              : doors
                ? 1.83
                : theme === "mayil"
                  ? 1.88
                  : photo
                    ? 1.32
                    : 1.46) *
          (1 - progress.get()),
      ),
      ease: paper || fold ? [0.37, 0.04, 0.38, 1] : [0.45, 0, 0.17, 1],
      onComplete: onFinish,
    });
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (start.current === null || finishing.current || !track.current || !event.isPrimary) return;
    const delta = event.clientX - start.current;
    if (Math.abs(delta) > 5) tapped.current = false;
    if (!reduced)
      progress.set(Math.min(0.98, Math.max(0, delta / (track.current.clientWidth - 48))));
  }
  function release(cancelled: boolean) {
    if (start.current === null) return;
    start.current = null;
    if (!cancelled && (tapped.current || reduced || progress.get() > 0.46)) finish();
    else if (reduced) progress.set(0);
    else animate(progress, 0, { type: "spring", stiffness: 260, damping: 28 });
  }
  const names = envelopeTitle(data);

  const graphic = art && (
    <img src={poster ? "/weddings/filmy-small.webp" : art} alt="" draggable={false} />
  );
  return (
    <motion.div
      className={css.stage}
      data-kind={theme}
      dir="ltr"
      data-long={names.length > 14}
      style={{ opacity: paper || fold ? 1 : clear }}
      onPointerDown={(e) => {
        if (finishing.current || !e.isPrimary || e.button !== 0) return;
        progress.stop();
        start.current = e.clientX;
        tapped.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={move}
      onPointerUp={(e) => {
        if (e.isPrimary) release(false);
      }}
      onPointerCancel={() => release(true)}
      onLostPointerCapture={() => release(true)}
    >
      {fold ? (
        <div className={css.folds} aria-hidden>
          <motion.div style={{ rotateX: right }}>
            <img src={art} alt="" draggable={false} />
          </motion.div>
          <motion.div style={{ rotateX: left }} />
        </div>
      ) : doors || photo ? (
        <motion.div className={css.split} style={{ scale: splitZoom }} aria-hidden>
          <motion.div style={doors ? { rotateY: left } : { y: up }}>{graphic}</motion.div>
          <motion.div style={doors ? { rotateY: right } : { y: down }}>{graphic}</motion.div>
        </motion.div>
      ) : (
        <motion.div
          className={css.ground}
          style={{
            opacity: paper ? letterFade : clear,
            y: poster ? up : flight ? down : undefined,
            maskImage: theme === "mayil" ? iris : undefined,
            scale: postcard ? splitZoom : undefined,
          }}
        />
      )}
      {theme === "mayil" && (
        <motion.div className={css.wheel} style={{ rotate: spin, scale: zoom, opacity: fade }}>
          <Rangoli />
        </motion.div>
      )}
      <motion.div
        className={css.stageCopy}
        style={{
          opacity: paper ? 1 : postcard || poster || flight ? cardFade : lettering,
          y: flight ? takeoff : poster ? posterLift : postcard ? leave : undefined,
          scale: postcard ? cardZoom : flight || poster || paper ? undefined : far,
          rotateY: postcard ? turn : undefined,
          x: flight ? route : undefined,
          rotate: poster || postcard || flight ? drift : undefined,
        }}
      >
        {paper ? (
          <motion.div className={css.stationery} style={{ y: slip, scale: paperZoom }}>
            <motion.div className={css.sheet} style={{ y: withdraw, opacity: letterFade }}>
              <strong>{names}</strong>
              <img src={art} alt="" draggable={false} />
            </motion.div>
            <div className={css.pocket} />
            <motion.div className={css.address} style={{ opacity: unseal }}>
              <strong>{names}</strong>
            </motion.div>
            <motion.div className={css.flap} style={{ rotateX: flap }} />
            <motion.img
              className={css.wax}
              alt=""
              src="/invitation/lotus-seal.svg"
              style={{ opacity: unseal, scale: stamp, rotate: peel }}
            />
          </motion.div>
        ) : poster || postcard || flight ? (
          <div className={css.invite}>
            {flight && (
              <div className={css.flight} aria-hidden>
                <span>Boarding pass</span>
                <div>
                  <motion.i style={{ x: route }}>
                    <Plane size={20} />
                  </motion.i>
                </div>
                <Heart size={17} style={{ rotate: "none" }} />
              </div>
            )}
            <div className={css.print}>{graphic}</div>
            <motion.div
              className={css.message}
              style={
                flight ? { y: stubFly, rotateX: kink } : poster ? { rotateX: kink } : undefined
              }
            >
              <span>
                {poster
                  ? "A wedding premiere"
                  : flight
                    ? "Next stop · " +
                      ((!data.looks?.city?.hidden && data.city.trim()) || "Our wedding")
                    : "With love from " +
                      ((!data.looks?.city?.hidden && data.city.trim()) || "the two of us")}
              </span>
              <strong>{names}</strong>
              {date}
              {flight && <i aria-hidden className={css.barcode} />}
            </motion.div>
            {!flight && (
              <motion.div
                className={css.stub}
                aria-hidden
                style={{ rotate: stubTurn, scale: stamp, opacity: fade }}
              >
                {poster ? <Star fill="currentColor" /> : null}
              </motion.div>
            )}
          </div>
        ) : (
          <>
            {doors && (
              <motion.img
                className={css.seal}
                alt=""
                src="/invitation/lotus-seal.svg"
                style={{ rotate: peel, scale: stamp, opacity: unseal }}
              />
            )}
            {names !== "You’re invited" && <span>{t.invited}</span>}
            <strong dir="auto">{names}</strong>
            {date}
          </>
        )}
      </motion.div>
      <motion.button
        style={{ opacity: fade }}
        type="button"
        ref={track}
        className={css.track}
        aria-label={openLabel}
        onClick={(event) => {
          if (event.detail === 0 || tapped.current) finish();
        }}
      >
        <motion.span style={{ opacity: fade }}>{openLabel}</motion.span>
        <span className={css.rail}>
          <motion.span className={css.thumb} style={{ x: slide }}>
            <i>
              {flight ? (
                <Plane size={20} />
              ) : (
                <svg
                  viewBox="0 0 32 16"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  fill="none"
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d="M2 8H29M21 2Q24 6 30 8Q24 10 21 14" />
                </svg>
              )}
            </i>
          </motion.span>
        </span>
      </motion.button>
    </motion.div>
  );
}
