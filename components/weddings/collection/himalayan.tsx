import type { Composition } from "./types";
import css from "./himalayan.module.css";

export default function Himalayan({ names, greeting, portrait, date, city, data }: Composition) {
  const length = (data.first.length || 6) + (data.second.length || 5);
  const separate = Boolean(date && city && !data.looks?.date?.hidden && !data.looks?.city?.hidden);
  return (
    <>
      <div aria-hidden className={css.valley} />
      <div className={css.sky} data-compact={length > 10} data-stack={length > 15}>
        {greeting}
        {names}
        <div className={css.details} data-divider={separate}>
          {date}
          {city}
        </div>
      </div>
      {portrait}
    </>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (!["events", "story", "gallery", "family", "guide"].includes(part)) return null;
  return <span className={css.folio} aria-hidden />;
}
