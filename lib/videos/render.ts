import { popLayers, popPosters, type PopLayer } from "./films/pop-up";
import {
  height,
  width,
  isStreet,
  hasVenues,
  timeline,
  milestoneText,
  type Details,
  type Template,
  type Font,
} from "./invitation";
import { stage, type Lettering } from "./films/stage";
import type { Insert } from "./stories";
import { films } from "./films";
import { journey } from "./journey";
import { festivities, venueBackdrop } from "./festivities";
import { heritage } from "./heritage";
import { scenic } from "./scenic";
import { botanical } from "./botanical";
import { divider, portrait, seal, quill, transition, type Ornament, type Frame } from "./ornament";

type Pen = CanvasRenderingContext2D;
export type Layer =
  | PopLayer
  | "honeymoon"
  | "stationCouple"
  | "jadeCard"
  | "camellias"
  | "lavani0"
  | "lavani1"
  | "lavani2"
  | "lavani3"
  | "rose"
  | "toran"
  | "dupatta"
  | "floatingDiya"
  | "palaceNight"
  | "goaRiders"
  | "goaCanopy"
  | "goaPillar"
  | "rajDoors"
  | "rajSwing"
  | "balcony"
  | "gardenia"
  | "varmalaCouple"
  | "pranamCouple"
  | "letterbox"
  | "kalashPot";
// These cutouts sit on separate planes. Keep the files scoped to their own sets.
const layersByFilm: Partial<Record<string, Layer[]>> = {
  "shaadi-pop": [...popLayers],
  "scooter-post": [...popLayers],
  "hill-road": ["honeymoon"],
  "rose-post": ["jadeCard", "camellias"],
  platform: ["stationCouple"],
  "rangoli-dance": ["lavani0", "lavani1", "lavani2", "lavani3"],
  "post-delivered": ["letterbox", "rose"],
  "tulsi-aangan": ["toran"],
  kankotri: ["rajSwing", "rajDoors"],
  "haldi-noon": ["toran", "dupatta"],
  "agni-pheras": ["floatingDiya", "palaceNight"],
  "goa-scooter": ["goaRiders", "goaCanopy", "goaPillar"],
  chitrakatha: ["balcony", "toran"],
  "ganesh-yatra": ["balcony"],
  "gulabi-talab": ["gardenia"],
  varmala: ["varmalaCouple", "rose", "balcony"],
  pranam: ["pranamCouple", "gardenia", "balcony"],
  "shubh-vivah": ["rose"],
  "mangal-kalash": ["kalashPot", "toran"],
  vows: ["gardenia"],
};
export type Artwork = {
  portraits?: HTMLImageElement[];
  cover: HTMLImageElement;
  lake: HTMLImageElement;
  detail?: HTMLImageElement;
  inserts?: Partial<Record<Insert, HTMLImageElement>>;
  layers?: Partial<Record<Layer, HTMLImageElement>>;
};
export type Scene = {
  template: Template;
  art: Artwork;
  details: Details;
  photos?: HTMLImageElement[];
  font?: Font;
  ink?: string;
};

const faces = {
  classic: "Invitation Roman",
  calligraphy: "Alex Brush",
  fashion: "Bodoni Moda",
  sans: "DM Sans",
  book: "Cormorant Garamond",
  decorative: "Shrikhand",
  soft: "Fraunces",
  highContrast: "Italiana",
};
type Face = keyof typeof faces;
type Composition = {
  background?: typeof heritage;
  name: Face;
  size: number;
  motif: Ornament;
  frame: Frame;
  slant?: boolean;
  stagger?: number;
};
const designs: Record<string, Composition> = {
  jaipur: { name: "calligraphy", size: 154, motif: "jewel", frame: "arch" },
  jodhpur: { name: "fashion", size: 130, motif: "stars", frame: "arch", slant: true },
  vows: {
    background: lake,
    name: "calligraphy",
    size: 160,
    motif: "lotus",
    frame: "medallion",
    stagger: 42,
  },
  mirror: {
    background: (p, _art, _id, t) => festivities(p, "sangeet", t),
    name: "highContrast",
    size: 136,
    motif: "stars",
    frame: "arch",
  },
  palace: { background: heritage, name: "calligraphy", size: 156, motif: "jewel", frame: "arch" },
  lotus: { background: botanical, name: "classic", size: 145, motif: "lotus", frame: "medallion" },
  party: { background: botanical, name: "soft", size: 142, motif: "stars", frame: "medallion" },
  home: { background: scenic, name: "fashion", size: 131, motif: "vine", frame: "arch" },
  moon: {
    background: heritage,
    name: "classic",
    size: 143,
    slant: true,
    motif: "stars",
    frame: "arch",
  },
  garden: {
    background: botanical,
    name: "highContrast",
    size: 128,
    motif: "vine",
    frame: "medallion",
  },
  road: {
    background: scenic,
    name: "decorative",
    size: 113,
    motif: "sun",
    frame: "print",
    stagger: 48,
  },
  bloom: { background: heritage, name: "calligraphy", size: 150, motif: "lotus", frame: "arch" },
  sunset: {
    background: scenic,
    name: "fashion",
    size: 124,
    slant: true,
    motif: "stars",
    frame: "medallion",
    stagger: 54,
  },
  letter: {
    background: botanical,
    name: "calligraphy",
    size: 154,
    motif: "bow",
    frame: "print",
    stagger: 48,
  },
  mandap: { background: heritage, name: "fashion", size: 120, motif: "jewel", frame: "arch" },
  mountain: { background: scenic, name: "book", size: 149, motif: "sun", frame: "print" },
};

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => 1 - Math.pow(1 - clamp(n), 3);
function font(face: Face, size: number, italic = false) {
  return (
    (italic ? "italic " : "") +
    size +
    'px "Wedding Scripts", "' +
    faces[face] +
    '", ' +
    (face === "sans" ? "sans-serif" : "serif")
  );
}

