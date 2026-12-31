import type { Emblem } from "../traditions/types";

type Pen = CanvasRenderingContext2D;
const { PI, sin, cos } = Math;
const sides = [-1, 1];

// Constant drawings, shared across frames and constructed only in a canvas environment.
const paths = new Map<string, Path2D>();
function form(p: Pen, d: string, color: string | null, edge?: string, weight = 2) {
  let path = paths.get(d);
  if (!path) {
    path = new Path2D(d);
    paths.set(d, path);
  }
  if (color) {
    p.fillStyle = color;
    p.fill(path);
  }
  if (edge) {
    p.lineWidth = weight;
    p.strokeStyle = edge;
    p.stroke(path);
  }
}

function dot(p: Pen, x: number, y: number, r: number, fill: string) {
  p.beginPath();
  p.arc(x, y, r, 0, PI * 2);
  p.fillStyle = fill;
  p.fill();
}

// Gold thread catches the light as it curves around the two embroidered paisleys.
const kashmiri: Emblem = (p, t, { ink, gold, accent, paper }) => {
  p.save();
  p.lineJoin = "round";
  for (const side of sides) {
    p.save();
    p.scale(side, 1);
    form(p, "M23 18C63 55 182 19 212 -13M146 22Q191 21 212 10", null, gold);
    form(p, "M162 15Q173 -5 202 -6Q193 10 162 15M163 21Q178 18 196 31Q172 36 163 21", accent);
    dot(p, 213, -13, 4, ink);
    dot(p, 210, 11, 3, gold);
    p.translate(95, 0);
    p.rotate(-0.06 + sin(t * 1.25) * 0.06);
    form(p, "M-30 20C-60 -12 -6 -51 68 -21C24 -27 38 23 3 29Q-20 34 -30 20Z", ink, gold, 3);
    form(p, "M-25 14C-48 -8 -7 -37 36 -24C20 -20 22 13 1 20Q-16 28 -25 14Z", accent, gold);
    form(p, "M-6 -5Q2 -17 16 -17Q10 -6 0 -4", "#efc469");
    p.save();
    p.translate(-8, 0);
    for (let i = 0; i < 8; i++) {
      p.rotate(PI / 4);
      form(p, "M0 -4Q-8 -11 0 -16Q8 -11 0 -4", "#efc469");
    }
    dot(p, 0, 0, 4, paper);
    p.restore();
    const phase = (t * 0.28) % 1;
    p.translate(-32 + 79 * phase, 13 - 82 * phase + 45 * phase * phase);
    p.globalAlpha *= sin(PI * phase);
    form(p, "M0 -13Q2 -1 12 0Q2 2 0 13Q-1 2 -12 0Q-2 -1 0 -13", "#fff8c0");
    p.restore();
  }
  p.rotate(0.06 * sin(t));
  form(
    p,
    "M0 -41L9 -19L14 -23L11 -6L33 -25L30 -11L43 -14L25 7L39 11L26 16L29 23L7 18L0 24L-7 18L-29 23L-26 16L-39 11L-25 7L-43 -14L-30 -11L-33 -25L-11 -6L-14 -23L-9 -19Z",
    ink,
    gold,
  );
  form(p, "M0 -35V39M0 12L30 -15M0 12L-30 -15M0 16L30 12M0 16L-30 12", null, "#efc469", 2.3);
  p.restore();
};

