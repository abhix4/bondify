import type { Emblem } from "../traditions/types";

type Pen = CanvasRenderingContext2D;
const turn = 2 * Math.PI;

// Construct the paths on first paint so importing the catalogue also works on the server.
const paths = new Map<string, Path2D>();
function shape(p: Pen, d: string, fill?: string, stroke?: string, weight = 2) {
  let path = paths.get(d);
  if (!path) {
    path = new Path2D(d);
    paths.set(d, path);
  }
  if (fill) {
    p.fillStyle = fill;
    p.fill(path);
  }
  if (stroke) {
    p.lineWidth = weight;
    p.strokeStyle = stroke;
    p.stroke(path);
  }
}

function bead(p: Pen, color: string, x: number, y: number, rx: number, ry = rx, angle = 0) {
  p.fillStyle = color;
  p.beginPath();
  p.ellipse(x, y, rx, ry, angle, 0, turn);
  p.fill();
}

function pair(p: Pen, draw: () => void) {
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    draw();
    p.restore();
  }
}

function floret(p: Pen, x: number, y: number, size: number, petals: string, heart: string) {
  for (let i = 0; i < 6; i++) {
    const a = (i * turn) / 6;
    bead(
      p,
      petals,
      x + Math.cos(a) * size * 0.55,
      y + Math.sin(a) * size * 0.55,
      size * 0.55,
      size * 0.29,
      a,
    );
  }
  bead(p, heart, x, y, size * 0.36);
}

const tamil: Emblem = (p, t, { ink, gold, accent, paper }) => {
  // Two parallel chains keep the carved seat level all the way through its arc.
  const tilt = 0.19 * Math.sin(t * 1.94);
  pair(p, () => {
    shape(p, "M58 -34 Q131 60 213 -17 Q122 42 58 -34", gold);
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const x = 67 + 145 * u,
        y = -25 + 10 * u + 135 * u * (1 - u);
      floret(p, x, y, i % 3 === 1 ? 8 : 5, i % 3 === 1 ? accent : gold, paper);
    }
    shape(
      p,
      "M211 -16 Q215 -30 228 -28 Q223 -15 211 -16 M211 -16 Q222 -17 226 -6 Q215 -5 211 -16",
      ink,
    );
    p.translate(53, -33);
    p.rotate(tilt);
    shape(p, "M0 0V60", undefined, ink, 3);
    for (let j = 1; j <= 5; j++) bead(p, j % 2 ? gold : accent, 0, j * 10, 4, 5);
  });
  shape(p, "M-70 -34H70 M-48 -28H48", undefined, gold, 3);
  pair(p, () => floret(p, 70, -34, 6, accent, paper));
  shape(p, "M-42 -28 Q0 4 42 -28 Q0 -7 -42 -28", accent);
  floret(p, 0, -34, 11, accent, paper);
  p.save();
  p.translate(-60 * Math.sin(tilt), -33 + 60 * Math.cos(tilt));
  shape(p, "M-67 -7H67L59 4H-59Z", ink, gold);
  shape(
    p,
    "M-61 -7Q-69 -22 -57 -19C-47 -19 -52 -10 -38 -7M61 -7Q69 -22 57 -19C47 -19 52 -10 38 -7",
    accent,
    gold,
  );
  for (let i = -3; i <= 3; i++) floret(p, i * 16, 5, i % 2 ? 6 : 9, accent, paper);
  p.restore();
};

const telugu: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, () => {
    p.translate(56, 25);
    p.rotate(0.035 * Math.sin(2 * t));
    shape(p, "M0 0Q71 -61 166 -32 M1 0Q22 -34 45 -47Q35 -21 1 0", undefined, gold, 2.5);
    for (let i = 0; i < 8; i++) {
      const u = 0.28 + 0.093 * i;
      const x = 142 * u + 24 * u * u,
        y = -122 * u + 90 * u * u,
        a = Math.atan2(180 * u - 122, 142 + 48 * u);
      for (let d = -1; d <= 1; d += 2) {
        bead(p, i % 3 === 0 ? accent : gold, x + 6, y + d * 8, 10, 3.2, a + d * 0.88);
      }
    }
  });
  for (let i = 0; i < 19; i++) {
    const u = (t * 0.68 + i * 0.618) % 1;
    const x = Math.cos(i * 17) * 35 * (1 - u * 0.25);
    bead(p, i % 4 ? gold : accent, x, -40 + 57 * u * u, 1.2 + u, 3.8 + u, i + 3 * u);
  }
  for (let i = -5; i <= 5; i++) {
    for (let j = 0; j < 4 - Math.abs(i) * 0.6; j++) {
      bead(p, j % 2 ? accent : gold, i * 8, 13 - 5 * j, 4.7, 2.4, i * 7 + j);
    }
  }
  shape(p, "M-49 15H49Q38 38 13 38L21 43H-21L-13 38Q-38 38 -49 15Z", ink, gold);
  shape(p, "M-52 15H52", undefined, gold, 5);
  for (let i = -3; i <= 3; i++) bead(p, paper, 10 * i, 27 - i * i * 0.47, 2.5, 4.5, i * 0.3);
};

