import { useId } from "react";
import css from "./series.module.css";

// Separate planes keep the mountains, their reflection, and the boat at
// different scales as the reader moves away from the lake.
export function Lake() {
  const id = useId();
  return (
    <>
      <div className={css.dal} aria-hidden>
        <svg viewBox="0 0 900 394" preserveAspectRatio="none" className={css.range}>
          <defs>
            <linearGradient id={id + "water"} x2="0" y2="1">
              <stop stopColor="#ffceac" />
              <stop offset=".29" stopColor="#b0b4c0" />
              <stop offset="1" stopColor="#7296ac" />
            </linearGradient>
            <g id={id + "shore"}>
              <path
                fill="#ddafb0"
                d="M0 0L93 63 114 60 172 104 229 91 270 106 304 91 375 119 410 113 432 124 475 114 521 82 579 92 629 65 666 74 722 50 798 56 875 4 900 13V227H0Z"
              />
              <path
                fill="#ac94aa"
                d="M0 55L79 113 198 129 250 128 288 99 319 108 342 100 396 133 460 122 525 100 555 87 585 94 609 78 635 77 670 54 689 62 712 49 748 43 792 76 833 55 900 71V229H0Z"
              />
              <path
                fill="#fff4df"
                d="M187 115L230 92 278 109 249 105 244 109 221 103ZM270 110L288 98 301 104 290 103 283 109ZM318 109L342 99 373 119 344 108 335 114 336 106ZM527 99L555 85 585 92 610 76 635 75 670 51 690 59 712 46 748 42 785 73 749 52 739 64 713 53 704 66 727 84 686 66 665 60 678 85 650 72 635 83 608 82 579 101 562 90Z"
              />
              <path
                fill="#887f9a"
                d="M0 30L42 43 98 76 121 71 156 89 204 97 265 137 326 143 364 159 492 150 541 162 616 132 663 128 710 102 751 103 791 77 818 84 861 43 900 26V227H0Z"
              />
              <path
                fill="#626d88"
                d="M0 42Q56 60 121 121T253 177L286 161Q323 163 373 187L585 181 643 160 684 163 799 123 825 126 883 79 900 65V227H0Z"
              />
              <path
                fill="#47516c"
                d="M0 98L37 116 60 108 112 126 157 172 207 178 243 203 378 197 409 214 555 198 600 210 656 204 700 180 816 148 900 105V229H0Z"
              />
              <g id={id + "pine"} fill="#253951">
                <path d="M0 0L-9-2 -6-13 -11-9 -4-26 -8-20 0-56 7-21 4-23 10-7 5-11 8-2Z" />
              </g>
              <g id={id + "poplar"} fill="#394858">
                <path d="M0 0Q-16-10 -11-56L-7-54Q-11-78 0-112 12-77 9-67Q20-22 0 0" />
                <path d="M0-4L-4-55 0-42 2-83 4-55 7-59Z" fill="#776354" />
              </g>
              <g id={id + "trees"}>
                {Array.from({ length: 30 }, (_, i) => (
                  <use
                    href={"#" + id + "pine"}
                    key={i}
                    transform={`translate(${i * 14} 228) scale(${(1.1 - i * 0.031) * (1 + ((i * 19) % 7) / 7)})`}
                  />
                ))}
                {[61, 91, 116, 175, 189].map((n, i) => (
                  <use
                    key={n}
                    href={"#" + id + "poplar"}
                    transform={`translate(${n} 224) scale(1 ${1.43 - i * 0.14})`}
                  />
                ))}
              </g>
              <use href={"#" + id + "trees"} />
              <use href={"#" + id + "trees"} transform="translate(904,11)scale(-.78,.95)" />
              <g id={id + "cabin"}>
                <path fill="#483132" d="M0 0V-24H97V0Z" />
                <path fill="#9a5650" d="M-14-23L7-37H82L106-23Z" />
                <path fill="#eac5a7" d="M-14-23H106L108-21H-16ZM0-5H97V-4H0Z" />
                <path stroke="#ffbf71" strokeWidth="8" strokeDasharray="5 3" d="M6-13H94" />
                <path stroke="#533a32" strokeWidth=".8" d="M3-13H95" />
              </g>
              <use href={"#" + id + "cabin"} transform="translate(39,225) scale(1.38 1.18)" />
              <use href={"#" + id + "cabin"} transform="translate(196,222) scale(.68)" />
              <use href={"#" + id + "cabin"} transform="translate(809,225) scale(1.2)" />
              <path fill="#21394e" d="M0 221L287 225 416 227H623L900 218V232H0Z" />
            </g>
          </defs>
          <use href={"#" + id + "shore"} />
          <rect y="230" width="900" height="164" fill={"url(#" + id + "water)"} />
          <use href={"#" + id + "shore"} transform="translate(0,397) scale(1,-.72)" opacity=".52" />
          <path
            fill="#fee1af"
            d="M427 230H486L460 233 506 235 424 237 462 240 409 245 485 247 433 249 494 251 410 255 473 258 432 260 501 262 458 265 482 269 429 272 470 274 408 281 477 284 441 286 465 290 425 296 484 298 436 300 490 307 428 309Z"
          />
          <path
            fill="none"
            opacity=".65"
            strokeWidth="2"
            stroke="#f9d0a1"
            d="M0 238H103M72 246H207M0 256H66M92 268H156M171 245H232M253 237H342M296 247H376M337 286H391M276 293H368M0 289H94M23 302H207M228 326H312M734 239H900M420 327H565M742 250H889M606 245H717M563 251H652M779 280H900M721 290H816M627 310H733M750 332H870M0 358H208"
          />
          <path
            stroke="#516884"
            fill="none"
            d="M0 241H232M23 266H99M116 267H365M225 276H267M35 281H166M34 299H243M300 352H622M671 242H898M603 248H865M776 261H898M845 269H900M699 270H753M600 322H870"
          />
        </svg>
        <svg className={css.boat} viewBox="0 0 296 140">
          <defs>
            <g id={id + "hull"}>
              <path d="M1 76Q165 104 295 65L254 90Q203 106 53 98Z" fill="#533238" />
              <path
                fill="#d78734"
                d="M1 76Q141 96 295 65L271 82Q141 104 32 89ZM92 83L102 69H225L242 81Z"
              />
              <path stroke="#562b24" strokeWidth="4" d="M88 20V85M144 20V89M216 20V80" />
              <path fill="#cb5139" d="M64 31Q93-8 158 6Q223 2 243 29Z" />
              <path
                fill="#ffb448"
                d="M77 28Q119 1 158 6Q221 2 242 29L230 30Q200 7 156 10Q111 7 99 28Z"
              />
              <path
                fill="#8e3128"
                d="M64 27L243 24 240 37Q220 47 211 37Q192 51 172 37Q151 53 133 38Q109 46 101 38Q84 49 69 41Z"
              />
              <path
                fill="none"
                stroke="#f8c361"
                strokeDasharray="2 3"
                strokeWidth="4"
                d="M68 37Q86 46 101 34Q120 44 134 34Q152 49 171 33Q192 47 210 33Q228 45 241 33"
              />
              <path
                fill="#e36949"
                d="M79 34Q80 55 90 54L76 83H103L91 53 105 35ZM207 31L217 54 203 82H229L217 54 232 30Z"
              />
              <path
                stroke="#efb968"
                strokeWidth="2"
                d="M94 71H221M96 78H218M75 49L100 50M205 50H227"
              />
              <path
                fill="#252038"
                d="M27 81Q26 65 34 63Q28 51 37 50Q46 49 41 62L49 71 62 70 50 74 41 69 56 82Z"
              />
              <path d="M63 60L29 107" stroke="#2b262b" strokeWidth="2" />
            </g>
          </defs>
          <use href={"#" + id + "hull"} />
          <use href={"#" + id + "hull"} transform="translate(0,137) scale(1,-.38)" opacity=".35" />
          <path stroke="#f0cdb6" d="M2 102H87M107 110H161M146 126H247M213 100H295M188 117H218" />
        </svg>
      </div>
      <svg className={css.geese} viewBox="0 0 136 88" aria-hidden fill="#634452">
        {[
          [9, 63, 0.44],
          [41, 46, 0.66],
          [75, 35, 1],
          [121, 18, 0.47],
          [102, 61, 0.38],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M-19-10Q-4-6 0-2Q9-9 25-8Q9-6 0 3Q-4-3-19-10Z"
          />
        ))}
      </svg>
    </>
  );
}

