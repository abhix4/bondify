import type { Film } from "./stage";

type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
type Shot = Parameters<Film>[0];
const { PI, cos, sin } = Math;
const tau = PI * 2;
const pearl = "#fff2ca";

function ease(v: number) {
  const n = Math.max(0, Math.min(1, v));
  return n * n * (3 - 2 * n);
}

function wash(p: Pen, x: number, y: number, u: number, v: number, ...colors: string[]) {
  const fill = p.createLinearGradient(x, y, u, v);
  colors.forEach((c, i) => fill.addColorStop(i / (colors.length - 1), c));
  return fill;
}

const gilt = "#ecb151";

function box(p: Pen, x: number, y: number, w: number, h: number, color: Paint) {
  p.fillStyle = color;
  p.fillRect(x, y, w, h);
}

function oval(p: Pen, x: number, y: number, w: number, h: number, color: Paint, angle = 0) {
  p.beginPath();
  p.ellipse(x, y, w, h, angle, 0, tau);
  p.fillStyle = color;
  p.fill();
}

function glow(p: Pen, x: number, y: number, radius: number, color: string) {
  const halo = p.createRadialGradient(x, y, 0, x, y, radius);
  halo.addColorStop(0, color);
  halo.addColorStop(1, color.slice(0, 7) + "00");
  box(p, x - radius, y - radius, radius * 2, radius * 2, halo);
}

function stroke(p: Pen, color: Paint, w = 1) {
  p.lineWidth = w;
  p.strokeStyle = color;
  p.stroke();
}

function line(p: Pen, x: number, y: number, u: number, v: number, c: Paint, width = 1) {
  p.beginPath();
  p.moveTo(x, y);
  p.lineTo(u, v);
  stroke(p, c, width);
}

function poly(p: Pen, fill: Paint, ...coords: number[]) {
  p.beginPath();
  for (let i = 0; i < coords.length; i += 2) p.lineTo(coords[i], coords[i + 1]);
  p.closePath();
  p.fillStyle = fill;
  p.fill();
}

function bridge(s: Shot) {
  return Math.max(s.exit, s.kind === "cover" ? 0 : 1 - s.enter);
}

function shimmer(p: Pen, y: number, h: number, t: number, color: string) {
  for (let i = 0; i < 83; i++) {
    const x = ((i * 373) % 762) - 21 + sin(t + i) * 13;
    const v = y + ((137 * i) % h);
    oval(p, x, v, 3 + 18 * (1 + sin(i * 7 + t * 1.8)), 1.2, color);
  }
}

function pinkPetals(p: Pen, t: number) {
  for (let i = 0; i < 16; i++) {
    const y = ((i * 137 + t * (27 + (i % 7) * 6)) % 1360) - 40;
    const x = ((i * 311) % 771) - 28 + 27 * sin(i + y / 79);
    oval(
      p,
      x,
      y,
      4 + (i % 6),
      1 + 3 * Math.abs(sin(i + t)),
      i % 2 ? "#da497474" : "#ffb0b9ad",
      t + i,
    );
  }
}

function paint(p: Pen, d: string, colour: Paint, edge?: string, w = 1.5) {
  const shape = new Path2D(d);
  p.fillStyle = colour;
  p.fill(shape);
  if (edge) {
    p.strokeStyle = edge;
    p.lineWidth = w;
    p.stroke(shape);
  }
}

// The swans carry opposite ends of a pearl chain. The two rings slide
// together while the chain goes slack and trails through the water.
function betrothal(p: Pen, separation: number, u: number, t: number) {
  const lock = ease((u - 0.44) / 0.15);
  for (const side of [-1, 1]) {
    p.save();
    p.translate(360, -166);
    p.scale(side, 1);
    const x = separation + 14;
    for (let i = 0; i < 19; i++) {
      const f = i / 18;
      const px = separation + 3 + f * 11 + sin(PI * f) * (6 + 3 * sin(t * 1.4));
      const py = f * (31 + lock * 7) + 3 * sin(t * 2) * f;
      oval(p, px, py, 2.4, 2.4, i % 2 ? "#ac5d25" : pearl);
    }
    const y = 56 + lock * 7 + 3 * sin(t * 2);
    p.translate(x, y);
    p.rotate(0.14 * sin(t * 2 + side));
    p.beginPath();
    p.arc(0, 0, 25, 0, tau);
    stroke(p, "#9f5428", 9);
    stroke(p, gilt, 6);
    poly(p, "#e7fcff", -12, -32, -6, -38, 6, -38, 12, -32, 0, -21);
    stroke(p, "#b87837", 1.9);
    p.restore();
  }
  const gleam = lock * (0.55 + 0.45 * cos(t * 5));
  if (gleam) {
    p.save();
    p.translate(360, -123);
    p.rotate(0.28 * t);
    p.scale(gleam, gleam);
    paint(p, "M-21 0Q0 -3 0 -31Q3 -1 21 0Q0 3 0 31Q-2 0 -21 0", "#fff");
    p.restore();
  }
}

// Each neck is the other half of a heart. The two birds approach from opposite banks.
function swan(p: Pen, t: number, side: number, separation: number) {
  p.save();
  p.translate(360 - side * separation, 2 * sin(2.2 * t + side));
  p.scale(side, 1);
  p.beginPath();
  p.moveTo(-263, -87);
  p.bezierCurveTo(-183, -53, -122, -107, -53, -45);
  p.bezierCurveTo(-71, -85, -147, -121, -125, -188);
  p.bezierCurveTo(-102, -247, -24, -228, -20, -181);
  p.lineTo(-44, -177);
  p.bezierCurveTo(-73, -210, -119, -177, -86, -137);
  p.bezierCurveTo(-56, -99, 8, -68, -15, -20);
  p.bezierCurveTo(-39, 12, -190, 8, -222, -28);
  p.closePath();
  p.fillStyle = wash(p, 0, -187, 0, 0, "#fff8da", "#fffbef", "#edbca7");
  p.fill();
  stroke(p, "#aa6954", 2.2);
  poly(p, "#e78b38", -29, -192, -21, -190, 0, -166, -32, -176);
  stroke(p, "#8f3e30", 1.3);
  oval(p, -38, -192, 5, 4, "#342b36");
  oval(p, -37, -193, 1.6, 1.6, "#ffffff");
  for (let i = 0; i < 6; i++) {
    const x = -224 + i * 11;
    const y = -111 + 15 * i + 3 * sin(t + i) - (6 - i) * 4 * (1 + sin(t * 1.64 + side * 0.45));
    p.beginPath();
    p.moveTo(-66, -40 + 4 * i);
    p.bezierCurveTo(-83, y, x + 34, y + 32, x, y);
    p.quadraticCurveTo(x + 29, -11, -66, -40 + i * 4);
    p.fillStyle = wash(p, x, y, -76, -18, "#fff7eb", "#f8ead5", "#e5a493");
    p.fill();
    stroke(p, "#b77451", 1.6);
  }
  for (let i = 0; i <= 6; i++) {
    oval(p, -118 + i * 5.4, -129 - i * 2.3, 4, 4, "#e4a045");
    oval(p, -119 + i * 5.4, -130 - i * 2.3, 2, 2, pearl);
  }
  p.restore();
}