const kannada: Emblem = (p, t, { ink, gold, accent, paper }) => {
  // The lozenge pattern repeats the rhythm of a woven silk border.
  pair(p, () => {
    shape(p, "M64 0H221", undefined, gold);
    bead(p, gold, 64, 0, 3);
    bead(p, gold, 221, 0, 3);
    p.translate(85, 0);
    for (let i = 0; i < 6; i++) {
      bead(p, i % 2 ? ink : accent, 0, 0, 8, 8);
      shape(p, "M0 -13L11 0L0 13L-11 0Z", undefined, gold);
      bead(p, paper, 0, 0, 2.5);
      p.translate(23, 0);
    }
  });
  p.save();
  p.translate(-24, -17);
  p.rotate(1.15);
  shape(p, "M-15 -23H15C7 -10 24 -11 24 6A24 20 0 0 1 -24 6C-24 -11 -7 -10 -15 -23Z", gold, ink);
  shape(p, "M-18 -24H18 M-22 5Q0 15 22 5", undefined, accent, 6);
  shape(p, "M-18 1Q0 8 18 1M-8 -19V-13", undefined, paper);
  p.restore();
  shape(p, "M7 -15Q25 -13 25 17", undefined, gold, 2.6);
  for (let i = 0; i < 3; i++) {
    const u = (t * 1.15 + i / 3) % 1;
    bead(p, accent, 7 + 35 * u - 17 * u * u, -15 + 4 * u + 28 * u * u, 2, 3.7, 1.5 * (1 - u));
  }
  shape(p, "M-47 28L-29 27", undefined, gold, 3);
  shape(p, "M-29 27C-48 0 5 6 49 22C14 42 -39 58 -29 27Z", ink, gold);
  shape(
    p,
    "M-29 27L44 23 M-28 27L-8 14 M-28 27L-6 38 M-4 25L10 17 M-4 25L11 32",
    undefined,
    paper,
    1.6,
  );
};

const malayali: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, () => {
    p.rotate(0.025 * Math.sin(t * 1.35));
    shape(p, "M47 24Q75 -29 147 -25Q179 -22 211 -9Q167 -13 121 12Q80 31 47 24Z", ink);
    shape(p, "M47 24Q104 -11 202 -10", undefined, paper, 2.3);
    for (let i = 1; i <= 8; i++) {
      const u = i / 9;
      const x = 47 + 114 * u + 41 * u * u,
        y = 24 - 70 * u + 36 * u * u;
      const section = Math.sin(Math.PI * u);
      p.beginPath();
      p.moveTo(x + 9 * section, y - 19 * section);
      p.lineTo(x, y);
      p.lineTo(x + 17 * section, y + 13 * section);
      p.stroke();
    }
    shape(p, "M36 36Q74 44 151 12Q79 40 36 31", gold);
  });
  shape(
    p,
    "M0 -43Q-16 -29 -4 -22L-5 -12H5L4 -22Q16 -29 0 -43 M-36 -12H36Q30 0 6 1L5 22Q6 31 28 35L31 42H-31L-28 35Q-6 31 -5 22L-6 1Q-30 0 -36 -12",
    gold,
    ink,
  );
  shape(p, "M-30 -10Q0 -3 30 -10 M-24 36H24", undefined, paper);
  bead(p, ink, 0, 13, 11, 5);
  bead(p, gold, 0, 12, 9, 3);
  pair(p, () => {
    p.translate(26, -12);
    p.rotate(0.08 * Math.sin(7 * t) + 0.04 * Math.sin(11 * t));
    p.scale(1, 1 + 0.1 * Math.sin(t * 5));
    shape(p, "M0 0C-16 -4 0 -17 -1 -26C6 -17 13 -2 0 0", accent);
    bead(p, paper, 0, -6, 2.4, 4.8);
  });
};

