import type { Stage } from "./stage";

// Poster loads skip the other sets, dancers and scene changes.
export const popLayers = [
  "popJoy",
  "popRide",
  "popVows",
  "popHaldi",
  "popSangeet",
  "popPink",
  "popGold",
  "popMor",
  "popLotus",
  "popArch",
  "popDoors",
  "popGarden",
  "popNight",
  "popCity",
  "popTerrace",
  "popLantern",
  "popToran",
] as const;
export type PopLayer = (typeof popLayers)[number];
export const popPosters: Partial<Record<string, PopLayer[]>> = {
  "shaadi-pop": ["popJoy", "popPink", "popMor", "popArch", "popTerrace", "popLotus"],
  "scooter-post": ["popRide", "popPink", "popCity", "popLotus"],
};
type Pen = CanvasRenderingContext2D;
const ruby = "#90142b",
  jade = "#06433f",
  ink = "#481d20",
  ivory = "#fff6d8",
  gold = "#ae6624";
const pi = Math.PI;
const unit = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 1 - (1 - unit(x)) ** 3;
function smooth(x: number) {
  const k = unit(x);
  return k * k * (3 - 2 * k);
}
function spring(age: number) {
  const u = Math.max(0, age);
  return 1 - Math.exp(-7.2 * u) * (Math.cos(13 * u) + 0.54 * Math.sin(13 * u));
}
function shadow(p: Pen, height: number) {
  const ratio = p.canvas.width / 720;
  p.shadowColor = "rgba(51,14,7,.38)";
  p.shadowOffsetX = height * 0.39 * ratio;
  p.shadowOffsetY = height * ratio;
  p.shadowBlur = (height * 0.85 + 2) * ratio;
}
// Keep transparent uploads as silhouettes. Make the paper lip once per local
// file, off the playback path. Ordinary photos use the instant-print mount.
const mounted = new WeakMap<HTMLImageElement, HTMLCanvasElement | null>();
function mount(image: HTMLImageElement) {
  if (!/^data:image\/(png|webp);/.test(image.src)) return null;
  if (mounted.has(image)) return mounted.get(image);
  const paper = document.createElement("canvas");
  paper.width = paper.height = 24;
  const ctx = paper.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, 24, 24);
  const pixels = ctx.getImageData(0, 0, 24, 24).data;
  if (!pixels.some((v, i) => i % 4 === 3 && v < 100)) {
    mounted.set(image, null);
    return null;
  }
  const scale = 900 / Math.max(image.naturalWidth, image.naturalHeight);
  const w = Math.round(image.naturalWidth * scale),
    h = Math.round(image.naturalHeight * scale);
  paper.width = w + 32;
  paper.height = h + 32;
  for (let i = 0; i < 28; i++) {
    const angle = (i * pi) / 14;
    ctx.drawImage(image, 16 + 12 * Math.cos(angle), 16 + 12 * Math.sin(angle), w, h);
  }
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#fffdf1";
  ctx.fillRect(0, 0, paper.width, paper.height);
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(image, 16, 16, w, h);
  mounted.set(image, paper);
  return paper;
}

function photo(s: Stage, image: HTMLImageElement, y: number, w: number, delay: number) {
  const { p, local } = s;
  if (local <= delay) return;
  const k = spring(local - delay);
  const mounted = mount(image);
  const height = w * 0.88;
  const z = Math.max(w / image.naturalWidth, height / image.naturalHeight);
  const sw = w / z,
    sh = height / z;
  p.save();
  p.translate(360, y + height * 0.5);
  p.rotate(-0.055 + 0.36 * (1 - k) + Math.sin(local * 2) * 0.018);
  p.scale(0.82 + 0.18 * k, k);
  p.translate(-w / 2, -height);
  shadow(p, 16 + 20 * Math.abs(1 - k));
  if (mounted) {
    const factor = Math.min((w + 42) / mounted.width, (height + 70) / mounted.height);
    const pw = mounted.width * factor,
      ph = mounted.height * factor;
    p.drawImage(mounted, (w - pw) / 2, (height - ph) / 2, pw, ph);
    p.restore();
    return;
  }
  p.fillStyle = "#fffff2";
  p.fillRect(-13, -13, w + 26, height + 56);
  p.shadowColor = "transparent";
  p.drawImage(
    image,
    (image.naturalWidth - sw) / 2,
    (image.naturalHeight - sh) * 0.38,
    sw,
    sh,
    0,
    0,
    w,
    height,
  );
  p.restore();
}