// Reflect the live type in a single canvas copy at the actual export scale.
function mirror(p: Pen, y: number, h: number, compression: number, t: number) {
  const sx = p.canvas.width / 720,
    sy = p.canvas.height / 1280;
  p.save();
  // Skip alternating bands so the lettering reads as broken light on the water.
  p.beginPath();
  for (let i = 0; i < 31; i++) {
    const v = i / 31;
    const depth = (h * compression) / 31;
    const span = (317 + 12 * sin(i + t)) * (1 - 0.24 * v);
    p.rect(360 - span, y + 4 + v * h * compression, 2 * span, depth * (0.94 - 0.64 * v));
  }
  p.clip();
  p.globalAlpha = 0.27;
  p.translate(360 + 4 * sin(3 * t), y + 4);
  p.transform(1, 0, 0.034 * cos(2 * t), -compression, 0, 0);
  p.drawImage(p.canvas, sx * 22, (y - h) * sy, sx * 676, sy * h, -338, -h, 676, h);
  p.restore();
  for (let j = 0; j < 38; j++) {
    const f = j / 38;
    const x = 98 + ((j * 379) % 553) + 9 * sin(t * 2 + f * 8);
    oval(
      p,
      x,
      y + 4 + h * f * compression,
      33 + 22 * sin(t + j),
      1.1,
      j % 2 ? "#fff9d87a" : "#d46f8330",
    );
  }
}

const pichola: Film = (s) => {
  const { p, t, kind, u } = s;
  const finale = kind === "closing",
    first = kind === "cover";
  const shore = finale ? 220 : 427;
  box(
    p,
    0,
    0,
    720,
    1280,
    wash(p, 0, shore + 128, 0, 1280, "#f9ceb5", "#fff0de", "#fcb6a0", "#935478"),
  );
  const panorama = kind === "event" ? s.venue : s.picture;
  panorama(0, 0, 720, shore + 125, 0.38 + 0.22 * u, 1);
  box(
    p,
    0,
    shore - 80,
    720,
    208,
    wash(p, 0, shore - 80, 0, shore + 122, "#f7bcac00", "#f7bcac91", "#f9ceb5"),
  );
  if (kind !== "event") s.actor(30 + 650 * u, shore + 28, finale ? 0.32 : 0.58);
  const center = finale ? 590 : first ? 724 : 743;
  glow(p, 360, center, 485, "#fff5dedf");
  shimmer(p, shore, 1280 - shore, t, "#fff6d978");
  s.text(360, center, finale ? 0.95 : first ? 1.13 : 0.93, {
    ink: "#772140",
    gold: "#a05828",
    face: "calligraphy",
    layout: "inline",
  });
  if (!finale) mirror(p, first ? 990 : 970, first ? 518 : 442, first ? 0.26 : 0.31, t);
  const y = finale ? 1092 : 1266;
  const scale = finale ? 1.13 : first ? 0.81 : 0.67;
  const separation = (1 - ease((u - 0.07) * 2.15)) * (first ? 230 : 48);
  p.save();
  p.translate(360, y);
  p.scale(scale, scale);
  p.translate(-360, 0);
  swan(p, t, -1, separation);
  swan(p, t, 1, separation);
  betrothal(p, separation, u, t);
  p.restore();
  if (finale) mirror(p, y + 8, 254, 0.69, t);
  shimmer(p, y - 6, finale ? 171 : 19, t, "#ffefcdae");
  pinkPetals(p, t);

  // Concentric waves spread from the instant the two beaks meet.
  const ripple = bridge(s);
  if (ripple > 0) {
    p.save();
    p.translate(360, y - 166 * scale);
    p.scale(1, 0.74);
    for (let i = 3; i >= 0; i--) {
      const radius = (1640 + 36 * i) * ripple;
      oval(p, 0, 0, radius, radius, i === 0 ? "#ffd8c5" : i === 1 ? "#ffeccfac" : "#ffd4be50");
      stroke(p, pearl, 2.5);
    }
    p.restore();
  }
};

// Inlaid walnut shutters. Their edges move in perspective while the hinges
// stay fixed to the carved uprights on either side of the lake.
function shutter(p: Pen, side: number, opened: number) {
  p.save();
  p.translate(side === 1 ? 0 : 720, 0);
  p.scale(side, 1);
  const width = 1 - 0.91 * sin(opened * PI * 0.5);
  p.transform(width, opened * 0.19, 0, 1, 0, -opened * 64);
  box(
    p,
    -2,
    -40,
    364,
    1360,
    wash(p, 0, 0, 364, 0, "#2b1321", "#8d4934", "#5a2925", "#8a4734", "#361820"),
  );
  for (let i = 0; i < 12; i++) {
    const x = 16 + 28 * i;
    p.beginPath();
    p.moveTo(x, 0);
    p.bezierCurveTo(x - 9, 305, x + 13, 626, x, 1338);
    stroke(p, "#23142e42", 2.7);
  }
  for (const x of [10, 26, 333, 350]) {
    box(p, x, 0, 6, 1320, gilt);
  }
  for (const center of [326, 962]) {
    const field = wash(p, 0, center - 259, 0, center + 259, "#271320", "#753D36", "#442420");
    box(p, 44, center - 270, 269, 540, field);
    p.lineWidth = 4;
    p.strokeStyle = "#d89b60";
    p.strokeRect(44, center - 270, 269, 540);
    p.save();
    p.beginPath();
    p.rect(48, center - 266, 261, 532);
    p.clip();
    for (let row = -6; row <= 6; row++) {
      for (let col = -2; col <= 2; col++) {
        const u = 178 + col * 74 + (row % 2) * 37,
          v = center + row * 45;
        poly(p, "#311c281c", u - 37, v, u, v - 45, u + 37, v, u, v + 45);
        stroke(p, "#c4864ebd", 1.6);
        for (const a of [0, PI / 2]) {
          oval(p, u, v, 14, 4, "#c99561", a);
        }
        oval(p, u, v, 4, 4, pearl);
      }
    }
    p.restore();
  }
  for (const y of [47, 641, 1234]) {
    box(p, 0, y - 7, 360, 14, wash(p, 0, y - 7, 0, y + 7, "#4d241d", "#c99362", "#401d1e"));
    for (let j = 0; j < 10; j++) oval(p, 23 + j * 34, y, 3.5, 3.5, "#ffd481");
  }
  oval(p, 295, 642, 31, 37, gilt);
  oval(p, 295, 667, 23, 29, "#301720");
  stroke(p, gilt, 6);
  oval(p, 295, 640, 8, 8, "#ffe494");
  p.restore();
}

function floweringBranch(p: Pen, side: number, t: number) {
  p.save();
  p.translate(side === 1 ? 0 : 720, 20);
  p.scale(side, 1);
  p.rotate(0.034 * sin(t * 0.9 + side));
  for (let j = 0; j < 3; j++) {
    const h = 90 + j * 45;
    p.beginPath();
    p.moveTo(0, 72);
    p.quadraticCurveTo(120, 26, 304 - 73 * j, h);
    stroke(p, "#5c382f", 6 - j);
    for (let i = 0; i < 24; i++) {
      const f = (i + 0.6) / 24;
      const x = 240 * (1 - f) * f + (304 - 73 * j) * f * f;
      const y = 72 * (1 - f) ** 2 + 52 * (1 - f) * f + h * f * f;
      const a = i * 11 + j;
      const u = x + 18 * sin(a),
        v = y + 21 * cos(a);
      line(p, x, y, u, v, "#85503e", 1.4);
      oval(p, x, y, 13, 5, i % 2 ? "#516651" : "#838d5b", a);
      for (let k = 0; k < 5; k++) {
        const az = (k * tau) / 5 + a;
        oval(p, u + 6 * cos(az), v + 6 * sin(az), 7, 5, i % 2 ? "#f89aa9" : "#ffe3da", az);
      }
      oval(p, u, v, 3.5, 3.5, "#be5d46");
    }
  }
  p.restore();
}

