import { useId } from "react";
import type { Composition } from "./types";
import css from "./himalayan.module.css";

// Each ring follows the same relief, as on a contour survey. The path is
// repeated locally so multiple copies in the editor never share SVG IDs.
function Contours() {
  return (
    <svg
      aria-hidden
      viewBox="-160 -160 320 320"
      className={css.contours}
      fill="none"
      stroke="currentColor"
    >
      {Array.from({ length: 23 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 2.65}) scale(${0.28 + i * 0.077})`}
          vectorEffect="non-scaling-stroke"
          strokeWidth={i % 5 === 0 ? 1.05 : 0.58}
          d="M-10-88C-47-100-60-71-59-57S-76-47-91-22S-68 13-80 42S-44 70-18 68S4 100 51 85S64 52 93 27S80-19 88-42S88-75 58-66S31-75-10-88Z"
        />
      ))}
    </svg>
  );
}

function Deodars() {
  const pine = useId();
  return (
    <svg viewBox="0 0 540 148" className={css.deodars} aria-hidden fill="currentColor">
      <defs>
        <g id={pine}>
          <path d="M-2 134L0 1L2 134Z" />
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              transform={
                "translate(0 " +
                i * 8 +
                ") scale(" +
                (0.14 + i * 0.081) +
                " " +
                (0.5 + i * 0.055) +
                ")"
              }
              d="M0 0Q-9 18-26 19L-20 21L-29 26L-13 23L-16 28L-2 18L-5 23L1 20L17 29L13 25L25 27L20 23L32 24Q11 15 0 0Z"
            />
          ))}
        </g>
      </defs>
      {Array.from({ length: 38 }, (_, i) => {
        const h =
          (0.19 + Math.pow(Math.abs(i - 18.5) / 18.5, 3) * 0.88) * (0.62 + ((i * 59) % 11) / 23);
        return (
          <use
            key={i}
            href={"#" + pine}
            transform={
              "translate(" +
              i * 14.7 +
              " " +
              (149 - 126 * h).toFixed(2) +
              ") scale(" +
              h.toFixed(2) +
              ")"
            }
            opacity={i % 3 === 0 ? 0.63 : 0.98}
          />
        );
      })}
    </svg>
  );
}

function Beacon() {
  return (
    <svg
      aria-hidden
      className={css.beacon}
      viewBox="-48 -48 96 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <circle r="33" strokeDasharray="1 3" />
      <circle r="38" />
      {[0, 90, 180, 270].map((turn) => (
        <g transform={"rotate(" + turn + ")"} key={turn}>
          <path d="M0-47L6-6L0 0ZM0-35L-6-6L0 0Z" fill="currentColor" />
          <path d="M-3-31L0-46L3-31M-6-6L-19-19L-2-5" />
        </g>
      ))}
      <circle r="5" fill="var(--paper)" />
    </svg>
  );
}

export default function Himalayan({
  art,
  mini,
  names,
  greeting,
  portrait,
  date,
  city,
  data,
}: Composition) {
  const longest = Math.max(data.first.length, data.second.length);
  return (
    <>
      <Contours />
      <Contours />
      <div className={css.trail} data-compact={longest > 6}>
        <div className={css.sky}>
          <Beacon />
          {greeting}
          {names}
        </div>
        <div className={css.valley}>
          <div className={css.plate}>
            <img
              className={css.ridge}
              alt=""
              src={art}
              loading={mini ? "lazy" : "eager"}
              fetchPriority={mini ? "auto" : "high"}
            />
            <img className={css.pines} alt="" src={art} loading={mini ? "lazy" : "eager"} />
            <Deodars />
            <svg className={css.swifts} viewBox="0 0 112 50" aria-hidden fill="currentColor">
              <path d="M2 20q10-2 17 6 4-6 14-7-11 4-14 11-5-7-17-10ZM47 4Q56 3 61 9q6-7 14-7-9 4-14 11-5-7-14-9ZM84 38q6-2 12 3 4-6 13-7-8 4-12 10-6-5-13-6Z" />
            </svg>
            <svg
              className={css.cairn}
              viewBox="-96 -96 192 192"
              aria-hidden
              stroke="currentColor"
              fill="none"
              strokeWidth=".95"
            >
              <circle r="40" fill="currentColor" stroke="none" />
              <circle r="46" />
              {Array.from({ length: 36 }, (_, i) => (
                <path
                  key={i}
                  transform={`rotate(${10 * i})`}
                  d={i % 2 ? "M0-53V-61" : "M0-53V-83"}
                />
              ))}
            </svg>
          </div>
          {portrait}
        </div>
        <div className={css.pass}>
          {date}
          <svg viewBox="0 0 140 21" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M0 16h40l16-10 7 5L74 2l11 10 6-3 10 7h39M67 16l7-7 4 4M53 17l4-4 2 1" />
          </svg>
          {city}
        </div>
      </div>
    </>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (part === "rsvp" || part === "family") return <Deodars />;
  if (part === "events") return <Contours />;
  if (part !== "guide") return null;
  return (
    <svg
      className={css.route}
      viewBox="0 0 420 108"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
    >
      <path d="M5 87L61 51L83 69L149 20L184 46L214 32L289 89M190 54L246 10L334 80M268 26L302 19L363 75L386 65L415 79" />
      <path
        d="M117 44L144 37L149 20L153 37L173 38L164 43L142 40ZM215 34L246 10L270 29L251 23L264 42L242 27L224 48L232 28Z"
        fill="currentColor"
      />
      <path
        className={css.path}
        d="M44 90C74 53 128 90 153 66C183 42 237 112 296 80Q328 63 367 93"
        stroke="#994516"
        strokeWidth="2"
        pathLength="100"
        strokeDasharray="3 2"
      />
      <circle cx="44" cy="90" r="4" fill="var(--paper)" />
      <circle cx="367" cy="93" r="5" fill="#a35528" />
      <path d="M367 91V54L389 61L367 68" fill="#a35528" />
    </svg>
  );
}
