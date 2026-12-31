import type { Composition } from "./types";
import css from "./haldi.module.css";

// The centre of the shape grows independently of both scalloped edges.
function Scallop({ lower = false }: { lower?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 90"
      preserveAspectRatio="none"
      className={lower ? css.lower : css.upper}
    >
      <path
        fill="currentColor"
        d="M0 90Q1 59 39 59Q36 26 90 36Q90 13 120 17Q150 19 160 0Q170 19 200 17Q230 13 230 36Q284 26 281 59Q319 59 320 90Z"
      />
      <path
        fill="none"
        stroke="#f9973f"
        strokeWidth="1.4"
        strokeDasharray="1 5"
        strokeLinecap="round"
        d="M7 90Q10 64 46 66Q41 34 96 43Q95 22 121 25Q146 26 160 11Q174 26 199 25Q225 22 224 43Q279 34 274 66Q310 64 313 90"
      />
    </svg>
  );
}

// Each strip shows one strand of the same cached print. This keeps the
// stagger independent without cloning thousands of SVG nodes on the page.
function Toran() {
  return (
    <div className={css.toran} aria-hidden>
      {Array.from({ length: 15 }, (_, i) => (
        <span
          key={i}
          className={css.strand}
          style={{
            backgroundPositionX: (i / 14) * 100 + "%",
            animationDelay: Math.abs(7 - i) * 0.06 + "s",
          }}
        />
      ))}
    </div>
  );
}

export default function Haldi({ names, greeting, date, city, portrait }: Composition) {
  return (
    <>
      <div aria-hidden className={css.fabric}>
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className={css.print}>
        <Toran />
        <div className={css.paper}>
          <Scallop />
          <span aria-hidden className={css.geru} />
          {greeting}
          {names}
          {portrait}
          {date}
          {city}
          <Scallop lower />
        </div>
        <div className={css.birds} aria-hidden />
      </div>
    </>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (part === "countdown")
    return (
      <div className={css.canopy} aria-hidden>
        <Toran />
      </div>
    );
  if (part === "family" || part === "rsvp")
    return (
      <div className={css.marigolds} aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    );
  return null;
}
