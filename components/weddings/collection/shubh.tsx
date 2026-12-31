import type { Composition } from "./types";
import css from "./shubh.module.css";

// A single floral block prints at all four corners of the red leaf.
function Corner() {
  return (
    <svg
      className={css.corner}
      aria-hidden
      viewBox="0 0 116 116"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M2 113L2 2H113M9 95V22Q22 22 22 9H95M4 4L43 43M30 30C52 19 56 58 86 28C101 13 74 8 75 22C76 29 82 23 79 20M30 30C19 52 58 56 28 86C13 101 8 74 22 75C29 76 23 82 20 79"
        strokeWidth="1.7"
      />
      <g fill="currentColor">
        <path d="M26 26Q16 35 15 50Q27 43 26 26M26 26Q35 16 50 15Q43 27 26 26M44 27Q51 16 67 20Q62 33 44 27M27 44Q16 51 20 67Q33 62 27 44M56 40Q58 55 78 44Q69 39 56 40M40 56Q55 58 44 78Q39 69 40 56" />
        <path d="M8 8L16 10L10 16ZM8 101Q18 106 15 112Q4 110 8 101M101 8Q106 18 112 15Q110 4 101 8" />
      </g>
      <path
        d="M43 43Q53 68 79 79Q70 56 43 43ZM48 50Q64 73 58 83Q38 64 48 50M50 48Q73 64 83 58Q64 38 50 48"
        fill="#f5a81d"
        strokeWidth="1.5"
      />
      <path d="M43 43L70 70M51 59L56 76M59 51L76 56" stroke="#9d2e17" strokeWidth="1.5" />
      <path d="M35 7H108M7 35V108" strokeWidth="2.5" strokeDasharray=".1 5" />
      <circle cx="86" cy="86" r="2.9" fill="currentColor" />
      <circle cx="30" cy="30" r="4" fill="currentColor" />
    </svg>
  );
}

function Lamp() {
  return (
    <svg
      aria-hidden
      className={css.lamp}
      viewBox="-88 0 176 64"
      fill="none"
      stroke="var(--gold)"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[-1, 1].map((dir) => (
        <g key={dir} transform={"scale(" + dir + " 1)"}>
          <path d="M39 39H82M43 34H65M3 7L5 1M10 12L14 5M16 18L23 13M19 26L29 23" />
          <circle cx="84" cy="39" r="2" fill="var(--gold)" />
          <path d="M74 39Q62 30 53 39Q62 48 74 39Z" fill="var(--gold)" />
        </g>
      ))}
      <g className={css.flame}>
        <path d="M0 36Q-17 33-10 21Q-6 30-2 23Q-6 16 0 4Q2 15 10 22Q17 33 0 36Z" fill="#ffae36" />
        <path d="M0 35Q-6 31-1 26L1 20Q10 30 0 35Z" fill="#fff9cf" stroke="none" />
      </g>
      <path d="M-29 37H29Q22 50 4 51L9 56H-9L-4 51Q-22 50-29 37Z" fill="#e89323" />
      <path d="M-28 39Q-17 45 0 44Q17 45 28 39M-11 59H11M-16 62H16" />
      <ellipse cy="36" rx="31" ry="3.2" />
    </svg>
  );
}

export default function ShubhVivah({
  data,
  mini,
  greeting,
  names,
  portrait,
  date,
  city,
  art,
}: Composition) {
  return (
    <>
      <div className={css.plate}>
        {data.shubhHeading !== false && (
          <div className={css.inscription} lang="hi" dir="ltr">
            शुभ विवाह
          </div>
        )}
        <div className={css.woodcut}>
          <img
            alt=""
            width="1536"
            height="1024"
            src={art}
            loading={mini ? "lazy" : "eager"}
            fetchPriority={mini ? "auto" : "high"}
          />
        </div>
      </div>
      <div className={css.dedication}>
        <Corner />
        <Corner />
        <Corner />
        <Corner />
        <Lamp />
        {greeting}
        {names}
        {portrait}
        <div className={css.imprint}>
          {date}
          {city}
        </div>
      </div>
    </>
  );
}

// The cover blocks are reused as a temple border, with a row of oil lamps at dusk.
export function SectionArt({ part }: { part: string }) {
  if (part === "family" || part === "rsvp")
    return (
      <div className={css.corners} aria-hidden>
        <Corner />
        <Corner />
        <Corner />
        <Corner />
      </div>
    );
  if (part === "countdown")
    return (
      <div className={css.lights} aria-hidden>
        {Array.from({ length: 5 }, (_, i) => (
          <Lamp key={i} />
        ))}
      </div>
    );
  if (part === "footer") return <Lamp />;
  return null;
}
