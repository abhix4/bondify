import { useId } from "react";
import type { Composition } from "./types";
import css from "./series.module.css";
import { Lake, Brass, Bloom, TicketStars, Caparison } from "./living";
import { Darkroom, Evening, Constellation } from "./optics";
import { Collect } from "../keepsake";

// The same copperplate repeat is printed upright and inverted around the text.
function RosePrint() {
  const id = useId();
  return (
    <svg
      className={css.flowers}
      viewBox="0 0 400 160"
      aria-hidden
      fill="none"
      stroke="#e0af66"
      strokeWidth=".85"
    >
      <defs>
        <g id={id + "leaf"}>
          <path fill="#686a3c" d="M0 0Q8-15 28-13Q24-12 24-7L22-8Q22-3 18-4L19-2Q14 0 12-1L11 1Z" />
          <path d="M0 0Q16-3 27-13M9-2L12-8M15-5L21-6" />
        </g>
        <g id={id + "rose"} strokeLinejoin="round">
          <path
            fill="#cb5648"
            d="M-6 16Q-23 14-22-3L-18 2Q-23-10-10-13Q-1-24 9-14Q24-11 19 0L23-3Q22 10 12 13Q5 19-6 16Z"
          />
          <path
            fill="#9a2f2e"
            d="M-19-5Q-14-11-3-5Q1-14 13-9Q21 0 15 6Q10 12 1 10L-9 12Q-20 9-19-5Z"
          />
          <path fill="#e67b69" d="M-14-1Q-12-9 0-10Q17-8 12-1Q6 5 0 1Q-2 4-7 3L1 7Q-12 8-14-1Z" />
          <path d="M-10-2Q-2-11 8-5Q11-1 5-1Q7-5 1-4Q-7-5-3-1Q-7-3-10-2M-19 6Q-10 4-7 12M12 6L22 0" />
          <path
            fill="#7b874b"
            d="M0 21Q-15 19-18 10Q-10 15-5 12L0 17Q1 12 8 14L17 10Q13 18 0 21Z"
          />
        </g>
        <g id={id + "branch"}>
          <path d="M5 155C39 104 7 69 49 42Q89 14 131 34Q178 53 200 16M30 63C46 52 64 74 101 44Q126 26 151 56M25 123Q26 106 52 104T64 82Q58 74 52 87M41 45Q53 36 42 15" />
          {[
            [20, 130, -54],
            [23, 115, -99],
            [24, 86, 109],
            [36, 54, -128],
            [46, 42, 31],
            [65, 36, -58],
            [55, 101, 40],
            [70, 59, 38],
            [85, 55, -72],
            [130, 46, 98],
            [151, 38, -61],
            [167, 40, 44],
            [178, 34, -68],
          ].map(([x, y, r]) => (
            <use
              key={x}
              href={"#" + id + "leaf"}
              transform={`translate(${x} ${y}) rotate(${r}) scale(.86)`}
            />
          ))}
          <use href={"#" + id + "rose"} transform="translate(30 88) rotate(20) scale(.76)" />
          <use href={"#" + id + "rose"} transform="translate(28 25) rotate(-36) scale(.84)" />
          <use href={"#" + id + "rose"} transform="translate(104 31) rotate(12)" />
          <use href={"#" + id + "rose"} transform="translate(151 59) rotate(136) scale(.64)" />
        </g>
      </defs>
      <use href={"#" + id + "branch"} />
      <use href={"#" + id + "branch"} transform="translate(400) scale(-1 1)" />
      <use href={"#" + id + "rose"} transform="translate(200 20) scale(.69)" />
      <path
        strokeWidth="1.35"
        d="M10 157Q44 150 47 122Q87 119 90 83Q128 96 147 82Q189 77 200 51Q211 77 253 82Q272 96 310 83Q313 119 353 122Q356 150 390 157"
      />
      <path
        strokeDasharray="1 3"
        strokeWidth="2"
        d="M15 161Q46 157 51 127Q88 125 94 91Q173 103 200 62Q227 103 306 91Q312 125 349 127Q354 157 385 161"
      />
    </svg>
  );
}
function Plumes() {
  const id = useId();
  return (
    <svg
      aria-hidden
      viewBox="-197 -178 394 193"
      className={css.plumes}
      stroke="#c7a25b"
      fill="none"
      strokeWidth="1"
    >
      <defs>
        <g id={id}>
          <path d="M0 0Q-26-63-13-135Q0-206 13-135Q26-63 0 0Z" fill="#095550" />
          <path d="M0 0L0-103M0-112C-18-112-13-145 0-155C13-145 18-112 0-112Z" fill="#ba8d3c" />
          <path d="M0-114C-13-114-9-141 0-147C9-141 13-114 0-114Z" fill="#279080" />
          <path d="M0-117C-11-117-5-134 0-135C5-134 11-117 0-117Z" fill="#102644" />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              transform={"translate(0 " + (-36 - i * 6.8) + ")"}
              d="M-12-21Q-9-10 0 0Q9-10 12-21"
              strokeWidth=".71"
            />
          ))}
          <circle cy="-168" r="1.4" fill="#c7a25b" />
        </g>
      </defs>
      {Array.from({ length: 19 }, (_, i) => (
        <use
          href={"#" + id}
          key={i}
          className={css.feather}
          transform={"rotate(" + (i - 9) * 10 + ")"}
        />
      ))}
      <path
        d="M-64 6Q-4-41 13-25Q25-22 33-50Q40-68 18-76Q1-82 7-97C10-103 18-103 21-97L31-89L20-90Q14-88 29-78C63-56 46-8 6 0Z"
        fill="#063138"
        strokeWidth="1.7"
      />
      <path d="M11-101L5-111M13-102V-115M15-101L21-111M-37-1Q-11-22 13-19Q5-6-37-1M-23-6Q-11-15 1-14" />
      <g fill="#f1cc78">
        <circle cx="5" cy="-112" r="2" />
        <circle cx="13" cy="-115" r="2" />
        <circle cx="21" cy="-112" r="2" />
        <circle cx="15" cy="-96" r="1.6" />
      </g>
      <path d="M-189 7H189M-189 12H189" />
    </svg>
  );
}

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
export function Series({
  data,
  names,
  greeting,
  city,
  date,
  art,
  portrait,
  onAdvance,
}: Composition) {
  const theme = data.theme;
  const fit = Math.max(...[data.first, data.second].map((t) => Array.from(t).length));
  const info = (
    <div className={css.when}>
      {date}
      {city}
    </div>
  );
  const caption = (
    <div className={css.title}>
      {greeting}
      {names}
    </div>
  );
  const size = fit > 10 ? "long" : fit > 6 ? "medium" : "short";
  switch (theme) {
    case "gulab":
      return (
        <div className={css.gulab} data-size={size}>
          <Caparison />
          <Caparison />
          <RosePrint />
          <div>
            {caption}
            {info}
            {portrait}
          </div>
          <RosePrint />
        </div>
      );
    case "mayil":
      return (
        <div className={css.mayil} data-size={size}>
          <Brass />
          <Brass />
          <div>
            {caption}
            {info}
            {portrait}
          </div>
          <Plumes />
        </div>
      );
    case "goa":
      return (
        <div className={css.goa} data-size={size}>
          <span className={css.frond} aria-hidden />
          {caption}
          <div className={css.postcard}>
            {portrait || <img src="/weddings/photographs/konkan.webp" alt="" />}
            <PostalSun />
            {onAdvance && <Collect data={data} className={css.sunStamp} />}
            <Bloom />
          </div>
          {info}
        </div>
      );
    case "noor":
      return (
        <div className={css.noor} data-size={size}>
          {portrait || (
            <img className={css.fallback} src="/weddings/photographs/sunlight.webp" alt="" />
          )}
          {onAdvance && (
            <Darkroom
              src={portrait ? data.cover : "/weddings/photographs/sunlight.webp"}
              language={data.language}
            />
          )}
          <svg
            className={css.starfall}
            viewBox="0 0 130 130"
            fill="none"
            stroke="currentColor"
            aria-hidden
          >
            <path d="M66 3Q66 64 127 65Q66 66 66 127Q66 66 3 65Q66 64 66 3Z" />
            <circle cx="66" cy="65" r="20" strokeDasharray="1 4" />
            <circle cx="66" cy="65" r="2" fill="currentColor" />
          </svg>
          <div>
            {caption}
            {info}
          </div>
        </div>
      );
    case "shikara":
      return (
        <div className={css.shikara} data-size={size}>
          <Lake />
          {onAdvance && (
            <>
              <Constellation />
              <Evening language={data.language} />
            </>
          )}
          <div>
            {caption}
            {info}
            {portrait}
          </div>
        </div>
      );
    case "filmy":
      return (
        <div className={css.filmy} data-size={size}>
          <div>
            {caption}
            <div className={css.screen}>
              {portrait || (
                <img
                  src={art}
                  srcSet={"/weddings/filmy-small.webp 808w, " + art + " 1254w"}
                  sizes="(max-width: 720px) 84vw, 550px"
                  alt=""
                />
              )}
            </div>
            <TicketStars />
            {info}
          </div>
        </div>
      );
  }
}
