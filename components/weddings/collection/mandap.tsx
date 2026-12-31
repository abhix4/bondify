import type { CSSProperties } from "react";
import type { Composition } from "./types";
import css from "./mandap.module.css";

export default function Mandap({
  names,
  greeting,
  date,
  city,
  portrait,
  art,
  data,
  mini,
}: Composition) {
  // Allow room on the second line for the large calligraphic ampersand.
  const first = Array.from(data.first).length || 6;
  const second = Array.from(data.second).length || 5;
  const measure = {
    "--letters": Math.max(first, second + 2, 5),
  } as CSSProperties;
  return (
    <>
      <div className={css.inscription} style={measure} data-inline={first + second <= 9}>
        <div className={css.salutation}>{greeting}</div>
        {names}
      </div>
      <div className={css.plate}>
        {portrait || (
          <img
            className={css.garden}
            src={art}
            alt=""
            width={1086}
            height={1448}
            loading={mini ? "lazy" : "eager"}
            fetchPriority={mini ? "auto" : "high"}
          />
        )}
      </div>
      {((date && !data.looks?.date?.hidden) || (city && !data.looks?.city?.hidden)) && (
        <div className={css.dateline}>
          {date}
          {city}
        </div>
      )}
    </>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (part === "events") return <div className={css.ceremony} aria-hidden />;
  if (part === "family" || part === "footer") return <div className={css.birds} aria-hidden />;
  return null;
}
