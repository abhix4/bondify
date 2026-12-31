import type { Emblem } from "../traditions/types";

type Pen = CanvasRenderingContext2D;
const { PI, cos, sin } = Math;
const sides = [-1, 1];

// Only constant contours are cached. Motion comes from the pose of each piece.
const contours = new Map<string, Path2D>();
function trace(p: Pen, d: string, fill: string | null, stroke?: string, width = 2) {
  let path = contours.get(d);
  if (!path) {
    path = new Path2D(d);
    contours.set(d, path);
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

function pair(p: Pen, draw: () => void) {
  for (const sign of sides) {
    p.save();
    p.scale(sign, 1);
    draw();
    p.restore();
  }
}

function bloom(p: Pen, count: number, length: number, color: string, centre: string) {
  p.save();
  p.fillStyle = color;
  for (let i = 0; i < count; i++) {
    p.rotate((PI * 2) / count);
    p.beginPath();
    p.ellipse(0, length * 0.54, length * 0.2, length * 0.46, 0, 0, 2 * PI);
    p.fill();
  }
  dot(p, 0, 0, length * 0.29, centre);
  p.restore();
}

// Betel leaves part at the first glance, then drift on their stems.
const bengali: Emblem = (p, t, { ink, accent, gold, paper }) => {
  const open = 1 - Math.exp(-1.6 * t);
  p.save();
  p.rotate(t * 0.15);
  bloom(p, 12, 30, gold, ink);
  bloom(p, 8, 15, paper, accent);
  p.restore();
  pair(p, () => {
    trace(p, "M54 4Q78 -19 129 1T203 -7Q216 -18 209 -24", null, gold);
    trace(p, "M126 0Q167 -7 183 -27Q156 -29 126 0M157 9Q184 4 202 24Q178 26 157 9", accent);
    dot(p, 210, -24, 4, ink);
    dot(p, 213, 10, 3, gold);
    p.translate(18 + 64 * open, 3);
    p.rotate(0.48 + 0.72 * open + 0.1 * sin(t * 1.5));
    trace(
      p,
      "M0 -17C-15 -46 -46 -17 -21 12Q-6 29 0 43Q6 29 21 12C46 -17 15 -46 0 -17Z",
      "#28654c",
      gold,
      2.5,
    );
    trace(
      p,
      "M0 -26V35M0 -9Q-12 -6 -21 -13M0 -9Q12 -6 21 -13M0 4L-21 -3M0 4L21 -3M0 16L-13 8M0 16L13 8",
      null,
      "#f8d87a",
      1.7,
    );
  });
};

// Interlocking diamonds and crossed stitches inspired by a woven gamosa border.
const assamese: Emblem = (p, t, { ink, gold, paper }) => {
  const red = "#b8323b";
  p.save();
  p.lineJoin = "miter";
  for (let i = -4; i <= 4; i++) {
    const lift = cos(2.1 * t - i * 0.8);
    const size = (i === 0 ? 1.42 : i % 2 === 0 ? 0.95 : 0.58) + lift * 0.05;
    p.save();
    p.translate(i * 48, lift * 2.5);
    p.scale(size, size);
    trace(p, "M0 -21L21 0L0 21L-21 0Z", paper, red, 3);
    trace(p, "M0 -13L6 -7V-4H10L14 0L10 4H6V7L0 13L-6 7V4H-10L-14 0L-10 -4H-6V-7Z", red);
    trace(p, "M0 -6L6 0L0 6L-6 0Z", paper);
    p.restore();
  }
  pair(p, () => {
    for (const s of sides) {
      p.save();
      p.scale(1, s);
      trace(p, "M37 32H213M65 38H186", null, gold);
      for (let i = 0; i < 4; i++) {
        p.translate(48, 0);
        trace(p, "M-5 20L5 30M-5 30L5 20", null, ink, 2.5);
      }
      p.restore();
    }
  });
  p.restore();
};

// Cowries with ribbed lips roll gently in a scroll of gold wire.
const odia: Emblem = (p, t, { ink, gold, accent }) => {
  pair(p, () => {
    trace(
      p,
      "M12 7C46 70 93 -3 49 -4C26 -4 40 26 51 14C65 -2 124 -51 159 -13S212 19 219 1",
      null,
      gold,
      2.4,
    );
    trace(
      p,
      "M40 17Q21 -33 66 -37Q116 -39 135 15C143 36 169 33 166 15Q161 1 152 14",
      null,
      gold,
      1.5,
    );
    dot(p, 152, 14, 4, accent);
    dot(p, 218, 0, 3.5, ink);
    dot(p, 206, -8, 2.5, gold);
    p.translate(93, 4);
    p.rotate(0.7 + 0.17 * sin(1.4 * t));
    p.scale(0.72, 0.72);
    cowrie(p, gold);
  });
  p.save();
  p.rotate(-0.32 * cos(t * 1.5));
  cowrie(p, gold);
  p.restore();
};

function cowrie(p: Pen, rim: string) {
  trace(p, "M-9 -32C-45 -1 -12 44 0 38C15 43 40 -5 11 -32Q0 -42 -9 -32Z", "#fff9e4", rim, 3);
  trace(p, "M2 -33Q-5 -7 0 31Q-18 0 2 -33", "#70223d");
  p.save();
  p.translate(0, -24);
  for (let i = 0; i < 9; i++) {
    p.translate(0, 5.7);
    trace(p, "M-12 0L-6 -2M-1 -2L8 0", null, "#ae6123", 1.6);
  }
  p.restore();
}

// A pair of fish swim in towards the lotus, their fins and tails moving independently.
const maithil: Emblem = (p, t, { gold, ink: ivory }) => {
  const red = "#a31f31";
  const blue = "#275b89";
  pair(p, () => {
    p.translate(62 + 8 * cos(t), 3 * sin(t));
    p.rotate(sin(t) * 0.055);
    trace(p, "M43 -18Q54 -33 80 -35L71 -17M40 16Q54 33 74 32L65 16", gold, red);
    p.save();
    p.translate(91, 0);
    p.rotate(0.12 * sin(2.4 * t));
    trace(p, "M-5 0L44 -24Q28 0 44 24Z", ivory, red, 3);
    trace(p, "M3 0L35 -15L29 -5L9 0L29 5L35 15Z", red);
    p.restore();
    trace(p, "M0 0Q38 -50 94 0Q38 50 0 0Z", ivory, red, 3);
    trace(p, "M5 0Q39 -41 88 0Q39 41 5 0Z", gold, red);
    trace(p, "M27 -15Q46 0 27 15M32 -18Q51 0 32 18", null, red, 2.5);
    dot(p, 20, 0, 7, red);
    dot(p, 20, 0, 4, ivory);
    dot(p, 19, 0, 2.5, blue);
    trace(
      p,
      "M40 -16Q53 -10 44 -3Q55 4 41 14M52 -15Q66 -7 56 -2Q69 5 53 15M65 -10L77 0L65 10",
      null,
      blue,
      2.5,
    );
  });
  p.save();
  p.translate(0, 21);
  for (let i = -2; i <= 2; i++) {
    p.save();
    p.rotate(i * (0.53 + 0.04 * sin(1.6 * t)));
    trace(p, "M0 0Q-23 -28 0 -59Q23 -28 0 0Z", ivory, red, 2.5);
    trace(p, "M0 -8Q-12 -25 0 -47Q12 -25 0 -8", red);
    p.restore();
  }
  dot(p, 0, 0, 6, gold);
  p.restore();
};

// The moving highlight follows the little mirrors sewn into a potloi.
const meitei: Emblem = (p, t, { gold, paper, accent, ink }) => {
  p.save();
  for (const s of sides) {
    p.save();
    p.scale(1, s);
    trace(p, "M-211 8Q-151 46 -45 17M45 17Q151 46 211 8", null, gold, 2);
    trace(p, "M-182 27Q-120 47 -56 30M56 30Q120 47 182 27", null, gold, 1.5);
    p.restore();
  }
  for (let i = -3; i <= 3; i++) {
    p.save();
    p.translate(62 * i, 0);
    const size = i === 0 ? 1.04 : Math.abs(i) === 3 ? 0.41 : 0.56;
    p.scale(size, size);
    p.rotate(sin(t * 0.6) * 0.16);
    bloom(p, 10, 40, gold, ink);
    bloom(p, 10, 33, accent, gold);
    dot(p, 0, 0, 17, gold);
    dot(p, 0, 0, 13, paper);
    dot(p, 0, 0, 9, ink);
    const shine = ((1 + cos(1.9 * t - i * 0.64)) / 2) ** 5;
    const scale = 0.2 + shine * 0.56;
    p.scale(scale, scale);
    trace(p, "M0 -27Q2 -2 23 0Q2 2 0 27Q-2 2 -23 0Q-2 -2 0 -27", "#fff9de");
    p.restore();
  }
  p.restore();
};

// Coral-coloured beads sweep between botanical sprays.
const khasi: Emblem = (p, t, { gold, ink, paper }) => {
  pair(p, () => {
    p.translate(0, -23);
    trace(p, "M0 40Q77 40 164 0Q202 -17 216 13", null, gold, 1.8);
    for (let i = 1; i <= 10; i++) {
      const u = i / 10;
      const r = 8 - 3 * u;
      const x = 154 * u;
      const y = 40 - 36 * u * u + sin(t * 1.5 - 2 * u) * 2;
      dot(p, x, y, r, "#bd4836");
      dot(p, x - r * 0.25, y - r * 0.34, r * 0.27, "#ffc388");
    }
    p.translate(171, 3);
    p.rotate(-0.1 + 0.09 * sin(1.5 * t));
    trace(
      p,
      "M-16 0Q-21 -26 -46 -21Q-38 -5 -16 0M0 5Q16 13 7 38Q-7 21 0 5M13 6Q34 24 40 10Q31 2 13 6",
      ink,
    );
    bloom(p, 5, 27, gold, paper);
    bloom(p, 5, 21, paper, "#bd4836");
  });
  p.save();
  p.translate(0, 14 + sin(t * 1.5) * 2);
  p.rotate(0.1 * sin(t * 1.5));
  bloom(p, 7, 30, gold, paper);
  bloom(p, 7, 23, paper, ink);
  dot(p, 0, 0, 6, "#bd4836");
  p.restore();
};

// A clay tumdak with a wider bass head, framed by branches of green leaves.
const santal: Emblem = (p, t, { ink, gold, accent, paper }) => {
  pair(p, () => {
    trace(p, "M39 14Q121 -28 207 5", null, gold, 3);
    for (let i = 0; i < 4; i++) {
      p.save();
      p.translate(67 + i * 36, 2.5 * (i - 1.5) ** 2 - 4);
      for (const s of sides) {
        p.save();
        p.rotate(s * 0.74 + 0.12 * sin(t * 1.5 + i * 0.57));
        trace(p, "M0 0C6 -11 30 -17 43 0Q29 21 0 0Z", i % 2 ? "#487047" : "#255845");
        trace(p, "M0 0H38M12 0L18 -5M20 0L26 6M24 0L31 -5", null, "#f2d989", 1.5);
        p.restore();
      }
      if (i % 2 === 0) bloom(p, 5, 10, accent, gold);
      p.restore();
    }
  });
  p.save();
  p.rotate(-0.18 + 0.035 * sin(4.2 * t));
  trace(p, "M-42 -31Q0 -35 49 -20V20Q0 35 -42 31Z", accent, ink, 2.5);
  trace(p, "M-39 27L-19 -30L4 29L24 -24L43 19M-38 -26L-17 30L4 -29L24 24L43 -19", null, paper, 2.3);
  trace(p, "M-7 -30V30M0 -30V30", null, gold, 3);
  for (const s of sides) {
    p.save();
    p.translate(s === -1 ? -42 : 49, 0);
    const scale = s === -1 ? 1 : 0.67;
    p.scale(scale, scale);
    trace(p, "M0 -31A12 31 0 1 1 0 31A12 31 0 1 1 0 -31Z", paper, ink, 3);
    trace(p, "M0 -22A7 22 0 1 1 0 22A7 22 0 1 1 0 -22Z", gold);
    p.restore();
  }
  p.restore();
};

export const east: Record<string, Emblem> = {
  bengali,
  assamese,
  odia,
  maithil,
  meitei,
  khasi,
  santal,
};