// A kingfisher watches the shikara from the blossom branch, darts along
// the side of the window and skims the boat's wake.
function kingfisher(p: Pen, t: number, u: number, closing: boolean) {
  const dive = ease((u - 0.27) / 0.24),
    fly = ease((u - 0.48) / 0.49);
  const lake = closing ? 537 : 1158;
  const x = 158 - 109 * ease((u - 0.21) / 0.12) + 28 * dive + 743 * fly;
  const y = 146 + (lake - 146) * dive - 408 * fly ** 1.9;
  if (dive > 0.93 && fly < 0.37) {
    for (let j = 0; j < 9; j++) {
      const v = fly * 2.8;
      oval(p, 80 + v * (j * 17 - 51), lake + 14 - v * (1 - v) * (104 + j * 21), 2.6, 5, "#fff7d5");
    }
  }
  p.save();
  p.translate(x, y);
  p.rotate(0.13 * sin(t * 3) + 1.01 * sin(PI * dive) - 0.53 * fly);
  p.scale(0.72 + 0.46 * fly, 0.72 + 0.46 * fly);
  const flap = dive > 0.03 ? sin(t * 13) : 0;
  paint(p, "M-30 -2L-111 -17L-82 4L-106 7L-34 14Z", "#163356", pearl);
  oval(p, -5, 0, 52, 30, wash(p, 0, -20, 0, 35, "#238995", "#f89826", "#d5521a"), -0.26);
  oval(p, 31, -21, 26, 24, "#184457");
  paint(p, "M38 -5Q29 20 10 24L14 3Z", pearl);
  paint(p, "M47 -25L110 -15L46 -12Z", "#14233a");
  line(p, 48, -16, 95, -16, "#d5793b", 2);
  oval(p, 39, -26, 6, 6, "#111722");
  oval(p, 40, -28, 2.3, 2.3, "#fff");
  for (let i = 0; i < 7; i++) oval(p, 9 + i * 6, -36 - 6 * sin(i * 0.57), 2, 5, "#75d6e2", 0.7);
  p.save();
  p.translate(9, -9);
  p.rotate(0.85 * flap);
  for (let j = 0; j < 7; j++) {
    oval(
      p,
      -37 + j * 3,
      -13 + 5 * j,
      52 - j * 4,
      10,
      j % 2 ? "#136081" : "#108e9f",
      0.37 - j * 0.067,
    );
    stroke(p, "#6de2df", 1.5);
  }
  p.restore();
  p.restore();
}

const dal: Film = (s) => {
  const { p, kind, t, u } = s;
  const end = kind === "closing",
    event = kind === "event";
  const focus = 0.25 + 0.5 * u;
  if (end) {
    s.picture(0, 0, 720, 670, focus, 1);
    box(
      p,
      0,
      441,
      720,
      839,
      wash(p, 0, 441, 0, 1270, "#d4d5ef00", "#f8eeed", "#fff7f2", "#cbbdd7"),
    );
    s.actor(50 + 620 * u, 490, 0.64);
  } else {
    if (event) s.venue(0, 0, 720, 1280);
    else s.picture(0, 0, 720, 1280, focus, 1);
    box(
      p,
      0,
      0,
      720,
      873,
      wash(p, 0, 0, 0, 873, "#e4d9e5bd", "#fffbf5fa", "#fff5f2fa", "#f8ecfdde", "#efebfb00"),
    );
    if (!event) {
      shimmer(p, 950, 330, t, "#fff8deb0");
      s.actor(40 + 620 * u, 1111, 0.93);
    }
  }
  pinkPetals(p, t);
  floweringBranch(p, -1, t);
  floweringBranch(p, 1, t);
  kingfisher(p, t, u, end);
  s.text(360, end ? 867 : 451, 0.96, {
    face: "calligraphy",
    layout: "stack",
    ink: "#3a365e",
    gold: "#98632f",
  });
  // The meeting rails close on the cut. Each following view opens a little wider.
  const opened = (1 - s.exit) * s.enter;
  shutter(p, 1, opened);
  shutter(p, -1, opened);
  if (opened > 0) {
    box(p, 0, 1255, 720, 25, wash(p, 0, 1255, 0, 1280, "#bd875e", "#623032", "#2a1522"));
  }
};

// The camera looks through three depths of coconut fronds. Their tips move
// farther than their stems, and at a different rate from the houseboat.
function canopy(
  p: Pen,
  x: number,
  y: number,
  angle: number,
  length: number,
  t: number,
  shade: boolean,
) {
  p.save();
  p.translate(x, y);
  p.rotate(angle + 0.036 * sin(t + x));
  p.scale(length / 400, length / 400);
  const colors = shade
    ? ["#0e372d", "#154c38", "#19563c", "#0d342c"]
    : ["#6f9c4a", "#528145", "#8aab52", "#375f28"];
  for (const side of [-1, 1]) {
    for (let j = 0; j < 22; j++) {
      const f = j / 22,
        u = f * 400,
        v = 119 * f * f;
      const len = (1 - f * f) * (86 + 29 * sin(3 * f) + 11 * cos(8 * j));
      const tip = u + len * (0.58 + 0.37 * f);
      const drop = v + len * (side * 0.79 + 0.17 + 0.45 * f) + 7 * sin(1.9 * t + f * 2);
      p.beginPath();
      p.moveTo(u, v);
      p.quadraticCurveTo(u + len * 0.04, v + side * len * 0.5, tip, drop);
      p.quadraticCurveTo(u + len * 0.3, v + side * len * 0.46, u + 10, v + 6 * f);
      p.fillStyle = colors[j % colors.length];
      p.fill();
    }
  }
  p.beginPath();
  p.moveTo(0, 0);
  p.quadraticCurveTo(200, 0, 400, 119);
  stroke(p, "#776632", 4);
  p.restore();
}

function palmWipe(p: Pen, a: number) {
  if (a <= 0) return;
  p.save();
  p.translate(-80, 1360);
  const edge = -1.68 + a * 1.72;
  p.beginPath();
  p.moveTo(0, 0);
  p.arc(0, 0, 1720, -1.68, edge);
  p.closePath();
  p.fillStyle = "#123f35";
  p.fill();
  p.clip();
  p.rotate(edge);
  for (let i = 0; i < 46; i++) {
    const x = i * 36;
    p.beginPath();
    p.moveTo(x, 0);
    p.quadraticCurveTo(x + 45, -110, x + 390, -440);
    p.quadraticCurveTo(x + 134, -180, x + 30, 0);
    p.fillStyle = i % 2 ? "#326945" : "#235b43";
    p.fill();
  }
  line(p, 0, 0, 1680, 0, "#d8b565", 11);
  p.restore();
}

