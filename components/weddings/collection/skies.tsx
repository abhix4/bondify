import { useId } from "react";
import css from "./skies.module.css";

// The shoulders of the two wings pivot at different depths. Keep the fork
// of the tail and the head on the body's independent flight path.
export function Flight({ garden = false }: { garden?: boolean }) {
  const bird = useId();
  return (
    <div aria-hidden className={css.flight} data-garden={garden}>
      <svg viewBox="0 0 164 71">
        <defs>
          <g id={bird} strokeLinejoin="round" stroke="var(--outline)" strokeWidth=".65">
            <path
              className={css.far}
              fill="var(--shadow)"
              d="M41 34Q33 17 25 14L6 9L14 16L8 15Q14 23 27 32L35 36Z"
            />
            <path
              fill="var(--body)"
              d={
                garden
                  ? "M47 30C49 23 57 25 58 30L54 32Q48 42 26 38L0 44L22 36L8 37L28 32Z"
                  : "M46 30Q52 23 55 29L55 32Q45 42 27 38L11 43L7 32L26 34Z"
              }
            />
            <path fill="var(--bill)" d="M55 28Q61 28 60 34L56 32Z" />
            <circle cx="52" cy="28.6" r="1" />
            {garden && <path fill="none" strokeWidth="1.45" d="M48 29Q48 33 52 34" />}
            <g className={css.near}>
              <path
                fill="var(--wing)"
                d="M44 32C41 18 37 15 28 13Q19 11 10 1Q12 10 17 14L11 10Q13 18 22 22L15 19Q19 25 26 27L21 26Q26 31 32 31Q35 35 44 32Z"
              />
              <path
                stroke="var(--shadow)"
                fill="none"
                d="M40 30Q36 21 30 20L17 14M34 25L22 22M36 29L26 27"
              />
            </g>
          </g>
        </defs>
        <use href={"#" + bird} transform="translate(1 23) scale(.71)" />
        <use href={"#" + bird} transform="translate(83 0) scale(1.2)" />
      </svg>
    </div>
  );
}

// Trace each spray once, then let the embers fall away. Different angles and
// landing points give each burst its own silhouette without a runtime loop.
export function Fireflowers() {
  return (
    <div className={css.fireworks} aria-hidden>
      {[0, 1, 2].map((n) => (
        <svg
          key={n}
          viewBox="-100 -100 200 215"
          stroke="currentColor"
          fill="none"
          strokeLinecap="round"
        >
          {Array.from({ length: 32 }, (_, i) => {
            const theta = (Math.PI * (2 * i + n)) / 32;
            const r = i % 2 === 0 ? 84 - (i % 13) : 61 - (i % 16);
            const x = Math.sin(theta) * r,
              y = Math.cos(theta) * r;
            const xy = x.toFixed(1) + " " + (y + 19).toFixed(1);
            return (
              <path
                key={i}
                pathLength="1"
                strokeWidth={i % 3 === 0 ? 2 : 1.25}
                d={"M0 0Q" + (x * 0.55).toFixed(1) + " " + (y * 0.6).toFixed(1) + " " + xy}
              />
            );
          })}
        </svg>
      ))}
    </div>
  );
}
