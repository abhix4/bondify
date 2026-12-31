import { pavilion, pendant, garlands, welcome } from "./pavilion";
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
function petals(p: Pen, t: number, stock: Stock) {
  for (let i = 0; i < 13; i++) {
    const phase = i * 2.4;
    const f = (i * 0.618 + t * (0.072 + 0.018 * cos(phase))) % 1;
    const x = (i % 2 ? 1 : -1) * (226 + ((i * 47) % 146)) + 34 * sin(phase + f * 9);
    p.save();
    p.translate(360 + x, 1340 * f - 26);
    p.globalAlpha = 0.78 * smooth((Math.abs(x) - 244) / 65);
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

function smooth(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

// Small flowering boughs at the edge of the painting move independently
// of the distant canopy. Each stem pivots around its branch joint.
function bough(p: Pen, t: number, night: boolean) {
  const green = night ? "#9c9964" : "#668052";
  const pale = night ? "#dfbf79" : "#a7ac60";
  p.save();
  p.rotate(0.035 * sin(t * 0.87));
  p.lineWidth = 2;
  p.strokeStyle = night ? "#ae8454" : "#865537";
  p.beginPath();
  p.moveTo(0, 0);
  p.bezierCurveTo(86, 34, 27, 157, 103, 242);
  p.stroke();
  for (let i = 1; i <= 12; i++) {
    const u = i / 12,
      v = 1 - u;
    const x = 258 * v * v * u + 81 * v * u * u + 103 * u ** 3;
    const y = 102 * v * v * u + 471 * v * u * u + 242 * u ** 3;
    p.save();
    p.translate(x, y);
    p.rotate(0.13 * sin(t * 1.36 + u * 4));
    p.scale(i % 2 ? 1 : -1, 1);
    p.rotate(0.36 + 0.34 * cos(i * 3.7));
    const length = 24 + 14 * sin(i * 2.4);
    p.fillStyle = i % 3 ? green : pale;
    p.beginPath();
    p.moveTo(0, 0);
    p.quadraticCurveTo(length * 0.58, -21, length, 1);
    p.quadraticCurveTo(length * 0.42, 14, 0, 0);
    p.fill();
    p.strokeStyle = "#fce6af";
    p.lineWidth = 0.8;
    p.beginPath();
    p.moveTo(0, 0);
    p.quadraticCurveTo(length * 0.6, -4, length * 0.9, 0);
    p.stroke();
    if (i % 3 === 0 || i === 7) {
      p.translate(7, 4);
      p.rotate(i);
      const r = 9 + 5 * cos(i * 2);
      for (let j = 0; j < 5; j++) {
        p.rotate((2 * PI) / 5);
        p.fillStyle = night ? (j % 2 ? "#f6ae83" : "#ffdbaf") : j % 2 ? "#ed7291" : "#ffc1bc";
        p.beginPath();
        p.ellipse(0, r, r * 0.75, r * 1.13, 0.2, 0, 2 * PI);
        p.fill();
      }
      p.fillStyle = "#ffdf7c";
      p.beginPath();
      p.arc(0, 0, r * 0.5, 0, 2 * PI);
      p.fill();
    }
    p.restore();
  }
  p.restore();
}

// Hold the same continuous camera move if consecutive pages use the same
// painting. An artwork change dissolves beneath the sky in under a second.
function landscape(s: Stage, d: Direction, id: string) {
  const { p, index, t, timing, local } = s;
  const glide = cos(t * 0.36);
  const mix = index ? smooth(local / 0.68) : 1;
  function samePainting(a: number, b: number) {
    return timing.venueAt(a) === timing.venueAt(b) && timing.paintingAt(a) === timing.paintingAt(b);
  }
  function paint(page: number) {
    const inset = timing.paintingAt(page) === "haldi" ? 38 : 0;
    const detail = timing.venueAt(page) === "destination";
    // Keep a shared painting on the same camera even when a new title appears.
    let shot = page;
    while (shot > 0 && samePainting(shot, shot - 1)) shot--;
    const push = detail && shot > 1 ? 64 : 0;
    const side = 800 - inset + push + (detail ? 78 : 42) * (0.5 + 0.5 * sin(t * 0.44 + d.travel));
    const x = (720 - side) / 2 + d.travel * glide;
    const y = 496 + inset + 5 * sin(t * 0.51);
    s.venue(x, y, side, side, 0.5, 0.5, page);
    accents(page === index ? s : { ...s, index: page }, id, x, y, side);
  }
  if (mix < 1 && !samePainting(index, index - 1)) {
    paint(index - 1);
    p.save();
    p.globalAlpha = mix;
    paint(index);
    p.restore();
  } else paint(index);
  s.sky?.(-d.travel * 0.47 * glide);
}

function direct(id: string, d: Direction, emblem: Emblem): Film {
  const ornate = ["pushpanjali-night", "pinkbagh", "raj-bagh", "vrindavan"].includes(d.canopy);
  const night = d.canopy.endsWith("night") || d.canopy.endsWith("sangeet");
  return (s) => {
    const { p, kind, t, exit } = s;
    const { stock, layout } = d;
    p.save();
    p.fillStyle = stock.paper;
    p.fillRect(0, 0, 720, 1280);
    const hall = id === "sikh" && !s.manualArtwork;
    if (hall) pavilion(s);
    else {
      landscape(s, d, id);
      if (
        !s.manualArtwork &&
        (kind === "family" ||
          (s.index === s.timing.eventsStart &&
            s.timing.venueAt(s.index) === "destination" &&
            !s.timing.paintingAt(s.index)))
      ) {
        welcome(s);
      }
      if (kind === "closing" || kind === "cover") garlands(s, stock.accent);
    }
    if (!ornate && !hall) {
      for (const side of [-1, 1]) {
        p.save();
        p.translate(side === 1 ? -24 : 744, -9);
        p.scale(side * (side === 1 ? 1 : 0.78), side === 1 ? 1.23 : 0.88);
        bough(p, t + side, night);
        p.translate(70, 0);
        pendant(p, t + side, 346 + 60 * side, 0.56);
        p.restore();
      }
    }
    petals(p, t, stock);
    const end = kind === "closing" || kind === "photo";
    // The stage's eased exit runs for 1.1s. Keep the copy still until its last half second.
    const fade = 1 - smooth((exit - 0.54) / 0.46);
    if (!end && !ornate && id !== "gond") {
      p.save();
      p.globalAlpha *=
        smooth((t + 0.12) / 0.64) * (s.index + 1 === s.timing.photosStart ? fade : 1);
      p.translate(360, hall ? 156 : 63);
      p.scale(0.58, 0.58);
      emblem(p, t, stock);
      p.restore();
    }
    p.globalAlpha = fade;
    const cover = kind === "cover";
    s.text(360, hall ? 438 : end ? 315 : cover ? 324 : 318, hall ? 1 : end ? 0.96 : 0.94, {
      layout: cover && d.type.name === "book" ? "script" : layout,
      ink: hall ? "#78213c" : stock.ink,
      gold: stock.gold,
    });
    p.restore();
  };
}
export const ceremonies: Record<string, Film> = Object.fromEntries(
  Object.entries(directions).map(([id, d]) => [id, direct(id, d, emblems[id])]),
);