type Letter = {
  face?: string;
  width?: number;
  spacing?: number;
  colour?: string;
  delay?: number;
  height?: number;
  italic?: boolean;
  raised?: boolean;
};

function label(
  s: Stage,
  value: string,
  x: number,
  y: number,
  size: number,
  {
    face = "DM Sans",
    width = 530,
    spacing = 0,
    colour = ink,
    delay = 0,
    height = size * 1.18,
    italic,
    raised,
  }: Letter = {},
) {
  const { p, local } = s;
  const age = local - delay;
  if (!value.trim() || age <= 0) return;
  const k = spring(age * 0.81);
  p.save();
  p.translate(x, y + 23 * (1 - k));
  p.globalAlpha = ease(age * 4);
  p.scale(0.86 + 0.14 * k, 0.76 + 0.24 * k);
  const scripted = /[\u0600-\u0dff]/.test(value);
  const style = scripted ? "" : italic ? "italic " : face === "DM Sans" ? "700 " : "";
  p.font = style + size + 'px "Wedding Scripts", "' + face + '", serif';
  p.letterSpacing = (scripted ? 0 : spacing) + "px";
  p.textAlign = "center";
  p.textBaseline = "alphabetic";
  p.direction = /[\u0600-\u08ff]/.test(value) ? "rtl" : "ltr";
  const lines = value
    .trim()
    .split(/\s*\n\s*/)
    .filter(Boolean);
  const m = lines.map((line) => p.measureText(line)).sort((a, b) => b.width - a.width)[0];
  const lineHeight = size * 1.14;
  const w = Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 1);
  const h =
    (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || size) +
    (lines.length - 1) * lineHeight;
  const fit = Math.min(1, width / w, height / h);
  const cy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 || size * 0.31;
  const cx = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2 || 0;
  p.scale(fit, fit);
  // A fine foil relief on the display type. Keep joins of non-Latin scripts intact.
  if (raised && !scripted && lines.length === 1) {
    p.lineJoin = "round";
    p.strokeStyle = colour === ivory ? "#71391a" : "#ffedb5";
    p.lineWidth = size * 0.022;
    p.strokeText(value, cx, cy + size * 0.012);
    p.strokeStyle = colour;
    p.lineWidth = size * 0.006;
    p.strokeText(value, cx, cy);
  }
  p.fillStyle = colour;
  // A pair of expanding gold hairlines is measured from the actual ink.
  if (spacing > 0 && lines.length === 1) {
    const a = (w * fit) / 2 + 17,
      b = Math.min(a + 68, width / 2 + 9);
    if (b > a + 14) {
      p.save();
      p.scale(1 / fit, 1 / fit);
      p.fillStyle = colour === ink || colour === jade ? gold : colour;
      const l = (b - a) * ease((age - 0.09) * 3.1);
      for (const sign of [-1, 1]) {
        p.save();
        p.scale(sign, 1);
        p.fillRect(a, -0.8, l, 1.6);
        p.translate(a + l, 0);
        p.rotate(pi * 0.25);
        p.fillRect(-3, -3, 6, 6);
        p.restore();
      }
      p.restore();
    }
  }
  lines.forEach((line, row) =>
    p.fillText(line, cx, cy + (row - (lines.length - 1) / 2) * lineHeight),
  );
  p.restore();
}

