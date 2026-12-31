import { useId, useState } from "react";
import { CalendarPlus, Minus, Plus } from "lucide-react";
import { calendarFile, formatTime, type Invitation, type Theme } from "@/lib/weddings/model";
import { copy } from "@/lib/weddings/translations";
import css from "./correspondence.module.css";

type Props = { data: Invitation };
export const printFor = {
  phulkari: "ritual",
  chandni: "moon",
  palmgrove: "bloom",
  rajwada: "court",
  udaipur: "court",
  jaipur: "court",
  gulab: "court",
  mayil: "court",
  haldi: "bloom",
  gulmohar: "bloom",
  genda: "bloom",
  lotus: "bloom",
  pichwai: "bloom",
  shubh: "ritual",
  pheras: "ritual",
  kolkata: "ritual",
  muhurtham: "ritual",
  mandap: "type",
  editorial: "type",
  noor: "type",
  romance: "type",
  saanjh: "moon",
  mehfil: "moon",
  goa: "post",
  kerala: "post",
  himalayan: "post",
  shikara: "post",
  letter: "post",
  bollywood: "ticket",
  filmy: "ticket",
  baraat: "sketch",
  sangeet: "sketch",
  storybook: "sketch",
} as const satisfies Record<Theme, string>;

const grapheme =
  typeof Intl.Segmenter !== "undefined"
    ? new Intl.Segmenter("en", { granularity: "grapheme" })
    : null;
function initials(value: string) {
  const name = value.trim();
  return (
    grapheme?.segment(name)[Symbol.iterator]().next().value?.segment ||
    Array.from(name)[0] ||
    ""
  ).toUpperCase();
}
export function Monogram({ data, small = false }: Props & { small?: boolean }) {
  if (!data.first || !data.second || data.looks?.names?.hidden) return null;
  return (
    <bdi className={small ? css.small : css.monogram} dir="ltr" aria-hidden>
      {!small && (
        <svg viewBox="0 0 150 100" fill="none" stroke="currentColor">
          <ellipse cx="75" cy="50" rx="70" ry="42" strokeDasharray="1 3" />
          <ellipse cx="75" cy="50" rx="66" ry="38" strokeWidth=".8" />
          {[0, 180].map((a) => (
            <g key={a} transform={"rotate(" + a + " 75 50)"}>
              <path d="M50 9Q58 2 71 8M100 9Q92 2 79 8" />
              <path
                d="M75 15Q65 6 75 1Q85 6 75 15ZM75 15Q60 15 62 8Q68 7 75 15Q82 7 88 8Q90 15 75 15"
                fill="currentColor"
              />
              <circle cx="45" cy="10" r="1" fill="currentColor" />
              <circle cx="105" cy="10" r="1" fill="currentColor" />
            </g>
          ))}
        </svg>
      )}
      <bdi>{initials(data.first)}</bdi>
      <i>&amp;</i>
      <bdi>{initials(data.second)}</bdi>
    </bdi>
  );
}

// Small details from the print repeat in the clock and on the return stationery.
function Blossom({ kind }: { kind: (typeof printFor)[Theme] }) {
  if (kind === "moon")
    return (
      <g fill="currentColor">
        <path d="M0-40C3-10 7-5 25 0C7 5 3 10 0 40C-3 10-7 5-25 0C-7-5-3-10 0-40Z" />
        <circle r="3" cx="23" cy="-20" />
        <circle r="2" cx="-19" cy="23" />
      </g>
    );
  if (kind === "sketch")
    return (
      <path
        d="M3 35C-18 12-43-5-29-20Q-13-37 0-13Q18-42 32-23Q44-6 3 35ZM-35 5L-39-1M18-31L27-32M-7 12Q-15 6-18-2"
        strokeWidth="4"
      />
    );
  if (kind === "ticket")
    return (
      <path d="M0-43L10-12 43-12 16 7 26 40 0 20-26 40-16 7-43-12-10-12Z" fill="currentColor" />
    );
  if (kind === "type")
    return (
      <g>
        <ellipse rx="51" ry="31" transform="rotate(-30)" />
        <ellipse rx="51" ry="31" transform="rotate(30)" />
        <circle r="8" fill="currentColor" />
      </g>
    );
  if (kind === "post")
    return (
      <g>
        <circle r="41" />
        <circle r="35" strokeDasharray="2 4" />
        <path d="M0-31L6-6 24 0 6 6 0 31-6 6-24 0-6-6Z" />
        <path d="M0-31V31L6 6 24 0 6-6Z" fill="currentColor" />
      </g>
    );
  return (
    <g>
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={"rotate(" + i * 30 + ")"}>
          {kind === "court" ? (
            <path d="M0 8Q-18 22 0 43Q18 22 0 8M0 15Q-6 25 0 36Q6 25 0 15" />
          ) : kind === "ritual" ? (
            <path d="M0 7L-7 21L0 44L7 21ZM0 17L-2 21L0 30L2 21Z" />
          ) : (
            <path d="M0 6C-25 48 20 51 0 6Z" fill="currentColor" />
          )}
          <circle cy="48" r="1.5" fill="currentColor" />
        </g>
      ))}
      <circle r="6" fill="currentColor" />
    </g>
  );
}

