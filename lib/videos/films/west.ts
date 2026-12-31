import type { Emblem } from "../traditions/types";

type Pen = CanvasRenderingContext2D;
const { PI, sin, cos } = Math;
const paths = new Map<string, Path2D>();

// Only fixed silhouettes go in the cache. Moving parts use the local transform.
function paint(p: Pen, outline: string, fill: string, stroke = "", width = 1.5) {
  let path = paths.get(outline);
  if (!path) {
    path = new Path2D(outline);
    paths.set(outline, path);
  }
  if (fill) {
    p.fillStyle = fill;
    p.fill(path);
  }
  if (stroke) {
    p.strokeStyle = stroke;
    p.lineWidth = width;
    p.stroke(path);
  }
}

function dot(p: Pen, x: number, y: number, r: number, color: string) {
  p.fillStyle = color;
  p.beginPath();
  p.arc(x, y, r, 0, PI * 2);
  p.fill();
}

function pair(p: Pen, draw: (side: number) => void) {
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    draw(side);
    p.restore();
  }
}

function glint(p: Pen, x: number, y: number, phase: number, color: string) {
  p.save();
  p.translate(x, y);
  const r = 0.75 + 0.42 * sin(phase);
  p.scale(r, r);
  paint(p, "M0-12 Q1-1 9 0 Q1 1 0 12 Q-1 1-9 0 Q-1-1 0-12", color);
  p.restore();
}

// Double pearl band and hanging temple strands of a mundavalya.
const marathi: Emblem = (p, t, { ink, gold, accent, paper }) => {
  function pearl(x: number, y: number, r: number) {
    dot(p, x, y, r, gold);
    dot(p, x, y - 0.5, r * 0.65, paper);
    dot(p, x - 0.9, y - 1.2, r * 0.35, "#fff8dc");
  }
  pair(p, (d) => {
    for (let i = 1; i <= 18; i++) {
      const x = 10 * i;
      const y = -4 - (x * x) / 1950;
      pearl(x, y, 5);
      pearl(x, y - 9, 4);
      if (i % 4 === 0) dot(p, x, y + 8, 2.8, accent);
    }
    glint(p, 151, -21, t * 2.2 + d, ink);
    p.translate(184, -23);
    p.rotate(0.09 * sin(t * 1.8) * d);
    for (let i = -1; i < 2; i++) {
      const n = 6 - Math.abs(i);
      for (let j = 1; j < n; j++) pearl(i * 11, j * 10, 4.7);
      dot(p, i * 11, n * 10, 5, accent);
    }
    dot(p, 0, 0, 11, ink);
    pearl(0, 0, 7);
  });
  paint(p, "M0-35 C8-22 25-22 23-7 Q22 5 0 21 Q-22 5-23-7 C-25-22-8-22 0-35Z", accent, gold, 3);
  paint(p, "M0-22 Q24-9 0 10 Q-24-9 0-22Z", paper, gold, 2);
  dot(p, 0, -7, 6, ink);
  pearl(0, 30, 6);
};

// Small mirror-work flowers spin around the centre like dancers in a circle.
const gujarati: Emblem = (p, t, { ink, gold, accent, paper }) => {
  for (let i = -3; i <= 3; i++) {
    p.save();
    const r = [1, 0.72, 0.53, 0.34][Math.abs(i)];
    p.translate(Math.sign(i) * [0, 82, 145, 196][Math.abs(i)], 0);
    p.scale(r, r);
    p.rotate(t * (i % 2 === 0 ? 0.26 : -0.46));
    const shade = i % 2 === 0 ? accent : ink;
    for (let n = 0; n < 12; n++) {
      p.rotate(PI / 6);
      paint(p, "M-8-20 L0-43 8-20 0-12Z", n % 2 ? shade : gold);
      dot(p, 0, -27, 2.7, paper);
      dot(p, 10, -37, 2.5, gold);
    }
    dot(p, 0, 0, 19, ink);
    dot(p, 0, 0, 15, gold);
    dot(p, 0, 0, 12, paper);
    paint(p, "M-10 3 Q-10-10 4-10Z", "#fff9df");
    p.restore();
  }
  pair(p, (d) => glint(p, 49, 0, 2 * t + d, gold));
};

