"use client";

import { motion, useReducedMotion, useSpring } from "motion/react";
import { useId, useRef, useState, type ReactNode } from "react";
import type { Invitation, Theme } from "@/lib/weddings/model";
import { actions, copy } from "@/lib/weddings/translations";
import css from "./story.module.css";

type StoryProps = { data: Invitation; editing: boolean; children: ReactNode };

const formats = {
  phulkari: "arch",
  chandni: "diptych",
  palmgrove: "post",
  rajwada: "arch",
  jaipur: "arch",
  mehfil: "arch",
  gulab: "arch",
  udaipur: "arch",
  mayil: "garland",
  muhurtham: "garland",
  pheras: "garland",
  shubh: "garland",
  pichwai: "bloom",
  kolkata: "bloom",
  lotus: "bloom",
  genda: "pressed",
  haldi: "pressed",
  gulmohar: "pressed",
  letter: "post",
  goa: "post",
  baraat: "post",
  sangeet: "prints",
  storybook: "prints",
  romance: "prints",
  filmy: "reel",
  bollywood: "reel",
  noor: "diptych",
  editorial: "diptych",
  mandap: "diptych",
  himalayan: "horizon",
  kerala: "horizon",
  shikara: "horizon",
  saanjh: "horizon",
} as const satisfies Record<Theme, string>;
type Format = (typeof formats)[Theme];

const panels: Partial<Record<Theme, string>> = {
  rajwada:
    "M0 320V126Q24 121 15 98Q8 76 36 76Q30 45 62 50Q62 26 86 31Q102 32 120 4Q138 32 154 31Q178 26 178 50Q210 45 204 76Q232 76 225 98Q216 121 240 126V320Z",
  mehfil: "M0 320V122C0 52 94 38 120 4C146 38 240 52 240 122V320Z",
  gulab:
    "M0 320V140Q0 80 42 80Q39 40 79 42Q79 5 120 5Q161 5 161 42Q201 40 198 80Q240 80 240 140V320Z",
  udaipur:
    "M0 320V129Q19 123 13 107Q12 88 29 82Q30 59 55 57Q55 36 81 38Q84 20 103 24L120 5L137 24Q156 20 159 38Q185 36 185 57Q210 59 211 82Q228 88 227 107Q221 123 240 129V320Z",
  jaipur:
    "M0 320V129Q17 125 13 104Q11 88 32 82Q26 46 69 49Q67 7 120 7Q173 7 171 49Q214 46 208 82Q229 88 227 104Q223 125 240 129V320Z",
};

function Carving({ theme, id }: { theme: Theme; id: string }) {
  const frame = panels[theme] ?? "M0 320V124A120 120 0 0 1 240 124V320Z";
  return (
    <svg
      className={css.carving}
      aria-hidden="true"
      viewBox="0 0 240 320"
      fill="none"
      stroke="currentColor"
    >
      <defs>
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d={frame} transform="scale(.004166667 .003125)" />
        </clipPath>
      </defs>
      <path d={frame} transform="translate(-6 -7) scale(1.05 1.045)" />
      <path
        d={frame}
        transform="translate(-11 -13) scale(1.092 1.08)"
        strokeDasharray="1 3.3"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={side === 1 ? undefined : "translate(240 0) scale(-1 1)"}>
          <path
            d="M-22 296V96M-26 304V199M-28 106V65Q-28 35 0 34H14M-26 57Q-27 55 -19 51Q-24 48 -22 43M-28 82Q-18 75 -9 83M-32 114Q-22 108 -22 96Q-22 108 -12 114M-28 110Q-22 123 -16 110"
            strokeWidth=".85"
          />
          <path
            fill="currentColor"
            d="M-28 54Q-27 29 6 31Q-15 33 -28 54M-22 71Q-5 68 -5 55Q-22 60 -22 71M-22 122Q-15 132 -22 137Q-29 132 -22 122"
          />
          <g className={css.chain}>
            <path d="M-47 31V112M-48 89V98M-52 122L-47 112L-42 122L-47 132Z M-47 132V150M-47 77L-51 82L-47 86L-43 82Z" />
            <path
              d="M-47 138Q-49 149 -57 153Q-53 132 -47 138Q-42 133 -37 153Q-45 149 -47 138M-47 142Q-40 151 -47 158Q-54 151 -47 142"
              fill="currentColor"
              stroke="none"
            />
            <circle cx="-47" cy="106" r="2" fill="currentColor" />
            <circle cx="-47" cy="164" r="1.5" />
          </g>
        </g>
      ))}
    </svg>
  );
}

