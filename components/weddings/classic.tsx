import { useId, type CSSProperties } from "react";
import { formatTime, themes, type Invitation } from "@/lib/weddings/model";
import { layer, Extras } from "./artwork";
import { scriptOf } from "./collection/cover";
import fonts from "./scripts.module.css";
import css from "./classic.module.css";

// The plate files have no wording. Lettering stays editable, including curved salutations.
export function Plate({
  art,
  className,
}: {
  art: "genda" | "mor" | "sapta" | "lotus" | "bow" | "jharokha";
  className?: string;
}) {
  return (
    <img
      aria-hidden
      alt=""
      draggable={false}
      src={"/weddings/classic/" + art + ".svg"}
      className={className}
    />
  );
}

function Pennant({ text }: { text: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 320 70" aria-hidden>
      <path id={id} d="M8 75Q160 -20 312 75" fill="none" />
      <text textAnchor="middle" fill="currentColor">
        <textPath href={"#" + id} startOffset="50%">
          {text}
        </textPath>
      </text>
      <path
        d="M15 51l-9 -3m10-1-7-8m12 6-3-9m287 15 9-3m-10-1 7-8m-12 6 3-9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Garland() {
  return (
    <div aria-hidden className={css.garland}>
      {[4, 6, 5, 3, 2, 1, 2, 3, 5, 6, 4].map((count, i) => (
        <div key={i} style={{ "--strand": i } as CSSProperties}>
          {Array.from({ length: count }, (_, index) => (
            <Plate art="genda" key={index} />
          ))}
          {i % 2 === 1 && (
            <svg viewBox="0 0 40 62" fill="#b76714" stroke="#964614" strokeWidth="1.6">
              <path d="M20 0v22M20 21l-4-6 4-7 4 7-4 6M20 24Q9 25 9 39Q8 47 3 48v4H37V48Q32 47 31 39Q31 25 20 24ZM14 26H26V22H14Z" />
              <path d="M4 48H36M10 39H30M11 36H29M21 27Q14 27 14 34" stroke="#ffdb70" fill="none" />
              <circle cx="20" cy="54" r="4" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}

export function Peacocks() {
  return (
    <div className={css.mor} aria-hidden>
      <Plate art="mor" />
      <Plate art="lotus" />
      <Plate art="mor" />
    </div>
  );
}

export function InkHeart() {
  return (
    <svg
      viewBox="0 0 84 69"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2"
    >
      <path d="M44 61C32 47 11 40 9 25C6 8 32 1 39 26C45 -2 79 2 73 23C69 38 55 45 44 61Z" />
      <path
        d="M46 58C55 44 69 33 69 21Q70 15 65 13M13 22Q15 11 24 16M3 43L11 41M9 51L15 46M71 43L81 46M72 37L80 37"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function Ephemera() {
  return (
    <svg
      className={css.confetti}
      viewBox="0 0 420 210"
      aria-hidden
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    >
      <path d="M47 40l4 14 13-5-13 5 5 14-5-14-13 5 13-5zM374 151l-5 17-15-8 15 8-6 18 6-18 16 7-16-7zM49 154C32 168 32 146 36 143Q43 139 47 147Q48 138 54 139Q64 142 49 154ZM366 44Q352 32 357 28Q363 22 367 35Q373 19 379 28Q382 34 366 44ZM97 18q-13-12-18-2q-4 9 15 12q8 3 0 7M344 186q-17-8-10-16q8-6 19 5" />
      <path d="M69 97l5-5m6-2 2 5m237-80 3-4m-8 9-7 2m-170 162 2 6m123 6 9-4m79-85 11-6M56 185l-6 8" />
    </svg>
  );
}

// Repeated printing blocks hang from the paper, independently of editable copy.
function Trim({ design }: { design: "chaman" | "chandrika" | "sweetpea" | "lotuses" }) {
  return (
    <img
      alt=""
      aria-hidden
      draggable={false}
      className={css[design]}
      src={"/weddings/heirloom/" + design + ".svg"}
    />
  );
}

function LakeSky() {
  return (
    <div aria-hidden className={css.sky}>
      <svg viewBox="0 0 270 120" className={css.sunrise} fill="none" stroke="#b1814d">
        <circle cx="135" cy="108" r="62" fill="#fce7b9" stroke="none" />
        <circle cx="135" cy="108" r="71" />
        <circle cx="135" cy="108" r="77" strokeDasharray="1 4" />
        <circle cx="135" cy="108" r="90" strokeDasharray=".6 4.65" strokeWidth="16" />
      </svg>
      <svg viewBox="0 0 115 66" className={css.swallows} fill="#825948">
        <path d="M4 45Q16 45 21 50Q29 39 37 41Q27 45 21 55Q15 48 4 45ZM48 19Q59 16 69 24Q79 14 95 15Q73 20 69 31Q62 22 48 19ZM82 53Q90 53 96 58Q106 52 112 54Q100 56 96 62Q91 56 82 53Z" />
      </svg>
      <i />
      <i />
    </div>
  );
}

function TicketMark() {
  return (
    <svg
      aria-hidden
      className={css.seal}
      viewBox="-52 -52 104 104"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <circle r="48" strokeDasharray="1.2 3.55" strokeWidth="5" />
      <circle r="42" />
      <circle r="38" strokeDasharray="4 1" strokeWidth=".7" />
      <path
        d="M-14 19A16 16 0 1 1 2 1M14-7A16 16 0 1 1 -2 9M-10-12L-15-20H-6L-1-13M-12-24L-16-29M-6-24L-4-30M-2-21L4-25M-21-17L-26-21M-8 25Q-19 16-14 13Q-11 11-8 16Q-4 11-1 14Q2 18-8 25ZM22-12L26-19M26-8L32-12M15-14L16-21"
        strokeWidth="2.4"
      />
      <path d="M-14 14A12 12 0 0 1-21-7M11 16A12 12 0 0 0 26 2" />
    </svg>
  );
}

function Flourish() {
  return (
    <svg
      className={css.flourish}
      aria-hidden
      viewBox="0 0 310 34"
      stroke="currentColor"
      fill="none"
      strokeWidth="2.6"
      strokeLinecap="round"
    >
      <path d="M7 19C49 10 158 7 155 21C153 32 133 24 144 16C172 1 255 12 304 19M24 27Q89 10 130 19M188 20Q220 14 280 26" />
    </svg>
  );
}

export function ClassicCover({
  data,
  editing,
  style,
}: {
  data: Invitation;
  editing: boolean;
  style: CSSProperties;
}) {
  const { first, second, city, cover, theme, font, greeting, ceremony, language } = data;
  const script = scriptOf(first + second);
  const longest = Math.max(first.length, second.length);
  const curved =
    theme === "sangeet" &&
    !scriptOf(greeting) &&
    greeting.trim() &&
    greeting.length <= 24 &&
    !Object.keys(data.looks?.greeting ?? {}).length;
  const portrait = cover && !data.looks?.portrait?.hidden && (
    <img
      {...layer(data, "portrait")}
      className={css.portrait}
      src={cover}
      alt={[first, second].join(" & ")}
    />
  );
  const invite = (greeting || editing) && (
    <p
      {...layer(data, "greeting")}
      className={css.greeting}
      data-script={scriptOf(greeting)}
      data-curved={!!curved}
      dir="auto"
    >
      <span data-edit="greeting">{greeting || "Invitation wording"}</span>
      {curved && <Pennant text={greeting} />}
    </p>
  );
  const names = (
    <h1
      {...layer(data, "names")}
      className={css.names}
      data-font={font}
      data-script={script}
      data-long={longest > 9}
      data-medium={longest > 6}
    >
      <span data-edit="first" dir="auto">
        {first || (editing ? "Ananya" : "Your name")}
      </span>{" "}
      <i>&amp;</i>{" "}
      <span data-edit="second" dir="auto">
        {second || (editing ? "Aarav" : "Partner’s name")}
      </span>
    </h1>
  );
  const date = (ceremony.time || editing) && (
    <p {...layer(data, "date")} className={css.date} dir="auto" suppressHydrationWarning>
      {formatTime(ceremony.time, false, language) || "Wedding date"}
    </p>
  );
  const town = (city || editing) && (
    <p
      {...layer(data, "city")}
      data-edit="city"
      className={css.town}
      data-script={scriptOf(city)}
      dir="auto"
    >
      {city || "City"}
    </p>
  );
  const art = themes[theme].art;
  let layout;
  switch (theme) {
    case "sangeet":
      layout = (
        <>
          <div className={css.bill}>
            <Ephemera />
            {invite}
            {names}
            <Flourish />
          </div>
          {portrait}
          <div className={css.ballroom} aria-hidden>
            <img src={art} alt="" width="1536" height="832" />
          </div>
          <div className={css.signed}>
            {date}
            <InkHeart />
            {town}
          </div>
        </>
      );
      break;
    case "baraat":
      layout = (
        <div className={css.ticket}>
          <div className={css.fare}>
            {invite}
            <div className={css.ride} aria-hidden>
              <img src={art} alt="" width="950" height="633" />
            </div>
            {names}
            {portrait}
          </div>
          <div className={css.stub}>
            <TicketMark />
            {date}
            {town}
          </div>
        </div>
      );
      break;
    case "pichwai":
      layout = (
        <div className={css.grove}>
          <div className={css.border} aria-hidden>
            <i />
            <i />
          </div>
          <Plate art="lotus" className={css.bud} />
          {invite}
          {names}
          {portrait}
          <div className={css.place}>
            {date}
            {town}
          </div>
          <div className={css.pond}>
            <Trim design="lotuses" />
            <Trim design="lotuses" />
            <Peacocks />
          </div>
        </div>
      );
      break;
    case "pheras":
      layout = (
        <>
          <div className={css.auspice}>
            <Trim design="chandrika" />
            <Trim design="chandrika" />
            <Plate art="sapta" className={css.sun} />
            {invite}
            {names}
            <div className={css.place}>
              {date}
              {town}
            </div>
          </div>
          <div className={css.ceremony}>
            {portrait}
            <div className={css.altar} aria-hidden>
              <img src={art} className={css.flame} width="1983" height="793" alt="" />
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <i key={n} style={{ "--spark": n } as CSSProperties} />
              ))}
            </div>
          </div>
        </>
      );
      break;
    case "genda":
      layout = (
        <>
          <Garland />
          <div className={css.saffron}>
            {invite}
            {names}
            {portrait}
            {date}
            {town}
          </div>
          <Trim design="chaman" />
        </>
      );
      break;
    case "udaipur":
      layout = (
        <>
          <LakeSky />
          <div className={css.lake}>
            <Plate art="jharokha" className={css.pavilion} />
            {invite}
            {names}
            {portrait}
            <div className={css.place}>
              {date}
              {town}
            </div>
          </div>
          <div className={css.panorama} aria-hidden>
            <img src={art} width="1536" height="1024" alt="" />
          </div>
        </>
      );
      break;
    case "romance":
      layout = (
        <>
          <div className={css.portraiture}>
            {portrait || <Plate art="bow" className={css.ribbon} />}
            <Trim design="sweetpea" />
          </div>
          <div className={css.verse}>
            {invite}
            {names}
            <div className={css.place}>
              {date}
              {town}
            </div>
          </div>
        </>
      );
      break;
  }
  return (
    <div className={css.frame + " " + fonts.scripts} style={style}>
      <div
        {...layer(data, "cover")}
        className={css.cover}
        data-theme={theme}
        data-mini="false"
        data-design={themes[theme].opening}
        data-editing={editing}
      >
        {layout}
        <Extras data={data} parent="cover" />
      </div>
    </div>
  );
}
