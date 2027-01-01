import { bead, thread } from "../stationery";
import type { Film, Stage } from "./stage";

type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const { cos, sin, PI } = Math;
const turn = PI * 2;
const gilt = "#f6c67e",
  light = "#fff6cf",
  brass = "#b7824c";

function smooth(v: number) {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
}

function halo(p: Pen, x: number, y: number, r: number, color: string) {
  const g = p.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  p.fillStyle = g;
  p.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function metal(p: Pen, r: number) {
  const g = p.createLinearGradient(-r, -r * 0.5, r, r * 0.5);
  [brass, "#f5bd66", light, "#e9ac57", "#ffdd94", light, brass].forEach((c, i) =>
    g.addColorStop(i / 6, c),
  );
  return g;
}

function ring(p: Pen, r: number, ink: Paint, width = 1.3) {
  p.beginPath();
  p.arc(0, 0, r, 0, turn);
  p.strokeStyle = ink;
  p.lineWidth = width;
  p.stroke();
}

// Alternating polished and shadowed faces give each compass point a raised ridge.
function compass(p: Pen, x: number, y: number, r: number) {
  halo(p, x, y, 1.3 * r, "#ffbf5470");
  p.save();
  p.translate(x, y);
  for (let i = 0; i < 8; i++) {
    const size = r * (i % 2 ? 0.47 : i % 4 ? 0.72 : 1);
    for (const d of [-1, 1]) {
      p.beginPath();
      p.moveTo(0, 0);
      p.lineTo(r * 0.135 * d, -r * 0.18);
      p.lineTo(0, -size);
      p.fillStyle = d < 0 ? light : gilt;
      p.fill();
    }
    p.rotate(PI / 4);
  }
  bead(p, 0, 0, r * 0.16, "#fffde6");
  p.restore();
}

// A fixed seed keeps the stippling in register when scrubbing through the film.
function dots() {
  let n = 4387;
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
}

let sky: HTMLCanvasElement | undefined;
function night(p: Pen, t: number) {
  p.fillStyle = "#07132b";
  p.fillRect(0, 0, 720, 1280);
  const doc = p.canvas.ownerDocument;
  if (!doc) return;
  if (!sky) {
    sky = doc.createElement("canvas");
    sky.width = 800;
    sky.height = 1360;
    const q = sky.getContext("2d")!;
    const random = dots();
    // Two slow bands of dust run diagonally around the dark space set aside for type.
    for (const side of [-1, 1]) {
      const y = 680 + 490 * side;
      halo(q, 400, y, 620, "#164a71");
      for (let i = 0; i < 400; i++) {
        const x = random() * 800;
        const h = y + side * ((x - 400) * 0.75 + (random() + random() - 1) * 210);
        halo(q, x, h, 15 + random() * 170, i % 3 ? "#00aacc0c" : "#7377bd1a");
      }
    }
    for (let i = 0; i < 52000; i++) {
      const x = random() * 800,
        y = random() * 1360;
      const edge = smooth((Math.hypot(x - 400, y - 680) - 195) / 225);
      q.fillStyle = i % 2 ? "#ffe0ab" : "#ffffff";
      q.globalAlpha = random() * (i % 21 ? 0.12 : 0.91) * (0.12 + 0.88 * edge);
      const size = i % 21 ? 1.2 : 0.5 + random() * 2;
      q.fillRect(x, y, size, size);
    }
  }
  p.drawImage(sky, -40 + 28 * sin(0.14 * t), -40 + 37 * cos(0.15 * t));
}

function dial(p: Pen, angle: number) {
  const gold = metal(p, 153);
  ring(p, 143, gold, 2);
  ring(p, 164, gold);
  ring(p, 169, gold, 2.5);
  ring(p, 200, "#deb87288");
  p.save();
  p.rotate(angle);
  for (const d of [-1, 1]) {
    const x = 200 * d;
    compass(p, x, 0, 18);
  }
  p.strokeStyle = gold;
  p.lineWidth = 1.6;
  p.beginPath();
  for (let i = 0; i < 180; i++) {
    p.rotate(turn / 180);
    p.moveTo(0, 163);
    p.lineTo(0, i % 15 === 0 ? 144 : i % 5 === 0 ? 149 : 156);
  }
  p.stroke();
  for (let i = 0; i < 12; i++) {
    p.rotate(PI / 6);
    p.beginPath();
    p.moveTo(-12, 169);
    p.lineTo(0, 193);
    p.lineTo(12, 169);
    p.fillStyle = gold;
    p.fill();
    bead(p, 0, 176, 3.5, "#121f3c");
    for (let j = 1; j < 7; j++) {
      const a = (j * PI) / 42;
      bead(p, 181 * sin(a), 181 * cos(a), 1.8, gilt);
    }
  }
  p.restore();
}

function moon(p: Pen, t: number) {
  const r = 126;
  const leaf = metal(p, r);
  halo(p, -40, 38, 160, "#ffc96877");
  const g = p.createRadialGradient(23, -32, 0, 0, 0, r);
  g.addColorStop(0, "#09213c");
  g.addColorStop(0.76, "#073157");
  g.addColorStop(1, "#39809c");
  bead(p, 0, 0, r, g);
  ring(p, r, leaf, 2.7);
  p.save();
  p.rotate(-0.63 + 0.1 * sin(t * 0.6));
  // The two circles meet exactly at the horns, even as the crescent widens.
  const offset = 65 + 7 * sin(t * 0.45);
  const shadow = r * 0.92;
  const x = (r * r - shadow * shadow + offset * offset) / (2 * offset);
  const a = Math.acos(x / r),
    b = Math.acos((x - offset) / shadow);
  p.beginPath();
  p.arc(0, 0, r, a, turn - a);
  p.arc(offset, 0, shadow, -b, b, true);
  p.fillStyle = leaf;
  p.fill();
  p.clip();
  const random = dots();
  for (let i = 0; i < 950; i++) {
    const x = r * (1.5 * random() - 1),
      y = r * (2 * random() - 1);
    p.fillStyle = i % 3 ? "#7745013a" : "#ffffdd85";
    p.fillRect(x, y, 1 + random() * 3, 1 + random() * 2);
  }
  p.restore();
  compass(p, 22, -20, 58 + 5 * sin(t * 1.7));
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4 + 0.15 * sin(t * 0.7);
    const radius = 66 + 31 * sin(i * 23) ** 2;
    if (cos(i * 2.4 + 0.63) > 0) bead(p, radius * cos(a), radius * sin(a), 1.9, light);
  }
}

