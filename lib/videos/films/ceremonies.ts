import { accents } from "./accents";
import type { Film, Stage } from "./stage";
import type { Emblem } from "../traditions/types";
import { directions, type Mount } from "../traditions";
import { central } from "./central";
import { east } from "./east";
import { hills } from "./hills";
import { north } from "./north";
import { south } from "./south";
import { west } from "./west";

const emblems: Record<string, Emblem> = {
  ...central,
  ...east,
  ...hills,
  ...north,
  ...south,
  ...west,
};
type Pen = CanvasRenderingContext2D;
type Direction = (typeof directions)[string];
type Stock = Direction["stock"];
const { PI, sin, cos } = Math;
const turn = 2 * PI;

// Work from the outer edge of the painting towards the lettering. Only the
// mat is reflected on alternate pages, never the people or their surroundings.
function aperture(p: Pen, mount: Mount) {
  p.beginPath();
  p.moveTo(-370, -4);
  p.lineTo(-370, 540);
  switch (mount) {
    case "arch":
      p.bezierCurveTo(-305, 677, -103, 609, 0, 706);
      p.bezierCurveTo(103, 609, 305, 677, 370, 540);
      break;
    case "scallop":
      p.quadraticCurveTo(-352, 619, -266, 603);
      p.quadraticCurveTo(-230, 682, -135, 655);
      p.quadraticCurveTo(0, 750, 135, 655);
      p.quadraticCurveTo(230, 682, 266, 603);
      p.quadraticCurveTo(352, 619, 370, 540);
      break;
    case "cameo":
      p.lineTo(-370, 570);
      p.bezierCurveTo(-290, 570, -290, 675, -248, 675);
      p.lineTo(248, 675);
      p.bezierCurveTo(290, 675, 290, 570, 370, 570);
      break;
    case "folio":
      p.lineTo(-370, 605);
      p.quadraticCurveTo(-112, 639, 0, 694);
      p.quadraticCurveTo(112, 639, 370, 605);
      break;
    case "fresco":
      p.bezierCurveTo(-245, 770, 245, 565, 370, 665);
      break;
    case "oval":
      p.bezierCurveTo(-267, 749, 267, 749, 370, 540);
  }
  p.lineTo(370, -4);
  p.closePath();
}

function bead(p: Pen, x: number, y: number, r: number, color: string) {
  p.fillStyle = color;
  p.beginPath();
  p.arc(x, y, r, 0, turn);
  p.fill();
}

// Nested whorls give the blooms a folded edge at small poster sizes.
function flower(p: Pen, x: number, y: number, r: number, stock: Stock, angle: number) {
  p.save();
  p.translate(x, y);
  p.rotate(angle);
  p.scale(r / 40, r / 40);
  for (const color of [stock.accent, stock.paper, stock.gold]) {
    p.fillStyle = color;
    p.beginPath();
    for (let i = 0; i < 9; i++) {
      p.rotate(turn / 9);
      p.moveTo(0, 0);
      p.bezierCurveTo(-23, -37, -5, -40, 0, -37);
      p.bezierCurveTo(5, -40, 23, -37, 0, 0);
    }
    p.fill();
    p.rotate(PI / 9);
    p.scale(0.7, 0.7);
  }
  bead(p, 0, 0, 19, stock.ink);
  p.restore();
}

function spray(p: Pen, stock: Stock, t: number) {
  p.save();
  p.rotate(0.036 * sin(t * 1.7));
  for (const [x, y, a, l] of [
    [12, 53, 0.25, 98],
    [36, 46, 0.94, 74],
    [56, 22, 1.36, 91],
    [12, 18, 1.72, 116],
    [49, 28, 1, 96],
    [17, 64, 0.05, 128],
  ]) {
    p.save();
    p.translate(x, y);
    p.rotate(-a + 0.07 * sin(t * 1.4 + x));
    p.scale(l / 100, l / 100);
    p.fillStyle = a > 1 ? stock.gold : stock.ink;
    p.beginPath();
    p.moveTo(0, 0);
    p.quadraticCurveTo(-32, 40, 8, 100);
    p.quadraticCurveTo(28, 31, 0, 0);
    p.fill();
    p.strokeStyle = stock.paper;
    p.lineWidth = 1.5;
    p.beginPath();
    p.moveTo(0, 0);
    p.quadraticCurveTo(-4, 40, 6, 89);
    p.stroke();
    p.restore();
  }
  flower(p, 101, 25, 24, stock, t * 0.06);
  flower(p, 24, 95, 29, stock, -t * 0.08);
  flower(p, 45, 37, 51, stock, 0.2 * sin(t));
  p.restore();
}

