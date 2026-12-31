import { useId } from "react";
import type { Composition } from "./types";
import css from "./mehfil.module.css";

function Lantern() {
  return (
    <div className={css.lantern} aria-hidden>
      <svg viewBox="0 0 48 200" fill="none" stroke="#dbaf64" strokeWidth="1.25">
        <path d="M24 0v108m0 6v6M22 71l2-5 2 5-2 5Z" />
        <circle cx="24" cy="111" r="3" />
        <path
          d="M24 118c-2 13-16 9-16 22h32c0-13-14-9-16-22ZM8 143h32v27H8Zm0 30h32l-16 11ZM24 184v8"
          fill="#173132"
        />
        <path d="M14 140q0-6 10-15 10 9 10 15M16 174l8 10 8-10M6 141h36M6 171h36" />
        <path d="M10 146h5v21h-5Zm23 0h5v21h-5Zm-15 21v-14q0-4 6-8 6 4 6 8v14Z" fill="#ffbb43" />
        <path d="M24 165q-6-1 0-12 6 11 0 12Z" fill="#fff9dc" stroke="#fff9dc" />
        <circle cx="24" cy="194" r="2" fill="#dbaf64" />
      </svg>
    </div>
  );
}

// The pierced spandrels and gold fillets share one cusped profile.
// Stretching the centre never stretches the towers or the text.
function Arch() {
  const tile = useId();
  const arch =
    "M10 139V108Q9 86 39 84Q32 56 67 56Q64 35 98 38Q103 15 138 24Q162 20 180 3Q198 20 222 24Q257 15 262 38Q296 35 293 56Q328 56 321 84Q351 86 350 108V139";
  return (
    <svg aria-hidden className={css.arch} viewBox="0 0 360 140" preserveAspectRatio="none">
      <defs>
        <pattern id={tile} width="53" height="53" patternUnits="userSpaceOnUse">
          <image href="/weddings/print/deccan.svg" width="53" height="53" />
        </pattern>
      </defs>
      <path d={arch + "H360V0H0V139Z"} fill="#173443" />
      <path d={arch + "H360V0H0V139Z"} fill={"url(#" + tile + ")"} />
      <g fill="none">
        <path d={arch} stroke="#e3a757" strokeWidth="4" />
        <path d={arch} stroke="#624021" strokeWidth="1.8" />
        <path
          d={arch}
          stroke="#ffd07e"
          strokeWidth="1.1"
          strokeDasharray=".2 2.6"
          strokeLinecap="round"
        />
        <path d={arch} stroke="#cc9957" strokeWidth=".6" transform="translate(6 7)scale(.9666)" />
      </g>
    </svg>
  );
}

// A constellation is traced by hand in the arch, behind the two lanterns.
function Constellation() {
  return (
    <svg
      className={css.starMap}
      aria-hidden
      viewBox="0 0 360 140"
      fill="#ffe2a8"
      preserveAspectRatio="none"
    >
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(360 0) scale(-1 1)" : undefined}>
          <path
            d="M42 93L58 77 77 85 107 58 138 56"
            stroke="#ffe2a8"
            strokeWidth=".35"
            strokeDasharray="1 1.7"
            fill="none"
          />
          {[
            [42, 93, 1.1],
            [58, 77, 2.5],
            [77, 85, 1.4],
            [107, 58, 3.1],
            [138, 56, 1.15],
            [88, 120, 2],
            [141, 38, 0.95],
            [74, 66, 1.15],
          ].map(([x, y, r], i) => (
            <path
              className={css.star}
              style={{ animationDelay: 0.34 * i + 0.2 * side + "s" }}
              d="M0-1.8Q0 0 1.24 0Q0 0 0 1.8Q0 0-1.24 0Q0 0 0-1.8Z"
              transform={"translate(" + x + " " + y + ") scale(" + r + ")"}
              key={i}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

function Crescent() {
  return (
    <svg aria-hidden viewBox="0 0 150 74" className={css.crescent} fill="#f6cf89">
      <path d="M58 16A25 25 0 1 0 98 39A22 22 0 1 1 58 16" />
      <path d="M86 10L88 22L99 24L88 26L86 37L84 26L73 24L84 22ZM36 50L37 55L42 56L37 57L36 63L35 57L30 56L35 55ZM116 9L117 14L122 15L117 16L116 21L115 16L110 15L115 14" />
      <circle cx="107" cy="34" r="1.5" />
      <circle cx="23" cy="28" r="1.4" />
      <circle cx="98" cy="58" r="1" />
    </svg>
  );
}

export default function Mehfil({ names, greeting, date, city, portrait, mini }: Composition) {
  return (
    <div className={css.court}>
      <Arch />
      <Constellation />
      <Lantern />
      <Lantern />
      <div className={css.inscription}>
        <Crescent />
        {greeting}
        {names}
        {date}
        {city}
        {portrait}
      </div>
      <div className={css.cityscape} aria-hidden>
        <img
          alt=""
          width="680"
          height="236"
          src="/weddings/print/charminar.svg"
          loading={mini ? "lazy" : "eager"}
        />
      </div>
    </div>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (part === "family" || part === "rsvp")
    return (
      <div className={css.lamps} aria-hidden>
        <Lantern />
        <Lantern />
      </div>
    );
  if (part === "events") return <Crescent />;
  if (part === "gallery") return <Constellation />;
  return null;
}