// Hold the painted canopy and mandap at their natural proportions, leaving open sky for the type.
function lake(p: Pen, art: HTMLImageElement, _id: string, t: number) {
  const { naturalWidth: w, naturalHeight: h } = art;
  const dx = 8 * Math.sin(t * 0.23);
  const dy = 6 * Math.cos(t * 0.49);
  const sw = (w * 1180) / h;
  const x = 360 - sw / 2 + dx;
  p.save();
  p.drawImage(art, 0, 0, w, h * 0.21, x, -25 + dy, sw, 249);
  p.drawImage(art, 0, h * 0.21, w, h * 0.17, x, 222 + dy, sw, 330);
  p.drawImage(art, 0, h * 0.38, w, h * 0.62, x, 550 + dy, sw, 745);
  for (let i = 0; i < 8; i++) {
    const y = (i * 197 + t * (34 + (i % 5) * 11)) % 1300;
    const px = ((i * 233) % 720) + 34 * Math.sin(i + t * 0.68 + y * 0.006);
    p.globalAlpha = y > 210 && y < 757 && px > 67 && px < 660 ? 0.2 : 0.72;
    p.fillStyle = ["#c2365c", "#ff978d", "#fff8d7", "#ef6487"][i % 4];
    p.beginPath();
    p.ellipse(px, y, 5 + (i % 4), 2.8 + 2.2 * Math.sin(i + t * 2), t + i, 0, Math.PI * 2);
    p.fill();
  }
  p.restore();
}

const illustrationRoot = "/videos/illustrated";
export function artworkPath(template: Template) {
  const folder = template.tradition
    ? "/videos/traditions/"
    : template.story
      ? "/videos/stories/"
      : isStreet(template) || template.art === "vows" || template.art === "cake"
        ? "/videos/"
        : "/weddings/collection/";
  return illustrationRoot + folder + template.art + ".webp";
}

export async function loadArtwork(template: Template, posterOnly = false): Promise<Artwork> {
  const pending: Promise<void>[] = [];
  function loadImage(src: string) {
    const asset = new Image();
    asset.src = src;
    pending.push(asset.decode());
    return asset;
  }
  const cover = loadImage(artworkPath(template));
  const detail =
    template.tradition && !posterOnly
      ? loadImage(illustrationRoot + "/videos/traditions/" + template.art + "-detail.webp")
      : undefined;
  const separateLake =
    !posterOnly &&
    template.style !== "Pop-up" &&
    !template.tradition &&
    hasVenues(template) &&
    template.art !== "vows";
  const lake = separateLake ? loadImage(illustrationRoot + "/videos/vows.webp") : cover;
  const inserts: NonNullable<Artwork["inserts"]> = {};
  const layers: NonNullable<Artwork["layers"]> = {};
  const poster = posterOnly ? popPosters[template.id] : undefined;
  for (const key of poster ?? layersByFilm[template.id] ?? []) {
    if (
      posterOnly &&
      (key === "letterbox" ||
        key === "dupatta" ||
        key === "palaceNight" ||
        key === "goaPillar" ||
        key === "rajDoors" ||
        (key.startsWith("lavani") && key !== "lavani1"))
    )
      continue;
    layers[key] = loadImage(illustrationRoot + "/videos/layers/" + key + ".webp");
  }
  // Day and evening paintings can each accompany more than one ceremony.
  const paintings = new Map([[template.art, cover]]);
  for (const [key, filename] of Object.entries(template.story?.inserts ?? {})) {
    // ImageStage shares one pavilion across community films.
    if (template.tradition && key === "sky") continue;
    if (posterOnly && key !== "ganapati" && key !== "sky") continue;
    let image = paintings.get(filename);
    if (!image) {
      image = loadImage(illustrationRoot + "/videos/stories/" + filename + ".webp");
      paintings.set(filename, image);
    }
    inserts[key as Insert] = image;
  }
  const design = template.story?.type ?? designs[template.id];
  const lettering = new Set<Face>([
    "classic",
    "calligraphy",
    "sans",
    "book",
    "fashion",
    design.name,
  ]);
  if (template.story) for (const face of Object.keys(faces) as Face[]) lettering.add(face);
  await Promise.all([
    ...pending,
    ...Array.from(lettering, (face) => document.fonts.load(font(face, 80), "Ag&")),
    document.fonts.load(font("classic", 80, true), "Ag&"),
    document.fonts.load(font("fashion", 80, true), "Ag&"),
  ]);
  return { cover, lake, detail, inserts, layers };
}