type SetName = "palace" | "garden" | "night" | "wedding" | "city";
function lettering(s: Stage, set: SetName, postal: boolean) {
  if (!s.collage) return;
  const { scene, title, initials } = s.collage;
  const { details: d, photos = [] } = scene;
  const event = d.events.find((e) => e.id === 0) ?? d.events[0];
  const date = event?.date.toUpperCase() || "";
  const night = set === "night",
    city = set === "city",
    garden = set === "garden";
  const display = night ? ivory : scene.ink || (city ? jade : ruby);
  const text = night ? "#ffe1a0" : city ? jade : ink;
  const face = {
    Original: postal ? "Bodoni Moda" : "Invitation Roman",
    Classic: "Invitation Roman",
    Script: "Alex Brush",
    Modern: "DM Sans",
  }[scene.font ?? "Original"];
  const main = { face, raised: true, colour: display };
  const small = { colour: text, spacing: 3.2 };
  if (s.kind === "cover") {
    label(s, title.toUpperCase(), 360, postal ? 108 : 143, 23, {
      ...small,
      delay: 0.24,
      width: postal ? 355 : 287,
    });
    label(s, d.first, postal ? 337 : 326, postal ? 211 : 268, postal ? 149 : 190, {
      ...main,
      width: postal ? 372 : 396,
      height: 133,
      delay: 0.34,
    });
    if (d.first && d.second)
      label(s, "&", postal ? 200 : 193, postal ? 347 : 421, 112, {
        face: "Alex Brush",
        colour: city ? ruby : gold,
        raised: true,
        width: 85,
        delay: 0.55,
      });
    label(s, d.second, 422, postal ? 351 : 425, postal ? 145 : 183, {
      ...main,
      width: postal ? 334 : 350,
      height: 133,
      delay: 0.68,
      italic: face === "Invitation Roman",
    });
    label(s, date, 360, postal ? 491 : 553, 29, {
      ...small,
      spacing: 2.7,
      width: postal ? 428 : 490,
      delay: 1.05,
    });
  } else if (s.kind === "event") {
    const ev = d.events[s.index - s.timing.eventsStart];
    const script = !scene.font || scene.font === "Original";
    const y = garden ? 248 : night ? 207 : 226;
    label(s, ev.event, 360, y, 161, {
      ...main,
      face: script ? "Alex Brush" : face,
      width: night ? 437 : garden ? 491 : 454,
      height: 156,
      delay: 0.17,
    });
    label(s, ev.date, 360, y + 143, 48, {
      face: "Invitation Roman",
      colour: night ? ivory : ink,
      width: 500,
      delay: 0.39,
    });
    label(s, ev.time, 360, y + 206, 27, { ...small, spacing: 2.3, delay: 0.52 });
    label(s, ev.venue, 360, y + 281, 44, {
      face: "Cormorant Garamond",
      colour: night ? ivory : ink,
      width: 492,
      height: 74,
      delay: 0.72,
    });
  } else if (s.kind === "family") {
    label(s, d.first, 360, 209, 107, { ...main, delay: 0.14, width: 400 });
    label(s, d.firstFamily, 360, 304, 36, { colour: text, delay: 0.29, width: 520 });
    label(s, d.second, 360, 411, 107, { ...main, delay: 0.45 });
    label(s, d.secondFamily, 360, 508, 36, { colour: text, delay: 0.56 });
  } else {
    const last = s.kind === "closing",
      compact = !!photos.length;
    const signature = [d.first, d.second].filter(Boolean).join(" & ");
    if (!compact)
      label(s, initials, 360, city ? 109 : 140, 57, {
        face: "Bodoni Moda",
        colour: city ? ruby : gold,
        spacing: 3,
        delay: 0.15,
      });
    const y = compact ? 235 : city ? 241 : 276;
    const w = city ? 429 : 483;
    if (signature.length > 25 && d.first && d.second) {
      label(s, d.first, 360, y - 39, 79, { ...main, width: w, delay: 0.21 });
      label(s, "& " + d.second, 360, y + 39, 79, { ...main, width: w, delay: 0.32 });
    } else label(s, signature, 360, y, 123, { ...main, width: w, delay: 0.2 });
    label(s, d.message, 360, y + 122, 49, {
      face: "Invitation Roman",
      italic: true,
      width: 483,
      colour: text,
      height: 77,
      delay: 0.5,
    });
    if (last && !compact) label(s, date, 360, y + 216, 27, { ...small, width: 457, delay: 0.78 });
    if (last && d.rsvp)
      label(s, d.rsvp, 360, compact ? 439 : y + 280, 31, { colour: text, delay: 0.94, width: 456 });
  }
}
// Each plane has its own pivot and rate of motion. The illustration stays
// rigid while its bottom edge lifts, rebounds, then settles into the scene.
function bloom(
  s: Stage,
  layer: PopLayer,
  x: number,
  y: number,
  width: number,
  angle: number,
  delay: number,
  flip = false,
) {
  const { p, local } = s,
    age = local - delay;
  if (age <= 0) return;
  const k = spring(age * 0.86);
  const drift = Math.sin(age * 2.1 + x);
  p.save();
  p.translate(x, y + width * 0.35);
  p.rotate(angle + 0.034 * drift + 0.34 * (1 - k) * (flip ? -1 : 1));
  p.scale(k, k);
  shadow(p, Math.min(width * 0.036, 10));
  s.layer(layer, 0, -width * 0.35, width, 0, flip);
  p.restore();
}

