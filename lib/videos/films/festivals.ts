import type { Film, Stage } from "./stage";
import { bead, oval, thread, jewel, daisy, bouquet, garland, bell } from "../stationery";

type Pen = CanvasRenderingContext2D;
type Colour = string | CanvasGradient;
const { sin, cos, PI } = Math;
const turn = 2 * PI;
const cream = "#fff0ce",
  champagne = "#f5bf62",
  ruby = "#9e1d37",
  maroon = "#551933",
  forest = "#064e49";
function ramp(x: number) {
  const v = Math.min(1, Math.max(0, x));
  return v * v * (3 - 2 * v);
}
function cut(s: Stage) {
  return Math.max(s.exit, s.index ? 1 - s.enter : 0);
}
function wash(p: Pen, y: number, h: number, ...colours: string[]) {
  const g = p.createLinearGradient(0, y, 0, y + h);
  colours.forEach((c, i) => g.addColorStop(i / (colours.length - 1), c));
  return g;
}
function rect(p: Pen, c: Colour, x = 0, y = 0, w = 720, h = 1280) {
  p.fillStyle = c;
  p.fillRect(x, y, w, h);
}
function poly(p: Pen, c: Colour, ...points: number[]) {
  p.beginPath();
  for (let i = 0; i < points.length; i += 2) p.lineTo(points[i], points[i + 1]);
  p.closePath();
  p.fillStyle = c;
  p.fill();
}
function disc(p: Pen, x: number, y: number, r: number, draw: () => void) {
  p.save();
  p.beginPath();
  p.arc(x, y, r, 0, turn);
  p.clip();
  draw();
  p.restore();
}
function ring(p: Pen, x: number, y: number, r: number, c: Colour, w = 2) {
  p.strokeStyle = c;
  p.lineWidth = w;
  p.beginPath();
  p.arc(x, y, r, 0, turn);
  p.stroke();
}
function halo(p: Pen, x: number, y: number, r: number, c: string) {
  const g = p.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c);
  g.addColorStop(1, c.slice(0, 7) + "00");
  rect(p, g, x - r, y - r, 2 * r, 2 * r);
}
function twinkle(p: Pen, x: number, y: number, r: number, c: string) {
  poly(
    p,
    c,
    x,
    y - r,
    x + 0.19 * r,
    y - 0.19 * r,
    x + 0.8 * r,
    y,
    x + 0.19 * r,
    y + 0.19 * r,
    x,
    y + r,
    x - 0.19 * r,
    y + 0.19 * r,
    x - 0.8 * r,
    y,
    x - 0.19 * r,
    y - 0.19 * r,
  );
}
function shadow(p: Pen, offset = 10) {
  p.shadowColor = "#21080775";
  p.shadowBlur = 0;
  p.shadowOffsetY = (offset * p.canvas.width) / 720;
}

// Fireworks are integrated as short ballistic trails, with delayed cascades.
function burst(p: Pen, x: number, y: number, r: number, t: number, color: string) {
  const phase = ((t % 3.4) + 3.4) % 3.4;
  if (phase < 0.48) {
    const top = y + 460 * (1 - phase / 0.48) ** 2;
    for (let j = 0; j < 12; j++) bead(p, x + 2 * sin(j), top + j * 5, 2 - j * 0.14, color);
    return;
  }
  if (phase > 2.62) return;
  const a = phase - 0.48;
  const radius = r * (1 - Math.exp(-2.23 * a));
  p.save();
  p.globalAlpha = 1 - ramp((a - 0.6) / 1.48);
  for (let j = 0; j < 57; j++) {
    const theta = j * 2.4;
    const velocity = 0.39 + 0.61 * Math.abs(sin(j * 12.31));
    const point = (v: number) => [
      x + v * velocity * cos(theta),
      y + v * velocity * sin(theta) + 44 * a * a,
    ];
    const [u, v] = point(radius);
    const [u0, v0] = point(radius * (0.64 + 0.16 * a));
    thread(p, u0, v0, u, v, color + "b0", 1.5);
    if (j % 4 === 0) twinkle(p, u, v, 4 + 3 * sin(j + t * 7), cream);
    else bead(p, u, v, 1.65, color);
  }
  p.restore();
}
// The paper globes lift off in groups. Alternating silk gores turn in the night air.
function palaceLight(p: Pen, x: number, y: number, k: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(k, k);
  p.rotate(0.13 * sin(t));
  const paper = "#ff9740";
  for (let i = -3; i < 3; i++) {
    const a = i / 3,
      b = (i + 1) / 3;
    p.beginPath();
    p.moveTo(32 * a, -78);
    p.bezierCurveTo(93 * a, -57, 62 * a, 24, 24 * a, 64);
    p.lineTo(24 * b, 64);
    p.bezierCurveTo(62 * b, 24, 93 * b, -57, 32 * b, -78);
    p.closePath();
    p.fillStyle = paper;
    p.fill();
    p.fillStyle = i % 2 ? "#8a10372a" : "#ffe0a525";
    p.fill();
    p.strokeStyle = "#ffcf72";
    p.lineWidth = 1.5;
    p.stroke();
    daisy(p, (53 * (a + b)) / 2, -24 + 12 * cos(i * 1.1), 7, cream);
  }
  oval(p, 0, -78, 33, 7, champagne);
  oval(p, 0, 65, 25, 7, cream);
  oval(p, 0, 64, 20, 4, "#ef6b13");
  bell(p, 0, 67, 0.17 * sin(t * 2), 0.77);
  p.restore();
}

