import type { Composition } from "./types";
import css from "./lotus.module.css";

// The paired stems and open flower echo the pond below the inscription.
function Bloom() {
  return (
    <svg
      className={css.bloom}
      viewBox="0 0 192 64"
      aria-hidden
      stroke="#dfb573"
      fill="none"
      strokeWidth=".85"
      strokeLinejoin="round"
    >
      {[false, true].map((mirror) => (
        <g key={String(mirror)} transform={mirror ? "translate(192) scale(-1 1)" : undefined}>
          <g className={css.stem}>
            <path d="M96 51C68 69 43 26 13 34M65 52Q39 51 33 27M58 47Q49 37 53 24M42 39Q28 48 17 47" />
            <path
              fill="#66866b"
              d="M33 28C22 28 30 20 20 17C31 17 36 20 33 28ZM47 43C40 25 52 32 50 25Q55 33 47 43ZM33 43Q19 37 13 44Q23 49 33 43Z"
            />
            <path
              fill="#e59291"
              d="M20 34Q11 25 3 36Q16 41 20 34ZM53 27C46 24 50 15 57 12Q62 26 53 27Z"
            />
            <path d="M54 26L57 12M4 36L19 34M33 27L24 19M48 40L49 33" />
          </g>
        </g>
      ))}
      <g fill="#e5988d" stroke="#ffd4ad">
        <path d="M96 49C80 36 85 17 96 5C107 17 112 36 96 49Z" fill="#ffcec2" />
        <path
          d="M96 7V38M94 10Q87 25 95 36M98 10Q105 25 97 36"
          fill="none"
          stroke="#c17167"
          strokeWidth=".54"
        />
        {[false, true].map((mirror) => (
          <g key={String(mirror)} transform={mirror ? "translate(192) scale(-1 1)" : undefined}>
            <g className={css.inner}>
              <path d="M96 49C84 44 74 34 78 12C91 20 97 29 96 49Z" />
              <path
                d="M80 16Q81 34 95 45M82 18Q87 35 96 42M84 20Q93 30 95 39"
                strokeWidth=".66"
                fill="none"
              />
            </g>
            <g className={css.outer}>
              <path fill="#f6b9ac" d="M96 49Q74 51 66 24Q91 30 96 49Z" />
              <path d="M95 49Q80 57 63 40Q82 38 95 49Z" />
              <path
                stroke="#b46159"
                strokeWidth=".5"
                fill="none"
                d="M70 29Q77 40 95 47M72 29Q85 35 95 47M78 31Q91 37 95 47M66 42L94 49M70 42Q84 42 94 49M70 45Q82 51 94 49"
              />
            </g>
          </g>
        ))}
      </g>
      <circle cx="96" cy="57" r="2" fill="#e9ba7d" />
    </svg>
  );
}

// A long-necked egret in flight. The nearer wing moves separately.
function Egret() {
  return (
    <svg
      viewBox="0 0 174 113"
      className={css.egret}
      aria-hidden
      fill="#fff1d7"
      stroke="#c8a163"
      strokeWidth=".8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M48 80L14 96L4 97M48 82L14 100L9 105M14 96L7 102M14 100L4 105M13 96L5 99"
        fill="none"
        stroke="#d2a974"
        strokeWidth="1.7"
      />
      <path
        d="M81 69Q71 37 86 23Q91 20 90 29L92 17Q94 13 96 17L96 36L104 16Q109 10 109 17L104 44Q107 42 109 45Q111 56 96 62Z"
        fill="#ebdab6"
      />
      <path d="M95 31L89 59M103 37L95 54M90 30L85 52" fill="none" />
      <path d="M36 82C56 73 62 51 99 58Q111 60 120 55Q115 52 112 45C107 32 123 28 132 30Q145 32 147 35L148 39Q144 40 138 38C127 34 118 39 121 43C152 67 114 71 97 74C82 86 64 84 54 84L33 90L40 86L29 87Z" />
      <path d="M146 36L172 45L146 39Z" fill="#ed9937" stroke="#ea942e" />
      <path d="M146 38L169 44" stroke="#975c35" fill="none" />
      <circle cx="142" cy="35" r="1.7" fill="#20241c" />
      <path
        d="M138 35C126 27 108 31 99 39Q109 32 117 29M56 80Q80 83 87 76M87 69Q107 70 120 62"
        fill="none"
      />
      <g className={css.plume}>
        <path d="M102 62Q93 29 82 23C68 16 55 22 41 6Q28-4 33 7Q35 12 50 23Q35 18 23 6Q17 2 19 9C24 21 36 26 41 30L17 17Q5 10 8 19Q16 32 35 38L9 29Q1 26 4 32Q13 43 31 46L10 42Q2 40 8 47Q19 56 34 54Q19 56 25 61Q31 65 47 61Q36 67 42 69Q47 71 63 64Q56 72 61 73Q75 75 84 70" />
        <path
          d="M73 59Q44 43 31 46M84 58Q45 28 41 30M78 60Q48 40 35 38M67 62Q55 60 47 61M54 56Q48 53 34 54M76 50Q63 33 50 23M80 40L62 28M85 40L76 27M76 63L63 64M67 33L77 38M62 40Q72 41 81 47M53 42L62 44M71 45L80 50"
          strokeWidth=".67"
          fill="none"
          stroke="#b99560"
        />
      </g>
    </svg>
  );
}

