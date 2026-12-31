import { useState, type CSSProperties } from "react";
import type { Language } from "@/lib/weddings/details";
import type { Invitation } from "@/lib/weddings/model";
import { copy } from "@/lib/weddings/translations";
import type { Composition } from "./types";
import css from "./chandni.module.css";

const wish: Record<Language, string> = {
  en: "Make a wish",
  hi: "एक दुआ माँगें",
  mr: "एक इच्छा मांडा",
  bn: "একটি ইচ্ছে করুন",
  ta: "ஒரு ஆசையை நினையுங்கள்",
  te: "ఒక కోరిక కోరండి",
  ml: "ഒരു ആഗ്രഹം നേരൂ",
  gu: "એક ઇચ્છા કરો",
  pa: "ਇੱਕ ਦੁਆ ਮੰਗੋ",
  kn: "ಒಂದು ಆಸೆಯನ್ನು ಕೋರಿ",
  or: "ଗୋଟିଏ ଇଚ୍ଛା କରନ୍ତୁ",
  as: "মনে মনে কিবা এটা কামনা কৰক",
  ur: "ایک دعا مانگیں",
};

const glint = "M0 -13Q.9 -1.5 8 0Q.9 1.5 0 13Q-.9 1.5 -8 0Q-.9 -1.5 0 -13Z";

function Sky() {
  return (
    <div className={css.sky} aria-hidden>
      {[
        [9, 23],
        [6, 62],
        [19, 87],
        [39, 17],
        [43, 69],
        [57, 87],
        [94, 40],
        [88, 9],
        [96, 78],
      ].map(([x, y]) => (
        <i key={x} style={{ left: x + "%", top: y + "%", animationDelay: -x / 8 + "s" }} />
      ))}
    </div>
  );
}

/** Brass rings float independently of the lake. The polar axis stays fixed. */
function Astrolabe() {
  return (
    <svg
      className={css.dial}
      aria-hidden
      viewBox="-300 -300 600 600"
      fill="none"
      stroke="currentColor"
    >
      <circle r="248" strokeWidth="1.5" />
      <circle r="254" strokeWidth=".75" />
      <circle r="261" pathLength="360" strokeDasharray=".13 1.37" strokeWidth="7" />
      <circle r="277" opacity=".55" />
      <g className={css.orbit}>
        <circle r="287" strokeDasharray="1 6" strokeLinecap="round" opacity=".7" />
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`rotate(${30 * i}) translate(0 -277)`}>
            <path d="M-20 -1Q-5 -2 0 -9Q5 -2 20 -1Q5 2 0 9Q-5 2 -20 -1Z" fill="var(--night)" />
            <path d={glint} transform="scale(.48)" stroke="none" fill="currentColor" />
            <circle r="2" cx="-27" cy="1.3" fill="currentColor" />
            <circle r="2" cx="27" cy="1.3" fill="currentColor" />
          </g>
        ))}
      </g>
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle}) translate(0 -277)`}>
          <circle r="16" fill="var(--night)" />
          <path d="M-12 -12L12 12M12 -12L-12 12M-21 0H21M0 -21V21" />
          <path d={glint} transform="scale(1.15 1.6)" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

function ShootingStar({ language }: { language: Language }) {
  const [wishes, setWishes] = useState(0);
  return (
    <button
      type="button"
      className={css.wish}
      data-odd={!!(wishes % 2)}
      onClick={() => setWishes((n) => n + 1)}
    >
      <span>
        <svg aria-hidden viewBox="-16 -16 32 32" fill="currentColor">
          <path d={glint} />
          <path d={glint} transform="translate(10 -9) scale(.45)" />
        </svg>
        {wish[language]}
      </span>
      {wishes > 0 && (
        <svg
          key={wishes}
          aria-hidden
          className={css.comet}
          viewBox="0 0 200 200"
          fill="currentColor"
        >
          <g className={css.tail}>
            <path d="M32 71Q53 55 136 29Q55 55 32 74Z" />
            <path d={glint} transform="translate(32 72) scale(.5)" />
          </g>
          <g className={css.burst} transform="translate(100 44)">
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 30})`}>
                <path
                  d={glint}
                  transform={i % 2 ? "translate(0 -23) scale(.33)" : "translate(0 -36) scale(.18)"}
                />
                <path d="M0 -8V-16" stroke="currentColor" strokeWidth=".5" />
              </g>
            ))}
          </g>
        </svg>
      )}
    </button>
  );
}