const mysore: Film = (s) => {
  const { p, t, u, kind } = s;
  const finale = kind === "closing";
  const sky = finale ? 480 : 790;
  rect(p, wash(p, 0, 1280, "#090d2a", "#251548", "#734262", "#141536"));
  for (let j = 0; j < 105; j++)
    bead(p, (j * 311) % 719, (j * 229) % 1223, 0.85 + 0.65 * sin(t * 2 + j), cream);
  if (finale) {
    s.picture(0, 0, 720, 490, 0.5, 0);
    rect(p, wash(p, 236, 509, "#28173c00", "#28173c", "#28173c00"), 0, 236, 720, 509);
    for (let j = 0; j < 12; j++) {
      const x = 38 + j * 59;
      const y = 1038 + 110 * Math.sin(j * 0.29);
      thread(p, x, y, x, 1280, champagne, 1);
      twinkle(p, x, y, 15 + 6 * sin(j + t), cream);
    }
  } else {
    const h = 530 + 306 * (1 - s.enter);
    if (kind === "event") s.venue(0, sky - 40, 720, 532, 0.44 + 0.12 * u, 1);
    else s.picture(0, 1280 - h, 720, h, 0.68 - 0.36 * u, 1);
    const skyline = kind === "event" ? sky - 40 : 1280 - h;
    rect(
      p,
      wash(p, skyline - 168, 336, "#23143d00", "#23143d", "#23143d00"),
      0,
      skyline - 168,
      720,
      336,
    );
    if (kind === "cover") {
      const x = -25 + 850 * u;
      s.actor(x, 1246, 0.47, x / 0.47);
    }
  }
  for (let j = 0; j < 3; j++)
    burst(
      p,
      [119, 594, 339][j],
      (finale ? 75 : 0) + [179, 196, 58][j],
      146 + j * 22,
      t + j * 1.1,
      ["#ffd682", "#f995a8", "#99e1ff"][j],
    );
  if (!finale) halo(p, 360, 484, 344, "#140f34de");
  for (let j = 0; j < 13; j++) {
    const k = 0.26 + (j % 4) * 0.15;
    const y = 1390 - ((j * 173 + t * (39 + k * 96)) % 1520);
    const x = 360 + (j % 2 ? 1 : -1) * (291 + 35 * sin(j + t * 0.49));
    palaceLight(p, x, y, k, t * 0.86 + j);
  }
  for (const d of [-1, 1]) {
    const y = 1370 - s.u * 517 + 113 * d;
    palaceLight(p, 360 + d * (319 + 27 * sin(t * 0.87)), y, 1.18, t + d);
  }
  s.text(360, finale ? 746 : 475, 1.05, {
    face: finale ? "calligraphy" : "highContrast",
    ink: "#fff4d6",
    gold: "#ffca76",
    layout: kind === "event" ? "inline" : "stack",
  });
  // The sparks collapse to a point of light between chapters.
  const a = cut(s);
  if (a > 0) {
    rect(
      p,
      "#120f2d" +
        Math.round(255 * ramp(a * 1.8))
          .toString(16)
          .padStart(2, "0"),
    );
    const r = 1040 * a * a;
    for (let j = 0; j < 32; j++) {
      const b = (j * turn) / 32;
      thread(p, 360, 640, 360 + r * cos(b), 640 + r * sin(b), cream + "a1", 2);
    }
    halo(p, 360, 640, r * 1.2, "#ffdc81e6");
    bead(p, 360, 640, r * 0.78, cream);
    palaceLight(p, 360, 657, 8 * a * a, t);
  }
};

function marigold(p: Pen, x: number, y: number, r: number, variant: number) {
  const tones = [
    ["#f29a08", "#ffd155"],
    ["#bf2749", "#ff7480"],
    ["#ff6214", "#ffa320"],
    ["#f8d992", "#fffaf0"],
  ];
  const [base, top] = tones[variant % 4];
  bead(p, x, y, r, base);
  daisy(p, x, y, r * 0.87, top);
  daisy(p, x, y, r * 0.58, base);
  bead(p, x, y, r * 0.25, top);
}
function wreath(p: Pen, x: number, y: number, r: number, t: number) {
  for (let j = 0; j < 46; j++) {
    const a = (j * turn) / 46 + t * 0.04;
    const u = x + cos(a) * r,
      v = y + sin(a) * r;
    oval(p, u, v, 52, 15, j % 2 ? "#4a875b" : "#164935", a + 0.7);
    marigold(p, u, v, r * 0.091, j % 5 === 0 ? 3 : j % 2);
  }
}
function flowerStall(p: Pen, x: number, y: number, k: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(k, k);
  for (let i = -4; i <= 4; i++) {
    const u = i * 28,
      v = -47 + 35 * (i / 4) ** 2 + 5 * sin(t + i);
    oval(p, u, v - 18, 13, 49, i % 2 ? "#2b6943" : "#849337", 0.24 * i + 0.14 * sin(t + i));
    thread(p, u, v, u + 26 * sin(0.24 * i), v - 45, "#dde39b", 1.4);
  }
  const wicker = wash(p, -14, 129, "#ffe7a7", "#bf6932", "#e3a654", "#9e4528");
  poly(p, wicker, -150, -12, 150, -12, 105, 113, -105, 113);
  for (let j = 1; j < 11; j++) {
    const length = 150 - 4 * j;
    thread(p, -length, j * 10, length, j * 10, "#842d1a", 2.7);
    thread(p, -length, j * 10 + 3, length, j * 10 + 3, "#ffdc84", 2.2);
  }
  for (let j = -10; j <= 10; j++) thread(p, j * 13, 0, j * 9, 110, "#f7c979", 5);
  for (let row = 0; row < 3; row++)
    for (let j = -4; j <= 4; j++) {
      const u = j * 33 + row * 6,
        v = row * 28 - 70 + 27 * (j / 4) ** 2 + 5 * sin(j * 3 + row + t);
      marigold(p, u, v, 24 + 3 * sin(j), Math.abs(row + j) % 4);
    }
  for (let j = -1; j <= 1; j++) {
    const u = j * 97;
    for (let i = 0; i < 6; i++) marigold(p, u + 2 * i * sin(t + j), i * 18 + 6, 13, (i + 2) % 3);
    bell(p, u + 12 * sin(t + j), 103, 0.18 * sin(t), 0.85);
  }
  p.restore();
}
const chandni: Film = (s) => {
  const { p, u, t, kind } = s;
  const opening = kind === "cover",
    end = kind === "closing";
  const drift = 1 - ramp((s.local - 0.28) / 1.42);
  s.picture(0, 0, 720, 1280, 0.26 + u * 0.48, 0.52);
  if (opening) {
    // The camera lifts past a flower seller's awning as the cycle arrives.
    p.save();
    p.translate(0, -804 * drift);
    rect(p, wash(p, 0, 830, "#fff7d8", "#fff0c5", "#f4c879"), 12, 0, 696, 788);
    for (let j = 0; j < 10; j++) {
      const c = j % 2 ? "#9f2645" : "#fce3ad";
      rect(p, c, j * 72, 0, 72, 118);
      oval(p, j * 72 + 36, 118 + 6 * cos(t * 2 + j * 0.7), 36, 35, c);
      rect(p, wash(p, 0, 146, "#4215334d", "#ffe6ae11", "#82152a3e"), j * 72, 0, 72, 118);
    }
    garland(p, 0, 131, 360, 53, t);
    garland(p, 360, 131, 360, 53, t + 0.3);
    for (const x of [30, 690]) for (let j = 0; j < 23; j++) marigold(p, x, 155 + 27 * j, 18, j % 4);
    s.text(360, 485, 1.04, {
      face: "classic",
      ink: "#782438",
      gold: "#b56126",
      layout: "diagonal",
    });
    garland(p, 0, 758, 720, 42, t);
    p.restore();
    const x = -18 + 865 * u;
    s.actor(x, 1223, 0.917, x / 0.917);
  } else {
    rect(p, "#45182788");
    if (!end) {
      disc(p, 360, 274, 309, () => s.venue(51, -36, 618, 620, u, 0.95));
      wreath(p, 360, 274, 307, t);
    }
    const y = end ? 605 : 875;
    bead(p, 360, y, 349, "#fff5d8");
    ring(p, 360, y, 301, "#bd7134");
    s.text(360, y, 0.91, { face: "calligraphy", layout: "compact", ink: maroon, gold: "#af6125" });
    wreath(p, 360, y, 338, -t);
    if (end) {
      for (let i = 0; i < 6; i++) bouquet(p, 30 + 134 * i, 1147 + 56 * sin(i), 0.16 * cos(i), ruby);
      bell(p, 360, 960, 0.12 * sin(t), 2.5);
    }
  }
  for (let j = 0; j < 33; j++) {
    const x = ((j * 253) % 880) - 80 + 33 * cos(t + j),
      y = ((t * (65 + j) + j * 167) % 1330) - 25;
    if (x < 103 || x > 617 || y < (opening ? 201 : 407) || y > (opening ? 733 : 1110))
      oval(
        p,
        x,
        y,
        11,
        2 + 2 * Math.abs(sin(3 * t + j)),
        j % 3 ? "#f99516" : "#c83357",
        j + t * 1.8,
      );
  }
  for (let j = 0; j < 3; j++) {
    const x = ((j * 520 + 1800 - (opening ? 525 : 287) * u) % 1560) - 240;
    flowerStall(p, x, opening ? 1285 : 1246, 0.98 + 0.19 * sin(j), t + j);
  }
  const a = cut(s);
  if (a > 0)
    for (let i = 0; i < 24; i++) {
      const b = (i * turn) / 24;
      const d = 1190 * (1 - a);
      marigold(p, 360 + d * cos(b), 640 + d * sin(b), a * 395, i);
    }
  if (a > 0.66) marigold(p, 360, 640, 853 * ramp((a - 0.66) / 0.34), 2);
};

