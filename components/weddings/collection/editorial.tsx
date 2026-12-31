import { Darkroom } from "./optics";
import type { Composition } from "./types";
import css from "./editorial.module.css";

// The second print is taken from the couple's own visible gallery. The masthead
// and broadside work independently of either upload.
export default function Editorial({
  data,
  editing,
  mini,
  art,
  names,
  greeting,
  date,
  city,
  portrait,
}: Composition) {
  // Reserve the last column of the first line for the hand-lettered ampersand.
  const characters = Math.max(Array.from(data.first).length + 1, Array.from(data.second).length);
  const fit =
    characters > 9 ? "long" : characters > 7 ? "medium" : characters > 4 ? "short" : "display";
  const photos = data.order.includes("gallery")
    ? data.photos.filter((src) => src !== data.cover)
    : [];
  const proof = photos[1] || photos[0];
  return (
    <div className={css.spread} data-fit={fit}>
      <div className={css.runningHead}>
        {greeting}
        {city}
      </div>
      <div className={css.masthead}>{names}</div>
      <div className={css.folio}>
        {date}
        <svg
          aria-hidden
          className={css.fleur}
          viewBox="0 0 78 78"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        >
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              pathLength="1"
              transform={`rotate(${i * 36} 39 39)`}
              d="M39 39C17 22 34 2 43 7C50 11 46 26 39 39Z"
            />
          ))}
          <circle cx="39" cy="39" r="5" fill="currentColor" />
        </svg>
      </div>
      <div className={css.plate}>
        {portrait || (
          <img
            alt=""
            src={art}
            width={1024}
            height={1536}
            loading={mini ? "lazy" : "eager"}
            fetchPriority={mini ? "auto" : "high"}
          />
        )}
        {!mini && !editing && (
          <Darkroom language={data.language} src={portrait ? data.cover : art} />
        )}
      </div>
      {proof && (
        <div className={css.proof} aria-hidden>
          <img src={proof} alt="" width="320" height="400" loading={mini ? "lazy" : "eager"} />
        </div>
      )}
    </div>
  );
}

// The printed page numbers follow the order of visible chapters.
export function SectionArt({ data, part }: { data: Composition["data"]; part: string }) {
  if (!["events", "story", "rsvp", "countdown", "gallery", "family"].includes(part)) return null;
  const year = data.looks?.date?.hidden ? "" : data.ceremony.time.slice(0, 4);
  return (
    <div className={css.index} aria-hidden>
      <span>{year}</span>
      <svg viewBox="0 0 24 24" stroke="currentColor" fill="none">
        <circle cx="12" cy="12" r="9" />
        <path d="M0 12h24M12 0v24" />
      </svg>
    </div>
  );
}
