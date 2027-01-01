import type { timeline, Template } from "../invitation";
import type { Cast } from "../stories";
import type { Artwork, Layer } from "../render";
import { procession } from "../procession";
import { rickshaw } from "../rickshaw";
import { flotilla } from "../flotilla";
import { motorcade } from "../motorcade";
import { cavalcade } from "../cavalcade";
import { festivities } from "../festivities";
import { dressLocation } from "./celebrations";

export type Lettering = {
  // Start lettering under a moving foreground instead of waiting for it to clear.
  advance?: number;
  largeTime?: boolean;
  monogram?: number;
  dateSign?: { x: number; y: number };
  layout?: "stack" | "inline" | "diagonal" | "compact" | "duet" | "press" | "script";
  face?:
    | "classic"
    | "fashion"
    | "book"
    | "calligraphy"
    | "highContrast"
    | "soft"
    | "sans"
    | "decorative";
  ink?: string;
  gold?: string;
  italic?: boolean;
  align?: "left" | "right" | "center";
};
type Picture = (x: number, y: number, w: number, h: number, fx?: number, fy?: number) => void;
export type Stage = {
  p: CanvasRenderingContext2D;
  t: number;
  local: number;
  eventName?: string;
  manualArtwork?: boolean;
  u: number;
  enter: number;
  exit: number;
  index: number;
  kind: "cover" | "family" | "event" | "photo" | "closing";
  picture: Picture;
  sky?(drift: number): void;
  // Tracking shots can see an adjacent venue before the title changes.
  venue(x: number, y: number, w: number, h: number, fx?: number, fy?: number, page?: number): void;
  ganapati(x: number, y: number, size: number): void;
  layer(name: Layer, x: number, y: number, width: number, angle?: number, mirror?: boolean): void;
  celebration?: "haldi" | "sangeet" | "mehndi";
  timing: Pick<
    ReturnType<typeof timeline>,
    "paintingAt" | "venueAt" | "eventsStart" | "photosStart"
  >;
  alternateVenue: boolean;
  actor(x: number, y: number, scale: number, distance?: number, role?: Cast): void;
  text(x: number, y: number, scale: number, options?: Lettering): void;
};
export type Film = (s: Stage) => void;
type Pen = CanvasRenderingContext2D;
const unit = (n: number) => Math.min(1, Math.max(0, n));
function smooth(x: number) {
  const v = unit(x);
  return v * v * (3 - 2 * v);
}

// Crop at source size, so even a small inset can travel the entire painting.
function crop(p: Pen, art: HTMLImageElement): Picture {
  return (x, y, w, h, fx = 0.5, fy = 0.5) => {
    if (w <= 0 || h <= 0) return;
    const { naturalWidth: aw, naturalHeight: ah } = art;
    const scale = Math.max(w / aw, h / ah);
    const sw = w / scale,
      sh = h / scale;
    p.drawImage(art, (aw - sw) * unit(fx), (ah - sh) * unit(fy), sw, sh, x, y, w, h);
  };
}

// Feather the upper wash once per decoded image. Export canvases may be
// opaque, so do the alpha compositing on a separate transparent surface.
const washes = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
function skyWash(image: HTMLImageElement) {
  const cached = washes.get(image);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = 760;
  canvas.height = 680;
  const p = canvas.getContext("2d")!;
  p.drawImage(image, 0, 0, 760, (760 * image.naturalHeight) / image.naturalWidth);
  p.globalCompositeOperation = "destination-in";
  const mask = p.createRadialGradient(380, 240, 180, 380, 240, 440);
  mask.addColorStop(0, "#fff");
  mask.addColorStop(0.56, "#fff");
  mask.addColorStop(0.7, "#ffffffdc");
  mask.addColorStop(0.86, "#ffffff44");
  mask.addColorStop(1, "#ffffff00");
  p.fillStyle = mask;
  p.save();
  p.translate(380, 240);
  p.scale(1.98, 1);
  p.translate(-380, -240);
  p.fillRect(0, 0, 760, 680);
  p.restore();
  washes.set(image, canvas);
  return canvas;
}