// Creased paper turrets spring up after the central fold. Each flag is hinged to its own finial.
function paperTower(p: Pen, x: number, y: number, t: number, lift: number, side: number) {
  p.save();
  p.translate(x, y);
  p.transform(side, 0, 0.075 * side * (1 - lift), Math.max(0.01, lift), 0, 0);
  const leaf = wash(p, -298, 286, "#ffefc4", "#ffcf80", "#c27544");
  rect(p, leaf, -40, -242, 80, 242);
  rect(p, "#78331645", -40, -242, 39, 242);
  for (let row = 0; row < 3; row++) {
    const v = -205 + 77 * row;
    for (let i = -1; i <= 1; i++) {
      const u = i * 23;
      poly(p, cream, u - 11, v + 38, u - 11, v - 6, u, v - 17, u + 11, v - 6, u + 11, v + 38);
      poly(p, "#972f34", u - 8, v + 35, u - 8, v, u, v - 13, u + 8, v, u + 8, v + 35);
      thread(p, u, v - 5, u, v + 34, champagne, 2);
    }
    poly(p, "#a94b24", -45, v + 44, 45, v + 44, 39, v + 52, -39, v + 52);
    thread(p, -44, v + 44, 44, v + 44, cream, 4);
  }
  thread(p, 0, -300, 0, -407, "#752d21", 4);
  const billow = 12 * sin(3 * t + side);
  p.beginPath();
  p.moveTo(0, -408);
  p.bezierCurveTo(39, -424 + billow, 52, -381, 88, -404 + billow);
  p.lineTo(68, -382 + billow);
  p.lineTo(90, -367 + billow);
  p.bezierCurveTo(56, -344 + billow, 34, -391, 0, -368);
  p.fillStyle = ruby;
  p.fill();
  p.strokeStyle = champagne;
  p.stroke();
  daisy(p, 25, -387 + billow * 0.36, 9, cream);
  for (const d of [-1, 1]) {
    p.beginPath();
    p.moveTo(0, -332);
    p.bezierCurveTo(8 * d, -295, 64 * d, -308, 49 * d, -242);
    p.lineTo(0, -242);
    p.fillStyle = d < 0 ? "#e08c41" : "#ffedb6";
    p.fill();
  }
  poly(p, "#bd5d33", -60, -248, 60, -248, 42, -233, -42, -233);
  jewel(p, 0, -332, 8, ruby);
  p.restore();
}

// Pop-up book: a flat spread rises from its paper hinge. The spine stays fixed as leaves turn.
const amberBook: Film = (s) => {
  const { p, t, kind, u } = s;
  rect(p, wash(p, 0, 1280, "#592530", "#aa5330", "#4e2229"));
  for (let i = 0; i < 68; i++) thread(p, 0, i * 20, 720, i * 20 + 11, "#61192962", 1 + (i % 3));
  p.save();
  p.translate(360, 640);
  p.rotate(-0.046 + 0.021 * sin(u * PI));
  p.translate(-360, -640);
  p.save();
  shadow(p, 20);
  rect(p, "#701e24", 39, 84, 642, 1112);
  p.restore();
  for (let i = 7; i >= 0; i--) rect(p, i % 2 ? "#c18b43" : "#ffe7b4", 55, 97 + i * 3, 610, 1053);
  const fold = 557;
  rect(p, wash(p, 101, 456, "#fff9db", "#f9cf87", "#cb8945"), 58, 101, 604, 456);
  rect(p, wash(p, 557, 598, "#bd793a", "#f9dfab", "#ffefd2", "#fff9e4"), 58, 557, 604, 594);
  for (const x of [75, 645]) thread(p, x, 122, x, 1130, "#ca8335", 2);
  for (const z of [120, 1132]) thread(p, 75, z, 645, z, "#ca8335", 2);
  const final = kind === "closing",
    cover = kind === "cover";
  const lift = 0.08 + 0.92 * ramp((s.local - 0.13) / 1.39);
  p.save();
  p.translate(360, fold);
  p.scale(1, lift);
  p.beginPath();
  p.moveTo(-265, 0);
  p.lineTo(-265, -314);
  for (let i = -2; i <= 2; i++) {
    p.quadraticCurveTo(i * 106, -338 - (2 - Math.abs(i)) * 40, i * 106 + 53, -314);
  }
  p.lineTo(265, 0);
  p.closePath();
  p.clip();
  if (cover || final) s.picture(-265, -405, 530, 418, 0.16 + 0.67 * u, 0.35);
  else s.venue(-265, -405, 530, 415, 0.54, 0.94);
  p.restore();
  for (let i = 0; i < 22; i++) {
    const x = 90 + i * 26;
    poly(p, i % 2 ? "#d09e57" : "#fff2be", x, 561, x + 26, 561, x + 13, 589);
  }
  if (cover) s.actor(333 + 58 * u, 587, 0.69 * lift, 60 * u);
  for (const d of [-1, 1]) {
    const rise = ramp((s.local - 0.48 - 0.12 * d) / 1.35);
    paperTower(p, 360 - 244 * d, 575, t, rise * (0.95 + 0.025 * cos(t + d)), d);
  }
  if (final) {
    p.save();
    p.translate(360, 380 + 65 * (1 - lift) + 12 * sin(t));
    p.rotate(-0.1 + 0.06 * cos(t));
    rect(p, "#fff4d9", -192, -112, 384, 224);
    const flap = -81 + 126 * cos(PI * ramp((s.local - 1.3) / 2.5));
    poly(p, "#eabb78", -192, -112, 0, flap, 192, -112);
    poly(p, "#f6cc91", -192, -112, 0, 46, -192, 112);
    poly(p, "#ffefd4", 192, -112, 0, 46, 192, 112);
    jewel(p, 0, 27, 39, ruby);
    daisy(p, 0, 27, 21, champagne);
    p.restore();
  }
  s.text(360, 858, 0.98, {
    face: "book",
    layout: cover ? "compact" : "stack",
    ink: "#712433",
    gold: "#ad6424",
  });
  for (const side of [-1, 1]) bouquet(p, 360 + side * 243, 1129, side * 0.32, ruby);
  p.restore();
  const a = cut(s);
  if (a > 0) {
    const x = 720 * (s.exit ? 1 - a : a);
    if (s.exit) rect(p, "#ffe7bd", x, 0, 720, 1280);
    else rect(p, "#ffe7bd", 0, 0, x, 1280);
    const edge = "#d0974844";
    p.save();
    p.globalAlpha = sin(a * PI);
    rect(p, edge, x - 22, 0, 23, 1280);
    p.restore();
  }
};

