import type { Composition } from "./types";
import css from "./gulmohar.module.css";

// Each wing has its own hinge at the thorax.
function Butterfly() {
  return (
    <svg
      className={css.butterfly}
      aria-hidden
      viewBox="-52 -44 104 88"
      stroke="#3b3822"
      strokeLinejoin="round"
      fill="none"
    >
      {[1, -1].map((side) => (
        <g transform={"scale(" + side + " 1)"} key={side}>
          <g className={css.wing}>
            <path
              d="M1-6C7-9 34-43 47-39C54-25 43-9 29 3C39 10 29 26 24 25C23 30 21 28 18 28L16 40L13 30Q1 29 1 11Z"
              fill="#33331c"
            />
            <path
              d="M3-4Q29-34 40-34Q44-24 27-1L11 2Q4 5 3-4M5 6Q21 2 27 3Q31 11 22 20Q7 30 5 6Z"
              fill="#91c8c6"
            />
            <path d="M2 2L22-19L40-34M3 4L23-12L29-8M3 4L18 7L27 3M4 5L17 10L25 16M3 6L11 12L15 24M24-13L28-22L28-30" />
            <path d="M8 22Q15 27 28 18L23 23L16 27L11 26Z" fill="#f18e32" stroke="none" />
            <path
              d="M46-32Q46-21 30-3M30 5Q32 15 22 24"
              strokeDasharray="1.2 3.5"
              strokeWidth="2.2"
              strokeLinecap="round"
              stroke="#ffe1ae"
            />
          </g>
        </g>
      ))}
      <ellipse rx="2" ry="14" fill="#3b3822" />
      <circle cy="-15" r="3" fill="#3b3822" />
      <path d="M0-16Q2-29 12-33M0-16Q-2-29-12-33" />
    </svg>
  );
}

function FallenPetals() {
  return (
    <div aria-hidden className={css.rain}>
      {[
        [2, 17, -34],
        [21, 12, 77],
        [48, 33, 136],
        [34, 44, -40],
        [76, 39, 20],
        [86, 62, -27],
        [63, 77, 33],
        [22, 90, -55],
      ].map(([x, y, a], i) => (
        <svg
          viewBox="-20 -10 40 20"
          key={x}
          style={{ left: x + "%", top: y + "%", rotate: a + "deg", animationDelay: i * 0.09 + "s" }}
          className={css.petal}
        >
          <path
            d="M-19 5Q-11 4-6-4Q1-11 8-8Q18-6 17-1Q21 4 10 6Q-1 9-13 4Z"
            fill={i % 2 ? "#e24a1c" : "#b52d18"}
          />
          <path
            d="M-15 5Q-3 1 9-1M-6 2L6-6M-3 1L10 4"
            stroke="#ffa829"
            strokeWidth=".7"
            fill="none"
          />
        </svg>
      ))}
    </div>
  );
}

// The single watercolor is split into three registered crops. The stem, the
// leftmost cluster and the loose petals arrive in the same order as on paper.
export default function Gulmohar({
  data,
  names,
  greeting,
  date,
  city,
  portrait,
  art,
  mini,
}: Composition) {
  return (
    <>
      <div className={css.canopy} aria-hidden>
        <span>
          <img
            alt=""
            src={art}
            width="1024"
            height="1536"
            loading={mini ? "lazy" : "eager"}
            fetchPriority={mini ? "auto" : "high"}
          />
        </span>
        <span>
          <i />
        </span>
        <span>
          <i />
        </span>
      </div>
      <FallenPetals />
      <Butterfly />
      <div className={css.understory} aria-hidden />
      <div
        className={css.poem}
        data-prose={data.greeting.length > 54 || /[\u0600-\u0dff]/.test(data.greeting)}
      >
        {greeting}
        {names}
        <div className={css.dateline}>
          {date}
          {city}
        </div>
      </div>
      {portrait}
    </>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (part === "gallery" || part === "rsvp" || part === "footer")
    return (
      <div className={css.fronds} aria-hidden>
        <Butterfly />
      </div>
    );
  if (part === "events")
    return (
      <div className={css.garland} aria-hidden>
        <FallenPetals />
      </div>
    );
  return null;
}