export function Caparison() {
  const id = useId();
  return (
    <svg
      className={css.escort}
      aria-hidden
      viewBox="0 0 270 360"
      stroke="#d2a15e"
      strokeWidth="1.15"
      strokeLinejoin="round"
      fill="none"
    >
      <defs>
        <g id={id + "arch"}>
          <path d="M8 357V151Q1 136 15 129Q0 106 33 102Q15 75 61 79Q57 53 91 57Q87 35 114 33Q135 27 135 7" />
          <path
            d="M18 357V148Q12 140 29 132Q19 108 49 109Q29 85 72 86Q66 60 102 64Q95 43 116 41Q131 38 135 30"
            strokeDasharray="1.6 3.4"
            strokeWidth="3"
          />
          <path d="M5 160H23V168H5ZM2 342H25V351H2ZM14 170V341" />
          <path d="M18 226C31 178 3 148 61 109C60 124 18 130 18 226M8 356H135" />
        </g>
        <g id={id + "flower"}>
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 45 + ")"}
              fill="#ce5041"
              d="M0 0Q-8-10 0-14Q8-10 0 0Z"
            />
          ))}
          <circle r="4.5" fill="#e49c4b" />
        </g>
        <g id={id + "leaf"}>
          <path fill="#71805a" d="M0 0Q-21-9-4-31Q10-15 0 0Z" />
          <path d="M0 0L-4-23" />
        </g>
        <g id={id + "frond"}>
          <path d="M135 178C138 165 108 155 110 132S104 96 81 105S59 132 82 137Q99 138 90 126M109 134Q114 115 124 116" />
          <use href={"#" + id + "flower"} x="83" y="104" />
          <use href={"#" + id + "flower"} transform="translate(122 115)scale(.7)" />
          <use href={"#" + id + "leaf"} transform="translate(127 165)rotate(91)scale(.75)" />
          <use href={"#" + id + "leaf"} transform="translate(110 132) rotate(-32)scale(.6)" />
          <use href={"#" + id + "leaf"} transform="translate(111 138) rotate(-85)scale(.57)" />
          <use href={"#" + id + "leaf"} transform="translate(68 125) rotate(-122)scale(.9)" />
        </g>
      </defs>
      <use href={"#" + id + "arch"} />
      <use href={"#" + id + "arch"} transform="translate(270)scale(-1 1)" />
      <use href={"#" + id + "frond"} />
      <use href={"#" + id + "frond"} transform="translate(270)scale(-1 1)" />
      <use href={"#" + id + "flower"} transform="translate(135 80)scale(1.37)" />
      <path d="M135 96V178M101 174H169M102 287Q87 323 118 342L138 350 144 344 118 335Q95 321 112 290" />
      <g transform="translate(24 172)">
        <path
          fill="#543748"
          d="M42 62Q23 112 33 160L74 161Q72 144 58 140L83 108Q107 116 138 103L164 152L194 137Q189 125 177 128L155 78Z"
        />
        <path
          fill="#886159"
          d="M29 68Q27 104 15 119Q7 126 20 86L23 52Q25 21 71 26L115 24Q154-6 171 33Q190 65 188 83C193 112 203 105 199 85Q214 79 213 91C214 134 172 143 169 99Q165 74 151 68L130 85Q120 123 134 146Q149 151 145 161H106L93 102Q61 94 52 87Q40 113 50 144Q65 143 66 161H23Q29 149 24 118Z"
        />
        <path fill="#f8deb0" d="M156 67Q179 82 200 60Q199 85 166 82Z" />
        <path fill="#5f524e" d="M148 33Q134 8 114 28Q111 64 139 77Q142 69 148 33Z" />
        <path d="M129 66Q106 34 132 25Q120 48 130 53L137 36" />
        <path fill="#197264" d="M35 22Q31 46 39 74Q77 101 114 77V22Z" />
        <path fill="#931f32" d="M40 22Q37 52 45 71Q75 89 109 74V22Z" />
        <path
          d="M41 32H108M45 64Q82 81 104 66M115 76Q134 104 156 75M115 81Q138 115 160 81"
          strokeDasharray="2 3"
          strokeWidth="3"
        />
        <path d="M51 41Q76 26 100 41L76 70Z" fill="#636736" />
        <use href={"#" + id + "flower"} transform="translate(76,49) scale(1.12)" />
        <path fill="#aa243a" d="M31 23Q53 7 33 -11Q70-21 115-11Q96 2 120 23Z" />
        <path fill="#196056" d="M39-12Q62-59 109-12Z" />
        <path d="M70 -34V-49M34-12H114M26 23H120M57-13Q72-53 89-13" />
        <circle cx="70" cy="-49" r="3" fill="#d2a15e" />
        <path d="M49-5Q73 17 99-5M54-4H95M55-10V12M95-10V12" strokeWidth="2" />
        <circle cx="163" cy="45" r="3.3" fill="#372138" />
        <path d="M157 40Q163 35 168 39M154 50L159 57M172 66Q184 70 184 65M109 140H134M25 140H48M24 146H50M108 145H135" />
        <path fill="#156552" d="M146 16Q169 5 179 43Q157 30 146 16Z" />
        <use href={"#" + id + "flower"} transform="translate(165 24)scale(.59)" />
        <circle cx="137" cy="101" r="3" fill="#d2a15e" />
        {Array.from({ length: 8 }, (_, i) => (
          <circle
            key={i}
            cx={41 + 10 * i}
            cy={81 + [0, 4, 7, 9, 9, 8, 6, 2][i]}
            r="2.5"
            fill="#e09d62"
          />
        ))}
      </g>
      <path d="M21 335H249M28 342H243M30 348H239" strokeDasharray="4 3" />
    </svg>
  );
}
export function Brass() {
  const id = useId();
  return (
    <svg
      className={css.brass}
      aria-hidden
      viewBox="0 0 370 620"
      fill="none"
      stroke="#c59b59"
      strokeWidth="1.3"
    >
      <defs>
        <linearGradient id={id + "gold"}>
          <stop stopColor="#965d32" />
          <stop offset=".24" stopColor="#efc979" />
          <stop offset=".37" stopColor="#fff6ab" />
          <stop offset=".51" stopColor="#c8924b" />
          <stop offset=".93" stopColor="#7c502f" />
          <stop offset="1" stopColor="#ffd687" />
        </linearGradient>
        <radialGradient id={id + "light"}>
          <stop stopColor="#ffbf54" stopOpacity=".65" />
          <stop offset="1" stopColor="#f1712e" stopOpacity="0" />
        </radialGradient>
        <g id={id + "drop"}>
          <path fill="#d89463" d="M0 0Q-9 16 0 17Q9 16 0 0Z" />
          <circle cy="21" r="1.4" fill="#fbd596" />
        </g>
        <g id={id + "flame"}>
          <circle cy="-10" r="64" stroke="none" fill={"url(#" + id + "light)"} />
          <path stroke="none" fill="#ffbc69" d="M0 0Q-13-4 1-25Q11-4 0 0Z" />
          <path stroke="none" fill="#ffffbf" d="M0 0Q-7-4 0-18Q5-4 0 0Z" />
        </g>
        <g id={id + "lamp"}>
          <path d="M-3-320V-78M3-320V-78" strokeDasharray="3 5" strokeWidth="3" />
          <path d="M-36 6L0-86 36 6M0-87V0" />
          <g fill={"url(#" + id + "gold)"}>
            <circle cy="-107" r="6" />
            <path d="M0-113Q-13-97 0-87Q13-97 0-113ZM-8-87H8Q0-63-8-87Z" />
            <path d="M-62 0Q0 21 62 0Q27 32 0 24Q-34 29-62 0ZM-9 8C-31 1 5-27 0-39C23-13 19 8 9 8Z" />
            <path d="M-19 26Q0 36 19 26M-11 31Q-11 44 0 51Q11 44 11 31Z" />
          </g>
          <path d="M-54 5Q0 25 54 5" stroke="#fff4b7" strokeWidth="1.85" />
          <g className={css.wick}>
            <use href={"#" + id + "flame"} x="-54" y="2" />
            <use href={"#" + id + "flame"} x="54" y="2" />
            <use href={"#" + id + "flame"} x="-26" y="8" />
            <use href={"#" + id + "flame"} x="26" y="8" />
          </g>
          <use href={"#" + id + "drop"} y="54" />
        </g>
        <path id={id + "line"} d="M-2 142Q62 145 119 105T230 79Q323 98 368 -5" />
      </defs>
      <path d="M0 159Q122 176 179-4M0 164Q117 184 188-3M-2 7Q82 168 239-2" strokeWidth="2" />
      <path d="M0 171Q131 184 198-3M0 17Q80 178 255-9" strokeWidth="6" strokeDasharray="1.5 7" />
      <use href={"#" + id + "line"} strokeWidth="4" strokeDasharray="1 5" />
      {[
        [42, 0, 142],
        [64, 0, 134],
        [84, 0, 125],
        [104, 0, 114],
        [127, 0, 99],
        [150, 0, 86],
        [175, 0, 78],
        [201, 0, 76],
        [230, 0, 79],
        [257, 0, 82],
        [283, 0, 80],
        [307, 0, 73],
        [330, 0, 58],
        [350, 0, 36],
      ].map(([x, , y]) => (
        <use key={x} x={x} y={y} href={"#" + id + "drop"} />
      ))}
      <use href={"#" + id + "lamp"} transform="translate(92 482)scale(1.12)" />
      <use href={"#" + id + "lamp"} transform="translate(227 305)scale(.69)" />
    </svg>
  );
}
export function Bloom() {
  const id = useId();
  return (
    <svg className={css.bloom} viewBox="-114 -144 226 260" aria-hidden>
      <defs>
        <g id={id + "leaf"}>
          <path fill="#2b7152" d="M0 0Q-50-49 0-111Q41-45 0 0Z" />
          <path
            stroke="#b5b563"
            fill="none"
            d="M0 2V-105M0-19L-17-44M0-36L-18-58M0-53L-15-74M0-26L15-44M0-44L15-57M0-56L12-68"
          />
        </g>
        <g id={id + "petal"}>
          <path
            fill="#e75933"
            stroke="#f6884e"
            d="M0 0Q-4-15-29-27Q-43-33-28-48Q-34-56-25-57Q-22-74-10-64Q8-79 10-65Q28-74 30-56Q42-57 33-49Q41-43 19-27Z"
          />
          <path stroke="#f59548" strokeWidth="2" fill="none" d="M0 0L-16-56M0 0L14-54M0-8L1-65" />
          <path fill="#b7292d" d="M0 0L-15-31 -6-25 -3-38 1-23 14-38 9-24 20-29Z" />
        </g>
      </defs>
      {[-84, -42, -14, 19, 92, 115, 156].map((a) => (
        <use key={a} href={"#" + id + "leaf"} transform={"rotate(" + a + ")"} />
      ))}
      {[0, 72, 144, 216, 288].map((a) => (
        <use key={a} href={"#" + id + "petal"} transform={"rotate(" + a + ")"} />
      ))}
      <path d="M0 0Q37-12 52-75" stroke="#ffe3ad" strokeWidth="4" fill="none" />
      <path d="M37-44L48-64M48-40L57-63" stroke="#fcac14" strokeWidth="7" strokeDasharray="2 4" />
      <circle fill="#e4513b" r="5" cx="54" cy="-78" />
    </svg>
  );
}

export function TicketStars() {
  return (
    <svg viewBox="0 0 250 34" className={css.stars} fill="currentColor" aria-hidden>
      <path d="M12 14L93 10V13ZM0 17H93V19ZM12 21L93 22V25ZM237 14L157 10V13ZM250 17H157V19ZM237 21L157 22V25Z" />
      {[-1, 0, 1].map((n) => (
        <path
          key={n}
          d="M0-15L3-4 14-4 5 2 8 13 0 6-9 13-5 2-14-4-3-4Z"
          transform={"translate(" + (125 + 22 * n) + " 17) scale(" + (n ? 0.61 : 1) + ")"}
        />
      ))}
    </svg>
  );
}
