import { memo, useId, type CSSProperties } from "react";
import { ArrowDown } from "lucide-react";
import type { Invitation } from "@/lib/weddings/model";
import { copy } from "@/lib/weddings/translations";
import type { Composition } from "./types";
import wash from "./watercolour.module.css";
import css from "./phulkari.module.css";

// Alternate the two faces of each petal, like sunlight catching satin stitches.
function Phul() {
  return (
    <g>
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path fill="#cc3761" d="M0-24L9-15 0-5 -9-15Z" />
          <path fill="#f27542" d="M0-24L9-15 0-5Z" />
          <path fill="#ffbe59" d="M0-20L5-15 0-10 -5-15Z" />
          <path fill="#dc8950" d="M13-13V-4L5-4 4-13Z" />
          <path fill="#ffc567" d="M13-13V-4H4Z" />
          <path fill="#ac184d" d="M0-5L5 0H0Z" />
        </g>
      ))}
      <path fill="#ffdf80" d="M0-3L3 0 0 3 -3 0Z" />
    </g>
  );
}

function Ribbon() {
  return (
    <svg className={css.ribbon} aria-hidden viewBox="-105 -25 210 50">
      <path stroke="currentColor" strokeDasharray="3 2" d="M-105 0H-33M105 0H33" />
      <path fill="currentColor" d="M-37 0l6-5 6 5-6 5ZM37 0l-6-5-6 5 6 5Z" />
      <Phul />
    </svg>
  );
}

// A pair of parakeets on a single branch. Shared geometry keeps their stitches mirrored.
function Pair() {
  const id = useId();
  return (
    <svg className={css.pair} aria-hidden viewBox="-164 -72 328 126">
      <defs>
        <g id={id}>
          <path fill="#ac5043" d="M0 23H122L137 8h5l-18 19H0Z" />
          <path fill="#d49135" d="M120 23l-18-18h8l18 18Zm-25 0-9-9h6l9 9Z" />
          <path fill="#32766b" d="M118 13v-24h8V5Zm17-15h9v9h-9Zm-33 31h18l-12 12H90Z" />
          <path fill="#e9883b" d="M80-11h17l22 24h-15Zm-3 37h21L81 43H60Z" />
          <path fill="#fbba55" d="M77 26h21L60 43ZM80-11h17l22 24Z" />
          <g className={css.bird}>
            <path fill="#b84932" d="M43 25V4h4v21Zm16 0V4h4v21Z" />
            <path fill="#146363" d="M42-25 61-9h33L69 15H45L29 0v-43h22l-9 10Z" />
            <path fill="#248984" d="M29-43h22v32L62 1H46L29-16ZM52 3l11-10h22L73 5H55Z" />
            <path fill="#d23958" d="M50-10h37L61 13 42-2Zm29 2h13l27 27h-13Z" />
            <path fill="#f79036" d="M50-10h37L53 8 42-2Zm35 2h7l27 27Z" />
            <path fill="#ebad47" d="M29-43h22l-9-10ZM11-32l18-11v11Z" />
            <path fill="#dc3c42" d="M11-32h18l-5 5Z" />
            <path fill="#fff3ce" d="M34-39h7v7h-7Z" />
            <path fill="#43132c" d="M34-37h4v4h-4Z" />
            <path stroke="#fbd66a" strokeWidth="3.5" d="M28-22h24" />
            <path
              stroke="#ffdf85"
              strokeWidth="1.5"
              strokeDasharray="2.5 2"
              d="M29-17h23M50-8L45-3l15 13L80-8M32-13V0l11 11"
              fill="none"
            />
          </g>
          <g transform="translate(103 -37) scale(.88)">
            <Phul />
          </g>
          <g transform="translate(146 -12) scale(.57)">
            <Phul />
          </g>
          <g transform="translate(72 -26) scale(.34)">
            <Phul />
          </g>
          <path fill="#297b68" d="M92-42L72-62h10l9 9Zm23 20v-9l11-11h10Zm-76 52h14L41 42H27Z" />
        </g>
      </defs>
      <use href={"#" + id} />
      <use href={"#" + id} transform="scale(-1 1)" />
      <g transform="translate(0 8) scale(1.12)">
        <Phul />
      </g>
      <path fill="#ba2546" d="M0-34l-6-6v-6h5l1 2 1-2h5v6Z" />
    </svg>
  );
}

// Keep the civil date in India even when a guest opens the site overseas.
const WeddingMonth = memo(function WeddingMonth({ data }: { data: Invitation }) {
  const day = new Date(data.ceremony.time.slice(0, 10) + "T12:00:00Z");
  if (data.looks?.date?.hidden || !Number.isFinite(day.valueOf())) return null;
  const first = new Date(day);
  first.setUTCDate(1);
  const last = new Date(day);
  last.setUTCMonth(day.getUTCMonth() + 1, 0);
  const locale = (data.language || "en") + "-IN";
  const number = new Intl.NumberFormat(locale);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" });
  return (
    <aside className={css.calendar} aria-hidden>
      <Ribbon />
      <time suppressHydrationWarning>
        {day.toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" })}
      </time>
      <div>
        {Array.from({ length: 7 }, (_, i) => (
          <b key={i} suppressHydrationWarning>
            {weekday.format(Date.UTC(2024, 0, 7 + i))}
          </b>
        ))}
        {Array.from({ length: last.getUTCDate() }, (_, i) => (
          <i
            key={i}
            style={i === 0 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined}
            data-wedding={day.getUTCDate() === i + 1}
            suppressHydrationWarning
          >
            {number.format(i + 1)}
          </i>
        ))}
      </div>
    </aside>
  );
});

export function SectionArt({ data, part }: { data: Invitation; part: string }) {
  switch (part) {
    case "family":
      return <Pair />;
    case "countdown":
      return <WeddingMonth data={data} />;
    case "gallery":
    case "events":
    case "story":
      return <Ribbon />;
    case "rsvp":
    case "footer":
      return <i aria-hidden className={css.hem} />;
    default:
      return null;
  }
}

export default function Phulkari({
  data,
  greeting,
  names,
  date,
  city,
  portrait,
  onAdvance,
}: Composition) {
  const length = Array.from(data.first + data.second).length;
  return (
    <>
      <div aria-hidden className={wash.painting} />
      <div className={wash.air} aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div
        className={wash.title + " " + css.lettering}
        style={{ "--letters": Math.max(length, 1) } as CSSProperties}
      >
        {portrait}
        {greeting}
        {names}
        <div className={css.details}>
          {date}
          {date && city && !data.looks?.date?.hidden && !data.looks?.city?.hidden && (
            <svg aria-hidden viewBox="-25 -25 50 50">
              <Phul />
            </svg>
          )}
          {city}
        </div>
      </div>
      {onAdvance && (
        <button
          type="button"
          className={wash.advance + " " + css.advance}
          aria-label={copy(data.language).advance}
          onClick={onAdvance}
        >
          <ArrowDown size={21} strokeWidth={1.4} aria-hidden />
        </button>
      )}
      <i aria-hidden className={css.hem} />
    </>
  );
}
