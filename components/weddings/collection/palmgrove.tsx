import { useId, type CSSProperties } from "react";
import { ArrowDown } from "lucide-react";
import type { Invitation } from "@/lib/weddings/model";
import { copy } from "@/lib/weddings/translations";
import type { Composition } from "./types";
import css from "./palmgrove.module.css";

// Each leaflet follows the spine of a curved frond. Keep the trunks uneven like a block print.
const leaflets = Array.from({ length: 10 }, (_, i) => {
  const x = 2 + i * 2.4;
  const y = 0.034 * (x - 13) ** 2 - 6;
  return "M" + x.toFixed(1) + " " + y.toFixed(1) + "l4 7-1-5 2 3-3-5Z";
}).join("");
function Palm({ id }: { id: string }) {
  return (
    <g id={id} fill="currentColor">
      <path id={id + "-leaf"} d={"M0 0Q13 -16 28 2Q14 -9 0 2Z" + leaflets} />
      <path d="M-9 57 Q-1 29 -1 0 L1 0 Q1 31 -4 57Z" />
      {[
        [-1, 35],
        [-1, -4],
        [-1, -43],
        [1, -78],
        [1, -30],
        [1, 15],
        [1, 53],
      ].map(([side, angle]) => (
        <use
          key={angle}
          href={"#" + id + "-leaf"}
          transform={"scale(" + side + " 1) rotate(" + angle + ")"}
        />
      ))}
      <circle cx="-1" cy="3" r="2" />
      <circle cx="3" cy="2" r="2.4" />
    </g>
  );
}

function Island() {
  const palm = useId();
  return (
    <svg aria-hidden className={css.island} viewBox="0 0 130 104" fill="none">
      <defs>
        <Palm id={palm} />
      </defs>
      <circle cx="65" cy="58" r="20" fill="var(--sunset)" />
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M10 88H120M18 93h25m46 0h19m-62 5h25m-17-5h24M70 23q5-2 7 3q2-7 8-6m-5 13q3-2 6 1q0-5 5-5" />
        <path d="M20 87Q31 77 47 83Q71 78 112 87Z" fill="currentColor" />
      </g>
      <use href={"#" + palm} transform="translate(43 31) rotate(-2)" />
      <use href={"#" + palm} transform="translate(101 47) scale(-.69 .69)" />
    </svg>
  );
}

function Postmark({ data }: { data: Invitation }) {
  const path = useId();
  const words = copy(data.language);
  return (
    <svg aria-hidden className={css.postmark} viewBox="0 0 120 120" fill="none">
      <circle cx="60" cy="60" r="58" fill="var(--tomato)" />
      <g stroke="currentColor" strokeWidth="1">
        <circle cx="60" cy="60" r="55" strokeDasharray="2 2" />
        <circle cx="60" cy="60" r="33" />
      </g>
      <path id={path} d="M20,60a40,40 0 1,1 80,0" />
      <path id={path + "-bottom"} d="M13,60a47,47 0 1,0 94,0" />
      <text fill="currentColor" textAnchor="middle">
        <textPath href={"#" + path} startOffset="50%">
          {words.invited}
        </textPath>
        <textPath href={"#" + path + "-bottom"} startOffset="50%">
          {words.open}
        </textPath>
      </text>
      <path
        fill="currentColor"
        d="M17 55l1 4l4 1l-4 1l-1 4l-1-4l-4-1l4-1zm86 0l1 4l4 1l-4 1l-1 4l-1-4l-4-1l4-1z"
      />
    </svg>
  );
}

function Waves() {
  return (
    <svg
      className={css.waves}
      viewBox="0 0 100 16"
      stroke="currentColor"
      strokeWidth="1.45"
      fill="none"
      aria-hidden
    >
      {[5, 11].map((y) => (
        <path key={y} d={"M0 " + y + "q5-5 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0"} />
      ))}
    </svg>
  );
}

export default function PalmGrove({
  data,
  names,
  greeting,
  portrait,
  city,
  date,
  onAdvance,
}: Composition) {
  const longest = Math.max(4, ...[data.first, data.second].map((name) => Array.from(name).length));
  return (
    <>
      <div aria-hidden className={css.shore}>
        <div />
      </div>
      <div className={css.letter} style={{ "--longest": longest } as CSSProperties}>
        {portrait || <Island />}
        {greeting}
        {names}
        <Waves />
        <div className={css.location} data-date-hidden={data.looks?.date?.hidden}>
          {date}
          {city}
        </div>
      </div>
      {onAdvance && (
        <button
          type="button"
          className={css.seal}
          onClick={onAdvance}
          aria-label={copy(data.language).advance}
        >
          <Postmark data={data} />
          <ArrowDown size={25} strokeWidth={1.5} aria-hidden />
        </button>
      )}
    </>
  );
}

export function SectionArt({ part }: { data: Invitation; part: string }) {
  switch (part) {
    case "family":
    case "footer":
      return <Island />;
    case "rsvp":
      return <div aria-hidden className={css.airmail} />;
    case "story":
    case "events":
    case "gallery":
      return <Waves />;
    default:
      return null;
  }
}