const syrian: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, () => {
    shape(p, "M0 -17 Q66 -17 157 -36 M0 -21Q70 -21 158 -39", undefined, gold, 2.2);
    floret(p, 158, -37, 7, accent, paper);
    shape(p, "M42 23C74 19 101 -15 146 -6Q191 6 223 -20", undefined, gold);
    for (let i = 0; i < 4; i++) {
      p.save();
      p.translate(64 + 36 * i, [14, -3, -5, -3][i]);
      p.rotate([-0.45, -0.21, 0.15, -0.08][i] + 0.07 * Math.sin(t * 1.7 + i));
      shape(p, "M0 0Q3 -16 23 -18Q19 -1 0 0 M0 0Q20 0 26 17Q4 14 0 0", ink);
      bead(p, accent, -6, 0, 4);
      p.restore();
    }
  });
  p.save();
  p.translate(0, -19);
  p.rotate(0.072 * Math.sin(t * 2.3));
  bead(p, gold, 0, 3, 7, 10);
  bead(p, paper, 0, 2, 3, 5);
  shape(p, "M0 13C-20 -6 -48 17 -15 47L0 61L15 47C48 17 20 -6 0 13Z", gold, ink);
  shape(p, "M0 16V44 M-12 26H12", undefined, ink, 6);
  shape(p, "M0 16V44 M-12 26H12", undefined, paper, 2.3);
  p.restore();
};

const mappila: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, () => {
    shape(p, "M51 19Q91 -21 132 5Q195 44 207 -19Q177 16 138 -4Q88 -31 51 19", gold);
    shape(p, "M65 1C99 -62 155 -3 184 -32C172 -1 143 0 122 -13C98 -28 80 -11 65 1", accent);
    shape(p, "M75 9C112 -8 125 24 158 25Q148 34 130 24Q97 3 75 9", ink);
    floret(p, 91, 21, 12, accent, paper);
    floret(p, 211, -24, 10, ink, paper);
    for (let i = 0; i < 6; i++) bead(p, gold, 104 + 11 * i, -37 + 6 * Math.sin(0.66 * i), 3);
  });
  // The seated centre stays still while a circle of dancers closes and opens.
  floret(p, 0, 0, 15, accent, paper);
  p.save();
  p.rotate(t * 0.24);
  for (let i = 0; i < 12; i++) {
    p.rotate(turn / 12);
    const distance = 30 + 4 * Math.sin(4.5 * t);
    bead(p, i % 2 ? ink : accent, 0, distance, 5, 10);
    bead(p, gold, 0, distance - 1, 2.4, 5);
    bead(p, gold, 9, 36, 2.8);
  }
  p.restore();
};

const kodava: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, () => {
    p.translate(87, 24);
    p.scale(1, 0.9);
    p.rotate(0.04 * Math.cos(t * 1.6));
    shape(p, "M0 0Q68 -6 125 -46", undefined, gold, 3);
    for (let i = 0; i < 3; i++) {
      p.translate(32, -5);
      p.rotate(-0.21);
      shape(p, "M0 0Q-10 -29 14 -36Q27 -28 0 0 M0 0Q14 28 36 15Q34 0 0 0", ink);
      shape(p, "M15 -35L1 -2L34 15", undefined, paper, 1.4);
      for (let j = 0; j <= 2; j++) {
        bead(p, accent, -13 + 7 * j, -7 + 7 * (j % 2), 5.8);
        bead(p, paper, -15 + 7 * j, -9 + 7 * (j % 2), 1.5);
      }
    }
  });
  // Neeredpa, with the central vessel framed by those of the two companions.
  for (const i of [-1, 1, 0]) {
    p.save();
    p.translate(i * 55, 7 + 2.7 * Math.sin(t * 2.2 + i));
    p.scale(i ? 0.72 : 1, i ? 0.72 : 1);
    shape(
      p,
      "M-21 -37H21Q11 -25 22 -16C41 -5 32 29 13 31H-13C-32 29 -41 -5 -22 -16Q-11 -25 -21 -37",
      gold,
      ink,
    );
    shape(p, "M-30 -5Q0 7 30 -5M-29 5Q0 17 29 5", undefined, accent, 6);
    shape(p, "M-20 -32H20 M-18 -23H18 M-19 23Q0 31 19 23", undefined, ink, 2.6);
    shape(p, "M-12 -20L-21 -11 M-24 10L-20 17", undefined, paper, 3);
    floret(p, 0, 5, 12, ink, paper);
    p.restore();
  }
};

export const south: Record<string, Emblem> = {
  tamil,
  telugu,
  kannada,
  malayali,
  syrian,
  mappila,
  kodava,
};
