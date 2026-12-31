import { Collect } from "../keepsake";
import type { Composition } from "./types";
import css from "./bollywood.module.css";

function Star() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 0 15 8 24 9 17 15 19 24 12 19 5 24 7 15 0 9 9 8Z" />
    </svg>
  );
}

function Fan() {
  return (
    <svg viewBox="0 0 110 68" stroke="currentColor" fill="none" aria-hidden>
      <path d="M15 48A40 40 0 0 1 95 48M11 48A44 44 0 0 1 99 48M37 48A18 18 0 0 1 73 48M3 48H107M19 52H91M29 56H81" />
      {Array.from({ length: 15 }, (_, i) => (
        <path
          key={i}
          d="M52 10 H58 L55 28Z"
          transform={`rotate(${(i - 7) * 11.7} 55 48)`}
          fill="currentColor"
          stroke="none"
        />
      ))}
      <circle cx="55" cy="48" r="8" fill="currentColor" />
      <circle cx="55" cy="48" r="11" />
    </svg>
  );
}

export default function Premiere({
  data,
  mini,
  editing,
  art,
  names,
  greeting,
  date,
  city,
  portrait,
}: Composition) {
  const length = Math.max(...[data.first, data.second].map((n) => Array.from(n).length));
  return (
    <>
      <div
        className={css.poster}
        data-billing={length <= 4 ? "large" : length <= 7 ? "medium" : "small"}
      >
        <div className={css.feature}>
          <div className={css.billing}>
            <div className={css.marquee}>{greeting}</div>
            <div className={css.title}>
              <Star />
              {names}
              <Star />
            </div>
          </div>
          <div className={css.skyline}>
            <img
              src={art}
              srcSet={"/weddings/collection/bollywood-mobile.webp 720w, " + art + " 1000w"}
              sizes="(max-width:600px) 96vw, (max-width:920px) 640px, 46vw"
              alt=""
              width="1024"
              height="1536"
              loading={mini ? "lazy" : "eager"}
              fetchPriority={mini ? "auto" : "high"}
            />
          </div>
        </div>
        {(date || city) && (
          <div className={css.stub}>
            <div className={css.release}>
              <div className={css.ticket}>
                <Fan />
                {!editing && !mini && <Collect data={data} className={css.admit} />}
              </div>
              {date}
              {city}
              <div className={css.stars}>
                <Star />
                <Star />
                <Star />
              </div>
            </div>
          </div>
        )}
      </div>
      {portrait && <div className={css.still}>{portrait}</div>}
    </>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (part === "events")
    return (
      <div aria-hidden className={css.director}>
        <svg viewBox="0 0 150 127" fill="var(--cinema)" stroke="var(--cinema)" strokeWidth="3">
          <g transform="rotate(-7 75 65)">
            <rect x="20" y="46" width="110" height="72" rx="5" />
            <g className={css.clapper}>
              <rect x="20" y="30" width="110" height="16" rx="2" />
              {[0, 1, 2, 3].map((n) => (
                <path
                  key={n}
                  transform={"translate(" + n * 25 + " 0)"}
                  d="M22 32H34L46 44H34Z"
                  stroke="none"
                  fill="var(--stock)"
                />
              ))}
            </g>
            {[0, 1, 2, 3].map((n) => (
              <path
                key={n}
                transform={"translate(" + n * 25 + " 0)"}
                d="M22 60H34L46 48H34Z"
                stroke="none"
                fill="var(--stock)"
              />
            ))}
            <path d="M32 73H118M32 104H118" strokeWidth="1" stroke="var(--stock)" />
            <path
              d="M75 98C45 79 73 72 75 86C78 72 105 79 75 98"
              fill="var(--saffron)"
              stroke="none"
            />
          </g>
        </svg>
      </div>
    );
  if (part === "countdown" || part === "rsvp" || part === "footer")
    return <div className={css.lights} aria-hidden />;
  return null;
}
