import type { CSSProperties } from "react";
import { Collect } from "../keepsake";
import type { Composition } from "./types";
import css from "./goa.module.css";

function PostalSun() {
  return (
    <svg
      className={css.sun}
      viewBox="-50 -50 100 100"
      fill="none"
      stroke="currentColor"
      aria-hidden
    >
      <circle r="46" />
      <circle r="43" strokeDasharray="1 3" strokeWidth="2" />
      <circle r="15" fill="currentColor" />
      {Array.from({ length: 20 }, (_, i) => (
        <path
          d="M0-36Q3-31 0-26T0-17"
          strokeWidth="2"
          key={i}
          transform={"rotate(" + i * 18 + ")"}
        />
      ))}
    </svg>
  );
}

export default function Goa({
  data,
  greeting,
  names,
  city,
  date,
  portrait,
  onAdvance,
}: Composition) {
  const first = Array.from(data.first).length || 6;
  const second = Array.from(data.second).length || 5;
  // Reserve one character next to each name for the offset and ampersand.
  const measure = { "--letters": Math.max(first, second) + 1 } as CSSProperties;
  return (
    <div
      className={css.coast}
      style={measure}
      data-photo={!!portrait}
      data-bicolor={!data.looks?.names?.color}
    >
      <div className={css.lettering}>
        {greeting}
        {names}
        <div className={css.destination}>
          {date}
          {city}
        </div>
      </div>
      {portrait}
      {onAdvance && (
        <Collect data={data} className={css.stamp}>
          <PostalSun />
        </Collect>
      )}
    </div>
  );
}
