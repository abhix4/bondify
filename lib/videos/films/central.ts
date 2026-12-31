import type { Emblem } from "../traditions/types";

type Pen = CanvasRenderingContext2D;
const { sin, cos, PI } = Math;

function oval(p: Pen, color: string, x: number, y: number, rx: number, ry = rx, angle = 0) {
  p.fillStyle = color;
  p.beginPath();
  p.ellipse(x, y, rx, ry, angle, 0, 2 * PI);
  p.fill();
}

function blossom(
  p: Pen,
  x: number,
  y: number,
  r: number,
  angle: number,
  color: string,
  heart: string,
) {
  for (let j = 0; j < 6; j++) {
    const a = angle + (j * PI) / 3;
    oval(p, color, x + r * 0.55 * cos(a), y + r * 0.55 * sin(a), r * 0.5, r * 0.3, a);
  }
  oval(p, heart, x, y, 0.33 * r);
}

// The mangrohi stands still while the leafy toran moves in the breeze.
const gond: Emblem = (p, t, { ink, accent, gold, paper }) => {
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    p.beginPath();
    p.moveTo(0, -21);
    p.quadraticCurveTo(114, 27, 222, -25);
    p.strokeStyle = ink;
    p.lineWidth = 3;
    p.stroke();
    for (let j = 0; j < 9; j++) {
      const f = (j + 1) / 10;
      p.save();
      p.translate(228 * f - 6 * f * f, -21 + 96 * f - 100 * f * f);
      p.rotate(0.21 * sin(t * 1.7 + d * j * 0.6) - 0.16);
      p.beginPath();
      p.moveTo(0, 0);
      p.bezierCurveTo(16, 13, 4, 21, 2, 36);
      p.quadraticCurveTo(-15, 22, 0, 0);
      p.fillStyle = j % 2 ? ink : accent;
      p.fill();
      oval(p, gold, 0, 14, 1, 12);
      oval(p, gold, 0, 0, 4.5);
      p.restore();
    }
    oval(p, gold, 222, -25, 6);
    p.restore();
  }
  p.fillStyle = ink;
  p.fillRect(-16, -40, 32, 82);
  for (const y of [-39, -1, 38]) {
    p.fillStyle = gold;
    p.fillRect(-20, y, 40, 5);
  }
  for (const y of [-17, 21]) {
    p.beginPath();
    p.moveTo(-12, y - 13);
    p.lineTo(12, y - 13);
    p.lineTo(-12, y + 13);
    p.lineTo(12, y + 13);
    p.closePath();
    p.fillStyle = paper;
    p.fill();
    oval(p, gold, 0, y, 4);
  }
};

// An offering of flowers between two taper candles.
const buddhist: Emblem = (p, t, { ink, accent, gold, paper }) => {
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    p.translate(48, 0);
    for (let j = 0; j < 5; j++) {
      const r = 16 - 1.7 * j;
      const y = 19 + 6 * cos(j * 1.4);
      blossom(p, 36 + j * 30, y, r, 0.18 * sin(t * 1.6 + d * j), j % 2 ? accent : gold, ink);
    }
    p.fillStyle = ink;
    p.fillRect(-10, -8, 20, 41);
    p.fillStyle = paper;
    p.fillRect(-7, -5, 11, 36);
    p.fillStyle = gold;
    p.fillRect(-7, 3, 13, 3);
    p.fillRect(-7, 9, 13, 3);
    oval(p, gold, 0, 33, 19, 4);
    p.translate(0, -12);
    p.rotate(sin(5 * t + d) * 0.12 + sin(8 * t) * 0.04);
    p.scale(1, 1 + 0.065 * cos(6 * t + d));
    p.beginPath();
    p.moveTo(0, -30);
    p.bezierCurveTo(2, -20, 19, -3, 0, 0);
    p.bezierCurveTo(-17, -1, -5, -20, 0, -30);
    p.fillStyle = gold;
    p.fill();
    oval(p, accent, 0, -8, 3, 7);
    p.restore();
  }
  for (let i = 0; i < 16; i++) {
    const f = (i * 0.618 + t * (0.28 + (i % 3) * 0.04)) % 1;
    p.save();
    p.globalAlpha *= sin(PI * f);
    const x = (i % 2 ? -1 : 1) * (90 + ((37 * i) % 120) + 12 * sin(6 * f + i));
    oval(p, i % 3 ? accent : ink, x, -39 + 51 * f, 6, 2.8, t * 2 + i);
    p.restore();
  }
};

// A flower-edged Malida tray, with rice, almonds and a curling pair of leaves.
const bene: Emblem = (p, t, { ink, accent, gold, paper }) => {
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    p.beginPath();
    p.moveTo(63, 17);
    p.bezierCurveTo(120, 4, 136, -30, 205, -7);
    p.lineWidth = 2.5;
    p.strokeStyle = gold;
    p.stroke();
    for (let j = 0; j < 5; j++) {
      const x = j * 20 + 99;
      const y = 1 - 14 * sin(j * 0.44);
      const sway = 0.11 * sin(t * 1.8 + d * j);
      oval(p, ink, x + 6, y - 12, 6, 15, 0.43 + sway);
      oval(p, j % 2 ? ink : gold, x + 10, y + 12, 6, 16, -0.68 + sway);
    }
    blossom(p, 206, -7, 14, 0.24 * sin(t + d), accent, gold);
    p.restore();
  }
  p.beginPath();
  p.moveTo(-79, 15);
  p.quadraticCurveTo(0, -87, 79, 15);
  p.fillStyle = gold;
  p.fill();
  for (let j = 0; j < 7; j++) {
    for (let k = -j; k <= j; k++) {
      oval(p, paper, 9 * k, -30 + 6 * j + 0.43 * k * k, 3.8, 1.9, sin(j + k * 1.5));
    }
  }
  for (const d of [-1, 1]) {
    oval(p, ink, d * 21, -11, 5.4, 11, d * 0.61);
    oval(p, gold, d * 21, -11, 1.1, 8, d * 0.61);
  }
  oval(p, ink, 0, 23, 88, 13);
  oval(p, gold, 0, 25, 76, 6);
  for (let j = -4; j <= 4; j++) {
    blossom(p, 18 * j, 16 - j * j * 0.33, 11, 0.22 * sin(t * 1.6 + j), j % 2 ? accent : ink, paper);
  }
};

export const central: Record<string, Emblem> = { gond, buddhist, bene };