function lamp(s: Stage, x: number, width: number, y: number, delay: number) {
  const { p, local } = s;
  const age = local - delay;
  if (age <= 0) return;
  const drop = spring(age * 0.75);
  p.save();
  p.translate(x, 0);
  p.rotate(Math.sin(3.12 * age + x) * (0.055 + 0.15 * Math.exp(-3 * age)));
  const cy = y - (1 - drop) * (y + width * 1.55);
  p.strokeStyle = "#d6a450";
  p.lineWidth = 2;
  p.beginPath();
  p.moveTo(0, 0);
  p.lineTo(0, cy);
  p.stroke();
  s.layer("popLantern", 0, cy, width);
  const glow = p.createRadialGradient(0, cy + width * 0.4, 1, 0, cy + width * 0.4, width * 1.1);
  glow.addColorStop(0, "#ffda7d80");
  glow.addColorStop(1, "#e6772200");
  p.globalCompositeOperation = "screen";
  p.globalAlpha = 0.82 + 0.1 * Math.sin(13 * local + x);
  p.fillStyle = glow;
  p.fillRect(-width * 1.2, cy - width, width * 2.4, width * 2.6);
  p.restore();
}

function scenery(s: Stage, set: SetName) {
  const { p, u, local } = s;
  const zoom = 1.04 + 0.082 * u;
  if (set === "city") {
    // Follow the scooter, with the pink city travelling more slowly behind it.
    p.save();
    p.translate(260 + 142 * u, 647);
    p.scale(1, 0.839);
    s.layer("popCity", 0, 0, 1542);
    p.restore();
  } else if (set === "night") {
    s.layer("popNight", 230 + 45 * u, 505, zoom * 956);
    lamp(s, 64, 107, 178, 0.05);
    lamp(s, 156, 61, 32, 0.17);
    lamp(s, 569, 63, 19, 0.28);
    lamp(s, 659, 113, 150, 0.13);
  } else if (set === "garden") {
    s.layer("popGarden", 365 - 18 * u, 640, 720 * zoom);
    p.save();
    shadow(p, 10);
    s.layer(
      "popToran",
      360,
      98 - 302 * (1 - spring(local * 0.83)),
      765,
      0.014 * Math.sin(4 * local),
    );
    p.restore();
  } else {
    const w = 720 * zoom,
      h = 1280 * zoom;
    s.picture((720 - w) * 0.5, (1280 - h) * 0.5, w, h);
    if (set === "wedding") {
      p.save();
      p.globalCompositeOperation = "multiply";
      p.fillStyle = "#ffcecf";
      p.fillRect(0, 0, 720, 1280);
      p.restore();
    }
    p.save();
    shadow(p, 13);
    p.translate(360, -7 - 215 * (1 - ease(local * 2.4)));
    // Extend just the straight columns so the scallops keep their proportions.
    const arch = 765 + 16 * u;
    const split = arch * 0.68;
    for (const lower of [false, true]) {
      p.save();
      p.beginPath();
      p.rect(-400, lower ? split : 0, 800, lower ? 750 : split + 0.5);
      p.clip();
      if (lower) {
        p.translate(0, split);
        p.scale(1, 2.9);
        p.translate(0, -split);
      }
      s.layer("popArch", 0, arch / 2, arch);
      p.restore();
    }
    p.restore();
  }
  if (set !== "garden" && set !== "city") {
    p.save();
    const width = 913 + 17 * u;
    p.translate(360, 1165 + 328 * (1 - ease((local - 0.11) * 2.6)));
    shadow(p, 14);
    s.layer("popTerrace", 0, 0, width);
    if (set === "night") {
      const light = p.createLinearGradient(0, -100, 0, 110);
      light.addColorStop(0, "#19154300");
      light.addColorStop(1, "#240e4b6b");
      p.fillStyle = light;
      p.fillRect(-360, -100, 720, 225);
    }
    p.restore();
  }
}