function egret(p: Pen, x: number, y: number, scale: number, t: number) {
  p.save();
  p.translate(x, y + 8 * sin(t * 3));
  p.scale(scale, scale);
  line(p, -27, 3, -125, 9, "#422c2b", 4);
  line(p, -29, 6, -111, 17, "#8e5022", 3);
  paint(
    p,
    "M-65 0Q-23 -29 31 -10C15 -37 29 -59 68 -45L67 -33Q31 -34 48 -16Q59 26 -65 0",
    "#fff9d9",
    "#815f36",
  );
  oval(p, 68, -39, 14, 10, pearl);
  oval(p, 73, -41, 2.8, 2.8, "#182418");
  poly(p, "#e19324", 78, -42, 134, -33, 78, -35);
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side * 0.47 + 0.65, 0.72 * cos(t * 4.7 + side * 0.28) + 0.23);
    for (let i = 0; i < 8; i++) {
      oval(
        p,
        -56 + i * 10,
        -51 + i * 3,
        14,
        86 - 6 * i,
        side === 1 ? "#fffaed" : "#d8c7a0",
        -0.87 + 0.115 * i,
      );
      stroke(p, "#ab8853", 1.2);
    }
    p.restore();
  }
  p.restore();
}

const kumarakom: Film = (s) => {
  const { p, t, kind, u } = s;
  const ending = kind === "closing",
    event = kind === "event";
  const tilt = kind === "cover" ? 1 - ease(s.local / 2.1) : 0;
  const pan = 119 * tilt + 45 * cos(u * PI);
  if (ending) {
    s.picture(0, 0, 720, 770, 0.75 - 0.5 * u, 1);
    box(
      p,
      0,
      472,
      720,
      808,
      wash(p, 0, 472, 0, 1280, "#1b6a5e00", "#184d43", "#0a3933", "#082b26"),
    );
    s.actor(144 + 394 * u, 542, 0.79);
    shimmer(p, 555, 142, t, "#f3e9ad6c");
    s.text(367, 934, 0.92, { ink: "#fff0be", gold: "#f8bf65", face: "book", italic: true });
  } else {
    const offset = 215 * tilt;
    box(p, 0, 0, 720, 1280, "#ffe6ae");
    if (event) s.venue(0, 0, 720, 1280);
    else s.picture(0, offset, 720, 1280, 0.47 + 0.24 * u, 1);
    box(
      p,
      0,
      0,
      720,
      885 + offset,
      wash(
        p,
        0,
        0,
        0,
        885 + offset,
        "#f0d986a8",
        "#fbf3c9f3",
        "#fff9d9f8",
        "#fcf1bfdc",
        "#f8c57800",
      ),
    );
    if (!event) {
      shimmer(p, 985, 294, t, "#fff5c873");
      s.actor(105 + 505 * u, 1120 + offset, 0.91);
    }
    // A sunlit clearing opens on the left of the leaning palm trunk.
    s.text(303, 555 + offset * 0.41, 0.86, {
      ink: "#184937",
      gold: "#9c621d",
      align: "left",
      layout: "diagonal",
      face: "calligraphy",
    });
  }
  p.save();
  for (let i = 0; i < 3; i++) {
    const flight = ease((u - 0.11 * i) / 0.79);
    egret(
      p,
      -114 + 984 * flight,
      (ending ? 548 : 1075) - flight * (ending ? 368 : 294) - 32 * i,
      0.89 - 0.17 * i,
      t + i * 0.49,
    );
  }
  if (ending) {
    p.translate(720, 0);
    p.scale(-1, 1);
  }
  p.translate(0, pan * 0.65);
  p.beginPath();
  p.moveTo(820, 1137);
  p.quadraticCurveTo(575, 603, 668, 91);
  stroke(p, "#4b3520", 57);
  stroke(p, "#8f6633", 41);
  for (let i = 0; i < 32; i++) {
    const f = i / 32,
      x = 668 - 186 * f + 338 * f * f,
      y = 91 + 1024 * f + 22 * f * f;
    line(p, x - 16, y + 2, x + 17, y - 4, "#533723", 6);
    line(p, x - 17, y + 8, x + 16, y + 2, "#bc9455", 2);
  }
  canopy(p, 660, 95, 2.64, 580, t, false);
  canopy(p, 655, 122, 2.9, 615, t, true);
  canopy(p, 673, 72, 1.38, 596, t + 0.41, true);
  canopy(p, -62, pan * 0.67 - 84, 0.03, 483, t + 0.64, true);
  canopy(p, -62, pan * 0.5 - 80, 0.51, 340, t + 0.92, false);
  canopy(p, -84, 1284, -0.68, 323, t + 0.62, true);
  p.restore();
  palmWipe(p, bridge(s));
};

function wick(p: Pen, x: number, y: number, r: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(r, r);
  const tip = 6 * sin(t * 6 + x) + 3 * cos(t * 10 + y),
    rise = -34 - 5 * cos(8 * t + x);
  p.beginPath();
  p.moveTo(0, 0);
  p.bezierCurveTo(-23, -3, tip - 1, rise + 13, tip, rise);
  p.bezierCurveTo(tip + 2, rise + 14, 24, -4, 0, 0);
  p.fillStyle = wash(p, 0, rise, 0, 0, "#ff6314", "#ffb327", "#fff6ae");
  p.fill();
  oval(p, 0.5, -8, 4.6, 8.5, "#fffbe5");
  p.restore();
}

function diya(p: Pen, x: number, y: number, scale: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  for (let j = 0; j < 8; j++) {
    oval(p, 6 * sin(t + j), 25 + j * 6, 16 - j, 1.7, "#ffcc619b");
  }
  oval(p, 0, 17, 35, 5, "#c95b3c");
  for (let j = 0; j < 16; j++) {
    const a = (j * tau) / 16;
    oval(p, 33 * cos(a), 15 + 5 * sin(a), 5, 4, j % 2 ? "#f28c1d" : "#ec5145");
  }
  p.beginPath();
  p.moveTo(-34, -1);
  p.quadraticCurveTo(0, 37, 34, -1);
  p.fillStyle = gilt;
  p.fill();
  oval(p, 0, -1, 34, 5, "#ffc353");
  oval(p, 0, -1, 24, 3, "#8b4117");
  wick(p, 0, -2, 1.12, t + x * 0.019);
  p.restore();
}

function aarti(p: Pen, x: number, y: number, scale: number, t: number) {
  p.save();
  p.translate(x, y);
  p.rotate(0.042 * sin(t * 1.78 + x));
  p.scale(scale, scale);
  const post = gilt;
  box(p, -18, -399, 36, 411, post);
  for (let j = 0; j < 5; j++) {
    const v = -108 - j * 64,
      w = 178 - 32 * j,
      n = 11 - 2 * j;
    oval(p, 0, v + 36, 30, 9, gilt);
    oval(p, 0, v + 23, 66 - j * 10, 13, gilt);
    oval(p, 0, v + 3, w, 21, gilt);
    oval(p, 0, v - 4, w, 10, "#facc60");
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * 31;
      oval(p, u, v - 7, 13, 7, "#a66323");
      wick(p, u, v - 10, 1.14, t + 0.26 * i + 2.3 * j);
    }
    for (let j = -4; j <= 4; j++) oval(p, j * w * 0.18, v + 12, 3.5, 3.5, "#fff2b8");
  }
  oval(p, 0, -401, 20, 12, post);
  wick(p, 0, -409, 2, t + 0.47);
  p.restore();
}

