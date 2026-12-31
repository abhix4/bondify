import { useId } from "react";
import type { Composition } from "./types";
import css from "./mandap.module.css";

// The roof is separate from the hand-drawn side gardens. The column
// height follows the typesetting, including long, multi-line inscriptions.
function Grove() {
  const plant = useId();
  const leaves = useId();
  const bloom = useId();
  return (
    <svg
      viewBox="0 0 380 175"
      className={css.grove}
      fill="none"
      aria-hidden
      stroke="currentColor"
      strokeWidth=".89"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <g id={leaves}>
          <path d="M0 0Q-1 8 12 12T30 31Q24 23 10 19T0 0Z" fill="var(--paper)" />
          <path d="M0 5C0 16 20 11 27 26M6 15L2 16M14 18L9 18M20 20L16 20" />
        </g>
        <g id={bloom} stroke="var(--ochre)" strokeWidth=".8" fill="var(--paper)">
          {[0, 72, 144, 216, 288].map((angle) => (
            <path key={angle} d="M0 0C-4-5 4-5 0 0Z" transform={`rotate(${angle})`} />
          ))}
        </g>
        <g id={plant}>
          <path d="M9 160H76M11 163H70M1 167H18M52 167H98M19 171H45M333 171H352" />
          <path d="M28 151L31 161H53L56 151ZM26 149H58V152H26ZM28 145Q42 131 56 145M34 145V142M49 145V142M31 155H54M37 156V160M46 156V160" />
          <path d="M39 140Q39 103 45 60Q48 106 44 140Z" fill="var(--paper)" />
          {Array.from({ length: 14 }, (_, i) => (
            <g key={i} transform={`translate(${44 - i * 0.17} ${18 + i * 8.4})`}>
              {[-1, 1].map((side) => (
                <use
                  key={side}
                  href={"#" + leaves}
                  transform={`scale(${side * Math.min(1, 0.25 + i * 0.126)} ${1 - i * 0.019})`}
                />
              ))}
            </g>
          ))}
          <path d="M44 12C39 20 43 29 44 31C47 25 47 17 44 12Z" fill="currentColor" />
          <path d="M23 159C12 145 26 135 17 122M64 157Q65 132 78 125M22 154Q17 148 9 147M23 150Q23 139 11 135M67 144Q67 135 61 130M65 151Q73 145 81 146" />
          {[
            [16, 120],
            [8, 146],
            [10, 134],
            [79, 124],
            [60, 129],
            [82, 146],
          ].map(([x, y], i) => (
            <use key={i} href={"#" + bloom} transform={`translate(${x} ${y}) rotate(${i * 18})`} />
          ))}
        </g>
      </defs>
      <use href={"#" + plant} />
      <use href={"#" + plant} transform="translate(380) scale(-1 1)" />
    </svg>
  );
}

function Canopy() {
  const chain = useId();
  return (
    <svg
      viewBox="0 0 380 133"
      fill="none"
      stroke="currentColor"
      strokeWidth=".92"
      aria-hidden
      className={css.canopy}
    >
      <defs>
        <g id={chain} stroke="var(--ochre)" fill="var(--paper)" strokeWidth=".8">
          <path d="M0 0v39" strokeDasharray="1.7 1.3" />
          {[6, 17, 28].map((y) => (
            <path
              key={y}
              transform={"translate(0 " + y + ")"}
              d="M0 5Q-7 2-4-3Q0-1 0 5Q7 2 4-3Q0-1 0 5Z"
            />
          ))}
          <path d="M0 36C-5 38-1 44-6 46Q0 49 6 46C1 44 5 38 0 36Z" fill="var(--ochre)" />
          <path d="M-3 44H3" stroke="var(--paper)" />
          <circle cy="49" r="1" />
        </g>
      </defs>
      <g strokeLinejoin="round">
        {[36, 46, 56, 324, 334, 344].map((x, i) => (
          <g
            transform={"translate(" + x + " 91) scale(" + (i % 3 === 1 ? 1.35 : 0.91) + ")"}
            key={x}
          >
            <use className={css.bells} href={"#" + chain} />
          </g>
        ))}
        <g
          transform="translate(190 69)"
          stroke="var(--ochre)"
          strokeWidth=".78"
          className={css.crown}
        >
          <circle r="42" fill="var(--ochre)" fillOpacity=".12" />
          <circle r="45" />
          {Array.from({ length: 49 }, (_, i) => (
            <path
              d={i % 3 ? "M0-48V-57" : "M0-48V-64"}
              key={i}
              transform={`rotate(${(i - 24) * 3.75})`}
              pathLength="1"
            />
          ))}
        </g>
        <path
          pathLength="1"
          fill="var(--paper)"
          d="M190 2v9m-4 0h8l-1 4h-6zM6 79Q160 68 184 16h12q24 52 178 63v5H6Z"
        />
        <path
          pathLength="1"
          d="M11 80H369M56 79Q167 62 186 16M108 79Q173 58 188 16M324 79Q213 62 194 16M272 79Q207 58 192 16M190 79V16"
          strokeWidth=".6"
        />
        <path
          pathLength="1"
          d="M16 84v7h348v-7M20 87h340M43 91l13 8h268l13-8M22 79V64m-3 8h6M358 79V64m-3 8h6"
        />
        <path
          pathLength="1"
          d="M69 99Q129 136 190 99Q251 136 311 99M22 91Q100 149 190 91Q280 149 358 91"
        />
        <path strokeDasharray="1 3" d="M22 94Q100 154 190 95Q280 154 358 94" />
        <path pathLength="1" d="M190 91v25l-3 6 3 6 3-6-3-6M186 110h8m-7 3h6" />
        <g stroke="var(--ochre)" fill="var(--ochre)" strokeWidth=".4">
          {Array.from({ length: 33 }, (_, i) => (
            <g key={i} transform={`translate(${30 + 10 * i} 85)`}>
              <circle r="1.1" />
              <circle cy="4" r=".7" />
            </g>
          ))}
          {[82, 104, 126, 148, 232, 254, 276, 298].map((x, i) => (
            <path
              key={i}
              d="M0 0V8M-1.8 8H1.8L0 13Z"
              transform={`translate(${x} ${i === 0 || i === 7 ? 105 : 110})`}
            />
          ))}
        </g>
        {[22, 69, 311, 358].map((x, i) => (
          <path
            pathLength="1"
            key={x}
            transform={`translate(${x} ${i === 1 || i === 2 ? 99 : 91})`}
            d="M-10 0h20v4H-10zM-9 4q7 6 5 10h8Q2 10 9 4M-6 17H6M-4 14V42M4 14V42M0 17V42"
          />
        ))}
      </g>
    </svg>
  );
}