// Heraldic silk standards wave over two facing horses. The V-cut hem leads each change of scene.
function banner(p: Pen, x: number, y: number, w: number, h: number, c: string, t: number) {
  const sway = 8 * sin(t);
  p.save();
  p.translate(x, y);
  const cloth = () => {
    p.beginPath();
    p.moveTo(-w / 2, 0);
    p.lineTo(w / 2, 0);
    p.quadraticCurveTo(w / 2 + 13 * cos(t), h * 0.57, w / 2 + sway, h * 0.79);
    p.lineTo(sway, h);
    p.lineTo(-w / 2 + sway, h * 0.79);
    p.quadraticCurveTo(-w / 2 + 10 * sin(t), h * 0.47, -w / 2, 0);
    p.closePath();
  };
  cloth();
  p.fillStyle = c;
  p.fill();
  p.strokeStyle = champagne;
  p.lineWidth = 7;
  p.stroke();
  p.save();
  p.clip();
  poly(p, "#25051d2b", -w / 2, 0, -w * 0.31, 0, -w * 0.4 + sway, h);
  p.restore();
  p.scale(0.94, 0.96);
  cloth();
  p.lineWidth = 2;
  p.strokeStyle = "#f0bc5d";
  p.stroke();
  p.restore();
}

// A royal fanfare. The bugle's embroidered tabard hangs vertically as the bell lifts.
function fanfare(p: Pen, x: number, y: number, side: number, t: number, k: number) {
  p.save();
  p.translate(x, y);
  p.scale(side * k, k);
  const tilt = -0.42 + 0.145 * sin(t * 1.6 + side * 0.39);
  p.rotate(tilt);
  const bronze = champagne;
  p.beginPath();
  p.moveTo(-95, -8);
  p.lineTo(101, -11);
  p.bezierCurveTo(166, -14, 201, -29, 224, -78);
  p.lineTo(224, 78);
  p.bezierCurveTo(201, 29, 166, 14, 101, 11);
  p.lineTo(-95, 8);
  p.fillStyle = bronze;
  p.fill();
  p.strokeStyle = "#ad6425";
  p.lineWidth = 3;
  p.stroke();
  for (let j = 0; j < 4; j++) oval(p, 24 + 42 * j, 0, 7, 15 + 3 * j, champagne);
  oval(p, 225, 0, 26, 80, champagne);
  oval(p, 228, 0, 19, 71, "#712e29");
  p.translate(83, 12);
  p.rotate(-tilt * 0.79);
  banner(p, 0, 0, 118, 172, "#092c55", t);
  daisy(p, 0, 69, 33, champagne);
  jewel(p, 0, 69, 15, ruby);
  bell(p, 6 * sin(t), 171, 0.25 * sin(t * 2), 1.22);
  p.restore();
}
const rubyBanner: Film = (s) => {
  const { p, kind, t, u, enter } = s;
  const event = kind === "event";
  const cover = kind === "cover",
    end = kind === "closing";
  if (event) s.venue(0, 0, 720, 1280, 0.4 + 0.2 * u, 0.5);
  else s.picture(0, 0, 720, 1280, 0.5 - 0.25 * cos(u * PI));
  rect(p, "#170c2855");
  if (cover) {
    for (const side of [-1, 1]) {
      banner(p, 360 + side * 326, 0, 135, 426 + 47 * sin(t * 0.4), "#142650", t + side);
      twinkle(p, 360 + side * 320, 217, 32, champagne);
    }
    p.save();
    p.translate(0, -902 * (1 - enter));
    banner(p, 360, -22, 518, 893, "#870e29", t);
    for (let i = -2; i <= 2; i++) {
      const x = 360 + i * 38,
        y = 129 + 10 * Math.abs(i);
      poly(p, champagne, x - 20, 172, x - 17, y, x, y - 22, x + 18, y, x + 20, 172);
      jewel(p, x, y - 18, 7, "#177570");
    }
    s.text(360, 421, 0.93, { face: "fashion", layout: "compact", ink: cream, gold: champagne });
    daisy(p, 360, 705, 28, champagne);
    p.restore();
    for (const side of [-1, 1]) {
      p.save();
      p.translate(360, 0);
      p.scale(-side, 1);
      s.actor(
        -386 + 210 * enter + 16 * sin(u * PI),
        1239,
        0.67,
        (210 * enter + 16 * sin(u * PI)) / 0.67,
      );
      p.restore();
    }
  } else if (end) {
    rect(p, "#4e0b20aa");
    bead(p, 360, 635, 319, "#710d2b");
    ring(p, 360, 635, 312, champagne, 6);
    for (let j = 0; j < 56; j++) {
      const a = (j * turn) / 56;
      oval(p, 360 + 332 * cos(a), 635 + 332 * sin(a), 20, 6, champagne, a + 0.6);
    }
    s.text(360, 640, 0.93, { ink: cream, gold: champagne, face: "calligraphy" });
  } else {
    banner(p, 360, -141, 655, 952, "#620d26", t);
    s.text(360, 339, 1.05, { ink: cream, gold: champagne, face: "classic" });
  }
  for (const d of [-1, 1]) {
    const x = 360 + d * (382 + 246 * (1 - enter));
    fanfare(p, x, end ? 1128 : cover ? 919 : 848, -d, t, cover ? 0.78 : 0.96);
    if (end) {
      p.save();
      p.translate(360, 108);
      p.scale(d, 1);
      banner(p, 178, -145, 210, 237, "#17355b", t + d);
      p.restore();
    }
  }
  const edge = cut(s);
  if (edge > 0) banner(p, 360, -1990 * (1 - edge) - 5, 894, 1910, "#58132e", 0);
};