function flameWipe(p: Pen, a: number, t: number) {
  if (!a) return;
  const top = 1410 - 1750 * a;
  for (let j = 0; j < 3; j++) {
    const y = top + 71 * j;
    p.beginPath();
    p.moveTo(-170, 1280);
    p.lineTo(-170, y);
    for (let x = -170; x < 790; x += 120) {
      const wind = 40 * sin(4 * t + j + x);
      p.bezierCurveTo(x + 46, y, x + 40 + wind, y - 34, x + 64 + wind, y - 108);
      p.quadraticCurveTo(x + 78, y + 40, x + 120, y);
    }
    p.lineTo(780, 1280);
    p.closePath();
    p.fillStyle = ["#ff761896", "#ffb136d4", "#ffdc8d"][j];
    p.fill();
  }
}

function templeBell(p: Pen, x: number, drop: number, t: number) {
  p.save();
  p.translate(x, -35);
  p.rotate(0.095 * sin(t * 2.6 + 0.008 * x));
  for (let y = 0; y < drop; y += 14) {
    p.beginPath();
    p.ellipse(0, y, 5, 12, 0, 0, tau);
    stroke(p, gilt, 4);
  }
  p.translate(0, drop);
  const bronze = gilt;
  paint(p, "M-50 65C-26 51 -49 0 0 0C49 0 26 51 50 65L57 71H-57Z", bronze, "#ffd482", 2);
  for (const y of [7, 15, 54, 61]) oval(p, 0, y, y < 20 ? 31 : 44, 4, bronze);
  for (let i = -3; i <= 3; i++) oval(p, i * 9, 36, 3, 9, i % 2 ? "#cc551d" : "#893519");
  oval(p, 0, 71, 55, 8, "#702419");
  stroke(p, "#ffd58b", 3);
  const swing = 22 * sin(t * 2.6 + 0.008 * x + 0.7);
  line(p, 0, 68, swing, 83, "#da9740", 6);
  oval(p, swing, 83, 10, 12, gilt);
  p.restore();
}

const ganga: Film = (s) => {
  const { p, t, u, kind } = s;
  const ending = kind === "closing",
    event = kind === "event";
  if (event) s.venue(0, 0, 720, 1280);
  else s.picture(0, 0, 720, 1280, 0.65 - 0.23 * u, 1);
  box(
    p,
    0,
    0,
    720,
    1280,
    wash(
      p,
      0,
      0,
      0,
      1280,
      "#130d24ee",
      "#290e21eb",
      "#240d22d9",
      "#3e132c74",
      "#5e1e2447",
      "#1c0d22ab",
    ),
  );
  if (ending) {
    box(p, 0, 0, 720, 1280, "#1c0819a5");
    for (let j = 0; j < 26; j++) {
      const a = (j * tau) / 26 + 0.09 * t;
      diya(p, 360 + 306 * cos(a), 638 + 468 * sin(a), 0.68 + 0.23 * sin(a), t);
    }
    s.text(360, 635, 0.84, { ink: "#fff1cc", gold: "#ffbd56", face: "fashion" });
  } else {
    if (!event) s.actor(76 + 563 * u, 859, 0.39);
    for (let i = 0; i < 28; i++) {
      const y = 905 + ((i * 87) % 352);
      diya(p, ((i * 173 + t * 17) % 802) - 41, y, 0.26 + (y - 905) * 0.0014, t);
    }
    s.text(360, event ? 478 : 390, event ? 1.03 : 1.06, {
      ink: "#fff1ce",
      gold: "#ffbb5d",
      face: "highContrast",
    });
    if (!event)
      aarti(p, 360 + 105 * sin(s.local * 1.12 - 1.15), 1317 + 297 * (1 - s.enter), 1.14, t);
    else for (const x of [37, 683]) aarti(p, x, 1306, 0.75, t);
  }
  for (const x of [51, 173, 547, 669]) templeBell(p, x, x === 51 || x === 669 ? 128 : 61, t);
  flameWipe(p, bridge(s), t);
};

// A paper theatre. Each petal is creased down the spine, with the reverse
// side picked out in a different colour as the flowers open.
function lotus(p: Pen, x: number, y: number, size: number, bloom: number, jade = false) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  for (let i = 8; i >= 0; i--) {
    const layer = Math.ceil(i / 2);
    const angle = layer * (0.105 + 0.26 * bloom) * (i % 2 ? 1 : -1);
    const h = 119 - layer * 3;
    p.save();
    p.rotate(angle);
    p.beginPath();
    p.moveTo(0, 0);
    p.bezierCurveTo(-47, -35, -24, -86, 0, -h);
    p.bezierCurveTo(27, -76, 42, -38, 0, 0);
    p.fillStyle = jade ? (i % 2 ? "#539d8b" : "#236572") : i % 2 ? "#ef7482" : "#fbb29a";
    p.fill();
    stroke(p, "#fce4a5", 2);
    p.beginPath();
    p.moveTo(0, 0);
    p.bezierCurveTo(42, -38, 27, -76, 0, -h);
    p.fillStyle = jade ? "#00254265" : "#be194c65";
    p.fill();
    line(p, 0, 0, 0, -h, "#ffe8a9", 1.6);
    oval(p, 0, -h + 17, 3.1, 3.1, pearl);
    p.restore();
  }
  p.restore();
}

function islands(p: Pen, t: number, y: number, layer: number, color: string) {
  const offset = 39 * sin(t * 0.75 + layer);
  p.beginPath();
  p.moveTo(-192 + offset, y);
  for (let i = 0; i < 6; i++) {
    const x = -192 + offset + i * 192;
    p.bezierCurveTo(x + 50, y - 101, x + 142, y - 101, x + 192, y);
  }
  p.lineTo(990, 1410);
  p.lineTo(-250, 1410);
  p.closePath();
  p.fillStyle = color;
  p.fill();
  stroke(p, "#ffda91", 3);
  for (let i = 0; i < 6; i++) {
    const x = -96 + offset + i * 192;
    for (let j = 0; j < 3; j++) {
      p.beginPath();
      p.arc(x, y + 34, 97 - 10 * j, PI * 1.22, PI * 1.78);
      stroke(p, "#ffda9190", 1.3);
    }
  }
}

function foldingScreen(p: Pen, closed: number) {
  if (closed <= 0) return;
  for (const side of [-1, 1]) {
    p.save();
    p.translate(360 - 360 * side, 0);
    p.scale(side, 1);
    const w = 91 * closed;
    for (let i = 0; i < 4; i++) {
      const x = i * w;
      const edge = (1 - closed) * 78;
      box(
        p,
        x,
        -1,
        w + 0.7,
        1282,
        wash(p, x, 0, x + w, 0, i % 2 ? "#b44253" : "#f49680", i % 2 ? "#f49680" : "#b44253"),
      );
      poly(p, "#ffd29472", x, 0, x + w, 0, x + w, edge, x, 390);
      poly(p, "#83294b7e", x, 1280, x + w, 1280, x + w, 890, x, 1280 - edge);
      line(p, x, 0, x, 1280, "#f9c48e", 3);
      if (closed > 0.1) {
        p.save();
        p.translate(x + 0.5 * w, 640);
        p.scale(closed, 1);
        for (const d of [-1, 1]) {
          p.save();
          p.scale(1, d);
          line(p, 0, 40, 0, 370, "#ffdb99", 3);
          lotus(p, 0, 370, 0.58, 0.42);
          p.restore();
        }
        poly(p, pearl, -14, 0, 0, 34, 14, 0, 0, -34);
        p.restore();
      }
    }
    p.restore();
  }
}

