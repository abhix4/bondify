import type { Theme } from "@/lib/weddings/model";
import styles from "./invitation.module.css";

const sketches = [
  "chai",
  "dhol",
  "rings",
  "mehendi",
  "mandap",
  "cake",
  "doves",
  "camera",
  "letter",
] as const;
type Drawing = (typeof sketches)[number];

export function Sketch({ drawing }: { drawing: Drawing }) {
  const i = sketches.indexOf(drawing);
  return (
    <span
      aria-hidden
      className={styles.sketch}
      style={{
        maskPosition: (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
      }}
    />
  );
}

export function EventSketch({ name }: { name: string }) {
  let drawing: Drawing = "rings";
  if (/sangeet|dance|music|garba|baraat/i.test(name)) drawing = "dhol";
  else if (/meh[e]?ndi|henna|haldi/i.test(name)) drawing = "mehendi";
  else if (/wedding|muhurth|phere|phera|vivah|shaadi|ceremony/i.test(name)) drawing = "mandap";
  else if (/reception|party|dinner/i.test(name)) drawing = "cake";
  else if (/chai|breakfast|brunch|tea/i.test(name)) drawing = "chai";
  return <Sketch drawing={drawing} />;
}

export function Lotus() {
  return (
    <svg
      className={styles.lotus}
      aria-hidden
      viewBox="0 0 160 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
    >
      <path d="M80 37Q60 27 80 5Q100 27 80 37ZM80 37Q57 37 55 15Q76 20 80 37ZM80 37Q103 37 105 15Q84 20 80 37Z" />
      <path d="M69 37Q55 37 46 26Q54 26 60 29M91 37Q105 37 114 26Q106 26 100 29M80 35V16M65 41Q80 45 95 41" />
      <path d="M1 29H37M123 29H159M29 25L33 29L29 33L25 29Z M131 25L135 29L131 33L127 29Z" />
      <path
        d="M61 6L65 10L61 14L57 10ZM99 6L103 10L99 14L95 10Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

// Small separators repeat the cover's illustration between sections.
function Vignette({ theme }: { theme: Theme }) {
  return (
    <svg
      aria-hidden
      className={styles.vignette}
      viewBox="0 0 144 48"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {theme === "goa" ? (
        <>
          <path d="M56 32a16 16 0 0 1 32 0M44 26l6 1M48 16l6 4M58 7l4 6M72 3v7M86 7l-4 6M96 16l-6 4M100 26l-6 1" />
          <path d="M14 32q7 6 14 0q7 6 14 0q7 6 14 0q7 6 14 0q7 6 14 0q7 6 14 0q7 6 14 0q7 6 14 0M28 40q7 6 14 0q7 6 14 0q7 6 14 0q7 6 14 0q7 6 14 0q7 6 14 0" />
        </>
      ) : theme === "shikara" ? (
        <>
          <path d="M17 23Q72 36 127 23Q115 36 98 37H46Q29 36 17 23ZM44 27V14H94V27M50 27V15M88 27V15M41 14l8-9H86L97 14ZM45 15q9 12 18 0q8 11 15 0q7 11 14 0" />
          <path d="M8 37H33M109 37H136M27 42H85M94 42H113M49 46H82M102 21l19 17" />
        </>
      ) : (
        <>
          <path d="M2 21H47M15 26H36M97 21H142M108 26H129" />
          <path
            fill="currentColor"
            stroke="none"
            d="M72 4l6 12 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2Z"
          />
        </>
      )}
    </svg>
  );
}

export function Ornament({ theme, drawing }: { theme: Theme; drawing?: Drawing }) {
  if ((theme === "sangeet" || theme === "baraat") && drawing) return <Sketch drawing={drawing} />;
  if (theme === "shikara" || theme === "filmy" || theme === "goa")
    return <Vignette theme={theme} />;
  if (
    theme === "gulab" ||
    theme === "mayil" ||
    theme === "muhurtham" ||
    theme === "pichwai" ||
    theme === "pheras"
  )
    return <Lotus />;
  return (
    <span className={styles.ornament} aria-hidden>
      ✦
    </span>
  );
}
