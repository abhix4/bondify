import type { Composition } from "./types";
import css from "./kerala.module.css";

function Sunrise() {
  return (
    <svg
      className={css.sun}
      aria-hidden
      viewBox="0 0 156 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    >
      <g>
        <path d="M54 39a24 24 0 0 1 48 0M59 39a19 19 0 0 1 38 0Z" />
        {Array.from({ length: 17 }, (_, i) => (
          <path
            key={i}
            d={i % 2 ? "M78 11V6" : "M78 11V2"}
            transform={`rotate(${(i - 8) * 10} 78 39)`}
          />
        ))}
      </g>
      <path d="M1 39H155M24 44H64M70 44H109M114 44H134M45 49H96M101 49H117M60 54H74M79 54H90M71 58H79" />
    </svg>
  );
}

export default function Kerala({ greeting, names, date, city, portrait, art, mini }: Composition) {
  return (
    <>
      <div className={css.palms} aria-hidden>
        <i />
        <i />
      </div>
      <div className={css.lamps} aria-hidden>
        <i />
        <i />
      </div>
      <div className={css.salutation}>
        <Sunrise />
        {greeting}
        {names}
      </div>
      <div className={css.water} aria-hidden>
        <svg className={css.egrets} viewBox="0 0 189 66" fill="currentColor">
          <path d="M2 30Q21 21 32 37Q47 24 65 35Q46 29 32 41Q16 26 2 30Z" />
          <path d="M59 16Q78 3 94 13Q103 0 126 4Q104 6 95 18Q78 6 59 16Z" />
          <path d="M81 47Q103 35 116 49Q130 28 153 38Q129 34 117 54Q101 39 81 47Z" />
          <path d="M142 19Q155 11 163 19Q175 9 187 18Q176 14 164 22Q152 14 142 19Z" />
        </svg>
        <img
          alt=""
          src={art}
          width={1080}
          height={720}
          loading={mini ? "lazy" : "eager"}
          fetchPriority={mini ? "auto" : "high"}
        />
        <svg
          className={css.wake}
          viewBox="0 0 640 62"
          preserveAspectRatio="none"
          fill="none"
          strokeLinecap="round"
        >
          <path
            stroke="#f5df9c"
            strokeWidth="1.9"
            d="M2 12H39M50 12H78M9 19H51M15 22H64M224 32H290M237 35H272M299 41H331M339 41H356M298 57H341M399 25H472M432 30H512M487 16H531M460 38H502M580 46H636M601 42H621M171 53H212"
          />
          <path
            stroke="#fffbd4"
            strokeWidth="1.25"
            d="M27 9H54M59 9H123M0 42H52M89 30H135M310 27H320M280 36H309M320 34H389M367 43H407M375 52H393M548 36H578M574 31H628M621 19H639M390 11H451M401 15H443"
          />
        </svg>
      </div>
      <div className={css.jetty}>
        {date}
        {city}
        {portrait}
      </div>
    </>
  );
}

// A houseboat crosses the backwater between the travel notes and the reply.
function Houseboat() {
  return (
    <svg viewBox="0 0 302 104" className={css.boat} aria-hidden>
      <g stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 90h201m20 0h66M10 94h89m17 0h62m8 0h83M53 99h86m14 0h77M99 103h79" />
        <g className={css.hull}>
          <path fill="var(--paper)" d="M52 70V42h173v28Z" />
          <path fill="var(--kasavu)" d="M37 48q10-26 35-26h137q20 0 29 26Z" />
          <path d="M68 24q-13 9-16 24M216 24q9 7 14 23M112 24v23m64-23v23M47 43h187M58 36h166M61 31h157" />
          <path
            fill="currentColor"
            d="M58 52h14v15H58zm21 0h14v15H79zm21 0h14v15h-14zm21 0h10v15h-10zm58 0h15v15h-15zm22 0h14v15h-14Z"
          />
          <path d="M51 50h174M157 50l-5 18M141 50v18m24 0V50M41 55v12M26 55h24m181 0h27m-10 0v12M112 22V5l14 6-14 3" />
          <path
            fill="currentColor"
            d="M5 51Q22 68 61 68h182q38 0 51-26-4 32-48 43H51Q22 79 5 51Z"
          />
          <path d="M25 67q16 10 36 10h178q24 0 40-12" stroke="var(--paper)" strokeDasharray="3 3" />
        </g>
      </g>
    </svg>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (part === "guide") return <Houseboat />;
  if (part === "family" || part === "footer") return <Sunrise />;
  if (part === "rsvp")
    return (
      <div className={css.fronds} aria-hidden>
        <i />
        <i />
      </div>
    );
  return null;
}