function paperWings(p: Pen, x: number, y: number, r: number, t: number) {
  p.save();
  p.translate(x, y);
  p.rotate(0.42 * sin(3 * t));
  p.scale(r, r);
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side * (0.69 + 0.31 * sin(t * 9.2)), 1);
    paint(p, "M0 1Q53 -81 97 -71Q100 -6 23 7Q89 7 57 47Q16 56 0 1", "#a73342", "#ffefb9", 3);
    poly(p, "#f89c4f", 2, 3, 92, -65, 61, -11);
    stroke(p, "#ffd696", 2);
    poly(p, "#eb6b58", 4, 4, 60, -9, 85, -57);
    poly(p, "#fbcc65", 7, 8, 53, 16, 52, 39);
    for (let i = 0; i < 5; i++) oval(p, 42 + i * 9, -29 - i * 6, 3, 3, pearl);
    oval(p, 70, -43, 10, 7, "#194054", -0.72);
    stroke(p, pearl, 2);
    line(p, 0, -13, 12, -36, pearl, 2);
    p.restore();
  }
  oval(p, 0, 0, 6, 26, "#10334a");
  stroke(p, "#ffdc8d", 2);
  p.restore();
}

const island: Film = (s) => {
  const { p, t, u, kind } = s;
  const ending = kind === "closing",
    event = kind === "event";
  const bloom = ease((s.local - 0.05) / 2.2);
  const sea = ending ? 392 : 626;
  box(p, 0, 0, 720, 1280, wash(p, 0, 0, 0, 600, "#e6736d", "#ffc799", "#ffedbb"));
  if (ending || event) {
    (event ? s.venue : s.picture)(0, 0, 720, sea + 20, 0.34 + 0.25 * u, 1);
    if (ending) s.actor(150 + 406 * u, 271, 0.56);
  } else {
    const rise = 410 * (1 - bloom);
    p.save();
    p.translate(0, rise);
    p.beginPath();
    p.moveTo(82, 600);
    p.lineTo(82, 379);
    p.bezierCurveTo(82, 190, 297, 177, 360, 58);
    p.bezierCurveTo(423, 177, 638, 190, 638, 379);
    p.lineTo(638, 600);
    p.closePath();
    stroke(p, "#ac4243", 37);
    stroke(p, "#fff2af", 29);
    stroke(p, "#095759", 21);
    stroke(p, "#ffcc76", 6);
    p.clip();
    s.picture(82, 58, 556, 547, 0.24 + u * 0.49, 1);
    p.restore();
    const bob = 5 * sin(t);
    s.actor(107 + u * 500, 511 + bob + rise, 0.59);
    for (const x of [51, 672]) lotus(p, x, 549 + bob, 1.77, bloom, true);
  }
  islands(p, t, sea - 33, 1, "#66bc9f");
  islands(p, t, sea + 7, 2, "#24777a");
  for (const x of [15, 165, 578, 720]) {
    lotus(p, x, sea + 38, x % 2 ? 1.53 : 1.06, bloom);
  }
  islands(p, t, sea + 66, 4, "#094652");
  box(
    p,
    0,
    sea + 80,
    720,
    1280 - sea - 80,
    wash(p, 0, sea + 80, 0, 1280, "#094652", "#063442", "#041e36"),
  );
  if (ending) {
    // The closing lotus floats open, filling the screen in top view.
    p.save();
    p.translate(360, 708);
    p.rotate(0.08 * sin(t * 0.48));
    for (let i = 0; i < 18; i++) {
      p.rotate(tau / 18);
      oval(p, 0, -250, 88, 161 + 35 * bloom, i % 2 ? "#fe9b83" : "#fa7980");
      stroke(p, "#ffcd78", 3);
      line(p, 0, -424, 0, -199, pearl, 2);
    }
    oval(p, 0, 0, 315, 315, "#fff0cf");
    stroke(p, "#e9a444", 12);
    p.restore();
    s.text(360, 708, 0.82, { ink: "#782b42", gold: "#9c571a", face: "decorative" });
  } else {
    s.text(360, 916, kind === "cover" ? 1.06 : 0.93, {
      ink: "#fff2c4",
      gold: "#ffc86f",
      face: "decorative",
      layout: "compact",
    });
  }
  islands(p, t, 1268, 2, "#146164");
  for (const x of [57, 663]) lotus(p, x, 1293, 1.57, bloom);
  lotus(p, 360, 1252, 0.78, bloom);
  for (const side of [-1, 1]) {
    const flight = ease((u - 0.09) / 0.68);
    const x = 360 + side * (267 - 514 * flight);
    const y = sea - 110 - 272 * sin(PI * flight) + 39 * side * sin(PI * flight) + 10 * sin(t * 3);
    paperWings(p, x, y, 0.55 + 0.33 * sin(PI * flight), t + side * 0.64);
  }
  foldingScreen(p, bridge(s));
};

function crystal(p: Pen, x: number, y: number, size: number, spin: number, color: string) {
  p.save();
  p.translate(x, y);
  p.rotate(spin);
  p.scale(size, size);
  p.beginPath();
  for (let i = 0; i < 6; i++) {
    p.rotate(PI / 3);
    p.moveTo(0, 0);
    p.lineTo(0, -1);
    for (const dy of [-0.4, -0.62]) {
      p.moveTo(-0.21, dy - 0.2);
      p.lineTo(0, dy);
      p.lineTo(0.21, dy - 0.2);
    }
  }
  stroke(p, color, 0.05);
  p.restore();
}

function snow(p: Pen, t: number, wind: number) {
  for (let i = 0; i < 122; i++) {
    const v = (i * 167 + t * (27 + (i % 19) * 3)) % 1330;
    const x = ((i * 367 + 73 + v * wind + sin(t + i) * 17) % 810) - 35;
    const r = 1.35 + (i % 9) * 0.4;
    oval(p, x, v - 20, r, r, i % 2 ? "#ffffffbb" : "#ffffff76");
    if (i % 19 === 0) crystal(p, x, v - 20, 14, 0.31 * t + i, "#fffcf5");
  }
}

function spruce(p: Pen, x: number, y: number, h: number) {
  p.save();
  p.translate(x, y);
  p.scale(h / 120, h / 120);
  box(p, -2, -90, 4, 99, "#4b3550");
  for (let i = 4; i >= 0; i--) {
    const w = 10 + 6 * i,
      tip = -120 + i * 17;
    poly(p, i % 2 ? "#214863" : "#356277", 0, tip, w, tip + 42, 0, tip + 37, -w, tip + 42);
    poly(p, "#d4e7f3", 0, tip - 3, w * 0.81, tip + 31, 0, tip + 23, -w * 0.83, tip + 31);
    line(p, 0, tip - 4, -w * 0.85, tip + 30, "#fff", 3);
  }
  p.restore();
}

function globeBase(p: Pen, y: number) {
  const metal = gilt;
  const wood = "#793e3c";
  oval(p, 360, y + 116, 303, 36, "#1a355033");
  oval(p, 360, y + 107, 265, 26, "#301e32");
  oval(p, 360, y + 99, 259, 25, metal);
  poly(p, wood, 128, y + 97, 590, y + 97, 556, y + 8, 161, y + 8);
  oval(p, 360, y + 90, 235, 23, wood);
  oval(p, 360, y + 14, 211, 22, metal);
  oval(p, 360, y + 4, 197, 16, "#392037");
  for (let j = -7; j <= 7; j++) {
    const x = 360 + 27.5 * j,
      v = y + 66 - j * j * 0.29;
    poly(p, "#cf9561", x - 12, v, x, v - 18, x + 12, v, x, v + 18);
    poly(p, "#452635", x - 9, v, x, v - 14, x + 9, v, x, v + 14);
    crystal(p, x, v, 8, 0, "#ffdf9f");
  }
}