export default function Chandni({
  data,
  names,
  greeting,
  date,
  city,
  portrait,
  onAdvance,
}: Composition) {
  const length = (name: string) => Array.from(name).length;
  const first = length(data.first) || 6;
  const second = length(data.second) || 8;
  return (
    <>
      <Sky />
      <div
        className={css.inscription}
        style={
          { "--longest": Math.max(first, second), "--letters": first + second + 1 } as CSSProperties
        }
      >
        {greeting}
        {names}
        <div className={css.place} data-date-hidden={data.looks?.date?.hidden}>
          {date}
          {city}
        </div>
        {onAdvance && (
          <button
            type="button"
            aria-label={copy(data.language).advance}
            onClick={onAdvance}
            className={css.descend}
          >
            <svg aria-hidden viewBox="0 0 52 54" fill="none" stroke="currentColor">
              <circle cx="26" cy="28" r="20" strokeOpacity=".65" />
              <path d="M26 0V39M18 30Q25 33 26 39Q27 33 34 30" />
            </svg>
          </button>
        )}
      </div>
      <div className={css.observatory}>
        <div className={css.lake}>{portrait}</div>
        <Astrolabe />
        {onAdvance && <ShootingStar language={data.language || "en"} />}
      </div>
    </>
  );
}

function Phases() {
  return (
    <svg
      aria-hidden
      className={css.phases}
      viewBox="-180 -28 360 56"
      fill="none"
      stroke="currentColor"
    >
      <circle r="17" fill="currentColor" />
      <circle r="22" strokeDasharray="1 3" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path
            d="M45 -13A13 13 0 0 1 45 13Q62 0 45 -13M80 -10A10 10 0 0 1 80 10Z"
            fill="currentColor"
          />
          <circle r="13" cx="45" />
          <circle r="10" cx="80" />
          <circle r="7" cx="110" />
          <path d="M125 0H146M164 0H180" />
          <path d={glint} transform="translate(155) scale(.8)" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

function Boat() {
  return (
    <svg
      aria-hidden
      className={css.boat}
      viewBox="0 0 450 156"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.3"
    >
      <circle cx="217" cy="73" r="55" fill="var(--accent)" fillOpacity=".32" stroke="none" />
      <path
        d="M17 118Q63 116 98 119T180 120H270Q300 118 351 119T443 118M310 125H410M353 131H389M69 124H151M91 130H117M167 138H239M194 145H222M211 152H237M240 134H277M291 141H307M250 147H262"
        strokeOpacity=".6"
      />
      <g className={css.sail}>
        <path
          d="M133 82Q189 105 286 99Q305 96 303 83C296 69 292 63 307 57Q317 52 325 66L311 65Q306 69 315 80Q330 106 273 119H179Q147 114 133 82Z"
          fill="var(--wine)"
        />
        <path d="M139 93Q212 120 299 102M153 105Q212 122 288 111M154 92V68H161V94M269 100V68H276V99M169 95V68M261 100V68M190 98V68M240 99V68" />
        <path d="M145 68H285Q266 44 230 37Q218 35 215 27Q212 35 200 37Q164 44 145 68ZM154 68Q171 64 178 68Q190 64 202 68Q215 64 228 68Q239 64 252 68Q265 64 276 68M215 19V29M147 64H283M160 64Q190 36 216 36Q243 36 271 64M189 64Q194 44 215 36Q236 44 241 64M215 64V36" />
        <circle cx="215" cy="18" r="2" />
        <circle cx="308" cy="60" r="1" />
      </g>
      <path d={glint} transform="translate(108 54)" fill="currentColor" />
      <path d={glint} transform="translate(341 31) scale(.66)" fill="currentColor" />
      <path d={glint} transform="translate(134 22) scale(.35)" fill="currentColor" />
    </svg>
  );
}

export function SectionArt({ part }: { data: Invitation; part: string }) {
  switch (part) {
    case "guide":
      return <Boat />;
    case "countdown":
      return <Phases />;
    case "events":
    case "family":
      return (
        <svg className={css.crescent} aria-hidden viewBox="-90 -30 180 60" fill="currentColor">
          <path d="M-6 -21A22 22 0 1 0 21 7A20 20 0 0 1 -6 -21Z" />
          <path d={glint} transform="translate(7 -8)" />
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d={glint} transform="translate(44) scale(.63)" />
              <path d="M55 0H88" stroke="currentColor" />
            </g>
          ))}
        </svg>
      );
    case "rsvp":
    case "gallery":
      return <Sky />;
    default:
      return null;
  }
}