// The shawl is held aloft. Petals slow and settle along its curved upper edge.
const pandit: Emblem = (p, t, { gold, paper }) => {
  const red = "#c5253c";
  const petals = ["#ffe4bc", "#ff8d45", "#f6bd33", "#ff8596"];
  p.save();
  p.lineJoin = "round";
  form(p, "M-170 -16Q0 32 170 -16L186 23Q165 19 144 12Q0 65 -144 12Q-165 19 -186 23Z", red, gold);
  form(p, "M-170 -9Q0 39 170 -9M-144 6Q0 59 144 6", null, "#fdda87", 2);
  for (const side of sides) {
    p.save();
    p.scale(side, 1);
    form(p, "M145 12L170 -16L162 14L174 7L170 -16L187 23Z", "#7f1a36", gold);
    p.translate(182, 21);
    p.rotate(-0.18 + 0.16 * sin(t * 1.6));
    form(p, "M0 0L7 20H-7Z", gold);
    dot(p, 0, 0, 4, "#fdda87");
    p.restore();
  }
  for (let j = -6; j <= 6; j++) {
    const x = 21 * j;
    const y = 20 - 0.00094 * x * x;
    p.save();
    p.translate(x, y);
    p.rotate(-x * 0.0019);
    form(p, "M-7 0L0 -5L7 0L0 5Z", gold);
    dot(p, 0, 0, 1.8, paper);
    p.restore();
  }
  for (let j = 0; j < 26; j++) {
    const v = (j * 0.618 + t * (0.29 + 0.03 * (j % 4))) % 1;
    const f = Math.min(1, v * 1.28);
    const x = ((j * 131) % 311) - 155 + 8 * sin(f * 4 + j);
    const y = 5 - 0.00083 * x * x;
    p.save();
    p.translate(x, -39 + (y + 39) * f * f);
    p.rotate(j + 3 * f);
    p.scale(0.65 + (j % 3) * 0.14, 0.4 + 0.56 * Math.abs(cos(j + 4 * f)));
    p.globalAlpha *= Math.min(1, 10 * v, 8 * (1 - v));
    form(p, "M-7 0Q-2 -9 7 -5L6 0L8 4Q-3 8 -7 0", petals[j % petals.length]);
    p.restore();
  }
  p.restore();
};

// A line of high peaks behind turquoise and coral, drawn from the perak palette.
const ladakhi: Emblem = (p, t, { ink, gold, paper }) => {
  p.save();
  p.lineJoin = "round";
  for (const side of sides) {
    p.save();
    p.scale(side, 1);
    p.translate(3 * sin(t * 0.7), 0);
    form(p, "M33 1L64 -26L78 -20L99 -41L150 -7L172 -24L213 7L40 14Z", ink);
    form(
      p,
      "M74 -13L99 -38L126 -19L104 -25L101 -19L95 -26L84 -16L85 -22ZM45 -6L64 -22L76 -17L64 -17L59 -12L58 -15ZM153 -7L172 -21L189 -8L173 -15L168 -10L167 -15Z",
      paper,
    );
    form(p, "M24 11Q119 -7 216 9L205 18Q119 9 19 33Z", ink, gold);
    for (let j = 0; j < 8; j++) {
      const fade = j / 8;
      const x = 47 + 21.6 * j;
      const y = 18 - 23 * fade + 20 * fade * fade;
      const r = 9 - j * 0.42;
      dot(p, x, y, r, gold);
      dot(p, x, y, r - 1.6, j % 2 ? "#c04c35" : "#40bbbd");
      dot(p, x - 2, y - 2, 0.9 + Math.pow((1 + cos(1.6 * t - j * 0.55)) / 2, 6) * 2.6, "#fffbdf");
    }
    p.restore();
  }
  p.rotate(0.04 * sin(t * 1.4));
  form(p, "M0 -40L35 -18V18L0 40L-35 18V-18Z", ink, gold, 3);
  form(p, "M0 -32L27 -14V14L0 32L-27 14V-14Z", "#288c94", gold);
  for (let i = 0; i < 6; i++) {
    p.rotate(PI / 3);
    dot(p, 0, 21, 5, gold);
    dot(p, 0, 21, 3.5, "#bb422c");
  }
  dot(p, 0, 0, 13, gold);
  dot(p, 0, 0, 10, "#50c6c6");
  dot(p, -2, -3, 3, paper);
  p.restore();
};

export const hills: Record<string, Emblem> = { kashmiri, pandit, ladakhi };