function parasol(p: Pen, x: number, y: number, r: number, t: number, colour: string) {
  p.save();
  p.translate(x, y);
  p.scale(r / 100, r / 100);
  thread(p, 0, -60, 0, 125, "#7d512a", 5);
  thread(p, -1, -60, -1, 125, "#ffd680", 1);
  for (let i = -5; i < 5; i++) {
    const u = i * 20;
    const a = -26 * (1 - (u / 100) ** 2);
    const b = -26 * (1 - ((u + 20) / 100) ** 2);
    p.beginPath();
    p.moveTo(0, -52);
    p.quadraticCurveTo(u * 0.85, -55 + a * 0.13, u, a);
    p.quadraticCurveTo(u + 10, 22 + a, u + 20, b);
    p.quadraticCurveTo((u + 20) * 0.85, -55 + b * 0.13, 0, -52);
    p.fillStyle = i % 2 ? colour : "#f5aa28";
    p.fill();
    p.lineWidth = 1.2;
    p.strokeStyle = "#763c17";
    p.stroke();
    thread(p, u, a, u + 2 * sin(t + i), a + 17, champagne, 1);
    bead(p, u + 2 * sin(t + i), a + 17, 3, cream);
  }
  jewel(p, 0, -58, 5, "#bf3030");
  p.restore();
}
function coconutFrond(p: Pen, x: number, y: number, side: number, t: number, angle: number) {
  p.save();
  p.translate(x, y);
  p.scale(side, 1);
  p.rotate(angle + 0.08 * sin(t + angle));
  const sway = 31 * sin(0.94 * t);
  p.beginPath();
  p.moveTo(0, 0);
  p.quadraticCurveTo(148, -45, 324, 87 + sway);
  p.strokeStyle = "#c09c42";
  p.lineWidth = 7;
  p.stroke();
  for (let i = 0; i < 22; i++) {
    const f = i / 22,
      x = 296 * f + 28 * f * f,
      y = -90 * f + (177 + sway) * f * f;
    const r = 107 - 73 * f + 19 * sin(PI * f);
    for (const d of [-1, 1]) {
      p.beginPath();
      p.moveTo(x, y);
      p.quadraticCurveTo(x + 25, y + r * d * 0.6, x + 43 + 23 * f, y + r * d + 0.25 * sway);
      p.quadraticCurveTo(x + 43, y + r * d * 0.44, x, y);
      p.fillStyle = d === 1 ? (i % 2 ? "#196345" : "#124638") : "#74923b";
      p.fill();
    }
  }
  p.restore();
}
const ferry: Film = (s) => {
  const { p, t, u, kind } = s;
  const cover = kind === "cover",
    end = kind === "closing";
  rect(p, wash(p, 0, 1280, "#faac52", "#ffebb0", "#fff1c6", "#44765e"));
  if (cover) {
    const sun = 350 + 170 * (1 - s.enter);
    for (let j = 0; j < 72; j++) {
      const a = (j * turn) / 72;
      thread(
        p,
        360,
        sun,
        360 + 945 * cos(a),
        sun + 945 * sin(a),
        j % 2 ? "#fefff037" : "#d4711221",
        17,
      );
    }
    bead(p, 360, sun, 255, "#fff0b9");
    s.picture(0, 550, 720, 740, 0.85 - 0.65 * u, 1);
    rect(p, wash(p, 549, 141, "#ffe7af", "#ffe7af00"), 0, 549, 720, 141);
    s.text(360, 308, 1.04, { layout: "inline", ink: "#124838", gold: "#914412", face: "classic" });
    for (let i = -1; i < 6; i++) {
      const x = (((i + 1) * 172 + 100 * u) % 1100) - 175;
      parasol(
        p,
        x,
        690 + (i % 2) * 45 + 5 * cos(t + i),
        102,
        t + i,
        [ruby, forest, "#e76907"][Math.abs(i) % 3],
      );
    }
    for (let i = 0; i < 2; i++) s.actor(-95 + i * 470 + 440 * u, 1038 - i * 52, 0.64, 690 * u);
    s.actor(-185 + 1150 * u, 1200, 1.05, 1095 * u);
  } else {
    s.venue(0, 0, 720, 510, 0.5, 1);
    for (let i = 0; i < 4; i++)
      parasol(p, i * 209 + 50, 448 + 16 * cos(t * 0.9 + i), 127, t + i, i % 2 ? ruby : forest);
    rect(p, forest, 0, 531, 720, 749);
    for (const y of [531, 540, 565, 1229, 1247]) thread(p, 0, y, 720, y, champagne, 3);
    for (let i = 0; i < 25; i++) daisy(p, 12 + i * 29, 553, 9, cream);
    s.text(360, 890, end ? 1.09 : 1.05, {
      ink: cream,
      gold: champagne,
      face: end ? "calligraphy" : "book",
      layout: "compact",
    });
  }
  const water = cover ? 1212 : 474;
  for (let j = 0; j < 47; j++) {
    const x = ((j * 67 + t * 65) % 812) - 57,
      y = water + ((j * 29) % 63) + 5 * sin(t + j);
    oval(p, x, y, 14 + 16 * Math.abs(sin(j + t)), 1.6, "#fff4cb9a");
  }
  for (const d of [-1, 1]) {
    const x = 360 + d * (441 - 33 * cos(0.46 * t + d));
    coconutFrond(p, x, 16, -d, t + d, -0.03);
    coconutFrond(p, x, 8, -d, t - d, 0.93);
  }
  const a = cut(s);
  if (a > 0) {
    p.save();
    p.translate(360, 1400);
    p.rotate(a * PI * 0.45);
    for (let i = 0; i < 24; i++) {
      p.rotate(turn / 24);
      poly(p, i % 2 ? forest : champagne, 0, 0, -234 * a, -1660 * a, 234 * a, -1660 * a);
      thread(p, 0, 0, 205 * a, -1660 * a, cream, 2);
    }
    p.restore();
  }
};