// Paired birds and curling flowering branches recall embroidered Parsi gara borders.
const parsi: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, (d) => {
    paint(p, "M6 15 Q46-1 107 20 T208-6 M104 19 Q137 13 162-21", "", gold, 2.5);
    for (const [x, y, tilt] of [
      [116, 15, -1],
      [141, 2, -0.15],
      [162, 22, 0.7],
      [190, 10, -0.35],
    ]) {
      p.save();
      p.translate(x, y);
      p.rotate(tilt + 0.08 * sin(t * 1.8 + x));
      paint(p, "M0 0 Q-16-13 3-28 Q13-10 0 0", ink);
      paint(p, "M0 0 L2-20", "", gold);
      p.restore();
    }
    dot(p, 161, -21, 7, accent);
    dot(p, 161, -21, 3, paper);
    dot(p, 208, -6, 5, accent);
    p.translate(66, 7);
    p.rotate(-0.03 + 0.056 * sin(t * 2.1 + d));
    paint(
      p,
      "M-21-18 Q-24-38-41-31 Q-49-24-39-17 C-31 12-12 13 11 3 L58-5 L21-9 Q3-28-21-18Z",
      ink,
    );
    paint(p, "M-43-27 L-56-22 -44-21Z M-12-8 Q5-31 35-27 Q9 1-12-8", gold);
    paint(p, "M-15-6 Q8-14 18-19 M-25 5 L-25 10 M-15 7 L-15 13", "", gold, 2);
    dot(p, -37, -26, 2.5, paper);
  });
  p.save();
  p.translate(0, 13);
  p.rotate(0.09 * sin(t * 1.4));
  for (let i = 0; i < 8; i++) {
    p.rotate(PI / 4);
    paint(p, "M0 0 Q-14-19 0-21 Q14-19 0 0", accent);
  }
  dot(p, 0, 0, 7, gold);
  dot(p, 0, 0, 4, paper);
  p.restore();
};

// Each bell pivots at its crown. The freely suspended clapper follows a beat later.
const goan: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, (d) => {
    paint(p, "M58 12 Q137-27 212 12", "", gold, 2.5);
    for (let i = 0; i < 8; i++) {
      p.save();
      p.translate(69 + i * 17, 12 - 19 * sin((i + 0.4) * 0.35));
      p.rotate(0.6 + (i - 4) * 0.09 + 0.07 * sin(t + i));
      paint(p, "M0 0 Q-11-20 0-32 Q6-8 0 0 M0 0 Q15 5 22 20 Q6 18 0 0", i % 2 ? gold : ink);
      p.restore();
    }
    p.save();
    p.translate(16, -16);
    const beat = 3 * t + d * 0.28;
    p.rotate(-0.37 + 0.19 * sin(beat));
    const clapper = 8 * cos(beat);
    dot(p, clapper, 48, 7, ink);
    dot(p, clapper, 48, 5, gold);
    paint(p, "M-25 41 C-11 30-26 0 0 0 C26 0 11 30 25 41 L25 45 H-25Z", gold, ink, 2);
    paint(p, "M-15 32 Q-5 36 15 32 M-10 26 Q-10 9-3 6", "", paper, 3);
    p.restore();
    paint(p, "M0-23 C50-77 54-6 0-23Z", accent, ink);
    paint(p, "M8-25 Q22-36 27-32", "", paper, 2);
  });
  dot(p, 0, -23, 10, gold);
  dot(p, 0, -23, 6, accent);
};

