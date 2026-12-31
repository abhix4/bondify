import { useState, useRef } from "react";
import { actions } from "@/lib/weddings/translations";
import type { Composition } from "./types";
import css from "./storybook.module.css";

// A pair of cutting chais keeps the page illustrated before the first upload.
function Chai() {
  return (
    <svg
      className={css.chai}
      viewBox="0 0 300 180"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M24 145Q103 136 274 149M48 151Q154 145 243 154" strokeWidth="1.25" />
      {[58, 160].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i ? 0 : 3}) rotate(${i ? 5 : -6} 40 100)`}>
          <path d="M3 71Q48 66 78 71L68 133Q44 144 13 134Z" fill="#c27239" />
          <path d="M0 55Q31 43 82 54L71 139Q46 149 12 139ZM0 55Q38 67 82 54M2 71Q38 82 80 71M12 134Q43 143 72 132" />
          <path
            d="M15 78L22 126M30 80L33 130M47 82L45 131M63 78L59 128"
            stroke="#fff4d6"
            strokeWidth="3"
          />
        </g>
      ))}
      <path
        d="M108 44C77 12 145 0 151 28C162 0 211 10 187 37S121 44 153 71M88 33q-14-11-4-19M201 42q18-10 10-29"
        stroke="#ab3529"
      />
      <path d="M28 78l10 5M42 67l-7-7M254 77l9-5M250 65l5-10" />
    </svg>
  );
}

function Marginalia() {
  return (
    <svg
      className={css.margin}
      viewBox="0 0 300 252"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path
        d="M208 11Q229 2 243 15C266 38 222 50 231 23Q239 6 270 26L281 49M270 44L281 50L285 39"
        strokeWidth="2"
      />
      <path
        d="M17 166Q-9 174 15 181Q0 191 11 195L22 188Q33 206 34 184Q52 189 49 178L37 171Q47 148 27 161Q20 139 17 166ZM22 177Q22 169 27 170Q37 173 29 179Q23 183 22 177Z"
        fill="#f6d141"
        strokeWidth="1.7"
      />
      <path
        d="M22 202C20 213 28 232 63 228Q114 221 108 240M113 234L108 241L99 237"
        strokeWidth="1.7"
      />
      <path d="M120 21L122 7M109 24L102 16M132 23L139 16" strokeWidth="2.6" />
    </svg>
  );
}
export default function Storybook({
  data,
  mini,
  editing,
  greeting,
  names,
  portrait,
  date,
  city,
}: Composition) {
  const photos = data.order.includes("gallery") ? data.photos : [];
  const [turn, setTurn] = useState(0);
  const start = useRef<number | null>(null);
  const index = turn % Math.max(1, photos.length);
  const primary =
    portrait ||
    (photos[index] && <img src={photos[index]} alt="" loading={mini ? "lazy" : "eager"} />);
  const second = (index + (portrait ? 0 : 1)) % Math.max(2, photos.length);
  const companion = photos[second];
  const counter = second + 1 + " / " + photos.length;
  const longest = Math.max(data.first.length, data.second.length);
  const fit = longest > 10 ? "long" : longest > 6 ? "medium" : "short";
  return (
    <div className={css.album} data-fit={fit}>
      <div className={css.collage} data-pair={!!companion} dir="ltr">
        {primary ? (
          <>
            <div className={css.print}>{primary}</div>
            {companion && (
              <div className={css.print}>
                <img
                  key={turn}
                  className={turn ? css.develop : undefined}
                  src={companion}
                  alt=""
                  loading={mini ? "lazy" : "eager"}
                />
                {!editing && !mini && photos.length > 1 && (
                  <button
                    className={css.next}
                    type="button"
                    aria-label={actions[data.language || "en"].next + ", " + counter}
                    onPointerDown={(e) => {
                      start.current = e.clientX;
                      e.currentTarget.setPointerCapture(e.pointerId);
                    }}
                    onPointerCancel={() => {
                      start.current = null;
                    }}
                    onPointerUp={(e) => {
                      if (start.current === null) return;
                      const delta = e.clientX - start.current;
                      if (Math.abs(delta) > 25) {
                        setTurn((t) => t + (delta > 0 ? photos.length - 1 : 1));
                        start.current = null;
                      }
                    }}
                    onClick={(e) => {
                      if (!e.detail || start.current !== null) setTurn((t) => t + 1);
                      start.current = null;
                    }}
                  >
                    <span aria-hidden="true">{counter}</span>
                    <svg
                      viewBox="0 0 42 14"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      aria-hidden
                    >
                      <path d="M2 8Q20 5 39 7L30 2M39 7L29 13" />
                    </svg>
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <Chai />
        )}
        {primary && <Marginalia />}
        <svg className={css.heart} viewBox="0 0 77 76" aria-hidden>
          <path
            d="M35 71Q-12 32 9 13Q26-1 39 23Q59-3 71 17Q81 32 35 71"
            fill="#af3028"
            stroke="#fff8e8"
            strokeWidth="5"
          />
          <path
            d="M29 17Q13 8 14 28M47 53L62 30"
            stroke="#fdac7f"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className={css.note}>
        {greeting}
        {names}
        <svg
          className={css.pencil}
          viewBox="0 0 260 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.6"
          aria-hidden
        >
          <path pathLength="1" d="M5 17Q86-4 247 9Q128 8 58 20Q190 11 256 14" />
        </svg>
        <div className={css.details}>
          <div className={css.slip}>
            {date}
            {city}
          </div>
          {primary && <Chai />}
        </div>
      </div>
    </div>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (part === "footer")
    return (
      <div className={css.lastPage} aria-hidden>
        <Chai />
      </div>
    );
  if (part !== "gallery" && part !== "events" && part !== "rsvp" && part !== "story") return null;
  return (
    <div aria-hidden className={css.scribble}>
      <svg
        viewBox="0 0 142 90"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          pathLength="1"
          d="M6 42C18 62 52 59 44 32C41 18 20 25 39 42C58 61 83 67 111 58L99 52M111 58L105 69"
        />
        <path d="M94 32C66 12 90 4 92 18C101 5 117 16 94 32Z" fill="var(--red-pencil)" />
        <path d="M125 41L133 35M119 29L121 19M126 56L136 58" />
      </svg>
    </div>
  );
}
