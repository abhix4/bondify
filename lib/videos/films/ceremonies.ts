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

// Each aperture holds a square illustration, with a stationary paper frame
// drawn in the 720 × 1280 film coordinates.
function outline(p: Pen, mount: Mount) {
  p.beginPath();
  switch (mount) {
    case "arch":
      p.moveTo(-300, 300);
      p.lineTo(-300, -92);
      p.bezierCurveTo(-300, -231, -111, -231, 0, -302);
      p.bezierCurveTo(111, -231, 300, -231, 300, -92);
      p.lineTo(300, 300);
      break;
    case "oval":
      p.ellipse(0, 0, 292, 302, 0, 0, turn);
      break;
    case "scallop":
      // A row of small lobes meets a wide central arch.
      p.moveTo(-300, 295);
      p.lineTo(-300, -134);
      p.quadraticCurveTo(-303, -200, -236, -203);
      p.bezierCurveTo(-241, -265, -144, -260, -117, -257);
      p.quadraticCurveTo(0, -341, 117, -257);
      p.bezierCurveTo(144, -260, 241, -265, 236, -203);
      p.quadraticCurveTo(303, -200, 300, -134);
      p.lineTo(300, 295);
      break;
    case "cameo":
      for (let i = 0; i < 4; i++) {
        p.lineTo(233, -295);
        p.bezierCurveTo(233, -260, 260, -233, 295, -233);
        p.rotate(PI / 2);
      }
      break;
    case "fresco":
      p.moveTo(-365, -225);
      p.bezierCurveTo(-143, -324, 143, -324, 365, -225);
      p.lineTo(365, 350);
      p.lineTo(-365, 350);
      break;
    case "folio":
      p.roundRect(-298, -298, 596, 596, 9);
  }
  p.closePath();
}

function rosette(p: Pen, x: number, y: number, radius: number, t: number, stock: Stock) {
  p.save();
  p.translate(x, y);
  p.rotate(sin(t * 0.63) * 0.19);
  p.fillStyle = stock.gold;
  for (let i = 0; i < 8; i++) {
    p.rotate(PI / 4);
    p.beginPath();
    p.ellipse(0, radius * 0.62, radius * 0.16, radius * 0.4, 0, 0, turn);
    p.fill();
  }
  p.fillStyle = stock.accent;
  p.beginPath();
  p.arc(0, 0, radius * 0.29, 0, turn);
  p.fill();
  p.restore();
}

function edge(p: Pen, stock: Stock, t: number, mount: Mount) {
  p.save();
  p.strokeStyle = stock.gold;
  p.lineWidth = 1.65;
  p.strokeRect(17, 17, 686, 1246);
  p.globalAlpha = 0.63;
  p.lineWidth = 1;
  p.strokeRect(23, 23, 674, 1234);
  p.globalAlpha = 1;
  for (const x of [0, 720]) {
    for (const y of [0, 1280]) {
      p.save();
      p.translate(x, y);
      p.scale(x ? -1 : 1, y ? -1 : 1);
      p.fillStyle = stock.paper;
      p.beginPath();
      p.moveTo(16, 90);
      p.bezierCurveTo(43, 90, 38, 54, 56, 56);
      p.bezierCurveTo(54, 38, 90, 43, 90, 16);
      p.lineTo(16, 16);
      p.closePath();
      p.fill();
      p.stroke();
      rosette(p, 35, 35, 14, t, stock);
      p.restore();
    }
  }
  for (const x of [32, 688]) {
    p.fillStyle = stock.gold;
    p.beginPath();
    for (let i = 0; i < 70; i++) {
      const y = 88 + i * 16;
      const r = i % 5 === 0 ? 2.6 : 1.2;
      p.moveTo(x + r, y);
      p.arc(x, y, r, 0, turn);
    }
    p.fill();
    if (mount !== "fresco") rosette(p, x, 640, 10, t, stock);
  }
  p.restore();
}