// Two pieces of striped cloth meet in a chheda bandhan knot.
const jain: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, (d) => {
    const color = d === 1 ? accent : ink;
    p.rotate(0.028 * sin(t * 1.75 + d));
    paint(p, "M7-13 C71 27 100-41 180-14 L169 15 C107-7 89 47 7 12Z", color, gold, 2);
    paint(
      p,
      "M23-1 C84 25 111-33 178-9 M24 13 C89 37 102-12 171 10 M157-19 L148 9 M165-17 L156 11",
      "",
      gold,
      2.5,
    );
    for (let i = 0; i < 6; i++) {
      const x = 183 - i * 2;
      const y = -11 + 5 * i;
      p.save();
      p.translate(x, y);
      p.rotate(0.06 * sin(t * 1.7 + i + d) + (i - 2) * 0.18);
      paint(p, "M-6 0 Q5 0 11 4", "", gold, 2);
      dot(p, 12, 4, 3, color);
      p.restore();
    }
    for (const [x, y] of [
      [54, 11],
      [79, 8],
      [104, 0],
      [129, -5],
    ]) {
      dot(p, x, y, 4, gold);
      dot(p, x, y, 1.9, paper);
    }
  });
  paint(p, "M-28-11 Q-25-34-2-21 C26-12 31 8 21 24 Q-7 22-28-11Z", ink, gold, 2);
  paint(p, "M-25 16 Q-23-7 15-26 Q28-26 28-8 Q-1 12-10 25 Q-20 27-25 16Z", accent, gold, 2);
  paint(p, "M-17 18 Q0-1 22-15", "", gold, 3);
};

// A rope-laced dholak. Each head sends out its own expanding ripples.
const sindhi: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, (d) => {
    for (let i = 0; i < 3; i++) {
      const phase = (t * 0.73 + i / 3 + d * 0.1 + 1) % 1;
      p.save();
      p.globalAlpha *= sin(PI * phase);
      p.translate(80 + phase * 64, 0);
      p.scale(1, 0.65 + 0.7 * phase);
      paint(p, "M0-26 Q18 0 0 26", "", gold, 3);
      p.restore();
    }
    p.translate(182, 0);
    paint(p, "M-27 0 L0-19 27 0 0 19Z", ink);
    paint(p, "M-17 0 L0-12 17 0 0 12Z", gold);
    dot(p, 0, 0, 6, paper);
    dot(p, 37, 0, 3.5, accent);
  });
  p.save();
  p.rotate(-0.105 + 0.018 * sin(t * 4.58));
  paint(p, "M-54-25 Q-6-42 53-21 V21 Q-6 42-54 25Z", accent, ink, 2.5);
  paint(p, "M-51-21 L44-13 -51-7 44 0-51 7 44 13-51 21 M-45-26 V26 M41-25 V25", "", paper, 3);
  for (const d of [-1, 1]) {
    p.beginPath();
    p.ellipse(d * 53, 0, 10, d < 0 ? 26 : 23, 0, 0, 2 * PI);
    p.fillStyle = paper;
    p.fill();
    p.strokeStyle = ink;
    p.lineWidth = 3;
    p.stroke();
    paint(p, d < 0 ? "M-37-28 V28" : "M33-26 V26", "", gold, 3);
  }
  p.restore();
};

// The four bird carvings follow the gate ornament recorded by INTACH Jaipur.
const rajasthani: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, (d) => {
    paint(p, "M0 0 H201 L186 15 H0Z", accent, gold, 2.5);
    for (const x of [63, 153]) {
      p.save();
      p.translate(x, 0);
      p.scale(0.91, 1);
      paint(
        p,
        "M-32-29 L-43-25 -29-22 Q-27-5 0 0 Q16-4 22-13 L46-34 L6-21 Q-10-16-14-29 Q-22-45-32-29Z",
        ink,
        gold,
        2,
      );
      paint(p, "M-8-14 Q-1-21 18-21 Q10-5-8-14", gold);
      dot(p, -24, -28, 2.7, paper);
      p.restore();
    }
    for (let i = 0; i < 9; i++) {
      p.save();
      p.translate(28 + 18 * i, 7);
      p.rotate(0.12 * sin(i * 0.7 + d * t * 2));
      dot(p, 0, 0, 3, paper);
      p.translate(0, 11);
      p.scale(1, i % 2 ? 0.6 : 1);
      paint(p, "M0 0 Q15 10 0 25 Q-15 10 0 0Z", gold);
      dot(p, 0, 11, 4, accent);
      p.restore();
    }
  });
  paint(p, "M0-40 Q12-17 29-9 Q12 5 0 36 Q-12 5-29-9 Q-12-17 0-40Z", gold, ink, 2);
  dot(p, 0, -7, 12, accent);
  glint(p, 0, -7, t * 1.75, paper);
};

export const west: Record<string, Emblem> = {
  marathi,
  gujarati,
  parsi,
  goan,
  jain,
  sindhi,
  rajasthani,
};
