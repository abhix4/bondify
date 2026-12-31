import { Collect } from "../keepsake";
import type { Composition } from "./types";
import css from "./letter.module.css";

function Stamp({ year, data }: { year: string; data?: Composition["data"] }) {
  return (
    <div className={css.postage}>
      <div className={css.stamp} aria-hidden>
        <svg viewBox="0 0 44 56" fill="none" stroke="currentColor" strokeWidth=".85">
          <rect x="1" y="1" width="42" height="54" />
          <rect x="4" y="4" width="36" height="48" strokeDasharray="1 2" />
          <path d="M14 47C27 31 15 31 23 21M20 38Q29 27 34 31Q32 36 20 38ZM19 38Q9 37 10 29Q17 30 19 38Z" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d="M22 20Q15 8 22 8T22 20Z" transform={`rotate(${i * 40} 22 20)`} />
          ))}
          <circle cx="22" cy="20" r="3" fill="currentColor" />
        </svg>
      </div>
      <svg
        aria-hidden
        className={css.cancel}
        viewBox="0 0 120 54"
        stroke="currentColor"
        fill="none"
        strokeWidth=".95"
      >
        {[0, 1, 2, 3].map((n) => (
          <path
            key={n}
            transform={`translate(0 ${n * 6})`}
            d="M2 16C13 10 22 22 34 16S54 19 65 16"
          />
        ))}
        <circle r="25" cx="91" cy="27" />
        <circle r="22" cx="91" cy="27" strokeDasharray="1 1.5" />
        <path d="M72 19H110M72 35H110M84 13H98M84 41H98" />
        {year ? (
          <text
            x="91"
            y="31"
            textAnchor="middle"
            fill="currentColor"
            stroke="none"
            fontFamily="Georgia,serif"
            fontSize="12"
            letterSpacing="1"
          >
            {year}
          </text>
        ) : (
          <path d="M85 27H97M91 21V33" />
        )}
      </svg>
      {data && <Collect data={data} className={css.lift} />}
    </div>
  );
}

export default function Letter({
  data,
  names,
  greeting,
  city,
  date,
  portrait,
  art,
  mini,
  editing,
}: Composition) {
  const year = data.looks?.date?.hidden ? "" : data.ceremony.time.slice(0, 4);
  return (
    <div className={css.bundle}>
      <div className={css.paper}>
        <div className={css.ribbon} aria-hidden>
          <svg viewBox="0 0 86 86" fill="none" stroke="currentColor" strokeLinecap="round">
            <circle cx="43" cy="43" r="35" />
            <circle cx="43" cy="43" r="32" strokeDasharray="1 3" strokeWidth="1.4" />
            <path d="M43 67Q32 48 43 37T43 19Q51 29 43 38M43 66Q56 46 43 38Q34 31 43 19M40 59Q32 43 19 42Q20 54 40 59M46 59Q55 43 67 42Q64 56 46 59M42 50Q45 38 61 29Q64 46 42 50M43 50Q41 37 25 29Q25 43 43 50" />
            <path d="M26 36L38 46M60 35L48 46M25 47L36 56M60 47L49 56" strokeWidth=".7" />
          </svg>
        </div>
        <Stamp year={year} data={mini || editing ? undefined : data} />
        <div
          className={css.note}
          data-fit={Math.max(data.first.length, data.second.length) > 6 ? "medium" : "display"}
        >
          {greeting}
          {names}
          <svg
            className={css.flourish}
            aria-hidden
            viewBox="0 0 165 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          >
            <path pathLength="1" d="M2 14C63 7 174 1 159 7S17 22 32 14Q47 6 132 12" />
          </svg>
        </div>
        {portrait}
        <div className={css.sent}>
          <img
            className={css.botanical}
            src={art}
            loading={mini ? "lazy" : "eager"}
            width={1000}
            height={1000}
            alt=""
          />
          <div className={css.address}>
            {date}
            {city}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SectionArt({ part, data }: { part: string; data: Composition["data"] }) {
  if (part === "events")
    return (
      <div className={css.postscript} aria-hidden>
        <Stamp year={data.looks?.date?.hidden ? "" : data.ceremony.time.slice(0, 4)} />
      </div>
    );
  if (part === "countdown" || part === "rsvp")
    return (
      <div className={css.pressed} aria-hidden>
        <img loading="lazy" src="/weddings/collection/detail-letter.webp" alt="" />
      </div>
    );
  return null;
}
