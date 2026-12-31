import { svg, type Layer } from "./image-layers";

// Each row follows the cover and then the three named ceremonies in the
// community programme. Coordinates refer to the 720 x 1280 illustration.
type Point = [x: number, y: number];
type Accent =
  | "rose"
  | "blossom"
  | "chinar"
  | "leaf"
  | "marigold"
  | "pink"
  | "orchid"
  | "turmeric"
  | "rice"
  | "shower"
  | { asset: "flame" | "glint" | "steam"; points: Point[] };
type Shot = [baseline: number, pushPercent: number, accent?: Accent, centerX?: number];
type Sequence = [Shot, Shot, Shot, Shot];

const glint = (...points: Point[]): Accent => ({ asset: "glint", points });
const flame = (...points: Point[]): Accent => ({ asset: "flame", points });
const steam = (...points: Point[]): Accent => ({ asset: "steam", points });

// Negative travel pulls back from the subject. The last baseline is set by the
// highest detail below the lettering, such as a pagri, steeple or canopy.
// prettier-ignore
export const sequences: Record<string, Sequence> = {
  awadhi:     [[558, 4, "rose"], [505, -5, flame([114, 996], [175, 926], [515, 1044], [576, 963])], [492, 4], [450, -4, steam([330, 880])]],
  telugu:     [[529, -4], [500, 5, "marigold"], [464, -4], [475, 4, "turmeric"]],
  marathi:    [[450, 4, "blossom"], [505, 4], [440, -3, "marigold"], [506, -4]],
  meitei:     [[480, -3, glint([375, 1053], [544, 966], [481, 1055])], [519, 4], [510, -5], [453, 3, "blossom"]],
  gujarati:   [[545, -5, "pink", 381], [465, 5, glint([355, 954], [273, 978], [451, 933])], [483, -4], [443, 4]],
  malayali:   [[466, 3, "blossom"], [488, -4], [502, 4], [489, -5]],
  kashmiri:   [[584, 4, "chinar"], [495, 4, "rose"], [495, -4], [505, 4, steam([390, 1143], [520, 1122])]],
  maithil:    [[448, -3], [449, 4], [480, -4, "marigold"], [495, 5]],
  khasi:      [[525, 4, "pink"], [467, -3, steam([296, 950], [472, 923])], [433, 5], [500, -4]],
  rajasthani: [[554, -5], [508, 4, "marigold"], [448, -4, "rose"], [458, 4]],
  assamese:   [[565, 4, "orchid", 395], [454, 5], [517, -4], [483, 3, "blossom"]],
  parsi:      [[550, 3, "pink", 368], [492, -4], [500, 4, "rice"], [509, -5]],
  mappila:    [[524, 4, glint([201, 622], [483, 719], [57, 1177])], [453, -5], [440, 4], [490, -3, steam([325, 861])]],
  delhi:      [[469, 3], [476, -4, "marigold"], [455, 5, "rose"], [423, -5]],
  santal:     [[516, -4, "leaf"], [499, 5], [453, -4], [447, 4, "blossom"]],
  kannada:    [[489, 3, "blossom"], [467, -4], [452, 5, glint([357, 949], [339, 1124])], [480, -5]],
  jain:       [[485, 3, "pink", 380], [468, -5], [513, 5, "rose"], [468, -4]],
  ladakhi:    [[499, -4], [489, 4, steam([260, 974], [471, 953])], [491, 3, "pink"], [486, -5, steam([310, 940])]],
  syrian:     [[454, 4, "blossom"], [473, -4], [452, 3], [553, -5, "blossom", 344]],
  gond:       [[471, -4, "leaf"], [435, 4], [482, -3], [456, 5, "leaf"]],
  odia:       [[549, 4], [515, -4, "blossom"], [465, 4, "marigold"], [502, -4]],
  bene:       [[528, 4, "rose"], [485, 5], [486, -3], [521, -5, "pink"]],
  kumaoni:    [[476, 3, "rose"], [442, -5], [458, 4], [462, -4]],
  kodava:     [[514, -4, "blossom"], [482, 5], [445, -3], [492, 5, "leaf"]],
  sindhi:     [[478, -3, "marigold"], [491, 5], [481, -4], [434, 4, "rose"]],
  buddhist:   [[521, -3, "leaf"], [500, 4, flame([108, 869], [186, 941])], [460, -4, "marigold"], [533, 5]],
  pandit:     [[517, 4, "pink"], [471, -4], [500, 4], [446, -3, "shower"]],
  kangra:     [[485, 3, "rose"], [434, -5], [501, 4], [419, -4]],
};

