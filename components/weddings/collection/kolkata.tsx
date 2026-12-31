import type { Composition } from "./types";
import css from "./kolkata.module.css";

// Half of a rice-paste rosette. The open ends meet the paper's cut edges.
function Rosette() {
  return (
    <svg aria-hidden="true" viewBox="-195 0 390 144" className={css.crown}>
      <path
        fill="var(--wine)"
        d="M-195 0H195V10H149C129 10 144 44 119 68C121 84 107 98 92 102C83 120 67 124 54 124C41 138 17 130 0 144C-17 130-41 138-54 124C-67 124-83 120-92 102C-107 98-121 84-119 68C-144 44-129 10-149 10H-195Z"
      />
      <g
        fill="none"
        stroke="var(--paper)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          pathLength="1"
          d="M-195 5H-133C-122 5-130 31-114 36C-97 42-96 19-106 17C-113 16-116 27-108 27M195 5H133C122 5 130 31 114 36C97 42 96 19 106 17C113 16 116 27 108 27"
        />
        <path
          pathLength="1"
          d="M-98 0a98 98 0 0 0 196 0M-92 0a92 92 0 0 0 184 0M-48 0a48 48 0 0 0 96 0M-35 0a35 35 0 0 0 70 0"
        />
        <circle r="42" strokeWidth="3" strokeDasharray=".2 5.8" />
        {Array.from({ length: 13 }, (_, i) => (
          <g key={i} transform={`rotate(${(i - 6) * 14})`}>
            <path
              pathLength="1"
              d="M0 48C-10 55-13 74 0 89C14 74 10 55 0 48ZM0 54C-5 61-7 70 0 81C7 70 5 61 0 54Z"
            />
            <path d="M0 57Q-6 69 0 75Q6 69 0 57" stroke="none" fill="#efb344" />
            <circle cy="95" r="1" fill="var(--paper)" />
          </g>
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i} transform={`rotate(${(i - 3) * 22})`}>
            <path
              pathLength="1"
              d="M0 99C-9 104-14 115 0 128C14 115 9 104 0 99M-1 126Q-25 120-18 102Q-11 104-10 114M1 126Q25 120 18 102Q11 104 10 114"
            />
            <path d="M0 105Q-9 115 0 122Q9 115 0 105" stroke="none" fill="var(--paper)" />
            <circle cy="131" r="1.5" stroke="none" fill="#efb344" />
            <path pathLength="1" d="M0 0C-7 9-5 22 0 31C6 22 7 9 0 0Z" />
          </g>
        ))}
      </g>
    </svg>
  );
}

// Twin fish drawn as two impressions of one carved block.
function Pair() {
  return (
    <svg className={css.pair} viewBox="-126 -8 252 83" aria-hidden>
      {[1, -1].map((side) => (
        <g
          key={side}
          transform={"scale(" + side + " 1)"}
          stroke="currentColor"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="var(--paper)"
        >
          <g className={css.fish}>
            <path
              d="M42 13C62 -6 70 14 86 7L75 27M43 49C60 76 71 59 82 67L75 46M93 28Q103 14 124 13Q122 31 109 34Q123 36 123 53Q108 54 93 38Z"
              fill="#e7a132"
              strokeWidth="1.9"
            />
            <path
              d="M49 14Q59 5 77 14M56 15Q66 12 76 16M51 51Q61 63 74 60M55 50Q63 57 72 56M96 33L117 20L104 32M96 34L116 48L104 36"
              fill="none"
              strokeWidth="1.2"
            />
            <path
              d="M10 32C29 10 58 2 86 24L99 32C75 45 64 60 38 53C25 49 17 42 10 36L15 34Z"
              strokeWidth="2.2"
            />
            <path d="M33 16Q49 31 32 50Q24 47 11 36L15 34L11 32Z" fill="currentColor" />
            <circle cx="27" cy="31" r="6.5" stroke="none" />
            <circle cx="26" cy="31" r="3.5" fill="currentColor" />
            <path
              d="M36 16Q54 30 36 52M42 13Q62 30 41 54M76 18Q89 32 75 47M81 23Q90 32 81 42M85 26Q93 32 85 39"
              strokeWidth="1.6"
              fill="none"
            />
            <path
              d="M39 15Q58 30 38 52"
              fill="none"
              stroke="#da860f"
              strokeWidth="2.1"
              strokeDasharray=".5 3.1"
            />
            <path
              d="M48 19Q64 11 76 20M50 23Q64 16 78 24M50 43Q64 49 77 41M47 47Q62 55 73 46M47 15Q65 11 71 17"
              strokeWidth="1.4"
              fill="none"
            />
            <path d="M49 32Q63 12 80 32Q64 52 49 32Z" strokeWidth="1.6" fill="#edb543" />
            <path d="M55 32Q65 22 75 32Q65 42 55 32Z" fill="currentColor" />
            <path d="M58 32H72" stroke="var(--paper)" strokeWidth="1.6" />
          </g>
          <path
            d="M0 22Q-6 5 0 -4Q9 6 0 22M3 20Q5 7 19 6Q15 18 3 20M0 45Q-6 61 0 71Q9 60 0 45M3 48Q5 61 19 61Q15 48 3 48"
            fill="currentColor"
          />
          <path d="M80 0Q92 0 99 11Q88 12 80 0M86 66Q86 58 97 55Q95 63 86 66" fill="currentColor" />
          <circle cx="90" cy="15" r="2" fill="#e4a029" stroke="none" />
          <circle cx="102" cy="61" r="2" fill="#e4a029" stroke="none" />
        </g>
      ))}
      <circle cy="34" r="4" stroke="currentColor" strokeWidth="2" fill="#e9ae33" />
    </svg>
  );
}