function Medallion() {
  return (
    <svg
      className={css.petals}
      viewBox="0 0 300 300"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <circle cx="150" cy="150" r="124" />
      <circle
        cx="150"
        cy="150"
        r="128"
        strokeDasharray="1 3"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} transform={`rotate(${15 * i} 150 150)`}>
          <path
            d="M137 20Q146 18 150 1Q154 18 163 20M141 10Q138 9 135 13T128 15"
            strokeWidth=".8"
          />
          <path d="M150 11Q156 19 150 19Q144 19 150 11Z" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

function Flourish({ format }: { format: Format }) {
  if (format === "post")
    return (
      <svg
        className={css.postmark}
        viewBox="0 0 170 95"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <circle cx="45" cy="46" r="40" strokeWidth="2" />
        <circle cx="45" cy="46" r="32" strokeWidth="5" strokeDasharray="1.25 3" />
        <circle cx="45" cy="46" r="26" />
        <path d="M45 61Q16 39 32 34Q41 32 45 43Q51 28 60 35Q71 43 45 61Z" strokeWidth="2.5" />
        {[0, 9, 18, 27].map((y) => (
          <path
            key={y}
            d="M66 35C100 13 135 55 170 27"
            transform={`translate(0 ${y})`}
            strokeWidth="2"
          />
        ))}
      </svg>
    );
  if (format === "prints")
    return (
      <svg
        className={css.pen}
        viewBox="0 0 300 190"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M210 157C176 137 145 106 166 102Q182 98 193 133C191 83 238 92 203 144Q179 179 148 177Q127 176 122 162Q119 152 131 153Q144 154 136 164Q123 178 87 182" />
        <path d="M19 43L10 36M38 31L33 13M55 24L59 15M279 75L293 72M280 87L288 90M284 65L291 58" />
      </svg>
    );
  if (format === "horizon")
    return (
      <svg
        className={css.ripples}
        viewBox="0 0 450 72"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth=".9"
      >
        <path d="M0 29Q63 25 99 34T200 38T300 21T450 35M14 38Q74 31 129 44T275 35T443 40M0 49Q69 40 120 51T288 41T450 51M86 59Q170 75 221 57M264 53Q319 35 378 50" />
        <path d="M182 33A43 43 0 0 1 268 33M189 31A36 36 0 0 1 259 24M209 48H248M201 53H223M221 59H241M211 64H230M222 69H236" />
      </svg>
    );
  return null;
}

// The botanical engraving is also used on text-only invitations.
function Sprig() {
  return (
    <svg
      className={css.sprig}
      viewBox="0 0 138 194"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M129 191Q58 152 44 50M76 142Q45 114 24 117M93 157Q72 126 84 79M64 117Q47 96 27 93M102 168Q72 146 47 155" />
      <path
        d="M89 154Q51 136 23 147Q46 168 89 154M70 135Q50 105 10 116Q26 138 70 135M80 136Q72 90 103 83Q105 117 80 136M60 110Q58 79 8 81Q27 105 60 110M58 91Q44 71 65 51Q74 73 58 91M101 164Q79 133 123 105Q119 155 101 164Z"
        fill="currentColor"
        fillOpacity=".32"
      />
      <path d="M31 148L69 152M80 122L98 91M88 109L89 96M25 119L61 131M84 118L97 107M101 163Q99 140 117 114M100 150L110 140M58 101L19 84M52 98L41 86M57 88L65 58" />
      <path
        d="M47 56Q17 60 4 32Q12 30 26 35Q18 21 21 13L34 19Q34 11 40 2Q46 7 48 18L60 9L60 30Q69 24 79 25Q72 49 47 56Z"
        fill="currentColor"
        fillOpacity=".18"
      />
      <path d="M10 34Q38 40 47 56Q36 40 34 19M47 56Q55 41 71 30M47 56Q53 30 48 18M22 18Q26 35 38 42M59 26L51 45" />
    </svg>
  );
}

function Album({
  data,
  editing,
  photos,
  format,
}: Omit<StoryProps, "children"> & { photos: string[]; format: Format }) {
  const clip = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  // The main gallery starts on photo one. Open the story on another
  // frame so adjacent sections never lead with the same photograph.
  const [{ turn, direction }, setTurn] = useState({
    turn: photos.length > 1 ? 1 : 0,
    direction: 0,
  });
  const advance = (step: number) =>
    setTurn((current) => ({ turn: current.turn + step, direction: step }));
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const drag = useSpring(0, { stiffness: 340, damping: 29 });
  const reduce = useReducedMotion();
  const labels = actions[data.language || "en"];
  const count = photos.length;
  const index = ((turn % count) + count) % count;
  const interactive = !editing && count > 1;
  const panel = format === "arch" || format === "garland";
  return (
    <div
      className={css.album}
      dir="ltr"
      data-single={count === 1}
      data-direction={direction}
      role="group"
      aria-label={copy(data.language).nav.story}
    >
      <motion.div className={css.stage} style={{ x: drag }}>
        <div className={css.mount}>
          {panel && <Carving id={clip} theme={data.theme} />}
          {format === "bloom" && <Medallion />}
          <div className={css.exposure} style={panel ? { clipPath: `url(#${clip})` } : undefined}>
            {format === "reel" && count === 2 && (
              <div className={css.print} data-slot="previous">
                <img
                  src={photos[1 - index]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </div>
            )}
            {photos.map((src, i) => {
              const offset = (i - index + count) % count;
              const slot =
                offset === 0
                  ? "front"
                  : offset === 1
                    ? "next"
                    : offset === count - 1
                      ? "previous"
                      : "hidden";
              return (
                <div key={i} className={css.print} data-slot={slot}>
                  <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
                </div>
              );
            })}
          </div>
        </div>
        <Flourish format={format} />
        {format === "pressed" && <Sprig />}
      </motion.div>
      {interactive && (
        <div
          className={css.controls}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
              event.preventDefault();
              advance(event.key === "ArrowRight" ? 1 : -1);
            }
          }}
        >
          {[-1, 1].map((side) => (
            <button
              key={side}
              type="button"
              aria-label={side === 1 ? labels.next : labels.previous}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                const start = pointer.current;
                if (!start || start.id !== event.pointerId || reduce) return;
                drag.set(Math.tanh((event.clientX - start.x) / 90) * 24);
              }}
              onLostPointerCapture={() => drag.set(0)}
              onPointerCancel={() => {
                pointer.current = null;
              }}
              onClick={(event) => {
                const start = pointer.current;
                pointer.current = null;
                const delta = start && event.detail ? event.clientX - start.x : 0;
                if (
                  start &&
                  event.detail &&
                  Math.abs(event.clientY - start.y) > Math.max(25, Math.abs(delta))
                )
                  return;
                advance(Math.abs(delta) > 24 ? -Math.sign(delta) : side);
              }}
            >
              <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M8 22H35M25 13Q28 19 36 22Q28 25 25 31" strokeWidth="1.6" />
              </svg>
            </button>
          ))}
        </div>
      )}
      <span className={css.status} aria-live="polite">
        {labels.photo} {index + 1} / {count}
      </span>
    </div>
  );
}

