import type { Emblem } from "../traditions/types";

type Pen = CanvasRenderingContext2D;
const { PI, sin, cos } = Math;
const paths = new Map<string, Path2D>();

function draw(p: Pen, d: string, fill?: string, stroke?: string, width = 2) {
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
    p.strokeStyle = stroke;
    p.lineWidth = width;
    p.stroke(path);
  }
}
function dot(p: Pen, x: number, y: number, size: number, color: string) {
  p.beginPath();
  p.arc(x, y, size, 0, 2 * PI);
  p.fillStyle = color;
  p.fill();
}
function pair(p: Pen, paint: (side: number) => void) {
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    paint(side);
    p.restore();
  }
}

// A travelling glint catches the stitches in each phulkari flower in turn.
const sikh: Emblem = (p, t, { ink, gold, accent, paper }) => {
  const saffron = "#dd7629";
  for (let i = -3; i <= 3; i++) {
    const size = i === 0 ? 1 : Math.abs(i) === 1 ? 0.68 : Math.abs(i) === 2 ? 0.52 : 0.39;
    p.save();
    p.translate(Math.sign(i) * [0, 78, 140, 193][Math.abs(i)], 0);
    p.scale(size, size);
    for (let j = 0; j < 4; j++) {
      p.rotate(PI / 2);
      draw(p, "M0 -45L14 -27L0 -9L-14 -27Z", i % 2 ? accent : saffron, ink, 2.6);
      draw(p, "M0 -39V-15 M-5 -32V-22 M5 -32V-22", undefined, paper, 2.4);
      draw(p, "M27 -27L23 -9L9 -9L9 -23Z", i % 2 ? saffron : ink);
      draw(p, "M23 -23L12 -12", undefined, paper);
    }
    draw(p, "M-9 0L0 -9L9 0L0 9Z", gold);
    p.globalAlpha *= Math.pow((1 + cos(t * 2.8 - i * 0.87)) * 0.5, 6);
    draw(p, "M-19 0L-4 -4L0 -19L4 -4L19 0L4 4L0 19L-4 4Z", paper);
    p.restore();
  }
  pair(p, () => {
    for (const side of [-1, 1]) {
      p.save();
      p.scale(1, side);
      draw(p, "M43 16L78 38L141 31L204 20L222 0", undefined, gold);
      for (let j = 0; j < 8; j++) dot(p, 85 + j * 16, 43 - j * 2, 2.6, j % 2 ? ink : saffron);
      p.restore();
    }
  });
};

const awadhi: Emblem = (p, t, { ink, gold, accent, paper }) => {
  // Lit henna dishes from Sharar's description of a Lucknow procession.
  pair(p, (side) => {
    draw(p, "M63 9Q115 40 156 -4T220 -14M93 12Q132 13 154 -14T208 -29", undefined, gold);
    for (let i = 0; i < 4; i++) {
      p.save();
      p.translate([88, 121, 157, 190][i], [19, 15, -5, -25][i]);
      p.rotate([0.2, -0.4, -0.68, -0.1][i]);
      draw(p, "M0 0Q4 24 25 18Q17 2 0 0 M0 0Q4 -20 21 -15Q17 -4 0 0", i % 2 ? ink : accent);
      dot(p, -6, 0, 3, gold);
      p.restore();
    }
    p.translate(22, 0);
    draw(p, "M-7 -17H7V16H-7Z", side > 0 ? "#2a986a" : "#bc303e", ink);
    draw(p, "M-7 -1L7 -9M-7 10L7 2", undefined, gold);
    p.translate(0, -18);
    p.rotate(0.08 * sin(t * 6) + 0.06 * cos(t * 9 + side));
    p.scale(1, 1 + 0.07 * sin(t * 8 + side));
    draw(p, "M0 0C-15 -3 2 -18 -2 -26C4 -21 15 -5 0 0", gold);
    draw(p, "M0 -1Q-7 -4 0 -14Q6 -5 0 -1", ink);
  });
  draw(p, "M-52 12Q-35 31 -13 32L-23 40H23L13 32Q35 31 52 12Z", gold, ink);
  draw(p, "M-40 17Q0 27 40 17 M-56 11H56", undefined, paper, 3);
  for (let i = -4; i <= 4; i++) dot(p, i * 11, 13, 3.4, accent);
};

function blossom(p: Pen, x: number, y: number, r: number, color: string, heart: string) {
  for (let i = 0; i < 6; i++) {
    const angle = (i * PI) / 3;
    dot(p, x + r * 0.57 * cos(angle), y + r * 0.57 * sin(angle), r * 0.43, color);
  }
  dot(p, x, y, r * 0.38, heart);
}