// A needle follows the running stitch around a bamboo hoop.
function jasmine(p: Pen, x: number, y: number, size: number, a: number) {
  p.save();
  p.translate(x, y);
  p.rotate(a);
  p.scale(size, size);
  for (let i = 0; i < 5; i++) {
    p.rotate(turn / 5);
    oval(p, 0, 11, 6, 10, "#fffceb", 0.34);
    thread(p, 1, 7, -1, 16, "#d4b672", 0.8);
  }
  bead(p, 0, 0, 4, champagne);
  p.restore();
}
const lucknow: Film = (s) => {
  const { p, t, u, kind } = s;
  const cover = kind === "cover",
    end = kind === "closing";
  const y = end ? 668 : cover ? 495 : 764;
  if (cover) s.picture(0, 0, 720, 1280, 0.68 - 0.38 * u);
  else s.venue(0, -15, 720, 681, 0.5, 1);
  if (!cover) rect(p, "#375648", 0, 663, 720, 617);
  rect(p, "#40223845");
  if (cover) s.actor(-15 + 835 * u, 1228, 0.86, 972 * u);
  for (const side of [-1, 1])
    for (let j = 0; j < 16; j++) {
      const x = 360 + side * (318 + 17 * sin(j * 0.68 + t * 0.34)),
        py = 46 * j + 20 + (cover ? 0 : 612);
      oval(p, x, py, 42, 14, j % 2 ? "#5f784d" : "#364c37", side * sin(j));
      jasmine(p, x, py, 0.86 + 0.28 * cos(j), j);
    }
  p.save();
  p.translate(360, y);
  p.rotate(0.075 * sin(0.47 * t));
  const r = 315 + 28 * s.enter;
  p.save();
  shadow(p);
  bead(p, 0, 0, r, "#895138");
  p.restore();
  ring(p, 0, 0, r - 9, "#edb269", 10);
  bead(p, 0, 0, r - 17, cover ? "#50324e" : "#fbf0e7");
  disc(p, 0, 0, r - 18, () => {
    for (let j = -320; j < 321; j += 5) {
      thread(p, j, -345, j, 345, "#f1d9ae13", 1);
      thread(p, -347, j, 347, j, "#44141b14", 1);
    }
  });
  const active = cover ? "#f0cea0" : "#814157";
  const stitched = 0.15 + 0.85 * ramp(u * 1.18);
  for (let j = 0; j < 184 * stitched; j++) {
    const a = (j * turn) / 184 - PI * 0.5;
    thread(p, 292 * cos(a), 292 * sin(a), 292 * cos(a + 0.021), 292 * sin(a + 0.021), active, 2.6);
    if (j % 8 === 0) jasmine(p, 305 * cos(a), 305 * sin(a), 0.69, a);
  }
  const a = stitched * turn - PI * 0.5;
  const nx = 292 * cos(a),
    ny = 292 * sin(a);
  const bobbinX = 305 + 19 * cos(t * 0.73),
    bobbinY = 385 + 13 * sin(t);
  const eyeX = 354 * cos(a),
    eyeY = 354 * sin(a);
  thread(p, nx, ny, eyeX, eyeY, "#d9dcda", 3.2);
  p.beginPath();
  p.arc(0, 0, 354, a, 0.79, a > 0.79);
  p.quadraticCurveTo(328 + 18 * sin(t * 2), 285, bobbinX, bobbinY);
  p.strokeStyle = active;
  p.lineWidth = 2.9;
  p.stroke();
  // The working thread unwinds from a bobbin just outside the hoop.
  p.save();
  p.translate(bobbinX, bobbinY);
  p.rotate(-0.48 + 0.075 * sin(t * 2));
  const spool = champagne;
  rect(p, spool, -44, -78, 88, 156);
  for (let i = -32; i < 33; i++) {
    const y = i * 2.18;
    thread(p, -43, y, 43, y + 7 * sin(0.41 * i + t * 2), i % 2 ? "#bf2350" : "#f88279", 3.1);
    thread(p, 7, y, 22, y + 3 * sin(0.41 * i + t * 2), "#ffd5a491", 1.4);
  }
  for (const d of [-1, 1]) oval(p, 0, d * 74, 54, 17, spool);
  oval(p, 0, -74, 20, 9, maroon);
  p.restore();
  for (let i = 0; i < 9; i++) {
    const f = i / 8;
    const angle = -0.94 + f * 1.71;
    const x = 305 * cos(angle),
      y = 305 * sin(angle);
    oval(p, x, y, 29, 12, i % 2 ? "#7c8b52" : "#315342", angle + 0.55);
    jasmine(p, x + 21, y, 1.19 + 0.21 * sin(t + i), angle + t * 0.11);
  }
  for (let j = -2; j <= 2; j++)
    jasmine(p, j * 38, -240 + 7 * Math.abs(j), j === 0 ? 1.15 : 0.6, t * 0.25 + j);
  p.restore();
  s.text(360, y, 0.88, {
    layout: cover ? "diagonal" : "compact",
    face: "calligraphy",
    ink: cover ? cream : "#612040",
    gold: cover ? "#dfc18b" : "#a6652a",
  });
  if (end) bouquet(p, 360, y + 282, 0.08, ruby);
  // The spool winds shut from the rim to the centre.
  const edge = cut(s);
  if (edge > 0) {
    ring(p, 360, 640, 810 - 404 * edge, "#472543", 824 * edge);
    for (let j = 0; j < 24; j++)
      ring(p, 360, 640, Math.max(1, 810 - 828 * edge) + j * 4, "#f5cc8833", 1);
  }
};

function loom(p: Pen, y: number, t: number) {
  for (let i = 0; i < 65; i++) {
    const x = i * 11.5;
    thread(p, x, y - 24, x + 5 * sin(t + i), y + 46, i % 2 ? "#fffbd5" : "#e07137", 4);
  }
  const x = 360 + 398 * cos(t * 1.37);
  thread(p, x, y, 820, y + 11, cream, 3);
  p.save();
  p.translate(x, y);
  p.rotate(0.095 * sin(t * 1.37));
  const wood = wash(p, -41, 82, "#69292a", "#ffc477", "#863630", "#cc7644", "#55142d");
  p.beginPath();
  p.moveTo(-181, 0);
  p.bezierCurveTo(-113, -52, 106, -52, 181, 0);
  p.bezierCurveTo(106, 52, -113, 52, -181, 0);
  p.fillStyle = wood;
  p.fill();
  p.strokeStyle = champagne;
  p.lineWidth = 4;
  p.stroke();
  oval(p, 0, 0, 110, 26, "#47111e");
  thread(p, -120, 0, 120, 0, champagne, 7);
  rect(p, wash(p, -19, 38, forest, "#83deb4", forest), -67, -19, 134, 38);
  for (let j = -16; j <= 16; j++) thread(p, j * 4, -18, j * 4 - 5, 18, "#fff5ac87", 1.4);
  for (const d of [-1, 1]) jewel(p, d * 136, 0, 8, ruby);
  p.restore();
}
function bandhani(p: Pen, x: number, y: number, c: string, r: number) {
  p.save();
  p.translate(x, y);
  p.rotate(PI / 4);
  rect(p, c, -r, -r, r * 2, r * 2);
  for (let i = 0; i < 4; i++) {
    p.rotate(PI / 2);
    for (let j = 0; j < 8; j++) ring(p, r - 11, j * r * 0.24 - r * 0.87, 3.2, cream, 2.5);
  }
  p.restore();
}
const bhuj: Film = (s) => {
  const { p, u, kind, t } = s;
  const cover = kind === "cover",
    end = kind === "closing";
  const dyes = ["#951437", "#077277", "#ee7526", "#53265b", "#e23b50"];
  rect(p, "#7d0c32");
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 10; j++) {
      const x = i * 176 + (j % 2 ? 88 : 0) - 84,
        y = 156 * j - 83 + u * 148;
      bandhani(p, x, y, dyes[(3 * i + j) % 5], 73);
      daisy(p, x, y, 24 + 3 * sin(t + i + j), champagne);
    }
  if (cover) {
    p.save();
    p.translate(360, 500);
    p.rotate(-0.13);
    p.scale(1, 0.1 + 0.9 * s.enter);
    bandhani(p, 0, 0, "#ffb634", 314);
    bandhani(p, 0, 0, "#831336", 293);
    bandhani(p, 0, 0, "#fbdf94", 277);
    s.text(0, 0, 0.91, { layout: "compact", ink: "#801535", gold: "#164447", face: "soft" });
    p.restore();
    // Tuk-tuk travels between the warp and the weft.
    s.picture(0, 937, 720, 343, u * 0.55, 1);
    s.actor(10 + 753 * u, 1247, 0.91, 820 * u);
    for (let j = 0; j < 47; j++)
      thread(p, 15 * j, 925, 15 * j + 6 * sin(t + j), 972, j % 2 ? champagne : cream, 6);
  } else {
    const top = end ? 666 : 521;
    s.venue(42, 0, 636, top, 0.5, 0.89);
    rect(p, end ? "#531535" : "#fff0d0", 42, top, 636, 1280 - top);
    for (const y of [top, 1230]) garland(p, 43, y, 634, 8, t);
    s.text(360, (top + 1220) / 2, end ? 0.94 : 1.03, {
      ink: end ? cream : "#89233c",
      gold: end ? champagne : "#bb6d22",
      align: end ? "center" : "left",
      face: "soft",
    });
  }
  loom(p, cover ? 919 : end ? 669 : 532, t);
  const a = cut(s);
  if (a > 0) {
    for (let i = 0; i < 30; i++) {
      const h = 1282 * ramp((a - (0.28 * (i % 4)) / 3) / 0.72);
      rect(p, dyes[i % 5], 24 * i, i % 2 ? 0 : 1280 - h, 25, h);
      thread(p, 24 * i + 4, i % 2 ? 0 : 1280, 24 * i + 4, i % 2 ? h : 1280 - h, champagne, 2);
    }
  }
};

