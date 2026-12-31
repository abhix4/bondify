import type { Template } from "../invitation";
import type { Story } from "../stories";
import type { Tradition } from "./types";
import { central } from "./central";
import { east } from "./east";
import { hills } from "./hills";
import { north } from "./north";
import { south } from "./south";
import { west } from "./west";

type Sky = NonNullable<NonNullable<Story["inserts"]>["sky"]>;
type Stock = {
  paper: string;
  ink: string;
  gold: string;
  accent: string;
  backdrop: string;
};
type Direction = {
  canopy: Sky;
  stock: Stock;
  // Individual camera travel, in pixels, across the ceremony painting.
  travel: number;
  layout: "stack" | "duet" | "press" | "script";
  type: Story["type"];
  motion: Story["motion"];
  pace: Story["pace"];
};

function stock(paper: string, ink: string, gold: string, accent: string, backdrop: string): Stock {
  return { paper, ink, gold, accent, backdrop };
}

const vermilion = stock("#fff0cc", "#84241c", "#ab5a1c", "#cd3224", "#efae91");
const lake = stock("#143c46", "#ffefd0", "#f4c071", "#ff9977", "#93b7b3");
const fig = stock("#492036", "#fff2d6", "#f5c076", "#f18e88", "#eac1c4");
const lotus = stock("#ffe0dc", "#7d2546", "#934516", "#cb3a63", "#e69b9e");
const malabar = stock("#fff4d6", "#144d3c", "#97611f", "#c25c21", "#bed1a5");
const cloud = stock("#e2f0f4", "#1c3862", "#85571e", "#276796", "#9bbbd1");
const ruby = stock("#8a1927", "#fff6d5", "#ffd479", "#ffbd94", "#edb190");
const pine = stock("#123d31", "#fff5cd", "#efc262", "#eea369", "#a1c3a7");
const sky = stock("#142950", "#fff1d6", "#fcca7d", "#f89581", "#adafce");
const lilac = stock("#eee6f6", "#402554", "#91511f", "#955585", "#c4abcf");
const sand = stock("#f6d9ae", "#582916", "#864218", "#ba3623", "#da9871");
const jade = stock("#cfeadd", "#114840", "#835019", "#a0383a", "#90c1b1");

const type = {
  copperplate: { name: "calligraphy", size: 151, motif: "vine", frame: "arch" },
  book: { name: "book", size: 147, motif: "lotus", frame: "medallion" },
  roman: { name: "classic", size: 132, motif: "jewel", frame: "arch" },
  silk: { name: "fashion", size: 119, motif: "stars", frame: "print", slant: true },
  display: { name: "highContrast", size: 135, motif: "vine", frame: "medallion" },
  folk: { name: "soft", size: 114, motif: "sun", frame: "print" },
} satisfies Record<string, Story["type"]>;

function direct(
  stock: Stock,
  canopy: Sky,
  face: keyof typeof type,
  layout: Direction["layout"],
  motion: Story["motion"],
  travel: number,
  pace: Story["pace"],
): Direction {
  return { stock, canopy, type: type[face], layout, motion, travel, pace };
}

