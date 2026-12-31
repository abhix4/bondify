import { Constellation, Evening } from "./optics";
import { useId } from "react";
import type { Composition } from "./types";
import css from "./saanjh.module.css";

// Lines radiate from the rim of the circular print. Dashes punctuate each
// eighth turn. Keep the print and bezel separate for the scroll movement.
function Astrolabe() {
  const octant = useId();
  return (
    <svg
      aria-hidden
      className={css.rim}
      viewBox="-168 -168 336 336"
      fill="none"
      stroke="currentColor"
      strokeWidth=".66"
    >
      <circle r="136" />
      <circle r="140" strokeDasharray=".6 2.4" />
      <circle r="163" opacity=".55" />
      <defs>
        <g id={octant}>
          <path fill="currentColor" d="M0-144Q0-153-5-154Q0-155 0-164Q0-155 5-154Q0-153 0-144Z" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${3.75 * i})`}
              d={i === 0 ? "M0-142V-166" : i % 3 === 0 ? "M0-142V-157" : "M0-142V-149"}
            />
          ))}
        </g>
      </defs>
      {Array.from({ length: 8 }, (_, i) => (
        <use key={i} href={"#" + octant} transform={`rotate(${i * 45})`} />
      ))}
    </svg>
  );
}

function Dusk() {
  return (
    <svg
      aria-hidden
      className={css.dusk}
      viewBox="-89 -22 178 44"
      fill="none"
      stroke="currentColor"
      strokeWidth=".9"
    >
      <path d="M-89 0H-55M55 0H89M0-15C1-6 3-2 12 0C3 2 1 7 0 15C-1 7-3 2-12 0C-3-2-1-6 0-15Z" />
      <path d="M-32-8A8.7 8.7 0 1 0-32 8Q-43 0-32-8Z" fill="currentColor" />
      <circle cx="36" r="7.5" fill="currentColor" />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${30 * i} 36 0)`}
          d={i % 2 ? "M36-10V-12" : "M36-10V-14"}
        />
      ))}
    </svg>
  );
}

export default function Saanjh({
  data,
  art,
  names,
  greeting,
  city,
  date,
  portrait,
  mini,
  editing,
}: Composition) {
  const longest = Math.max(data.first.length, data.second.length);
  return (
    <div
      className={css.almanac}
      data-fit={longest > 10 ? "long" : longest > 5 ? "medium" : "short"}
    >
      <div className={css.sky}>
        <Dusk />
        {greeting}
        {names}
      </div>
      <div className={css.lake}>
        <Astrolabe />
        <div className={css.aperture}>
          {portrait || (
            <img
              src={art}
              alt=""
              width={1024}
              height={1536}
              loading={mini ? "lazy" : "eager"}
              fetchPriority={mini ? "auto" : "high"}
            />
          )}
          <Constellation />
        </div>
        {!mini && !editing && <Evening language={data.language} />}
        <svg
          className={css.water}
          aria-hidden
          viewBox="0 0 360 84"
          preserveAspectRatio="none"
          stroke="currentColor"
          strokeWidth=".8"
          fill="none"
          strokeLinecap="round"
        >
          {[6, 15, 24, 31, 37, 43, 49, 54, 59, 64, 69, 74, 79].map((y, i) => {
            const w = Math.round(176 * (1 - (i / 14) ** 2));
            return <path key={y} d={`M${180 - w} ${y}h${w * 2}`} pathLength="1" />;
          })}
        </svg>
      </div>
      <div className={css.shore}>
        {date}
        {city}
      </div>
    </div>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (part === "rsvp") return <Dusk />;
  if (part !== "events" && part !== "family") return null;
  return (
    <svg
      aria-hidden
      className={css.sunset}
      viewBox="-160 -62 320 98"
      fill="none"
      stroke="currentColor"
    >
      <path d="M-52 0A52 52 0 0 1 52 0" fill="currentColor" stroke="none" />
      <path d="M-58 0A58 58 0 0 1 58 0" />
      <path d="M-160 0H160M-106 6H32M57 6H92M-56 13H74M-32 20H22M-15 28H37M-9 34H10" />
      <path
        d="M-106 -43q9 -3 14 6q4 -9 14 -6q-10 0 -14 10q-4 -9 -14 -10M-85 -29q6 -1 10 4q4 -6 10 -4q-6 0 -10 8q-4 -8 -10 -8"
        fill="currentColor"
      />
    </svg>
  );
}