function cableway(p: Pen, y: number, t: number, u: number) {
  p.save();
  p.translate(0, y);
  for (const offset of [0, 7]) line(p, -10, offset + 128, 730, offset - 20, "#243752", 2);
  for (let i = 0; i < 2; i++) {
    const x = i ? 749 - u * 767 : u * 767 - 29;
    p.save();
    p.translate(x, 126 - x * 0.2);
    p.rotate(0.042 * sin(t * 2 + i));
    line(p, -14, 3, 14, -3, "#263449", 9);
    line(p, 0, 0, 0, 44, "#242e43", 6);
    paint(
      p,
      "M-49 45Q-18 34 49 45Q65 99 42 121Q0 132 -42 121Q-62 97 -49 45",
      i ? "#196379" : "#ae2933",
      "#172d44",
      3,
    );
    paint(p, "M-50 46Q-28 28 46 40L51 50L-51 50", "#fff");
    for (let j = -1; j < 2; j++) {
      box(p, j * 31 - 13, 56, 26, 32, wash(p, 0, 56, 0, 88, "#fac287", "#fff6d4"));
      oval(p, j * 31, 77, 6, 7, "#404159");
      oval(p, j * 31, 86, 10, 5, "#283653");
    }
    line(p, -51, 96, 51, 96, "#ffc966", 4);
    crystal(p, 0, 110, 11, t * 0.2, "#fff");
    p.restore();
  }
  p.restore();
}

function globe(s: Shot, y: number, radius: number, ending: boolean) {
  const { p, t, u } = s;
  const x = 360;
  globeBase(p, y + radius * 0.84);
  p.save();
  oval(p, x, y, radius, radius, "#f2fbff");
  p.clip();
  s.picture(x - radius, y - radius, 2 * radius, 2 * radius, 0.15 + 0.68 * u, 1);
  box(p, 0, 0, 720, 1280, ending ? "#f3fbffed" : "#7bc3ff31");
  if (!ending) {
    cableway(p, y - 238, t, u);
    s.actor(165 + 390 * u, y + 154, 0.55);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        spruce(p, x + (267 - i * 33) * side, y + 239 - i * 4, 217 - i * 34);
      }
    }
  }
  oval(p, 220, y + radius, 294, 93, "#ecf9ff");
  oval(p, 519, y + radius + 35, 255, 132, "#dceaf9");
  snow(p, t, 0.19 + 0.9 * (1 - s.enter));
  if (ending) {
    s.text(x, y - 12, 0.82, { ink: "#223951", gold: "#865330", face: "book", italic: true });
  }
  p.beginPath();
  p.arc(x, y, radius - 4, 0, tau);
  stroke(p, "#ffffff", 7);
  p.beginPath();
  p.arc(x, y, radius - 14, -0.62, 0.23);
  stroke(p, "#fefeffaa", 6);
  p.restore();
}

function gust(p: Pen, a: number, t: number) {
  if (a <= 0) return;
  const x = -249 + a * 1169;
  for (let i = 0; i < 3; i++) {
    const edge = x + (2 - i) * 50;
    p.beginPath();
    p.moveTo(-360, -20);
    for (let j = 0; j <= 68; j++) {
      p.lineTo(edge + 67 * sin(j * 0.19 + t + i) + 42 * cos(j * 0.34 - t), j * 20 - 20);
    }
    p.lineTo(-360, 1340);
    p.closePath();
    p.fillStyle = ["#c5edff80", "#d7ebfaf1", "#edf7ff"][i];
    p.fill();
  }
  for (let i = 0; i < 19; i++) {
    const v = 79 * i - 65;
    crystal(p, x + 80 + sin(i * 12 + t) * 88, v, 39 + (i % 5) * 7, i + 0.76 * t, "#ffffff");
  }
}

const kashmir: Film = (s) => {
  const { p, u, kind, t } = s;
  const ending = kind === "closing";
  const blue = wash(p, 0, 0, 0, 1280, "#6b8eaf", "#beddf6", "#fefafa", "#ebf4fc");
  box(p, 0, 0, 720, 1280, blue);
  if (kind === "cover" || ending) {
    const settle = 1 - ease(s.local / 1.78);
    const y = (ending ? 546 : 398) + settle * 212 + 4 * cos(t * 0.88);
    glow(p, 360, y, 529, "#fff8efd9");
    snow(p, t * 0.62, 0.08);
    for (const x of [0, 720]) {
      crystal(p, x, 61, 135, 0.07 * t, "#ffffff7d");
      crystal(p, x, 1263, 157, 0.04 * t, "#8cbada7e");
    }
    globe(s, y, ending ? 336 : 305, ending);
    if (!ending) {
      s.text(360, 1003 + 316 * settle, 1.02, {
        ink: "#2a3853",
        gold: "#8d5237",
        layout: "inline",
        face: "book",
        italic: true,
      });
    } else {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 6; i++) {
          spruce(p, 360 + side * (363 - i * 51), 1229, 234 - i * 33);
        }
      }
      oval(p, 360, 1308, 543, 104, "#fff");
      crystal(p, 360, 1112, 55, t * 0.12, "#6d9dbd");
    }
  } else {
    // Now inside the glass, with the venue visible below the drifting frost.
    (kind === "event" ? s.venue : s.picture)(-22, -30, 764, 1330, 0.3 + 0.4 * u, 1);
    box(
      p,
      0,
      0,
      720,
      934,
      wash(p, 0, 0, 0, 934, "#b8d8fdf4", "#eef8fffc", "#f6fcfffa", "#eff5ffda", "#a8caed00"),
    );
    for (const x of [0, 720]) {
      crystal(p, x, -31, 164, 0.067 * t, "#fffcf9");
      for (let i = 0; i < 3; i++) {
        spruce(p, x + (x ? -1 : 1) * i * 51, 1262, 269 - 74 * i);
      }
    }
    cableway(p, 736, t, u);
    snow(p, t, 0.26);
    crystal(p, 360, 127, 58, 0.16 * t, "#477899");
    s.text(360, 459, 1.02, { ink: "#2a3853", gold: "#8d5237", face: "book" });
  }
  gust(p, bridge(s), t);
};