// Rice-paste curls connect the rosette to both woven edges.
function Conch() {
  return (
    <svg
      viewBox="0 0 125 125"
      stroke="currentColor"
      strokeWidth="1.8"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        pathLength="1"
        d="M2 102V14Q14 14 14 2H102M9 104V21Q21 21 21 9H104M17 21Q55 46 46 78Q42 100 26 93C5 83 22 60 36 69Q46 77 36 84Q28 89 26 81Q24 75 31 76M39 49Q41 28 69 24Q98 22 92 44C83 68 48 52 59 36C63 29 73 28 78 37Q80 48 69 45Q65 42 71 39"
      />
      <path
        d="M17 55Q12 39 22 29Q33 46 17 55M30 22Q39 11 54 15Q48 27 30 22M43 43Q32 37 39 32Q45 30 49 35M95 18Q81 9 66 18Q83 25 95 18M31 58Q25 53 32 46Q38 56 31 58"
        fill="currentColor"
      />
      <path
        d="M50 92L52 72Q73 51 90 59Q107 68 112 58C110 76 90 81 87 96Q76 114 59 107L43 116Q36 114 39 109Z"
        fill="#eba736"
      />
      <path d="M109 65Q79 48 68 84Q63 96 56 103Q71 98 92 80M50 98Q47 88 63 77M52 101Q69 106 85 92M54 81L49 88M40 109L47 114M44 105L53 111M55 75L61 66 73 71M77 63L83 67M85 64L89 67" />
      <path
        d="M105 44Q108 30 119 28Q118 43 105 44M38 100Q24 99 22 111Q30 112 38 100"
        fill="currentColor"
      />
      <circle cx="71" cy="40" r="2" fill="currentColor" />
      <circle cx="105" cy="23" r="2" fill="#eba736" />
      <circle cx="19" cy="119" r="2" fill="#eba736" />
    </svg>
  );
}

export default function Kolkata({ names, greeting, date, city, portrait }: Composition) {
  return (
    <>
      <div aria-hidden className={css.shells}>
        <Conch />
        <Conch />
        <Conch />
        <Conch />
      </div>
      <Rosette />
      <div className={css.leaf}>
        <Pair />
        {greeting}
        {names}
        {portrait}
        {date}
        {city}
      </div>
      <Rosette />
    </>
  );
}

// An old two-car tram, drawn in the same two inks as the bookplate.
function Tram() {
  return (
    <svg
      className={css.tram}
      aria-hidden
      viewBox="0 0 478 108"
      stroke="currentColor"
      strokeWidth="1.6"
      fill="none"
    >
      <path d="M1 101h476M26 106h415M1 4h476" />
      <g className={css.cars}>
        <path d="M282 32L210 4h-13m13 0 45 28m-33 46h36" strokeWidth="3" />
        {[45, 246].map((x, i) => (
          <g key={i} transform={`translate(${x} 0)`}>
            {[35, 52, 135, 152].map((cx) => (
              <circle key={cx} cx={cx} cy="92" r="8" strokeWidth="4" />
            ))}
            <path
              fill="var(--paper)"
              d="M2 44q0-13 17-13h147q17 0 17 13v41q0 7-8 7H12Q2 92 2 85Z"
            />
            <path fill="#efb143" d="M2 67h181v18H2Z" />
            <path d="M3 41h179M4 81h177M11 27h153M32 24h108" />
            {[11, 30, 49, 68, 87, 106, 125, 144, 163].map((x) => (
              <rect key={x} x={x} y="47" width="12" height="15" rx="2" fill="currentColor" />
            ))}
            <path d="M46 44v48M26 44v48M141 44v48M160 44v48M30 52v34h12V52m104 0v34h10V52" />
            <circle fill="currentColor" cx="92" cy="74" r="4" />
            <path d="M17 74h42m67 0h42" strokeDasharray="1 3" />
          </g>
        ))}
      </g>
    </svg>
  );
}
export function SectionArt({ part }: { part: string }) {
  if (part === "countdown") return <Tram />;
  if (part === "family") return <Pair />;
  if (part === "gallery" || part === "rsvp")
    return (
      <div className={css.corners} aria-hidden>
        <Conch />
        <Conch />
      </div>
    );
  if (part === "footer") return <Rosette />;
  return null;
}