const figures = {
  palace: ["popJoy", 574, 1],
  garden: ["popHaldi", 734, 724 / 968],
  night: ["popSangeet", 709, 738 / 968],
  wedding: ["popVows", 479, 1095 / 880],
  city: ["popRide", 565, 1],
} as const;
function couple(s: Stage, set: SetName, upload?: HTMLImageElement) {
  const { p, local, u } = s;
  if (upload) {
    photo(s, upload, 862, 557, 0.46);
    return;
  }
  const ceremony = set === "night" && s.timing.venueAt(s.index) !== "sangeet";
  const [name, width, ratio] = figures[ceremony ? "wedding" : set];
  const age = local - (set === "city" ? 0.26 : 0.54);
  if (age <= 0) return;
  const k = spring(age * 0.76);
  const fold = 1 - k,
    pitch = fold * pi * 0.49;
  const ride = set === "city",
    dance = set === "garden";
  const swell = 1 + 0.033 * u;
  const drift = Math.sin(2.43 * age);
  const beat = Math.max(0, Math.sin(age * 2 * pi)) ** 2;
  const step = dance ? beat * 18 : 0;
  const road = ride ? Math.sin(age * 11) * 3 : 0;
  const x = ride ? 437 - 146 * u + 600 * (1 - ease(age / 0.98)) : 360 + (dance ? 17 : 8) * drift;
  const floor = ride ? 1172 : dance ? 1182 : 1192;
  const tilt = ride
    ? 0.007 * Math.cos(age * 11)
    : dance
      ? 0.032 * drift
      : set === "night"
        ? -0.028 * Math.cos(2 * age)
        : 0.012 * drift;
  // Keep the contact shadow on the floor while the paper hinge pivots.
  p.save();
  p.translate(x, floor - 15);
  p.scale(1, 0.107);
  const radius = width * (dance ? 0.33 : 0.44);
  const shade = p.createRadialGradient(0, 0, 0, 0, 0, radius);
  shade.addColorStop(0, "#2f0a0ac4");
  shade.addColorStop(1, "#4b1c1000");
  p.globalAlpha = unit(k) * (1 - step / 33);
  p.fillStyle = shade;
  p.fillRect(-radius, -radius, radius * 2, radius * 2);
  p.restore();
  p.save();
  p.translate(x, floor - step + road);
  p.rotate(tilt + (ride ? 0.08 : -0.107) * fold);
  const scale = swell * (1 - 0.21 * fold);
  p.transform(scale, 0, 0.13 * Math.sin(pitch), Math.cos(pitch) * scale, 0, 0);
  shadow(p, 9 + 26 * Math.abs(fold) + step * 0.32);
  s.layer(name, 0, -width * ratio * 0.5, width);
  p.restore();
}

