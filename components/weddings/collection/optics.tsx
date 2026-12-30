import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { Language } from "@/lib/weddings/details";
import css from "./optics.module.css";

const captions: Record<Language, [string, string]> = {
  en: ["Reveal colour", "Switch to moonlight"],
  hi: ["रंग देखें", "चाँदनी देखें"],
  mr: ["रंग पाहा", "चांदणे पाहा"],
  bn: ["রং দেখুন", "জ্যোৎস্নায় দেখুন"],
  ta: ["நிறத்தைக் காண்க", "நிலவொளியில் காண்க"],
  te: ["రంగులో చూడండి", "వెన్నెలలో చూడండి"],
  ml: ["നിറത്തിൽ കാണുക", "നിലാവിൽ കാണുക"],
  gu: ["રંગ જુઓ", "ચાંદનીમાં જુઓ"],
  pa: ["ਰੰਗ ਵੇਖੋ", "ਚਾਨਣੀ ਵਿੱਚ ਵੇਖੋ"],
  kn: ["ಬಣ್ಣವನ್ನು ನೋಡಿ", "ಚಂದ್ರಬೆಳಕಿನಲ್ಲಿ ನೋಡಿ"],
  or: ["ରଙ୍ଗ ଦେଖନ୍ତୁ", "ଜହ୍ନର ଆଲୋକରେ ଦେଖନ୍ତୁ"],
  as: ["ৰং চাওক", "জোনাকী পোহৰত চাওক"],
  ur: ["رنگ دیکھیں", "چاندنی میں دیکھیں"],
};

export function Darkroom({ src, language = "en" }: { src: string; language?: Language }) {
  const [open, setOpen] = useState(false);
  const x = useMotionValue(50),
    y = useMotionValue(50);
  const px = useSpring(x, { stiffness: 220, damping: 32 });
  const py = useSpring(y, { stiffness: 220, damping: 32 });
  const focus = useTransform(() => px.get() + "% " + py.get() + "%");
  return (
    <motion.button
      type="button"
      className={css.lens}
      data-optics="colour"
      aria-label={captions[language][0]}
      aria-pressed={open}
      onClick={() => setOpen(!open)}
      onPointerMove={(event) => {
        if (
          open ||
          event.pointerType !== "mouse" ||
          window.matchMedia("(prefers-reduced-motion:reduce)").matches
        )
          return;
        const r = event.currentTarget.getBoundingClientRect();
        x.set((100 * (event.clientX - r.left)) / r.width);
        y.set((100 * (event.clientY - r.top)) / r.height);
      }}
      style={{ "--spot": focus } as React.ComponentProps<typeof motion.button>["style"]}
    >
      <img src={src} draggable={false} alt="" />
      <svg viewBox="0 0 46 46" fill="none" stroke="currentColor" aria-hidden>
        <circle cx="23" cy="23" r="18" />
        <path d="M23 5a18 18 0 0 1 0 36Z" fill="currentColor" />
        <circle cx="23" cy="23" r="14" strokeDasharray="1 3" />
      </svg>
    </motion.button>
  );
}

export function Evening({ language = "en" }: { language?: Language }) {
  const [night, setNight] = useState(false);
  const start = useRef<number | null>(null);
  return (
    <button
      type="button"
      className={css.orbit}
      aria-label={captions[language][1]}
      aria-pressed={night}
      data-optics="night"
      onPointerDown={(e) => {
        start.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onPointerUp={(e) => {
        if (start.current !== null && Math.abs(e.clientX - start.current) > 22) {
          setNight(e.clientX < start.current);
          start.current = null;
        }
      }}
      onClick={(e) => {
        if (e.detail === 0 || start.current !== null) setNight(!night);
        start.current = null;
      }}
    >
      <svg aria-hidden viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="30" cy="30" r="29" fill="#361e27" />
        <circle cx="30" cy="30" r="25" strokeDasharray="1 3" />
        {night ? (
          <g>
            <circle cx="30" cy="30" r="10" fill="currentColor" />
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M30 16V11" transform={"rotate(" + 30 * i + " 30 30)"} />
            ))}
          </g>
        ) : (
          <>
            <path d="M38 41A15 15 0 1 1 29 15A16 16 0 0 0 38 41Z" fill="currentColor" />
            <path d="M38 17L39.5 22 44 24 39.5 26 38 31 36 26 32 24 36 22Z" />
          </>
        )}
      </svg>
    </button>
  );
}

export function Constellation() {
  return (
    <svg className={css.stars} aria-hidden viewBox="0 0 360 360" fill="#fbe7cc">
      <path
        d="M90 80L131 114 188 47 222 94 285 115"
        fill="none"
        stroke="#ffd6a2"
        opacity=".43"
        strokeDasharray="2 3"
      />
      {[
        [90, 80],
        [131, 114],
        [188, 47],
        [222, 94],
        [285, 115],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ")"}
          d="M-5 0L-1-1 0-7 1-1 5 0 1 1 0 7-1 1Z"
        />
      ))}
      {Array.from({ length: 55 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 151 + 36) % 353}
          cy={(i * i * 51 + 63) % 199}
          r={i % 4 === 0 ? 1.35 : 0.68}
        />
      ))}
    </svg>
  );
}