// Tapered rice paper, a glowing wire hoop and a flame. The large foreground
// lantern and the procession of much smaller ones share the same construction.
function lantern(p: Pen, x: number, y: number, size: number, tilt: number, t: number) {
  p.save();
  p.translate(x, y);
  p.rotate(tilt);
  p.scale(size, size);
  const bright = 0.84 + 0.11 * sin(6 * t + x);
  const paper = "#ffe6a6";
  // Softly rounded envelope, narrower at the opening.
  p.beginPath();
  p.moveTo(-298, -268);
  p.quadraticCurveTo(-298, -319, -222, -328);
  p.quadraticCurveTo(0, -351, 222, -328);
  p.quadraticCurveTo(298, -319, 298, -268);
  p.quadraticCurveTo(343, 55, 239, 284);
  p.quadraticCurveTo(0, 334, -239, 284);
  p.quadraticCurveTo(-343, 55, -298, -268);
  p.fillStyle = paper;
  p.fill();
  stroke(p, "#ffb147", 6);
  if (size > 0.35) {
    p.save();
    p.clip();
    for (let i = -15; i <= 15; i++) {
      p.beginPath();
      p.moveTo(-340, 25 * i);
      p.quadraticCurveTo(0, 25 * i + 43, 340, i * 25);
      stroke(p, "#a944221c", 1.55);
    }
    for (const side of [-1, 1]) {
      p.save();
      p.scale(side, 1);
      poly(p, "#ef712c5e", 216, 304, 269, 13, 256, -350, 367, -350, 367, 304);
      poly(p, "#c5492166", 223, 304, 290, 12, 288, -350, 367, -350, 367, 304);
      line(p, 269, 15, 256, -350, "#ffefad", 4);
      line(p, 269, 15, 216, 293, "#ffefad", 4);
      p.restore();
    }
    for (const dy of [-304, 243]) {
      for (let i = -8; i <= 8; i++) {
        const dx = i * 27,
          v = dy - i * i * 0.31;
        poly(p, "#ae502c", dx, v - 9, dx - 7, v, dx, v + 9, dx + 7, v);
        oval(p, dx, v, 2.6, 2.6, "#ffeb99");
      }
    }
    p.restore();
  }
  oval(p, 0, 286, 238, 26, "#b53523");
  oval(p, 0, 285, 224, 20, "#ffab3c");
  oval(p, 0, 289, 178, 12, pearl);
  line(p, -232, 286, 0, 315, "#8d321d", 5);
  line(p, 232, 286, 0, 315, "#8d321d", 5);
  oval(p, 0, 313, 34, 8, "#a3321a");
  oval(p, 0, 293, 13, 25 * bright, "#fffde2", sin(t * 5.5) * 0.16);
  p.restore();
}

function lanternFlight(p: Pen, t: number, ending: boolean) {
  for (let i = 0; i < 47; i++) {
    const depth = 0.2 + (i % 7) * 0.1;
    const v = (i * 223 + t * (38 + 72 * depth)) % 1430;
    const y = 1234 - v;
    const drift = sin(i + t * 0.63) * 27;
    const edge = i % 2 ? 20 + ((i * 73) % 88) : 700 - ((i * 73) % 88);
    const x = edge + drift + (((i * 371) % 720) - edge) * ease((v - (ending ? 627 : 951)) / 252);
    if (y > 1095 || y < -111) continue;
    lantern(p, x, y, (0.04 + depth ** 2 * 0.149) * (1 - v * 0.00039), 0.12 * sin(i + 0.7 * t), t);
  }
}

function passingLantern(p: Pen, cover: number) {
  if (cover <= 0) return;
  // The lens passes directly under the hoop, through its glowing paper.
  const size = 3.42 * cover;
  const y = 1297 - 672 * cover;
  p.save();
  p.translate(360, y);
  p.scale(size, size);
  oval(p, 0, 0, 418, 228, wash(p, 0, -222, 0, 222, "#cf3926", "#ff9e34", "#b22b25"));
  stroke(p, "#ffee89", 8);
  oval(p, 0, 0, 362, 201, "#ffce62");
  for (let i = 0; i < 24; i++) {
    line(p, 388 * cos((tau * i) / 24), 218 * sin((tau * i) / 24), 0, 0, "#f4833a", 3.5);
  }
  p.restore();
}

function silkTails(p: Pen, t: number) {
  for (const side of [-1, 1]) {
    p.save();
    p.translate(202 * side, 290);
    p.scale(side, 1);
    for (let k = 0; k < 3; k++) {
      p.save();
      p.translate(k * 13, 0);
      for (let i = 0; i < 15 - k * 2; i++) {
        p.rotate(0.116 * sin(i * 0.43 - 3 * t + side) + 0.023 * side);
        box(p, -6, -1, 13, 14, i % 7 === 1 ? "#ffd76d" : k === 1 ? "#f88b31" : "#b81f38");
        line(p, -5, 0, -5, 14, "#ffd76d", 1.7);
        p.translate(0, 12);
      }
      poly(p, "#ffde89", 0, 19, -9, 5, 0, -8, 9, 5);
      p.restore();
    }
    p.restore();
  }
}

const kashi: Film = (s) => {
  const { p, kind, t, u } = s;
  const ending = kind === "closing",
    cover = kind === "cover",
    event = kind === "event";
  const horizon = ending ? 427 : 732;
  box(p, 0, 0, 720, 1280, wash(p, 0, 0, 0, 1280, "#150f38", "#562354", "#ec7264", "#250e34"));
  if (event) s.venue(0, 0, 720, 1280);
  else s.picture(0, horizon, 720, 1280 - horizon, 0.25 + 0.44 * u, 1);
  box(
    p,
    0,
    0,
    720,
    1280,
    event
      ? wash(p, 0, 0, 0, 1280, "#180c2aff", "#28113bfb", "#411737cb", "#4e193c37", "#120d2b8c")
      : wash(p, 0, horizon, 0, 1280, ending ? "#672c58" : "#a54659", "#661a3caf", "#1c1036eb"),
  );
  if (ending) {
    box(p, 0, 0, 720, 1280, wash(p, 0, 0, 0, 1280, "#150f3800", "#260f329e", "#200e31", "#110e27"));
    oval(p, 360, 266, 102, 102, "#ffe6ad");
    oval(p, 376, 248, 98, 99, "#422048");
  }
  for (let i = 0; i < 59; i++) {
    const y = (i * 337 + 39) % horizon;
    const r = 1.1 + 0.87 * sin(i + t * 2.8);
    oval(p, (i * 2617) % 720, y, r, r, "#fff2bf");
  }
  if (cover) {
    shimmer(p, 1101, 178, t, "#ffb76475");
    s.actor(74 + 568 * u, 1143, 0.59);
  }
  lanternFlight(p, t, ending);
  if (cover) {
    const rise = 1 - ease(s.local / 1.94);
    const x = 360 + 9 * sin(1.14 * t);
    const y = 645 + 777 * rise - 281 * u;
    const tilt = 0.038 * sin(t);
    lantern(p, x, y, 1, tilt, t);
    p.save();
    p.translate(x, y);
    p.rotate(tilt);
    silkTails(p, t);
    s.text(0, -28, 0.88, { ink: "#682232", gold: "#9a471e", face: "calligraphy", layout: "stack" });
    p.restore();
  } else if (ending) {
    for (const side of [-1, 1]) {
      lantern(p, 360 + side * (151 + 49 * u), 584 - 485 * u, 0.26 - 0.17 * u, 0.12 * sin(t), t);
    }
    s.text(360, 858, 0.86, { ink: "#ffefcf", gold: "#ffbe7a", face: "soft", italic: true });
  } else {
    glow(p, 360, 409, 381, "#271233c7");
    s.text(360, 450, 0.9, { ink: "#ffefcf", gold: "#ffc578", face: "soft" });
  }
  for (const side of [-1, 1]) {
    const lift = ease((u - 0.39 - side * 0.08) / 0.55);
    lantern(
      p,
      360 + side * (425 - 71 * sin(lift * PI)),
      1560 - 1890 * lift,
      0.44 - 0.22 * lift,
      0.19 * side,
      t,
    );
  }
  passingLantern(p, bridge(s));
};

export const water: Record<string, Film> = {
  pichola,
  dal,
  kumarakom,
  ganga,
  island,
  kashmir,
  kashi,
};