export function accents(sequence: Sequence) {
  const names = new Set<string>();
  for (const [, , cue] of sequence) {
    if (cue === "shower") {
      names.add("rose");
      names.add("marigold");
    } else if (cue) names.add(typeof cue === "string" ? cue : cue.asset);
  }
  return [...names];
}

type Sprite = (name: string, x: number, y: number, size: number) => Layer;

// The accents share the camera transform with the painting. Derive all motion
// from local time so paused frames, backwards seeks and exports agree.
export function accentLayer(cue: Accent, t: number, sprite: Sprite) {
  const art: Layer[] = [];
  function place(name: string, x: number, y: number, size: number, angle: number, opacity: number) {
    if (opacity <= 0) return;
    art.push(
      svg("g", { transform: `translate(${x} ${y}) rotate(${angle})`, opacity }, [
        sprite(name, -size / 2, -size / 2, size),
      ]),
    );
  }

  if (typeof cue !== "string") {
    cue.points.forEach(([x, y], i) => {
      const phase = t + 0.83 * i;
      if (cue.asset === "steam") {
        const rise = (phase / 2.7) % 1;
        place(
          "steam",
          x + 12 * Math.sin(6 * rise),
          y - 33 - 95 * rise,
          82 + 48 * rise,
          -8,
          0.52 * Math.sin(Math.PI * rise),
        );
      } else if (cue.asset === "flame") {
        const wind = Math.sin(phase * 8) + 0.46 * Math.sin(phase * 17);
        place("flame", x + wind, y, 44 + 4 * wind, 5 * wind, 0.7 + 0.15 * wind);
      } else {
        const light = Math.max(0, Math.sin(phase * 2.6)) ** 4;
        place("glint", x, y, 22 + 40 * light, phase * 14, light);
      }
    });
  } else if (cue === "turmeric" || cue === "rice" || cue === "shower") {
    // Golden rice drops from the bride's hand. At Lagan the two arcs start
    // opposite one another. Posh Puza petals settle on the raised shawl.
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? 1 : -1;
      const u = ((i * 7) % 17) / 17;
      const age = (t + i * 0.43) % 2.6;
      if (age > 1.1) continue;
      const a = Math.min(1, age * 1.13);
      const opacity = Math.min(1, age * 8, (1.1 - age) * 6);
      if (cue === "shower") {
        place(
          i % 3 ? "rose" : "marigold",
          345 + side * (85 + u * 142 - 55 * a),
          585 + 34 * u + (67 + 47 * u) * a * a,
          19 + u * 11,
          380 * a,
          opacity,
        );
      } else if (cue === "rice") {
        place(
          "rice",
          334 + side * (97 - (123 + 68 * u) * a),
          800 - (300 + 140 * u) * a + 550 * a * a,
          17,
          i * 23 + 240 * a,
          opacity,
        );
      } else {
        place(
          "turmeric",
          269 + 32 * u - 95 * a,
          610 + 15 * u - 34 * a + (78 + 30 * u) * a * a,
          16,
          300 * a + i * 25,
          opacity,
        );
      }
    }
  } else {
    // Let leaves and petals descend in the margins, clear of the live copy.
    const leaf = cue === "leaf" || cue === "chinar";
    for (let i = 0; i < 4; i++) {
      const u = (t - 0.18 - i * 1.14) / (leaf ? 5.2 : 4.25);
      if (u <= 0 || u >= 1) continue;
      const side = i % 2 ? 1 : -1;
      const sway = Math.sin(9 * u + 1.8 * i);
      const x = 360 + side * (310 + 30 * sway - 55 * u * u);
      const y = 93 + 1240 * u * (0.65 + 0.35 * u);
      place(
        cue,
        x,
        y,
        (leaf ? 65 : 44) - 4 * i,
        side * (250 * u + 33 * sway),
        Math.min(1, u * 8, (1 - u) * 6),
      );
    }
  }
  return art;
}