// A few loose petals cross the focal plane. Leave a quiet column for type.
function confetti(s: Stage, set: SetName) {
  const { p, local } = s;
  const night = set === "night",
    city = set === "city";
  p.save();
  for (let i = 1; i <= (night ? 124 : 48); i++) {
    const phase = i * 7.4 + local * 3.32;
    const v = (i * 0.618 + local * (night ? -0.087 : 0.14 + 0.035 * (i % 4)) + 4) % 1;
    const y = night ? 1080 * v : 1410 * v - 51;
    const x =
      ((909 + i * 111.37 + (city ? 140 : 14) * local + 48 * Math.sin(i * 4 + v * 10)) % 852) - 66;
    if (y > (night ? 128 : 62) && y < 574 && Math.abs(x - 360) < (night ? 222 : 253)) continue;
    if (y >= 574 && y < 1040 && Math.abs(x - 360) < 158) continue;
    p.save();
    p.translate(x, y);
    if (night) {
      const light = 0.5 + 0.48 * Math.sin(phase);
      const r = (i % 6 === 0 ? 9 : 3) * light;
      p.globalAlpha = light;
      p.fillStyle = i % 2 ? ivory : "#ffc557";
      p.beginPath();
      if (i % 6 === 0) {
        p.moveTo(0, -r * 1.6);
        for (let j = 0; j < 4; j++) {
          p.quadraticCurveTo(0, 0, r * 1.6, 0);
          p.rotate(pi / 2);
        }
      } else p.arc(0, 0, r, 0, pi * 2);
      p.fill();
    } else {
      p.rotate(phase * 0.67);
      const r = 0.52 + 0.17 * (i % 5);
      p.scale(r * Math.cos(phase), r);
      p.beginPath();
      p.moveTo(0, 10);
      p.bezierCurveTo(-17, -1, -7, -14, 1, -9);
      p.bezierCurveTo(11, -11, 11, 1, 0, 10);
      p.fillStyle =
        set === "garden" ? (i % 2 ? "#ed5807" : "#fff4ad") : i % 2 ? "#d42352" : "#fa8796";
      p.fill();
    }
    p.restore();
  }
  p.restore();
}

function wings(s: Stage, set: SetName) {
  const { local: t } = s;
  const drift = 10 * Math.sin(1.65 * t);
  if (set === "garden") {
    for (let i = 0; i < 4; i++) {
      const w = 193 + i * 29;
      for (const right of [false, true]) {
        const x = 33 + i * 18 + drift * 0.5;
        bloom(
          s,
          "popGold",
          right ? 720 - x : x,
          798 + 146 * i,
          w,
          right ? 0.24 : -0.24,
          0.37 + i * 0.18 + (right ? 0.08 : 0),
          !right,
        );
      }
    }
  } else if (set === "city") {
    for (const side of [0, 1]) {
      bloom(
        s,
        "popPink",
        side * 726 + drift,
        1237,
        271,
        side ? -0.28 : 0.28,
        0.43 + side * 0.29,
        !!side,
      );
      bloom(s, "popLotus", side * 522 + 99 + drift, 1328, 210, 0.13, 1 + side * 0.12, !!side);
    }
  } else {
    if (set !== "night") {
      bloom(s, "popMor", 32 + drift, 1055, 255, -0.03, 0.72);
      if (set === "wedding") bloom(s, "popMor", 675 + drift, 1037, 259, 0.02, 0.8, true);
    }
    bloom(s, "popPink", 26 - drift, 1252, 295, -0.09, 1.04);
    bloom(s, "popLotus", 659 + drift, 1236, 296, 0.15, 0.91, true);
    bloom(s, "popPink", 702 - drift, 1262, 220, -0.42, 1.23, true);
    bloom(s, "popLotus", 156 + drift, 1332, 234, -0.2, 1.34);
  }
}
// A rigid pair of doors, projected in narrow strips so the inside edges
// approach the camera as they open. No prior frame is needed after a seek.
function doors(s: Stage, open: number) {
  const { p } = s;
  const image = s.collage?.scene.art.layers?.popDoors;
  if (!image || open >= 1) return;
  if (open <= 0) {
    s.layer("popDoors", 360, 640, 722);
    return;
  }
  const theta = (smooth(open) * pi) / 2;
  const cos = Math.cos(theta),
    sin = Math.sin(theta);
  const half = image.naturalWidth / 2,
    h = image.naturalHeight;
  const strips = 36;
  function project(u: number) {
    const scale = 1 / (1 - 0.29 * sin * u);
    return { x: 360 * u * cos * scale, h: 1284 * scale };
  }
  const edge = project(1).x;
  for (const right of [false, true]) {
    p.save();
    p.translate(right ? 720 : 0, 640);
    if (right) p.scale(-1, 1);
    const shade = p.createLinearGradient(edge, 0, edge + 67, 0);
    shade.addColorStop(0, "#27051077");
    shade.addColorStop(1, "#28121b00");
    p.fillStyle = shade;
    p.fillRect(edge, -640, 68, 1280);
    if (right) {
      p.translate(edge, 0);
      p.scale(-1, 1);
    }
    for (let i = 0; i < strips; i++) {
      const a = project(i / strips),
        b = project((i + 1) / strips);
      const y = (a.h + b.h) / 2;
      const x = right ? edge - b.x : a.x;
      const sx = right ? 2 * half - ((i + 1) * half) / strips : (i * half) / strips;
      p.drawImage(image, sx, 0, half / strips, h, x, -y / 2, b.x - a.x + 0.65, y);
    }
    p.globalAlpha = 0.25 * sin;
    p.fillStyle = "#3e1118";
    p.fillRect(0, -640, edge, 1280);
    p.restore();
  }
}