// Fine suspension wires and drops anchor the instrument to the edges of the frame.
function pendants(p: Pen, t: number) {
  for (const side of [-1, 1]) {
    p.save();
    p.translate(360, 0);
    p.scale(side, 1);
    for (let i = 0; i < 3; i++) {
      p.beginPath();
      p.arc(0, -400, 468 + 26 * i, 0, PI / 2);
      p.strokeStyle = "#ffcf8470";
      p.lineWidth = 1.5;
      p.stroke();
      const x = 234 + i * 46;
      const y = 128 + i * 111 + 12 * cos(i + t * 0.77);
      thread(p, x, 0, x, y, "#fbcb79b0", 1.4);
      bead(p, x, y - 38, 4, gilt);
      bead(p, x, y - 50, 2, light);
      compass(p, x, y, i === 1 ? 28 : 18);
      bead(p, x, y + 36, 2.4, gilt);
    }
    p.restore();
  }
}

// Gilt contour lines in the foreground turn the lower sky into a rolling sea.
function waves(p: Pen, t: number) {
  for (let layer = 0; layer < 4; layer++) {
    const y = 1050 + layer * 65;
    const phase = sin(t * 0.58 + layer) * 43;
    const d = layer % 2 ? 1 : -1;
    p.save();
    p.translate(360, y);
    p.scale(d, 1);
    const gold = metal(p, 330);
    const fill = p.createLinearGradient(0, -80, 0, 240);
    fill.addColorStop(0, ["#2a7298", "#185a82", "#183c60", "#0b2644"][layer]);
    fill.addColorStop(1, "#041129");
    for (let i = 0; i < 11; i++) {
      p.beginPath();
      p.moveTo(-372, -107 + i * 21);
      p.bezierCurveTo(-150 + phase, -117 + i * 6, -144 + phase, 188 + i * 8, 372, 17 + i * 4);
      if (!i) {
        p.strokeStyle = gold;
        p.lineWidth = 4;
        p.stroke();
        p.lineTo(372, 325);
        p.lineTo(-372, 325);
        p.fillStyle = fill;
        p.fill();
      } else {
        p.strokeStyle = i === 1 ? gold : "#ffe79650";
        p.lineWidth = i === 1 ? 2 : 1;
        p.stroke();
      }
    }
    p.restore();
  }
}