export function stage(
  p: Pen,
  template: Template,
  art: Artwork,
  t: number,
  timing: ReturnType<typeof timeline>,
  index: number,
  text: Stage["text"],
): Stage {
  const story = template.story!;
  const { palette, cast } = story;
  const local = t - timing.startAt(index);
  const length = timing.secondsAt(index);
  const kind =
    index === 0
      ? "cover"
      : index === timing.closing
        ? "closing"
        : index >= timing.photosStart
          ? "photo"
          : index >= timing.eventsStart
            ? "event"
            : "family";
  const picture = crop(p, art.cover);
  function location(page: number) {
    const key = timing.paintingAt(page);
    return {
      setting: timing.venueAt(page),
      celebration: timing.celebrationAt(page),
      painting: key && art.inserts?.[key],
    } as const;
  }
  const current = location(index);
  const venue: Stage["venue"] = (x, y, w, h, fx = 0.5, fy = 0.5, page = index) => {
    if (w <= 0 || h <= 0) return;
    const { setting, celebration, painting } = page === index ? current : location(page);
    if (painting) return crop(p, painting)(x, y, w, h, fx, fy);
    if (art.detail && setting === "destination") return crop(p, art.detail)(x, y, w, h, fx, fy);
    if (!setting || setting === "destination") return picture(x, y, w, h, fx, fy);
    if (setting === "vows") return crop(p, art.lake)(x, y, w, h, fx, fy);
    if (celebration) {
      p.save();
      p.beginPath();
      p.rect(x, y, w, h);
      p.clip();
      p.translate(x, y);
      const u = unit((t - timing.startAt(page)) / timing.secondsAt(page));
      const zoom = celebration === "haldi" ? 1 + 0.16 * (1 - u) : 1 + 0.12 * u;
      picture((w * (1 - zoom)) / 2, h * (1 - zoom) * fy, w * zoom, h * zoom, fx, fy);
      p.scale(w / 720, w / 720);
      dressLocation(p, (h * 720) / w, t, celebration, story);
      p.restore();
      return;
    }
    const scale = Math.max(w / 720, h / 1280);
    p.save();
    p.beginPath();
    p.rect(x, y, w, h);
    p.clip();
    p.translate(x + (w - 720 * scale) * unit(fx), y + (h - 1280 * scale) * unit(fy));
    p.scale(scale, scale);
    festivities(p, setting, t);
    p.restore();
  };
  return {
    p,
    t,
    local,
    index,
    kind,
    picture,
    sky(drift) {
      if (art.inserts?.sky) p.drawImage(skyWash(art.inserts.sky), -20 + drift, 0);
    },
    venue,
    celebration: current.celebration,
    timing,
    alternateVenue: !!current.painting || (!!current.setting && current.setting !== "destination"),
    layer(name, x, y, width, angle = 0, mirror = false) {
      const image = art.layers?.[name];
      if (!image || width <= 0) return;
      p.save();
      p.translate(x, y);
      p.rotate(angle);
      if (mirror) p.scale(-1, 1);
      const h = (width * image.naturalHeight) / image.naturalWidth;
      p.drawImage(image, -width / 2, -h / 2, width, h);
      p.restore();
    },
    ganapati(x, y, size) {
      const emblem = art.inserts?.ganapati;
      if (emblem) p.drawImage(emblem, x - size / 2, y - size / 2, size, size);
    },
    text,
    u: unit(local / length),
    enter: smooth(local / 1.35),
    exit: kind === "closing" ? 0 : smooth((local - length + 1.1) / 1.1),
    actor(x, y, scale, along = 76 * t, role = cast) {
      if (!role || scale <= 0) return;
      p.save();
      p.translate(x, y);
      p.scale(scale, scale);
      switch (role) {
        case "elephant":
          procession(p, along / 82);
          break;
        case "rickshaw":
          rickshaw(p, along / 116);
          break;
        case "horse":
        case "camel":
        case "palanquin":
          cavalcade(p, role, along, t, palette.accent);
          break;
        case "shikara":
        case "houseboat":
        case "barge":
          flotilla(p, role, along, t, palette.accent);
          break;
        default:
          motorcade(p, role, along, t, palette.accent);
      }
      p.restore();
    },
  };
}