function transition(s: Stage, index: number, phase: number, postal: boolean) {
  if (Math.abs(phase) >= 1) return;
  if ((postal && index === 1) || (!postal && index === 3)) {
    doors(s, Math.abs(phase));
    return;
  }
  const { p } = s;
  const layer = index === 1 ? "popGold" : index === 2 ? "popPink" : "popLotus";
  const y = 640 - phase * 1970;
  p.save();
  p.translate(360, y);
  p.rotate(0.142);
  // The opaque leaf under the blossoms covers the actual scene cut.
  p.fillStyle = index === 1 ? "#e79216" : index === 2 ? "#a3154a" : "#123f38";
  p.fillRect(-615, -750, 1230, 1500);
  for (let j = -2; j <= 2; j++) {
    for (let i = -1; i <= 1; i++) {
      const x = i * 425 + (j % 2) * 128;
      const dy = j * 386;
      if (y + dy < -530 || y + dy > 1810) continue;
      s.layer(layer, x, dy, 746, (i + j) * 1.7 + phase * 0.55, i === 0);
    }
  }
  p.restore();
}

function stageCollage(s: Stage, postal: boolean) {
  const { index, kind, timing, local } = s;
  const photos = s.collage?.scene.photos ?? [];
  const closing = kind === "closing" || kind === "photo";
  const photoIndex = closing ? index - timing.photosStart : index;
  const upload = photos.length ? photos[photoIndex % photos.length] : undefined;
  const venue = kind === "event" ? timing.venueAt(index) : null;
  const set: SetName =
    venue === "haldi"
      ? "garden"
      : venue === "sangeet"
        ? "night"
        : kind === "event"
          ? postal
            ? "night"
            : "wedding"
          : (postal ? kind === "cover" : closing)
            ? "city"
            : "palace";
  scenery(s, set);
  couple(s, set, upload);
  wings(s, set);
  confetti(s, set);
  lettering(s, set, postal);
  if (index === 0 && !postal && local < 0.73) doors(s, (local - 0.1) / 0.63);
  if (index > 0 && local < 0.42) transition(s, index, local / 0.42, postal);
  if (s.exit > 0 && s.u > 0) transition(s, index + 1, (local - local / s.u) / 0.42, postal);
}
export function shaadiPop(s: Stage) {
  stageCollage(s, false);
}
export function scooterPost(s: Stage) {
  stageCollage(s, true);
}