// Haldi opens at sunrise. The corona turns against the graduated rim.
function sun(p: Pen, t: number) {
  halo(p, 0, 0, 314, "#ff813ac9");
  const gold = metal(p, 117);
  p.save();
  p.rotate(0.11 * t);
  p.fillStyle = gold;
  p.beginPath();
  for (let i = 0; i < 48; i++) {
    p.rotate(turn / 48);
    p.moveTo(-5, 83);
    p.lineTo(0, i % 2 ? 121 : 139);
    p.lineTo(5, 83);
  }
  p.fill();
  p.restore();
  const solar = p.createLinearGradient(0, -84, 0, 84);
  solar.addColorStop(0, light);
  solar.addColorStop(0.65, "#ffb633");
  solar.addColorStop(1, "#d8662a");
  bead(p, 0, 0, 83, solar);
  ring(p, 84, light, 2.4);
  for (let i = 0; i < 9; i++) {
    const y = i * 8;
    const x = Math.sqrt(83 ** 2 - y ** 2);
    thread(p, -x, y, x, y, "#fff7df8a", 1 + i * 0.44);
  }
}

function duet(p: Pen, t: number) {
  halo(p, 0, 0, 176, "#894fcfad");
  for (const d of [-1, 1]) {
    p.save();
    p.rotate(d * 0.66 + 0.2 * t);
    p.beginPath();
    p.ellipse(0, 0, 128, 58, 0, 0, turn);
    p.strokeStyle = metal(p, 98);
    p.lineWidth = 2.3;
    p.stroke();
    const phase = 1.22 * t + (d * PI) / 2;
    for (let i = 1; i <= 16; i++) {
      const a = phase - i / 13;
      bead(p, 128 * cos(a), 58 * sin(a), 3.3 - 0.17 * i, light);
    }
    compass(p, 128 * cos(phase), 58 * sin(phase), 33);
    p.restore();
  }
  compass(p, 0, 0, 32 + 9 * cos(3 * t));
}

// Bring the engraved bands together and redraw just the upper crossing.
function vows(p: Pen, local: number) {
  const separation = 39 + 27 * (1 - smooth((local - 0.5) / 2.2));
  const gold = metal(p, 71);
  for (const [i, side] of [-1, 1, -1].entries()) {
    p.save();
    p.translate(side * separation, 0);
    if (i === 2) {
      p.beginPath();
      p.rect(-85, -85, 170, 85);
      p.clip();
    }
    ring(p, 61, "#12233e", 22);
    ring(p, 61, gold, 15);
    ring(p, 64, light, 1.4);
    ring(p, 57, "#9b5726", 1.4);
    p.restore();
  }
  compass(p, 0, -73, 24 + 16 * smooth(local / 2.8));
}

function face(s: Stage, cover: boolean) {
  const { p, t, kind, celebration } = s;
  if (cover) moon(p, t);
  else if (kind === "event" && s.manualArtwork) {
    p.save();
    p.beginPath();
    p.arc(0, 0, 142, 0, turn);
    p.clip();
    s.venue(-143, -143, 286, 286, 0.5, 0.87);
    p.restore();
  } else if (celebration === "haldi") sun(p, t);
  else if (celebration === "sangeet" || kind === "family") duet(p, t);
  else vows(p, s.local);
}

export const astralVows: Film = (s) => {
  const { p, t, kind } = s;
  const cover =
    kind === "cover" ||
    kind === "photo" ||
    kind === "closing" ||
    (s.manualArtwork && !s.timing.venueAt(s.index));
  const low = kind === "event" && !cover && s.celebration !== "sangeet";
  const size = low ? 1.36 : 1;
  const y = low ? 958 + 64 * (1 - smooth(s.local / 3.2)) : 223;
  // Both sides of every cut resolve to the same central compass. The sky never resets.
  const crossing = Math.max(1 - s.enter, s.exit);
  // Contract the dial in place while the words fade, then cross the lettering area.
  const visible = 1 - smooth((crossing - 0.34) / 0.36);
  const travel = smooth((crossing - 0.51) / 0.49);
  const z = size + (0.62 - size) * crossing;
  night(p, t);
  if (low) {
    p.save();
    p.globalAlpha *= visible;
    halo(p, 360, 345, 475, "#08142f99");
    compass(p, 360, 94, 42 + 6 * sin(t));
    p.restore();
  }
  pendants(p, t);
  p.save();
  p.translate(360, y + (640 - y) * travel);
  p.scale(z, z);
  halo(p, 0, 0, 235, "#08162fcc");
  dial(p, -0.12 * t + crossing * 0.55);
  p.save();
  p.globalAlpha *= 1 - crossing;
  face(s, !!cover);
  p.restore();
  if (crossing > 0) {
    p.globalAlpha *= crossing;
    compass(p, 0, 0, 96);
  }
  p.restore();
  waves(p, t);
  p.save();
  p.globalAlpha *= visible;
  s.text(360, low ? 421 : 704, low ? 1 : 1.05, {
    layout: "press",
    ink: "#fff4de",
    gold: gilt,
    advance: 0.45,
    largeTime: true,
  });
  p.restore();
};