const delhi: Emblem = (p, t, { ink, gold, accent, paper }) => {
  // Both ends of each garland stay pinned as the middle sways.
  pair(p, (side) => {
    const swing = sin(1.92 * t + side * 0.23);
    const saffron = "#ed8c24";
    for (let i = 0; i <= 16; i++) {
      const a = (i * PI) / 16,
        dip = sin(a);
      const x = 76 + 67 * cos(a) + side * 8 * swing * dip;
      const y = -27 + (49 + 3 * swing) * dip;
      if (i === 8) {
        p.save();
        p.translate(x, y);
        p.rotate(-0.24 * side * swing);
        draw(p, "M0 0L-7 18H7Z", gold);
        dot(p, 0, 18, 3.5, ink);
        p.restore();
      }
      blossom(p, x, y, i % 4 ? 7.5 : 11, i % 4 ? saffron : accent, i % 4 ? ink : paper);
    }
    draw(p, "M149 -25Q199 -13 215 23 M150 -25Q182 -35 207 -15", undefined, gold, 2.5);
    draw(
      p,
      "M163 -21Q163 1 181 2Q181 -13 163 -21M189 -8Q200 -23 221 -7Q207 1 189 -8M201 6Q177 2 174 15Q191 21 201 6",
      ink,
    );
    blossom(p, 215, 24, 12, accent, paper);
    blossom(p, 201, -18, 8, saffron, ink);
  });
};

const kumaoni: Emblem = (p, t, { ink, gold, accent, paper }) => {
  // A rice-paste water jar on an ochre ground, framed by the dots of a pichora.
  pair(p, () => {
    draw(p, "M39 -8H202L220 0L202 8H39", ink);
    draw(p, "M44 -24H202 M44 24H202", undefined, gold);
    for (let i = 0; i < 7; i++) {
      const x = 54 + i * 24;
      dot(p, x, 0, 3.4, paper);
      for (const j of [-1, 1]) {
        dot(p, x + 11, j * 15, 4 + 1.2 * sin(2.5 * t - i), accent);
        dot(p, x, j * 30, 2.4, gold);
      }
    }
  });
  draw(p, "M-30 -40H30V-30H41V30H30V40H-30V30H-41V-30H-30Z", accent, ink, 3);
  draw(p, "M-23 -34H23V-24H35V24H23V34H-23V24H-35V-24H-23Z", undefined, paper);
  draw(
    p,
    "M-15 -23H15Q8 -16 17 -9C30 3 19 18 11 19L16 24H-16L-11 19C-19 18 -30 3 -17 -9Q-8 -16 -15 -23Z",
    ink,
    paper,
    2.7,
  );
  draw(p, "M-18 -7Q0 -2 18 -7M-18 7Q0 12 18 7M-11 -16H11", undefined, paper);
  for (let i = -2; i <= 2; i++) dot(p, 7 * i, 2 - i * i * 0.38, 2.2, paper);
};

const kangra: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, (side) => {
    p.translate(52, 24);
    p.scale(1, side === 1 ? 1 : 0.84);
    draw(p, "M0 0L62 -61L89 -37L110 -51L172 0Z", ink);
    draw(
      p,
      "M17 -12L62 -56L88 -35L64 -44L59 -29L49 -32Z M92 -32L110 -47L140 -21L110 -36L110 -28Z",
      paper,
    );
    draw(p, "M0 0Q45 -29 91 -19Q150 0 172 0Q86 -6 0 0", accent, paper);
    draw(p, "M13 7Q105 -2 159 6M51 13H125", undefined, gold, 2.4);
  });
  draw(p, "M-29 -6Q-25 0 -35 6Q-43 22 -20 34L-26 39H26L20 34Q43 22 35 6Q25 0 29 -6Z", gold, ink);
  draw(p, "M-37 -8H37 M-36 12Q0 19 36 12 M-33 21Q0 27 33 21", undefined, ink, 4.8);
  draw(p, "M-32 -3H32 M-22 30H22", undefined, paper, 2.2);
  for (let i = -3; i <= 3; i++) dot(p, i * 9, 20 - 0.35 * i * i, 2.1, paper);
  for (let i = -1; i <= 1; i++) {
    const drift = 6 * sin(2 * t + i);
    p.beginPath();
    p.moveTo(i * 15, -14);
    p.bezierCurveTo(i * 15 + drift, -21, i * 15 - drift * 2, -30, i * 15 + drift, -39 - i * 3);
    p.strokeStyle = accent;
    p.lineWidth = 3.3;
    p.stroke();
  }
};

export const north: Record<string, Emblem> = { sikh, awadhi, delhi, kumaoni, kangra };