// A turntable in a lacquered cabinet, with a stylus that follows the grooves and lifts at the end.
function discRecord(p: Pen, r: number, t: number, label: string) {
  if (r <= 3) return;
  const vinyl = "#241a30";
  bead(p, 0, 0, r, vinyl);
  for (let j = 0; j < 17; j++)
    ring(p, 0, 0, r * (0.45 + 0.031 * j), j % 3 === 0 ? "#ffecd42d" : "#040319ba", 1.8);
  ring(p, 0, 0, r - 3, "#bc8b4b", 4);
  p.save();
  p.rotate(t * 1.58);
  bead(p, 0, 0, r * 0.437, label);
  ring(p, 0, 0, r * 0.383, champagne, 2);
  for (let j = 0; j < 17; j++)
    daisy(
      p,
      r * 0.33 * cos((j * turn) / 17),
      r * 0.33 * sin((j * turn) / 17),
      r * 0.036,
      champagne,
    );
  bead(p, 0, 0, r * 0.073, champagne);
  bead(p, 0, 0, r * 0.032, "#26151c");
  p.restore();
}
// Bell of a gramophone, built from soldered petals with an elliptical, fluted rim.
function gramophone(p: Pen, x: number, y: number, k: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(k, k);
  p.rotate(-0.4 + 0.042 * sin(t * 1.48));
  const copper = champagne;
  p.beginPath();
  p.moveTo(-42, 214);
  p.bezierCurveTo(44, 251, 115, 151, 60, 83);
  p.strokeStyle = copper;
  p.lineWidth = 36;
  p.stroke();
  p.lineWidth = 4;
  p.strokeStyle = cream;
  p.stroke();
  p.beginPath();
  p.moveTo(-163, 0);
  p.bezierCurveTo(-115, 77, -18, 88, 48, 147);
  p.quadraticCurveTo(145, 135, 165, 0);
  p.fillStyle = copper;
  p.fill();
  p.scale(1, 0.7);
  for (let i = 0; i < 16; i++) {
    p.rotate(turn / 16);
    p.beginPath();
    p.moveTo(0, 0);
    p.lineTo(-32, -157);
    p.quadraticCurveTo(0, -188, 32, -157);
    p.closePath();
    p.fillStyle = i % 2 ? "#eda943" : "#cb7827";
    p.fill();
    p.strokeStyle = "#f1b650";
    p.lineWidth = 2;
    p.stroke();
    oval(p, 0, -141, 9, 16, "#7b2929");
    oval(p, 0, -142, 5, 11, champagne);
    thread(p, -30, -158, 0, -78, "#fff5b7", 2);
  }
  bead(p, 0, 0, 44, "#321125");
  ring(p, 0, 0, 42, champagne, 3);
  for (let j = 0; j < 3; j++) {
    const a = (t * 0.54 + j / 3) % 1;
    ring(
      p,
      0,
      0,
      42 + a * 86,
      "#fff0a4" +
        Math.round(150 * (1 - a))
          .toString(16)
          .padStart(2, "0"),
      2.3,
    );
  }
  p.restore();
}
const vinyl: Film = (s) => {
  const { p, kind, u, t, enter } = s;
  const cover = kind === "cover",
    end = kind === "closing";
  rect(p, wash(p, 0, 1280, "#211427", "#591d42", "#270e2a"));
  for (let j = 0; j < 12; j++) {
    const inset = 16 + j * 3.4;
    p.strokeStyle = j % 4 === 0 ? "#ffce84" : "#efa86535";
    p.lineWidth = 1.3;
    p.strokeRect(inset, inset, 720 - 2 * inset, 1280 - 2 * inset);
  }
  if (cover || end) {
    const center = end ? 178 : 961;
    p.save();
    p.translate(304, center + (end ? -1 : 1) * (1 - enter) * 570);
    discRecord(p, 342, t, "#c4364e");
    disc(p, 0, 0, 92, () => s.picture(-94, -94, 188, 188, 0.74, 0.6));
    jewel(p, 0, 0, 15, "#23142a");
    p.restore();
    p.save();
    p.translate(635, center - 225);
    p.rotate(0.29 + u * 0.67 - 0.82 * (1 - enter));
    p.beginPath();
    p.moveTo(0, 0);
    p.lineTo(0, 235);
    p.lineTo(-56, 272);
    p.strokeStyle = champagne;
    p.lineWidth = 15;
    p.stroke();
    jewel(p, 0, 0, 36, "#191522");
    rect(p, champagne, -84, 260, 58, 28);
    thread(p, -86, 276, -100, 290, cream, 3);
    p.restore();
    s.text(360, end ? 833 : 310, 1.02, {
      ink: cream,
      gold: "#ffbd60",
      face: "highContrast",
      layout: "compact",
    });
    for (let j = 0; j < 31; j++) {
      const h = 5 + 30 * (0.5 + 0.5 * sin(t * 3 + j * 0.86)) * (0.6 + 0.4 * cos(t * 4 - j));
      rect(p, champagne, 84 + j * 18, end ? 1153 - h : 529 - h, 6, 2 * h);
    }
  } else {
    p.save();
    p.translate(110, 279);
    discRecord(p, 387, t, ruby);
    p.restore();
    disc(p, 435, 307, 221, () => s.venue(212, 85, 446, 444, 0.5, 0.95));
    ring(p, 435, 307, 224, champagne, 6);
    s.text(360, 916, 1.03, { ink: cream, gold: champagne, face: "fashion", align: "right" });
  }
  gramophone(p, end ? 566 : 155, end ? 325 : cover ? 686 : 464, 0.9 * enter, t);
  const a = cut(s);
  if (a > 0) {
    // Runout spiral grows to cover the entire gate with black vinyl.
    p.save();
    p.translate(360, 640);
    discRecord(p, 1950 * a, t, ruby);
    bead(p, 0, 0, 1950 * a * 0.43, "#40102e");
    p.restore();
  }
};