export function Border({ data }: Props) {
  const id = useId();
  return (
    <aside className={css.border} aria-hidden>
      <svg
        viewBox="0 -170 180 340"
        preserveAspectRatio="xMaxYMid meet"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      >
        <defs>
          <g id={id}>
            <Blossom kind={printFor[data.theme]} />
          </g>
        </defs>
        <g id={id + "-spray"}>
          <path d="M182-147Q138-119 146-73T119-22Q139 33 98 60Q86 91 103 113Q126 135 168 110" />
          <path d="M181-110Q150-121 146-74Q136-94 120-101M128-38Q87-86 41-46M100 54Q74 24 66 3M107 114Q67 102 56 144" />
          <use href={"#" + id} x="146" y="-73" />
          <use href={"#" + id} transform="translate(117 -107) scale(.42)" />
          <use href={"#" + id} transform="translate(61 -55) scale(.56)" />
          <use href={"#" + id} transform="translate(69 5) scale(.7)" />
          <use href={"#" + id} transform="translate(123 53) scale(1.04)" />
          <use href={"#" + id} transform="translate(150 130) scale(.65)" />
          <use href={"#" + id} transform="translate(64 126) scale(.43)" />
        </g>
      </svg>
      <svg
        viewBox="0 -170 180 340"
        preserveAspectRatio="xMaxYMid meet"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      >
        <use href={"#" + id + "-spray"} />
      </svg>
    </aside>
  );
}
export function SaveDate({ data }: Props) {
  if (!data.order.includes("events") || !data.ceremony.name || data.looks?.date?.hidden)
    return null;
  return (
    <a
      className={css.save}
      download="wedding.ics"
      href="#calendar"
      onClick={(e) => {
        e.currentTarget.href =
          "data:text/calendar;charset=utf-8," +
          encodeURIComponent(calendarFile(data.ceremony, new Date(), crypto.randomUUID()));
      }}
    >
      <CalendarPlus size={16} strokeWidth={1.6} />
      {copy(data.language).saveEvent}
    </a>
  );
}
export function ReplyMark({ data }: Props) {
  const kind = printFor[data.theme];
  const date = data.looks?.date?.hidden ? "" : formatTime(data.ceremony.time, false, data.language);
  return (
    <div className={css.mark} aria-hidden dir="ltr">
      {kind === "post" || kind === "sketch" ? (
        <div className={css.post}>
          <i />
          <svg viewBox="0 0 173 116" stroke="currentColor" strokeWidth="1.1" fill="none">
            {[30, 37, 44, 51].map((y) => (
              <path key={y} d={"M1 " + y + "q13-9 31 0t31 0t31 0"} />
            ))}
            <circle cx="118" cy="53" r="32" />
            <circle cx="118" cy="53" r="28" strokeDasharray="2 3" />
            <g transform="translate(118 53) scale(.55)">
              <Blossom kind={kind} />
            </g>
          </svg>
        </div>
      ) : (
        <svg
          className={css.jewel}
          viewBox="-140 -51 280 102"
          fill="none"
          strokeWidth="1.45"
          stroke="currentColor"
        >
          <Blossom kind={kind} />
          {[-1, 1].map((dir) => (
            <g key={dir} transform={"scale(" + dir + " 1)"}>
              <path d="M59 0H134M62-6H105M62 6H105" />
              <path d="M109 0L117-6L125 0L117 6Z" fill="currentColor" />
            </g>
          ))}
        </svg>
      )}
      {!data.looks?.names?.hidden && data.first && data.second && (
        <bdi>
          {data.first} <i>&amp;</i> {data.second}
        </bdi>
      )}
      {date && <time>{date}</time>}
    </div>
  );
}
export function PartySize({ data }: Props) {
  const id = useId();
  const [party, setParty] = useState("1");
  const limit = data.rsvpLimit ?? 20;
  const label = copy(data.language).guests;
  function step(by: number) {
    setParty(String(Math.min(limit, Math.max(1, Math.trunc(Number(party)) + by))));
  }
  return (
    <div className={css.party}>
      <label htmlFor={id}>{label}</label>
      <div dir="ltr">
        <button
          type="button"
          aria-label={"−1 · " + label}
          disabled={Number(party) <= 1}
          onClick={() => step(-1)}
        >
          <Minus size={16} />
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          name="guests"
          min="1"
          max={limit}
          value={party}
          onChange={(event) => setParty(event.target.value)}
          required
        />
        <button
          type="button"
          aria-label={"+1 · " + label}
          disabled={Number(party) >= limit}
          onClick={() => step(1)}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
