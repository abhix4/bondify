import { accents } from "./accents";
import type { Film, Stage } from "./stage";
import type { Emblem } from "../traditions/types";
import { directions } from "../traditions";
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

function petals(p: Pen, t: number, stock: Stock) {
  for (let i = 0; i < 20; i++) {
    const phase = i * 2.4;
    const f = (i * 0.618 + t * (0.12 + 0.035 * cos(phase))) % 1;
    const x = (i % 2 ? 1 : -1) * (226 + ((i * 47) % 146)) + 34 * sin(phase + f * 9);
    p.save();
    p.translate(360 + x, 1340 * f - 26);
    if (f < 0.47) p.globalAlpha = Math.min(1, Math.max(0, (Math.abs(x) - 248) / 48));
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

function direct(id: string, d: Direction, emblem: Emblem): Film {
  return (s) => {
    const { p, kind, index, u, enter, exit, t } = s;
    const { travel, stock, layout } = d;
    const glide = cos(PI * u) * (index % 2 ? 1 : -1);
    // The wide Pithi painting places a face close to its upper edge.
    const inset = s.timing.paintingAt(index) === "haldi" ? 38 : 0;
    const side = 807 - inset + travel * 0.6 * glide + 24 * (1 - enter + exit);
    const x = (720 - side) / 2 + travel * glide;
    const y = 496 + inset + 5 * sin(PI * u);
    p.save();
    p.fillStyle = stock.paper;
    p.fillRect(0, 0, 720, 1280);
    s.venue(x, y, side, side);
    accents(s, id, x, y, side);
    s.sky?.(-travel * 0.5 * glide);
    petals(p, t, stock);
    const cover = kind === "cover";
    const end = kind === "closing" || kind === "photo";
    // Leave the centre of an ornate arch or a hanging garland clear.
    if (
      !end &&
      !["pushpanjali-night", "pinkbagh", "raj-bagh"].includes(d.canopy) &&
      id !== "gond"
    ) {
      p.save();
      p.translate(360, 64);
      const size = 0.53 + 0.07 * enter;
      p.scale(size, size);
      emblem(p, t, stock);
      p.restore();
    }
    s.text(360, end ? 315 : cover ? 324 : 318, end ? 0.96 : 0.94, {
      layout: cover && d.type.name === "book" ? "script" : layout,
      ink: stock.ink,
      gold: stock.gold,
    });
    p.restore();
    change(s, stock);
  };
}
export const ceremonies: Record<string, Film> = Object.fromEntries(
  Object.entries(directions).map(([id, d]) => [id, direct(id, d, emblems[id])]),
);