function border(p: Pen, stock: Stock, t: number) {
  for (const side of [-1, 1]) {
    p.save();
    p.translate(side * 360, 0);
    p.scale(-side, 1);
    p.strokeStyle = stock.gold;
    p.lineWidth = 2;
    p.beginPath();
    p.moveTo(17, 690);
    p.lineTo(17, 17);
    p.lineTo(360, 17);
    p.stroke();
    p.lineWidth = 1;
    p.beginPath();
    p.moveTo(24, 690);
    p.lineTo(24, 24);
    p.lineTo(360, 24);
    p.stroke();
    // Beaded pendants swing from a fixed pin, with shorter strings leading.
    for (const [x, h] of [
      [49, 265],
      [79, 185],
      [117, 124],
    ]) {
      p.save();
      p.translate(x, 20);
      p.rotate(0.046 * sin((t * 25) / Math.sqrt(h) + side * 0.6 + x));
      p.beginPath();
      p.moveTo(0, 0);
      p.lineTo(0, h);
      p.stroke();
      for (let y = 12; y < h; y += 14) bead(p, 0, y, y % 28 === 12 ? 3 : 1.7, stock.gold);
      flower(p, 0, h, 14, stock, 0.1 * t);
      bead(p, 0, h + 20, 4, stock.accent);
      p.restore();
    }
    spray(p, stock, t + side);
    p.restore();
  }
}

function petals(p: Pen, t: number, stock: Stock) {
  for (let i = 0; i < 20; i++) {
    const phase = i * 2.4;
    const f = (i * 0.618 + t * (0.12 + 0.035 * cos(phase))) % 1;
    const x = (i % 2 ? 1 : -1) * (132 + ((i * 47) % 215)) + 34 * sin(phase + f * 9);
    p.save();
    p.translate(x, 760 * f - 26);
    p.rotate(phase + f * 7);
    const r = 0.5 + 0.35 * sin(phase);
    p.scale(r, r * cos(phase + f * 13));
    p.fillStyle = [stock.accent, "#fff2cc", stock.gold][i % 3];
    p.beginPath();
    p.moveTo(-15, 0);
    p.bezierCurveTo(0, -18, 19, -9, 13, 0);
    p.quadraticCurveTo(9, 12, -15, 0);
    p.fill();
    p.restore();
  }
}

function painting(s: Stage, d: Direction, above: boolean, id: string) {
  const { p, t, u, enter, exit, index } = s;
  const { stock, travel, mount } = d;
  const sign = above ? 1 : -1;
  p.save();
  p.translate(360, above ? 0 : 1280);
  p.scale(1, sign);
  aperture(p, mount);
  for (const [width, color] of [
    [34, stock.gold],
    [29, stock.paper],
    [12, stock.gold],
    [5, "#ffefbc"],
  ] as const) {
    p.lineWidth = width;
    p.strokeStyle = color;
    p.stroke();
  }
  p.clip();
  p.scale(1, sign);
  const glide = cos(PI * u) * (index % 2 ? 1 : -1);
  const zoom = 1 - enter + exit;
  const half = 362 + Math.abs(travel) + 14 * (1 - glide) + 38 * zoom;
  const x = travel * glide - half;
  const y = sign * 354 - half + 9 * sin(PI * u);
  s.venue(x, y, 2 * half, 2 * half);
  accents(s, id, x, y, 2 * half);
  p.translate(0, above ? 0 : -720);
  petals(p, t, stock);
  p.restore();
}
// A pierced floral roundel doubles as the watermark and the moving iris.
// Its phase depends on film time so it continues turning through the cut.
function lace(p: Pen, stock: Stock, radius: number, t: number) {
  p.save();
  p.scale(radius / 300, radius / 300);
  p.rotate(t * 0.09);
  p.strokeStyle = stock.gold;
  p.lineWidth = 1.5;
  for (const r of [145, 154, 237, 245, 297]) {
    p.beginPath();
    p.arc(0, 0, r, 0, turn);
    p.stroke();
  }
  p.beginPath();
  for (let i = 0; i < 32; i++) {
    p.rotate(turn / 32);
    p.moveTo(0, 154);
    p.bezierCurveTo(-47, 216, -12, 257, 0, 289);
    p.bezierCurveTo(12, 257, 47, 216, 0, 154);
    p.moveTo(0, 48);
    p.quadraticCurveTo(-26, 112, 0, 145);
    p.quadraticCurveTo(26, 112, 0, 48);
    p.moveTo(4, 264);
    p.arc(0, 264, 4, 0, turn);
  }
  p.stroke();
  p.restore();
}