// Block-printed arch where the tendrils meet the cut edge.
function Lintel() {
  return (
    <svg
      viewBox="0 0 150 155"
      className={css.lintel}
      aria-hidden
      fill="none"
      stroke="#d5b060"
      strokeWidth=".88"
    >
      <path d="M2 152V2H148M8 148V114Q8 89 29 85C49 82 54 67 55 55Q85 51 86 26Q89 8 112 8H148M12 148V115Q12 92 32 88Q54 85 58 58Q86 53 89 30Q91 12 109 12H148" />
      <path d="M19 89Q23 59 39 49C57 39 33 24 28 37C26 45 35 46 35 40M89 19Q54 19 48 37M15 15Q39 19 48 37M10 9L35 33" />
      <path
        d="M33 29Q13 32 11 49Q36 45 33 29M29 26Q36 9 51 10Q50 27 29 26M43 54Q30 60 33 76Q49 72 43 54M59 34Q72 31 72 21Q63 20 59 34"
        fill="#6a8d63"
      />
      <path d="M14 46L32 30M32 25L49 12M34 73L42 56" />
      <path
        d="M22 70Q12 67 10 56Q19 56 22 70Q31 55 22 46Q15 56 22 70ZM49 41Q56 22 71 13Q53 10 49 41Z"
        fill="#e99594"
      />
      <circle cx="17" cy="17" r="4" fill="#d17a79" />
      <circle cx="101" cy="27" r="3" fill="#e99594" />
      <circle cx="28" cy="102" r="3" fill="#e99594" />
      <circle cx="61" cy="61" r="2.5" fill="#d5b060" />
      <path
        d="M16 118V151M115 16H150"
        strokeWidth="2"
        strokeDasharray=".35 4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// The buds grow from the painted bank and the stalk crosses the printed frame.
function Buds() {
  return (
    <svg
      className={css.buds}
      aria-hidden
      viewBox="0 0 65 350"
      fill="none"
      stroke="#d9ae75"
      strokeWidth="1.1"
    >
      <path
        pathLength="1"
        d="M2 347Q39 307 18 218C-4 110 54 125 34 42M16 211Q6 162 39 154M25 273Q24 236 44 214"
      />
      <path
        d="M15 194Q-6 164 13 141Q26 159 15 194M21 215Q26 182 55 189Q41 193 42 201Q43 209 21 215M22 117Q15 91 22 80Q36 87 22 117M25 96Q25 67 49 66Q53 91 25 96"
        fill="#426849"
      />
      <path d="M14 148L15 186M25 211L47 192M22 87V111M26 92L46 70" strokeWidth=".8" />
      {[
        [34, 45, -12, 1],
        [37, 155, 33, 0.86],
        [42, 217, 23, 0.64],
      ].map(([x, y, r, k]) => (
        <g key={y} transform={"translate(" + x + " " + y + ") rotate(" + r + ") scale(" + k + ")"}>
          <path d="M0 1Q-24-12 0-40Q22-12 0 1" fill="#df8a8d" />
          <path d="M0-39Q-14-20 0 0Q13-19 0-39Z" fill="#ffc2ac" />
          <path
            d="M0-38V-9M-10-17L-2-6M11-17L4-4M-8-20L-2-9M8-20L4-9"
            stroke="#b55d6e"
            strokeWidth=".7"
          />
          <path d="M0 4Q-16-1-16-20Q-5-17 0-3Q5-17 16-20Q16-1 0 4Z" fill="#58724e" />
          <path d="M-10-15L-2 0M10-15L2 0" strokeWidth=".8" />
        </g>
      ))}
    </svg>
  );
}

export default function Lotus({ names, greeting, date, city, portrait, art, mini }: Composition) {
  return (
    <>
      <div className={css.arch} aria-hidden>
        <Lintel />
        <Lintel />
      </div>
      <div className={css.inscription}>
        <Bloom />
        {greeting}
        {names}
        {portrait}
        {date}
        {city}
      </div>
      <div className={css.bank} aria-hidden>
        <Buds />
        <Buds />
      </div>
      <div className={css.flight} aria-hidden>
        <Egret />
        <Egret />
      </div>
      <div aria-hidden className={css.pond}>
        <img
          alt=""
          src={art}
          width="1536"
          height="1024"
          loading={mini ? "lazy" : "eager"}
          fetchPriority={mini ? "auto" : "high"}
        />
        <i />
      </div>
    </>
  );
}

export function SectionArt({ part }: { part: string }) {
  if (part === "countdown")
    return (
      <div className={css.fountain} aria-hidden>
        <i />
        <i />
        <i />
        <Bloom />
      </div>
    );
  if (part === "family" || part === "gallery")
    return (
      <div className={css.shoots} aria-hidden>
        <Buds />
        <Buds />
      </div>
    );
  if (part === "footer")
    return (
      <div className={css.herons} aria-hidden>
        <Egret />
        <Egret />
      </div>
    );
  return null;
}