function kite(p: Pen, x: number, y: number, r: number, angle: number, c: string, t: number) {
  p.save();
  p.translate(x, y);
  p.rotate(angle);
  p.scale(r / 80, r / 80);
  p.beginPath();
  p.moveTo(0, 75);
  p.bezierCurveTo(52, 136, -89 + 16 * cos(t), 214, 62, 302);
  p.strokeStyle = "#783e2d";
  p.lineWidth = 1;
  p.stroke();
  for (let j = 0; j < 7; j++) {
    const a = (j + 1) / 8,
      v = 1 - a;
    const dx = 3 * v * v * a * 52 + 3 * v * a * a * (-89 + 16 * cos(t)) + a * a * a * 62;
    const dy = v * v * v * 75 + 3 * v * v * a * 136 + 3 * v * a * a * 214 + a * a * a * 302;
    poly(
      p,
      j % 2 ? c : champagne,
      dx - 12,
      dy - 6,
      dx + 12,
      dy + 7,
      dx + 10,
      dy - 7,
      dx - 12,
      dy + 8,
    );
  }
  poly(p, c, -80, 0, 0, -99, 80, 0, 0, 84);
  poly(p, "#fff3d782", 0, -99, 80, 0, 0, 84);
  poly(p, "#72132949", -80, 0, 0, 30, 80, 0, 0, 84);
  thread(p, 0, -99, 0, 84, "#623526", 1.4);
  p.beginPath();
  p.moveTo(-80, 0);
  p.quadraticCurveTo(0, -68, 80, 0);
  p.strokeStyle = "#75402d";
  p.lineWidth = 1.3;
  p.stroke();
  daisy(p, 0, -3, 13, cream);
  p.restore();
}
function kiteFlyer(p: Pen, x: number, y: number, t: number, side: number, k: number) {
  p.save();
  p.translate(x, y);
  p.scale(k * side, k);
  const reach = 40 + 21 * sin(t * 1.6),
    lift = -188 + 27 * cos(t * 1.6);
  const dye = side === 1 ? ruby : forest;
  for (const d of [-1, 1]) {
    thread(p, 3 * d, -102, 27 * d, -5, cream, 22);
    oval(p, 27 * d + 6, -4, 21, 8, "#6c2830");
  }
  poly(p, dye, -24, -160, 24, -160, 49, -61, -44, -61);
  thread(p, -42, -66, 48, -66, champagne, 5);
  thread(p, 0, -145, 2, -68, champagne, 3);
  oval(p, 0, -183, 22, 31, "#6e2531");
  oval(p, 8, -180, 21, 26, "#d38352");
  oval(p, 1, -205, 33, 14, dye, -0.26);
  oval(p, -3, -200, 34, 10, "#fc9a23", 0.15);
  jewel(p, 12, -203, 6, forest);
  p.beginPath();
  p.moveTo(-24, -205);
  p.bezierCurveTo(-43, -160, -82, -212 + 36 * sin(t * 2), -124, -170);
  p.strokeStyle = dye;
  p.lineWidth = 13;
  p.stroke();
  for (const d of [-1, 1]) {
    const u = d > 0 ? reach : -12,
      v = d > 0 ? lift : -114;
    thread(p, d * 17, -146, u - 8, v + 14, dye, 23);
    bead(p, u, v, 10, "#dc8e56");
  }
  rect(p, ruby, -31, -132, 42, 36);
  for (const d of [-1, 1]) oval(p, -10 + 22 * d, -114, 6, 27, champagne);
  thread(p, -10, -114, reach, lift, cream, 2);
  p.restore();
}
const patang: Film = (s) => {
  const { p, t, kind, u } = s;
  const cover = kind === "cover",
    end = kind === "closing";
  const ink = "#43224b";
  const horizon = cover ? 932 : end ? 319 : 809;
  rect(p, wash(p, 0, 1280, "#5dbfd1", "#ffe5aa", "#f9986c"));
  for (let j = 0; j < 14; j++) {
    const y = (j * 197) % 920;
    const x = ((t * 9 + j * 379) % 1100) - 200;
    for (let n = 0; n < 3; n++)
      oval(p, x + 48 * n, y + 8 * cos(n * 3), 77, 23 + 15 * sin(j), "#fffae94b");
  }
  if (!end) {
    if (cover) s.picture(0, horizon, 720, 1282 - horizon, u, 0);
    else s.venue(0, horizon, 720, 1282 - horizon, 0.5, 0.82);
    rect(p, wash(p, horizon - 2, 76, "#ffce95", "#ffce9500"), 0, horizon - 2, 720, 82);
  } else {
    s.picture(0, 1060, 720, 220, u, 0.12);
  }
  const drift = 1 - s.enter;
  if (cover || end) {
    for (let j = 0; j < 10; j++) {
      const x = 37 + j * 74 + 22 * sin(t * 0.69 + j * 1.6);
      const y = 85 + ((j * 197) % 143) + 47 * cos(t * 0.44 + j) + 845 * drift;
      kite(
        p,
        x,
        y,
        29 + (j % 4) * 10,
        0.38 * sin(t * 0.72 + j),
        [ruby, "#d04886", "#207375", "#f7850c"][j % 4],
        t,
      );
    }
    s.text(360, 636, end ? 1.02 : 1.12, {
      ink,
      gold: "#a24233",
      face: "calligraphy",
      layout: "diagonal",
    });
  } else {
    for (let i = 0; i < 3; i++)
      kite(
        p,
        102 + 276 * i + 19 * sin(i + t),
        100 + 20 * cos(t + i),
        50 + 10 * i,
        -0.27 + i * 0.17,
        ["#c33d65", "#ee740e", forest][i],
        t,
      );
    s.text(360, 529, 0.98, { ink, gold: "#ab5127", face: "soft", layout: "compact" });
  }
  const roof = end ? 1246 : cover ? 1224 : 1260;
  rect(p, wash(p, roof, 65, "#ffecbd", "#b0593a", "#7b2a35"), 0, roof, 720, 82);
  for (let j = 0; j < 21; j++) daisy(p, j * 36, roof + 31, 11, cream);
  for (const d of [-1, 1]) {
    const x = 360 - d * 166,
      k = cover ? 1.13 : 0.88;
    const time = t + d;
    const hx = x + d * k * (40 + 21 * sin(time * 1.6)),
      hy = roof + k * (-188 + 27 * cos(time * 1.6));
    const kx = 360 + d * (275 + 28 * sin(time * 0.87)),
      ky = (cover ? 938 : 904) + 22 * sin(time);
    p.beginPath();
    p.moveTo(hx, hy);
    p.quadraticCurveTo(360, hy + 40, kx, ky);
    p.strokeStyle = "#fff6d5";
    p.lineWidth = 2;
    p.stroke();
    kiteFlyer(p, x, roof, time, d, k);
    kite(p, kx, ky, 51, -0.32 * d + 0.08 * cos(t), d > 0 ? "#d76512" : forest, time);
  }
  const a = cut(s);
  if (a > 0) {
    const size = a * 1680;
    poly(p, "#b2274d", 360 - size, 640, 360, 640 - size, 360 + size, 640, 360, 640 + size);
    poly(p, "#e55853", 360, 640 - size, 360 + size, 640, 360, 640 + size);
    thread(p, 360, 640 - size, 360, 640 + size, cream, 3);
    daisy(p, 360, 640, 74 * a, champagne);
  }
};
export const festivals: Record<string, Film> = {
  mysore,
  "chandni-ride": chandni,
  "amber-doli": amberBook,
  "mysore-royale": rubyBanner,
  alleppey: ferry,
  lucknow,
  bhuj,
  "mehfil-record": vinyl,
  patang,
};