function change(s: Stage, stock: Stock) {
  const { p, enter, exit, kind, t } = s;
  const closed = Math.max(kind === "cover" ? 0 : 1 - enter, exit);
  if (closed <= 0) return;
  p.save();
  p.translate(360, 640);
  const radius = 748 * closed;
  bead(p, 0, 0, radius, stock.paper);
  p.globalAlpha = 0.5;
  lace(p, stock, radius, t);
  lace(p, stock, radius * 0.49, -t);
  p.globalAlpha = 1;
  flower(p, 0, 0, radius * 0.19, stock, t * 0.3);
  p.restore();
}

// A final portrait in a rotating garland. The same square coordinates feed
// the illustration and its ceremony-specific animation inside the cameo.
function keepsake(s: Stage, d: Direction, id: string, emblem: Emblem) {
  const { p, t, enter, u } = s;
  const { stock, layout } = d;
  p.save();
  const wash = p.createRadialGradient(360, 780, 240, 360, 780, 940);
  wash.addColorStop(0, stock.paper);
  wash.addColorStop(1, stock.backdrop);
  p.fillStyle = wash;
  p.fillRect(0, 0, 720, 1280);
  p.translate(360, 0);
  border(p, stock, t);
  p.save();
  p.translate(0, 1280);
  p.scale(1, -1);
  border(p, stock, t);
  p.restore();
  p.save();
  p.translate(0, 873);
  p.globalAlpha = 0.12;
  lace(p, stock, 382, -t * 0.4);
  p.restore();
  p.save();
  p.translate(0, 348);
  const settle = 0.83 + 0.17 * enter;
  p.scale(settle, settle);
  p.save();
  p.rotate(s.local * 0.055);
  for (let i = 0; i < 48; i++) {
    p.rotate(turn / 48);
    p.fillStyle = i % 4 ? stock.gold : stock.accent;
    p.beginPath();
    p.moveTo(-16, 258);
    p.quadraticCurveTo(-24, 289, 0, i % 4 ? 302 : 317);
    p.quadraticCurveTo(24, 289, 16, 258);
    p.fill();
    bead(p, 0, 284, 5, stock.paper);
  }
  p.restore();
  bead(p, 0, 0, 279, stock.gold);
  bead(p, 0, 0, 275, stock.paper);
  bead(p, 0, 0, 268, stock.gold);
  bead(p, 0, 0, 264, stock.paper);
  p.clip();
  const half = 270 + 22 * (1 - u) ** 2;
  s.picture(-half, -half, 2 * half, 2 * half);
  accents(s, id, -half, -half, 2 * half);
  p.restore();
  p.translate(0, 1190);
  emblem(p, t, stock);
  p.restore();
  s.text(360, 891, 0.99, { layout, ink: stock.ink, gold: stock.gold });
}

function direct(id: string, d: Direction, emblem: Emblem): Film {
  return (s) => {
    const { p, t, kind, index, enter } = s;
    const { stock, layout, mount } = d;
    if (kind === "closing") {
      keepsake(s, d, id, emblem);
      change(s, stock);
      return;
    }
    const portraitFirst = mount === "oval" || mount === "cameo";
    const above =
      kind === "event"
        ? (index % 2 === 1) !== portraitFirst
        : kind === "family"
          ? !portraitFirst
          : portraitFirst;
    p.save();
    if (above) {
      p.translate(0, 1280);
      p.scale(1, -1);
    }
    const wash = p.createRadialGradient(360, 354, 164, 360, 354, 627);
    wash.addColorStop(0, stock.paper);
    wash.addColorStop(1, stock.backdrop);
    p.fillStyle = wash;
    p.fillRect(0, 0, 720, 1280);
    p.translate(360, 0);
    p.save();
    p.translate(0, 352);
    p.globalAlpha = 0.115;
    lace(p, stock, 346, t * 0.42);
    p.restore();
    border(p, stock, t);
    p.restore();
    painting(s, d, above, id);
    p.save();
    p.translate(360, above ? 1200 : 80);
    const size = 0.74 + 0.15 * enter;
    p.scale(size, size);
    emblem(p, t, stock);
    p.restore();
    const end = kind === "photo";
    s.text(360, above ? 940 : 340, end ? 0.84 : 0.92, {
      layout,
      ink: stock.ink,
      gold: stock.gold,
    });
    change(s, stock);
  };
}

export const ceremonies: Record<string, Film> = Object.fromEntries(
  Object.entries(directions).map(([id, d]) => [id, direct(id, d, emblems[id])]),
);