export function loadLettering(details: Details) {
  return document.fonts.load(
    '64px "Wedding Scripts"',
    JSON.stringify(details) + milestoneText(details),
  );
}

const graphemes =
  typeof Intl.Segmenter === "undefined"
    ? undefined
    : new Intl.Segmenter(undefined, { granularity: "grapheme" });
function initial(value: string) {
  // Keep conjuncts and vowel marks together on the engraved monogram.
  if (!value) return "";
  return (graphemes?.segment(value).containing(0)?.segment ?? Array.from(value)[0]).toUpperCase();
}

type Line = {
  face: Face;
  size: number;
  y: number;
  x?: number;
  color?: string;
  delay?: number;
  tracking?: number;
  italic?: boolean;
  wrap?: boolean;
  maxHeight?: number;
  maxWidth?: number;
  tilt?: number;
};

export function prepareVenues(timing: ReturnType<typeof timeline>) {
  for (let i = timing.eventsStart; i < timing.photosStart; i++) {
    if (timing.celebrationAt(i)) continue;
    const venue = timing.venueAt(i);
    if (venue && venue !== "vows" && venue !== "destination") venueBackdrop(venue);
  }
}

// A single coordinate system keeps gallery proofs, the player and recordings identical.
export function drawFrame(p: Pen, scene: Scene, t: number) {
  const { template, art } = scene;
  const timing = timeline(scene.details, scene.photos?.length ?? 0, template);
  const index = timing.indexAt(t);
  p.save();
  p.scale(p.canvas.width / width, p.canvas.height / height);
  p.imageSmoothingQuality = "high";
  if (template.story) {
    const film = films[template.id];
    const shot = stage(p, template, art, t, timing, index, (x, y, scale, options = {}) => {
      p.save();
      p.translate(x, y);
      p.scale(scale, scale);
      drawPage(p, scene, t, timing, index, options);
      p.restore();
    });
    if (template.tradition && shot.kind === "event") {
      const event = scene.details.events[index - timing.eventsStart];
      shot.eventName = event.event;
      shot.manualArtwork = event.setting === "original" || event.setting === "destination";
    }
    if (template.style === "Pop-up") {
      const d = scene.details;
      const title =
        d.occasion === "Anniversary"
          ? [d.greeting, milestoneText(d)].filter(Boolean).join(" · ")
          : d.greeting;
      shot.collage = { scene, title, initials: initial(d.first) + initial(d.second) };
    }
    film(shot);
  } else if (isStreet(template)) {
    journey(p, art.cover, template, t, timing, (page) => drawPage(p, scene, t, timing, page));
  } else {
    // Draw both sets during the overlap. Seeking needs no previous-frame buffer.
    const local = t - timing.startAt(index);
    const overlap = 0.82;
    const cut =
      index > 0 && local < overlap
        ? index
        : index < timing.closing && local > timing.secondsAt(index) - overlap
          ? index + 1
          : 0;
    if (cut) {
      const phase = (t - timing.startAt(cut) + overlap) / (2 * overlap);
      drawPage(p, scene, t, timing, cut - 1);
      transition(p, template.id, template.gold, phase, () => drawPage(p, scene, t, timing, cut));
    } else drawPage(p, scene, t, timing, index);
  }
  p.restore();
}

function brightness(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000;
}