function plate(s: Stage, d: Direction, above: boolean, id: string) {
  const { p, kind, u, enter, exit, index } = s;
  const { travel, stock } = d;
  const mount = kind === "event" && index % 2 === 0 ? "folio" : d.mount;
  const settle = 1 - enter;
  const sign = above ? -1 : 1;
  const cy = 640 + sign * (mount === "fresco" ? 304 : 295);
  p.save();
  p.translate(360, cy + sign * settle * 42);
  const framing = 1 - 0.085 * settle - 0.04 * exit;
  p.scale(framing, framing);
  // Turn just the outline upside down when the page opens at the other end.
  p.scale(1, sign);
  outline(p, mount);
  p.scale(1, sign);
  p.strokeStyle = stock.gold;
  p.lineWidth = 17;
  p.stroke();
  p.strokeStyle = stock.paper;
  p.lineWidth = 13;
  p.stroke();
  p.strokeStyle = stock.gold;
  p.lineWidth = 17;
  p.stroke();
  p.strokeStyle = stock.paper;
  p.lineWidth = 13;
  p.stroke();
  p.strokeStyle = stock.gold;
  p.lineWidth = 4;
  p.stroke();
  p.clip();
  // A pan within the aperture never stretches the drawing or crosses its edges.
  const progress = (1 - cos(u * PI)) * 0.5;
  const room = Math.abs(travel);
  const half = (mount === "fresco" ? 365 : 304) + room + settle * 34 + progress * 9;
  const pan = travel * (progress * 2 - 1);
  const lift = (mount === "fresco" ? -sign * 20 : 0) + room * 0.42 * sin(u * PI);
  s.venue(-half + pan, -half + lift, 2 * half, 2 * half);
  accents(s, id, -half + pan, -half + lift, 2 * half);
  p.restore();
}

// A pair of gilded leaves, or a sliding fabric fold, covers the entire cut.
// The first frame starts on the painting and the last holds at full opacity.
function change(s: Stage, d: Direction) {
  const { p, enter, exit, kind } = s;
  const closed = Math.max(kind === "cover" ? 0 : 1 - enter, exit);
  if (closed <= 0) return;
  const { stock, mount, travel } = d;
  p.save();
  p.translate(360, 640);
  if (mount === "arch" || mount === "folio") p.rotate(PI / 2);
  if (mount === "cameo" || mount === "oval") p.rotate(travel * 0.022);
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    const x = (1 - closed) * 840;
    p.translate(x, 0);
    const fill = p.createLinearGradient(0, 0, 700, 0);
    fill.addColorStop(0, stock.paper);
    fill.addColorStop(1, stock.backdrop);
    p.fillStyle = fill;
    p.beginPath();
    p.moveTo(844, -830);
    p.lineTo(844, 830);
    p.lineTo(-1, 830);
    p.bezierCurveTo(-78, 410, -78, 190, -1, 0);
    p.bezierCurveTo(-78, -190, -78, -410, -1, -830);
    p.closePath();
    p.fill();
    p.lineWidth = 4;
    p.strokeStyle = stock.gold;
    p.stroke();
    p.translate(9, 0);
    p.lineWidth = 1;
    p.stroke();
    for (let i = -4; i <= 4; i++) rosette(p, 28, i * 160, 13, s.t, stock);
    p.restore();
  }
  p.restore();
}

function direct(id: string, d: Direction, emblem: Emblem): Film {
  return (s) => {
    const { p, t, kind, index, enter } = s;
    const { stock, layout, mount } = d;
    const topOpening = mount === "oval" || mount === "cameo";
    const above =
      kind === "event"
        ? (index % 2 === 1) !== topOpening
        : kind === "family" || kind === "closing"
          ? !topOpening
          : topOpening;
    p.save();
    p.fillStyle = stock.paper;
    p.fillRect(0, 0, 720, 1280);
    const glow = p.createRadialGradient(360, above ? 900 : 380, 36, 360, 640, 780);
    glow.addColorStop(0, "#ffffff0a");
    glow.addColorStop(0.6, "#ffffff00");
    glow.addColorStop(1, stock.gold + "34");
    p.fillStyle = glow;
    p.fillRect(0, 0, 720, 1280);
    edge(p, stock, t, mount);
    plate(s, d, above, id);
    p.save();
    // The same animated ornament signs the foot of inverted compositions.
    const sign = above ? -1 : 1;
    p.translate(360, 640 - sign * 555);
    const size = 0.87 + 0.13 * enter;
    p.scale(size, size);
    emblem(p, t, stock);
    p.restore();
    const end = kind === "photo" || kind === "closing";
    const y = 640 - sign * (end ? 251 : 259);
    s.text(360, y, end ? 0.9 : 0.97, {
      layout,
      ink: stock.ink,
      gold: stock.gold,
    });
    p.restore();
    change(s, d);
  };
}

export const ceremonies: Record<string, Film> = Object.fromEntries(
  Object.entries(directions).map(([id, d]) => [id, direct(id, d, emblems[id])]),
);