// The sky, typography and travel are chosen together, so crops favour the subjects.
// Keep this order independent of the geographical groupings in the research notes.
export const directions: Record<string, Direction> = {
  bengali: direct(vermilion, "haldi-noon-wedding", "book", "press", "part", 18, [7, 7, 6]),
  sikh: direct(cloud, "pinky-promise", "copperplate", "script", "write", -14, [8, 7, 7]),
  tamil: direct(pine, "haldi-noon-sangeet", "roman", "duet", "swing", 11, [8, 8, 6]),
  awadhi: direct(fig, "haldi-noon-sangeet", "silk", "stack", "glow", -23, [8, 8, 7]),
  goan: direct(cloud, "vrindavan", "display", "duet", "drift", 27, [7, 7, 6]),
  telugu: direct(sky, "pushpanjali-night", "silk", "press", "glow", -10, [7, 8, 7]),
  marathi: direct(malabar, "haldi-noon-wedding", "copperplate", "stack", "write", 14, [8, 7, 6]),
  meitei: direct(lotus, "pinkbagh", "book", "duet", "drift", -8, [7, 8, 6]),
  gujarati: direct(fig, "promise-night", "folk", "stack", "spin", 29, [7, 7, 7]),
  malayali: direct(malabar, "pushpanjali-day", "book", "press", "glow", -20, [8, 7, 7]),
  kashmiri: direct(jade, "pinky-promise", "silk", "duet", "part", 12, [7, 8, 6]),
  maithil: direct(ruby, "haldi-noon-sangeet", "roman", "stack", "stamp", -11, [7, 7, 6]),
  khasi: direct(lilac, "pinky-promise", "copperplate", "script", "drift", 19, [8, 7, 7]),
  rajasthani: direct(sky, "pushpanjali-night", "book", "press", "glow", -15, [8, 8, 7]),
  assamese: direct(vermilion, "haldi-noon", "silk", "stack", "write", 21, [8, 7, 6]),
  parsi: direct(lake, "haldi-noon-sangeet", "display", "press", "part", -18, [7, 7, 7]),
  mappila: direct(lake, "promise-night", "copperplate", "duet", "swing", 22, [8, 8, 6]),
  delhi: direct(lotus, "pushpanjali", "silk", "script", "write", -19, [8, 7, 7]),
  santal: direct(sand, "raj-bagh", "folk", "duet", "drift", 25, [7, 7, 6]),
  kannada: direct(pine, "pushpanjali-night", "book", "press", "glow", -16, [8, 8, 7]),
  jain: direct(lotus, "pinkbagh", "display", "stack", "fold", 17, [7, 8, 7]),
  ladakhi: direct(sky, "promise-night", "roman", "press", "part", -13, [8, 8, 6]),
  syrian: direct(cloud, "vrindavan", "book", "script", "write", 15, [7, 7, 7]),
  gond: direct(sand, "haldi-noon", "folk", "press", "stamp", -12, [7, 7, 6]),
  odia: direct(ruby, "haldi-noon-sangeet", "book", "duet", "drift", 9, [8, 7, 7]),
  bene: direct(cloud, "vrindavan", "display", "press", "part", 16, [7, 8, 6]),
  kumaoni: direct(vermilion, "haldi-noon-wedding", "roman", "duet", "swing", -17, [8, 7, 6]),
  kodava: direct(jade, "haldi-noon-mehndi", "book", "press", "glow", 8, [8, 8, 6]),
  sindhi: direct(sky, "pushpanjali-night", "folk", "stack", "swing", -24, [7, 7, 7]),
  buddhist: direct(cloud, "pinky-promise", "roman", "stack", "drift", 13, [7, 7, 6]),
  pandit: direct(ruby, "promise-night", "copperplate", "script", "write", -21, [8, 7, 7]),
  kangra: direct(malabar, "haldi-noon-mehndi", "display", "stack", "drift", 24, [8, 7, 6]),
};

const all = [...central, ...east, ...hills, ...north, ...south, ...west];

function makeTemplate(tradition: Tradition, index: number): Template {
  const { id, label, region, name, names, tags, programme } = tradition;
  const { stock, type, motion, pace } = directions[id];
  const { gold, backdrop } = stock;
  // The shared pavilion has ivory plaster even for evening ceremonies.
  const ink =
    id === "sikh" ? "#78233b" : parseInt(stock.ink.slice(1, 3), 16) > 200 ? stock.paper : stock.ink;
  const main = programme.find((item) => item.main)!;
  // Sample days are illustrative. The Mumbai chuppah is set on a Sunday.
  const date =
    id === "bene"
      ? "2028-12-03"
      : new Date(Date.UTC(2028, 0, 16 + index * 10)).toISOString().slice(0, 10);
  return {
    id,
    name,
    art: id,
    ink,
    gold,
    backdrop,
    middle: 364,
    style: "Traditions",
    occasions: ["Wedding", "Save the date", "Reception"],
    sample: { names, venue: main.venue, date },
    tags: [label, region, tags, ...programme.map((item) => item.event)].join(" "),
    tradition,
    story: {
      concept: label,
      inserts: {
        sky: directions[id].canopy,
        ...(programme.some((item) => item.artwork === "haldi") ? { haldi: "haldi" as const } : {}),
      },
      type,
      palette: stock,
      night: false,
      water: false,
      signOff: "crest",
      motion,
      pace,
    },
  };
}

export const traditions = Object.keys(directions).map((id, index) =>
  makeTemplate(all.find((tradition) => tradition.id === id)!, index),
);