// Keep lettering legible when the setting changes from sunlit paper to a night sky.
function venueInk(custom: string | undefined, fallback: string) {
  if (!custom) return fallback;
  const readable = brightness(fallback) > 155 ? brightness(custom) > 155 : brightness(custom) < 125;
  return readable ? custom : fallback;
}

function drawPage(
  p: Pen,
  scene: Scene,
  t: number,
  timing: ReturnType<typeof timeline>,
  index: number,
  words?: Lettering,
) {
  const { template, art, details: d, photos = [] } = scene;
  const { id } = template;
  const design: Composition = template.story?.type ?? designs[id];
  const { family, eventsStart, photosStart, closing } = timing;
  const sceneSeconds = timing.secondsAt(index);
  const street = isStreet(template);
  const local = Math.max(0, t - timing.startAt(index));
  const venue = words ? null : timing.venueAt(index);
  // Automatic ceremonies stay inside the architecture of the original film.
  // Explicit settings still take over the entire frame.
  const setting = d.events[index - eventsStart]?.setting;
  const framed =
    (venue === "vows" || venue === "sangeet") &&
    (!setting || setting === "auto") &&
    ["palace", "moon", "bloom", "mandap"].includes(id);
  const dark = framed ? id === "moon" || id === "bloom" : venue === "sangeet";
  const gold =
    words?.gold ??
    (framed ? template.gold : venue ? (dark ? "#ffcf83" : "#ad6b2e") : template.gold);
  const ink =
    words || framed
      ? venueInk(scene.ink, words?.ink ?? template.ink)
      : venue
        ? venueInk(scene.ink, dark ? "#fff1d7" : "#64223c")
        : scene.ink || template.ink;
  const middle = words
    ? 0
    : framed
      ? id === "bloom"
        ? 511
        : 457
      : venue
        ? dark
          ? 514
          : venue === "vows"
            ? 452
            : 486
        : template.middle;
  const baseFace = words?.face ?? design.name;
  const display: Face = (
    { Original: baseFace, Classic: "classic", Script: "calligraphy", Modern: "sans" } as const
  )[scene.font ?? "Original"];
  const original = display === baseFace;
  const slant = original && (words?.italic ?? (baseFace === design.name && design.slant));
  const layout =
    words?.layout ??
    (["palace", "lotus", "garden", "letter", "amber-ghodi", "awadh"].includes(id)
      ? "duet"
      : ["mirror", "mandap", "mountain", "ganga", "mysore-royale"].includes(id)
        ? "press"
        : ["vows", "bloom", "sunset", "peacock", "patang"].includes(id)
          ? "script"
          : "stack");
  const nameSize =
    original && display === design.name
      ? design.size
      : display === "calligraphy"
        ? 150
        : display === "classic"
          ? 142
          : 112;
  const space = template.story && !venue ? 498 : id === "bloom" ? 478 : id === "moon" ? 492 : 534;
  const exit =
    words || street || index === closing ? 0 : clamp((local - sceneSeconds + 0.58) / 0.58) ** 2;
  const motion = template.tradition ? "glow" : template.story?.motion;
  const signing = id === "post-delivered" && index === 0;
  let penTip: { x: number; y: number; opacity: number } | undefined;
  const reveal = (delay = 0) =>
    template.tradition
      ? ease((local - (index ? 0.22 : 0.42) - delay * 1.54) / 1.14)
      : signing
        ? clamp((local - 2.22 - delay * 1.76) / 0.755)
        : words
          ? ease((local - 0.32 - delay * 2.3) / (motion === "stamp" ? 0.72 : 1.58))
          : street
            ? 1
            : ease((local + (index === 0 ? 1.05 : 0) - delay) / 1.15);
  const fade = p.globalAlpha * (1 - exit);
  const names = [d.first, d.second].filter(Boolean).join(" & ");
  const splitNames = names.length > 23 && !!d.first && !!d.second;
  const signatureNames = splitNames ? d.first + "\n& " + d.second : names;
  const main = d.events.find((e) => e.id === 0) ?? d.events[0];

  p.save();
  // The small print in the street and its full-screen view are the same page.
  if (!words && (!venue || framed)) design.background?.(p, art.cover, id, t);
  if (venue) {
    p.save();
    if (framed) {
      const y = id === "bloom" ? 803 : 744;
      const span = id === "palace" ? 261 : id === "moon" ? 293 : 240;
      const metal = gold;
      p.beginPath();
      p.moveTo(360 - span, 1310);
      p.lineTo(360 - span, y + 225);
      if (id === "moon") {
        p.bezierCurveTo(360 - span, y - 53, 360 + span, y - 53, 360 + span, y + 225);
      } else {
        p.bezierCurveTo(360 - span, y + 30, 276, y + 109, 360, y);
        p.bezierCurveTo(444, y + 109, 360 + span, y + 30, 360 + span, y + 225);
      }
      p.lineTo(360 + span, 1310);
      p.closePath();
      for (const [w, c] of [
        [32, metal],
        [21, template.ink],
        [14, metal],
      ] as const) {
        p.lineWidth = w;
        p.strokeStyle = c;
        p.stroke();
      }
      p.clip();
      // The scene through the opening moves at a different rate from its frame.
      const zoom = Math.max(span / 351, (1310 - y) / 564) + 0.028 * Math.sin(local * 0.83);
      p.translate(360 + Math.sin(t * 0.62) * 8, 1296);
      p.scale(zoom, zoom);
      p.translate(-360, -1280);
    }
    if (venue === "vows" || venue === "destination") lake(p, art.lake, id, t);
    else festivities(p, venue, t);
    p.restore();
  }
  if (!words && !venue && id === "vows") {
    const branch = art.layers?.gardenia;
    // Two sprays part in the foreground, leaving the mandap at the end of the aisle.
    if (branch)
      for (const d of [-1, 1]) {
        p.save();
        const retreat = 1 - ease(t / 2.5);
        p.translate(360 + d * (322 - 188 * retreat), 1254 - 176 * retreat);
        p.scale(-d, 1);
        p.rotate(-0.25 + 0.044 * Math.sin(t * 0.96 + d) + 0.19 * retreat);
        const size = 354 + 154 * retreat;
        p.drawImage(branch, -size / 2, -size * 0.75, size, size * 1.5);
        p.restore();
      }
    for (let i = 0; i < 12; i++) {
      const a = (i * 0.618 + t * 0.044) % 1;
      const x = 360 + Math.sin(i * 6.07 + 2.4 * a) * 312 * a;
      const y = 990 + a * a * 309;
      p.fillStyle = "#fff5c6";
      p.beginPath();
      p.ellipse(x, y + 8, a * 27, 1.35, 0, 0, 2 * Math.PI);
      p.fill();
    }
  }
  // Films already positioned this block at the center of their own composition.
  if (!words) p.translate(width / 2, middle - 16 * exit);
  if (street && !venue) p.scale(0.816, 0.816);

  p.textAlign = "center";
  p.textBaseline = "alphabetic";
  p.fontKerning = "normal";

  function line(
    value: string,
    {
      face,
      size,
      y,
      x = 0,
      color = ink,
      delay = 0,
      tracking = 0,
      italic = false,
      wrap = false,
      maxHeight,
      maxWidth = space,
      tilt = 0,
    }: Line,
  ) {
    const text = value.trim();
    if (!text) return;
    const visible = reveal(delay);
    const complex = /[\u0600-\u0dff]/.test(text);
    p.save();
    p.direction = /[\u0600-\u08ff]/.test(text) ? "rtl" : "ltr";
    p.globalAlpha = visible * fade;
    p.fillStyle = color;
    p.font = font(face, size, italic && !complex);
    p.letterSpacing = (!complex ? tracking : 0) + "px";
    const lines = wrap ? text.split(/\s*\n\s*/).filter(Boolean) : [text];
    if (wrap && lines.length === 1 && p.measureText(text).width > maxWidth) {
      const breaks = Array.from(text.matchAll(/\s+/g), (m) => m.index);
      const half = text.length / 2;
      const split = breaks.sort((a, b) => Math.abs(a - half) - Math.abs(b - half))[0];
      if (split) lines.splice(0, 1, text.slice(0, split), text.slice(split).trim());
    }
    const metrics = lines.map((s) => p.measureText(s));
    const measured = Math.max(
      ...metrics.map((m) =>
        Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 0),
      ),
      1,
    );
    const lineHeight = size * (complex ? 1.34 : 1.14);
    const blockHeight =
      Math.max(
        ...metrics.map((m) => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || size),
      ) +
      (lines.length - 1) * lineHeight;
    const availableHeight = maxHeight ?? (lines.length === 1 ? 128 : size > 65 ? 151 : 90);
    const scale = Math.min(
      1,
      maxWidth / measured,
      availableHeight / blockHeight,
      complex && size > 80 ? 0.83 : 1,
    );
    const remaining = 1 - visible;
    const zoom = template.tradition
      ? scale
      : scale * (motion === "stamp" ? 1 + 0.26 * remaining : 1 - 0.055 * remaining);
    const align = index < photosStart && layout !== "inline" ? words?.align : undefined;
    const edge = align === "left" ? -1 : align === "right" ? 1 : 0;
    const dx = edge && !x ? (edge * Math.max(0, space - measured * scale)) / 2 : 0;
    p.translate(dx + (words ? x : x * scale), y);
    // Move whole shaped lines together so Indic conjuncts and cursive joins stay intact.
    if (remaining > 0) {
      const side = Math.sign(x || y || 1);
      switch (motion) {
        case "write": {
          const w = measured * scale + 20;
          if (signing && size > 90 && visible > 0) {
            const tip = (visible - 0.5) * w * (p.direction === "rtl" ? -1 : 1);
            penTip = {
              x: dx + x + tip,
              y:
                y +
                tip * tilt +
                size * scale * 0.125 +
                11 * Math.sin(visible * Math.PI * 2 * text.length),
              opacity: Math.min(1, visible * 8, remaining * 8),
            };
            p.globalAlpha = fade;
          }
          p.beginPath();
          p.rect(p.direction === "rtl" ? w * (0.5 - visible) : -w / 2, -160, w * visible, 320);
          p.clip();
          break;
        }
        case "part":
          p.translate(side * remaining * 90, 0);
          break;
        case "drift":
          p.translate(13 * side * Math.sin(visible * Math.PI), 57 * remaining);
          p.rotate(0.055 * side * remaining);
          break;
        case "spin":
          p.rotate(side * 0.58 * remaining);
          break;
        case "swing":
          p.translate(0, -72 * remaining);
          p.rotate(Math.sin(visible * 8.5) * remaining * 0.23);
          break;
        case "glow":
          p.translate(0, remaining * 12);
          break;
        case "fold":
          p.scale(1, 0.08 + visible * 0.92);
          break;
        case "stamp":
          p.rotate(0.12 * remaining);
          break;
        default:
          p.translate(0, 27 * remaining);
      }
    }
    p.rotate(tilt);
    p.scale(zoom, zoom);
    lines.forEach((s, i) => {
      const m = metrics[i];
      const baseline = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 || size * 0.32;
      const opticalCenter = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2 || 0;
      const row = baseline + (i - (lines.length - 1) / 2) * lineHeight;
      p.fillText(s, opticalCenter, row);
    });
    p.restore();
  }
  function rule(y: number, ampersand = false) {
    p.save();
    const show = reveal(0.12);
    p.globalAlpha = fade * show;
    const edge =
      index < photosStart && words?.align === "left"
        ? -1
        : index < photosStart && words?.align === "right"
          ? 1
          : 0;
    p.translate(edge * 98, y);
    divider(p, design.motif, gold, ampersand, t, show);
    p.restore();
    if (ampersand)
      line("&", {
        face: "classic",
        italic: true,
        size: 68,
        y,
        x: edge * 98,
        delay: 0.13,
        color: gold,
      });
  }
  function coverDate(y: number, delay: number) {
    if (!words?.dateSign) return caption(main.date, y, delay);
    line(main.date.toUpperCase(), {
      face: "sans",
      ...words.dateSign,
      size: 26,
      maxWidth: 232,
      delay,
      color: "#fff7df",
    });
  }
  function caption(value: string, y: number, delay = 0) {
    const heading = value.toUpperCase();
    const latin = /^[^\u0600-\u0dff]*$/.test(value);
    const serif =
      layout === "press" || layout === "duet" || layout === "script" || motion === "glow";
    line(heading, {
      face: serif ? "book" : "sans",
      y,
      size: latin ? (serif ? 31 : 24) : 29,
      tracking: value.length > 18 ? 3.1 : serif ? 4.2 : 5,
      delay,
      maxWidth: id === "mirror" ? 448 : space - 14,
    });
  }
  function headline(value: string, y: number, size: number, delay: number, wrap = false) {
    line(value, { face: display, size, y, italic: slant, delay, wrap });
  }
  if (index === 0) {
    if (words?.monogram !== undefined) {
      line(initial(d.first) + initial(d.second), {
        face: "fashion",
        italic: true,
        y: words.monogram,
        color: gold,
        size: 91,
        maxWidth: 174,
      });
    }
    const title =
      d.occasion !== "Anniversary"
        ? d.greeting
        : [d.greeting, milestoneText(d)].filter(Boolean).join(" · ");
    const tilted = id === "road" || id === "letter";
    const offset =
      words?.align === "left" || words?.align === "right"
        ? 0
        : layout === "diagonal"
          ? 70
          : (design.stagger ?? 0);
    const drift = 14 * (1 - ease(local / 1.8));
    // Split long names at a word boundary, keeping the space beside the ampersand clear.
    const longName = (value: string, maxHeight = 120) =>
      value.length > 18 ? { wrap: true, maxHeight } : {};
    const name = (value: string, side: number) => {
      line(value, {
        ...longName(value),
        face: display,
        size: nameSize,
        y: side * 99,
        delay: side < 0 ? 0.13 : 0.5,
        italic: slant,
        x: side * (offset + drift),
        maxWidth: space - offset * (words ? 2 : 1),
        tilt: tilted ? -0.06 : 0,
      });
    };
    if (layout === "duet" || layout === "script") {
      const cursive = layout === "script";
      const nameFace: Face =
        cursive && (!scene.font || scene.font === "Original") ? "calligraphy" : display;
      const stagger = cursive ? 43 : 58;
      caption(title, -217);
      const row = {
        face: nameFace,
        italic: slant,
        size: nameFace === "calligraphy" ? 149 : 132,
        maxWidth: space - 2 * stagger,
        tilt: cursive ? -0.073 : 0,
      };
      line(d.first, { ...row, ...longName(d.first), x: -stagger, y: -101, delay: 0.08 });
      if (template.tradition) rule(0, true);
      else line("&", { face: "fashion", italic: true, size: 53, y: 0, color: gold, delay: 0.28 });
      line(d.second, { ...row, ...longName(d.second), x: stagger, y: 102, delay: 0.52 });
      coverDate(222, 0.81);
    } else if (layout === "press") {
      caption(title, -219);
      const formal = {
        face: display,
        italic: slant,
        tracking: display === "calligraphy" ? 0 : 1.6,
        size: nameSize,
        maxWidth: space - 19,
      };
      line(d.first, { ...formal, ...longName(d.first), y: -99, delay: 0.12 });
      rule(0, true);
      line(d.second, { ...formal, ...longName(d.second), y: 98, delay: 0.46 });
      coverDate(221, 0.78);
    } else if (layout === "inline" && Math.max(d.first.length, d.second.length) <= 10) {
      caption(title, -116);
      const row = { face: display, size: 104, y: 0, italic: slant, maxWidth: 211 };
      line(d.first, { ...row, x: -143, delay: 0.11 });
      line("&", { face: "classic", italic: true, size: 58, y: 0, delay: 0.22, color: gold });
      line(d.second, { ...row, x: 143, delay: 0.42 });
      coverDate(116, 0.57);
    } else if (layout === "compact" || layout === "inline") {
      caption(title, -153);
      line(d.first, {
        ...longName(d.first, 82),
        face: display,
        size: 83,
        y: -66,
        x: -28,
        maxWidth: 433,
        italic: slant,
        delay: 0.15,
      });
      line("&", { face: "classic", size: 41, italic: true, y: 0, color: gold, delay: 0.28 });
      line(d.second, {
        ...longName(d.second, 82),
        face: display,
        size: 83,
        y: 66,
        x: 28,
        maxWidth: 433,
        italic: slant,
        delay: 0.37,
      });
      coverDate(153, 0.55);
    } else {
      caption(title, -218);
      name(d.first, -1);
      rule(0, true);
      name(d.second, 1);
      coverDate(220, 0.63);
    }
    if (penTip) quill(p, penTip.x, penTip.y, penTip.opacity * fade, t);
  } else if (family && index === 1) {
    headline(d.first, -177, 83, 0);
    line(d.firstFamily, { face: "classic", size: 42, y: -78, delay: 0.22, wrap: true });
    rule(0);
    headline(d.second, 78, 83, 0.36);
    line(d.secondFamily, { face: "classic", size: 42, y: 183, delay: 0.56, wrap: true });
  } else if (index < photosStart) {
    const event = d.events[index - eventsStart];
    if (template.tradition) {
      // Reserve separate lines for the date, time and two-line addresses.
      const script = display === "calligraphy";
      line(event.event, {
        face: display,
        size: script ? 126 : 97,
        italic: slant,
        y: -158,
        wrap: true,
        maxHeight: 133,
      });
      rule(-53);
      line(event.date, { face: "book", size: 55, y: 23, delay: 0.22 });
      caption(event.time, 94, 0.33);
      line(event.venue, {
        face: "classic",
        size: 44,
        italic: true,
        y: event.time ? 179 : 135,
        wrap: true,
        maxHeight: 93,
        delay: 0.48,
      });
    } else if (layout === "press") {
      // A typeset programme. Keep the day, time and address on distinct lines.
      headline(event.event, -161, 94, 0.03, true);
      line(event.date, { face: "book", size: 52, tracking: 1.5, y: -37, delay: 0.18 });
      caption(event.time, 37, 0.35);
      rule(98);
      line(event.venue, {
        face: "classic",
        size: 45,
        y: 181,
        italic: true,
        wrap: true,
        delay: 0.49,
      });
    } else if (layout === "duet" || layout === "script") {
      headline(event.event, -165, display === "calligraphy" ? 125 : 89, 0.08, true);
      rule(-45);
      line(event.date, {
        face: "fashion",
        size: 45,
        italic: layout === "script",
        y: 32,
        delay: 0.24,
      });
      caption(event.time, 100, 0.36);
      line(event.venue, {
        face: "book",
        size: 46,
        y: event.time ? 188 : 139,
        wrap: true,
        delay: 0.49,
      });
    } else if (words && layout === "inline") {
      line(event.date, { face: "sans", size: 27, tracking: 3.4, y: -194 });
      headline(event.event, -58, display === "calligraphy" ? 125 : 105, 0.12, true);
      rule(51);
      caption(event.time, 109, 0.23);
      line(event.venue, { face: "book", size: 40, y: 194, wrap: true, delay: 0.42 });
    } else if (words && layout === "compact") {
      headline(event.event, -133, 91, 0, true);
      line(event.date, { face: "fashion", size: 43, y: -17, delay: 0.1 });
      caption(event.time, 57, 0.24);
      line(event.venue, {
        face: "classic",
        italic: true,
        size: 43,
        y: 152,
        wrap: true,
        delay: 0.4,
      });
    } else {
      const shift = !event.venue ? 40 : !event.time ? 22 : 0;
      headline(event.event, -169 + shift, display === "calligraphy" ? 98 : 76, 0, true);
      rule(-58 + shift);
      line(event.date, { face: "classic", size: 64, y: 19 + shift, delay: 0.19 });
      caption(event.time, 94 + shift, 0.33);
      line(event.venue, {
        face: "classic",
        italic: true,
        size: 44,
        y: event.time ? 186 : 145,
        wrap: true,
        delay: 0.45,
      });
    }
  } else {
    const image = photos[index - photosStart];
    const last = index === closing;
    const contact = last && !!d.rsvp.trim();
    const finish = !image && last ? template.story?.signOff : undefined;
    const stamp = finish === "stamp";
    const signature = finish === "signature";
    const marquee = finish === "marquee";
    const sealCenter = stamp ? -110 : signature ? -185 : id === "mandap" ? -139 : -157;
    const sealScale = stamp ? 0.84 : signature ? 0.64 : marquee ? 0.72 : 1;
    const sealX = stamp ? -165 : 0;
    p.save();
    p.globalAlpha = reveal() * fade;
    if (image) {
      p.translate(0, last ? (contact ? -124 : -102) : -52);
      portrait(p, image, design.frame, gold, !last, last ? (contact ? 105 : 127) : 178, local);
    } else {
      p.translate(sealX, sealCenter);
      p.scale(sealScale, sealScale);
      seal(p, design.motif, gold, t);
    }
    p.restore();
    if (!image) {
      const monogram = [initial(d.first), initial(d.second)].join("");
      line(monogram, {
        face: "fashion",
        italic: true,
        size: 57 * sealScale,
        x: sealX,
        y: sealCenter,
        maxWidth: 116 * sealScale,
        color: ink,
        delay: 0.1,
      });
    }
    const sign = (y: number, size: number, delay: number, x = 0, maxWidth = space) =>
      line(signatureNames, {
        face: display,
        italic: slant,
        y,
        size,
        delay,
        x,
        maxWidth,
        wrap: splitNames,
        maxHeight: splitNames ? (image ? 69 : 94) : undefined,
      });
    if (stamp) {
      sign(-110, 84, 0.2, 81, 328);
      rule(-8);
    } else if (signature) {
      sign(74, 99, 0.44);
    } else if (marquee) {
      sign(-36, 103, 0.18);
      rule(42);
    } else {
      sign(!last ? 181 : image ? (contact ? 41 : 84) : -1, image ? 67 : 82, 0.19);
    }
    if (last) {
      line(d.message, {
        face: "classic",
        italic: true,
        size: contact ? 39 : 43,
        y: signature ? -52 : stamp ? 83 : image && !contact ? 187 : 123,
        wrap: true,
        delay: signature ? 0.18 : 0.4,
      });
      const footer = stamp || signature ? 193 : 219;
      if (contact) line(d.rsvp, { face: "sans", size: 28, y: footer - 3, delay: 0.53, wrap: true });
      else if (!image) caption(main.date, footer, 0.6);
    }
  }
  p.restore();
}