export default function Mandap({ names, greeting, date, city, portrait, data }: Composition) {
  const lengths = [data.first, data.second].map((s) => Array.from(s).length);
  return (
    <>
      <div className={css.elevation} data-width={Math.max(...lengths) > 6 ? "narrow" : "display"}>
        {greeting}
        <Canopy />
        <div className={css.hall}>
          <svg
            viewBox="0 0 380 200"
            preserveAspectRatio="none"
            aria-hidden
            stroke="currentColor"
            fill="none"
            className={css.shafts}
          >
            {[22, 69, 311, 358].map((x) => (
              <path
                key={x}
                pathLength="1"
                d={`M${x - 4} 200V0M${x} 200V0M${x + 4} 200V0`}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          <Grove />
          {names}
        </div>
        <svg
          viewBox="0 0 380 36"
          aria-hidden
          stroke="currentColor"
          strokeWidth=".92"
          fill="none"
          className={css.plinth}
        >
          {[22, 69, 311, 358].map((x, i) => (
            <path
              key={x}
              transform={`translate(${x} ${i === 1 || i === 2 ? 0 : 6})`}
              d={`M-4 0v6h8V0M0 0v6M-6 3H6M-5 6l-2 4h14L5 6M-9 13V10H9v3Z`}
            />
          ))}
          <path d="M18 0v6m4 0V0m4 0v6M354 0v6m4 0V0m4 0v6M10 19h360v4H10zM6 23h368v5H6zM0 29h380M48 13h284M44 15h292" />
        </svg>
        <div className={css.dateline}>
          {date}
          <svg
            viewBox="0 0 80 32"
            className={css.rings}
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <ellipse cx="32" cy="16" rx="15" ry="10" transform="rotate(-26 32 16)" />
            <ellipse cx="48" cy="16" rx="15" ry="10" transform="rotate(26 48 16)" />
            <path d="M8 16H0M72 16H80M39 7V2M35 7L31 3M43 7L47 3" />
          </svg>
          {city}
        </div>
      </div>
      {portrait}
    </>
  );
}

// Plan view of the four posts and the central havan kund.
export function SectionArt({ part }: { part: string }) {
  if (part === "family") return <Grove />;
  if (part !== "events" && part !== "rsvp") return null;
  return (
    <svg
      className={css.plan}
      aria-hidden
      viewBox="-120 -120 240 240"
      fill="none"
      stroke="currentColor"
      strokeWidth=".8"
    >
      <path
        d="M-117 0H117M0 -117V117M-85 -85L85 85M85 -85L-85 85"
        strokeDasharray="4 3"
        opacity=".56"
      />
      <circle r="50" />
      <circle r="46" strokeDasharray="1 3" />
      <rect x="-23" y="-23" width="46" height="46" />
      <rect x="-18" y="-18" width="36" height="36" />
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M-101 -82H101M-82 -100V-68M-82 -85H82M-72 -76H-30V-80H30V-76H72M-30 -80V-58H30V-80M-24 -73H24M-24 -68H24M-24 -63H24M-88 -100H88M-86 -103L-78 -96M78 -103L86 -96" />
          <circle cx="-82" cy="-82" r="10" fill="var(--paper)" />
          <circle cx="-82" cy="-82" r="5" />
          <path d="M0 0Q-12 -5 0 -15Q12 -5 0 0M-4 -31L0 -38L4 -31Z" fill="var(--ochre)" />
        </g>
      ))}
    </svg>
  );
}