function initial(name: string) {
  const trimmed = name.trim();
  return typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(trimmed).containing(0)
        ?.segment
    : Array.from(trimmed)[0];
}

function Monogram({ data, format }: { data: Invitation; format: Format }) {
  return (
    <div className={css.engraving} aria-hidden="true">
      {format === "arch" || format === "garland" || format === "bloom" ? (
        <Medallion />
      ) : format === "pressed" ? (
        <>
          <Sprig />
          <Sprig />
        </>
      ) : (
        <Flourish format={format} />
      )}
      <span>
        <bdi>{initial(data.first)}</bdi>
        <bdi>{initial(data.second)}</bdi>
      </span>
    </div>
  );
}

export function Story({ data, editing, children }: StoryProps) {
  if (data.looks?.storyText?.hidden || !data.story.trim()) return children;
  const format = formats[data.theme];
  // Don't repeat the photographs already paired with dated memories directly underneath.
  const photos =
    data.order.includes("gallery") && !data.looks?.gallery?.hidden
      ? data.photos.filter(
          (_, index) => !data.milestones?.some((item) => item.text.trim() && item.photo === index),
        )
      : [];
  return (
    <div className={css.chapter} data-framing={format}>
      {photos.length ? (
        <Album data={data} editing={editing} format={format} photos={photos} />
      ) : (
        <Monogram data={data} format={format} />
      )}
      {children}
    </div>
  );
}
