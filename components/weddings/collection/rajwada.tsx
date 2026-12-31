import { Flight } from "./skies";
import type { Composition } from "./types";
import css from "./rajwada.module.css";

// Each spandrel is built from the same carved half, mirrored across the keystone.
function Spandrel() {
  const profile = "M0 128H23Q24 99 49 100Q43 75 79 77Q73 53 112 56Q113 32 152 38Q163 19 195 15";
  return (
    <g>
      <path d={profile + "V0H0Z"} fill="var(--stone)" />
      <g fill="none" stroke="var(--bead)" strokeWidth="1.4">
        <path d={profile} strokeWidth="4" />
        <path d={profile} transform="translate(-2 -6)" strokeDasharray="1.4 2.2" />
        <path d={profile} transform="translate(-4 -10)" />
        <path d="M9 100V8H187M14 76C23 58 65 19 121 13M17 20Q21 45 48 38Q24 28 73 14M20 59Q25 46 41 46Q30 58 20 59ZM65 28Q86 25 92 15Q78 16 65 28Z" />
        {[
          [42, 24, 1.1],
          [25, 42, 0.86],
          [61, 46, 0.74],
          [103, 28, 0.64],
          [27, 78, 0.53],
        ].map(([x, y, size]) => (
          <g
            transform={`translate(${x} ${y}) scale(${size})`}
            key={x}
            stroke="var(--paper)"
            strokeWidth=".65"
          >
            <path
              d="M0 0C-17 -2 -4 -14 0 -4C4 -14 17 -2 0 0C17 2 4 14 0 4C-4 14 -17 2 0 0Z"
              fill="#e3a68a"
            />
            <circle r="2.4" fill="var(--bead)" />
          </g>
        ))}
      </g>
    </g>
  );
}

export default function Rajwada({ greeting, names, date, city, portrait, art, mini }: Composition) {
  return (
    <>
      <div className={css.lintel} aria-hidden>
        <svg viewBox="0 0 390 130" preserveAspectRatio="none">
          <Spandrel />
          <g transform="translate(390) scale(-1 1)">
            <Spandrel />
          </g>
        </svg>
        <i />
        <i />
      </div>
      <div className={css.inscription}>
        <svg
          viewBox="-50 -25 100 34"
          aria-hidden
          className={css.palmette}
          stroke="var(--inlay)"
          fill="none"
          strokeWidth="1.3"
        >
          {[-1, 1].map((d) => (
            <g key={d} transform={"scale(" + d + " 1)"}>
              <path d="M0 4Q-16-5 0-23Q6-11 0 4Q-17 4-19-14Q-5-11 0 4Q-27 4-32-8Q-21-9-17-3M0 7C-13 8-20-1-36 0Q-49 3-47-6Q-46-12-41-9Q-38-6-41-4M-44 5L-27 4" />
              <path d="M-11-5Q-15-7-16-11Q-8-7-8 0" fill="#dd8c75" />
            </g>
          ))}
        </svg>
        {greeting}
        {names}
        {date}
        {city}
      </div>
      {portrait}
      <div className={css.court}>
        <img
          data-arrival-view=""
          src={art}
          srcSet={"/weddings/collection/rajwada-mobile.webp 840w, " + art + " 1080w"}
          sizes="(max-width:600px) 90vw, 100vw"
          alt=""
          width="1500"
          height="1000"
          loading={mini ? "lazy" : "eager"}
          fetchPriority={mini ? "auto" : "high"}
        />
        <Flight />
      </div>
    </>
  );
}

// The welcome arch returns in miniature over the two families.
export function SectionArt({ part }: { part: string }) {
  if (part === "family")
    return (
      <svg aria-hidden viewBox="0 0 390 130" className={css.arcade} preserveAspectRatio="none">
        <Spandrel />
        <g transform="translate(390) scale(-1 1)">
          <Spandrel />
        </g>
      </svg>
    );
  if (part !== "story" && part !== "gallery") return null;
  return (
    <svg
      viewBox="-98 -24 196 48"
      fill="none"
      stroke="currentColor"
      className={css.rose}
      aria-hidden
    >
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M19 0H97M35 0Q43 -13 55 -8Q51 0 35 0M49 0Q58 10 70 7Q65 -2 49 0M74 0l4 -4 4 4-4 4Z" />
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          d="M0 4Q-10 14 0 21Q10 14 0 4Z"
          fill="#e6a88b"
          transform={`rotate(${45 * i})`}
        />
      ))}
      <circle r="6" fill="var(--bead)" />
    </svg>
  );
}
