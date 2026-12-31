import { paperPalace } from "./paper-palace";
import type { Film, Stage } from "./stage";
import { bead, daisy, foil, jewel, oval, thread } from "../stationery";

type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const { PI, sin, cos } = Math;
const gold = "#e4af52",
  ivory = "#fff4d7",
  red = "#a32840",
  jade = "#10554d";
const sides = [-1, 1];

function smooth(x: number) {
  const n = Math.min(1, Math.max(0, x));
  return n * n * (3 - 2 * n);
}
function rect(p: Pen, color: Paint, x = 0, y = 0, w = 720, h = 1280) {
  p.fillStyle = color;
  p.fillRect(x, y, w, h);
}
function path(p: Pen, color: Paint, ...points: number[]) {
  p.beginPath();
  for (let i = 0; i < points.length; i += 2) p.lineTo(points[i], points[i + 1]);
  p.closePath();
  p.fillStyle = color;
  p.fill();
}
function wash(p: Pen, y: number, end: number, ...colors: string[]) {
  const g = p.createLinearGradient(0, y, 0, end);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}

function heart(p: Pen, x: number, y: number, r: number, color: Paint) {
  p.beginPath();
  for (const d of sides) {
    p.moveTo(x, y + r);
    p.bezierCurveTo(
      x + d * r * 0.25,
      y + r * 0.62,
      x + d * r,
      y + r * 0.17,
      x + d * r,
      y - r * 0.42,
    );
    p.bezierCurveTo(x + d * r, y - r * 1.04, x + d * r * 0.32, y - r * 1.18, x, y - r * 0.64);
  }
  p.fillStyle = color;
  p.fill();
}
function petals({ p, t, celebration }: Stage, count: number, start = 0) {
  const colors =
    celebration === "haldi" ? ["#ed8323", "#ffc74d", "#fff486"] : ["#ed8194", "#bd244b", "#ffb5ae"];
  p.save();
  for (let i = 0; i < Math.min(count, celebration === "haldi" ? 1 : 7); i++) {
    const a = (i * 0.618 + t * (0.053 + 0.008 * (i % 6))) % 1;
    const y = start - 18 + (1316 - start) * a;
    const x = ((i * 157) % 770) - 25 + 45 * sin(i * 5 + a * 8);
    p.globalAlpha = y < 640 && x > 105 && x < 615 ? 0.19 : 0.82;
    oval(p, x, y, 4 + (i % 6), 1.4 + 3 * Math.abs(cos(t * 1.9 + i)), colors[i % 3], i + 3.2 * t);
  }
  p.restore();
}
function birds(p: Pen, t: number, y: number) {
  for (let j = 0; j < 6; j++) {
    const x = ((t * 78 + 25 * j + 44) % 980) - 130;
    const h = y + 17 * Math.abs(2 - j) + 17 * sin(t * 0.8 + j * 0.3);
    const wing = 7 * sin(6 * t + j);
    p.beginPath();
    p.moveTo(x - 12, h - wing);
    p.quadraticCurveTo(x - 4, h - 4, x, h + 2);
    p.quadraticCurveTo(x + 5, h - 4, x + 12, h - wing);
    p.lineWidth = 2.6;
    p.strokeStyle = "#284858";
    p.stroke();
  }
}

// At a cut, the outgoing and incoming shots meet behind the same closed transition.
// Explicit venue choices replace the illustration, including its foreground cast.
function cut(s: Stage) {
  return Math.max(s.index ? 1 - s.enter : 0, s.exit);
}
function override(s: Stage) {
  if (!s.alternateVenue || s.celebration || s.timing.paintingAt(s.index)) return false;
  s.venue(0, 0, 720, 1280);
  const dark = s.timing.venueAt(s.index) === "sangeet";
  s.text(360, 455, 0.94, {
    layout: "compact",
    ink: dark ? ivory : "#652039",
    gold: dark ? gold : "#965223",
  });
  return true;
}
function dusk(s: Stage, y = 760) {
  const { p, t } = s;
  rect(p, wash(p, 0, y, "#151538ee", "#322356cb", "#45205732"));
  for (let i = 0; i < 30; i++) {
    const x = (i * 283) % 720,
      h = (i * 137) % y;
    const r = 1 + 2 * (1 + cos(t * 2 + i));
    if (x < 110 || x > 610 || h < 100) bead(p, x, h, Math.min(2, r), "#ffeba4");
  }
}
const moonlight = { ink: ivory, gold: "#ffdb8a" };

// Twin carved doors slide clear of the promise. Each half has its own metal pull.
function doors(p: Pen, closed: number) {
  if (!closed) return;
  for (const d of sides) {
    p.save();
    p.translate(360 + d * (1 - closed) * 378, 0);
    p.scale(d, 1);
    rect(p, wash(p, 0, 1280, "#ecd1a4", "#fff7da", "#dfb885"), -2, 0, 370, 1280);
    for (const inset of [8, 16, 42, 49]) {
      p.lineWidth = inset === 42 ? 6 : 2;
      p.strokeStyle = foil(p, 10, 0, 330, 520);
      p.strokeRect(inset, 63 + inset, 360 - inset * 2, 1154 - 2 * inset);
    }
    for (let j = 0; j < 5; j++) {
      p.save();
      p.translate(180, 228 + j * 202);
      for (let k = 0; k < 12; k++) {
        p.rotate(PI / 6);
        oval(p, 0, 49, 9, 35, k % 2 ? "#dda756" : "#f9e1a8");
        bead(p, 0, 94, 3, "#b97337");
      }
      daisy(p, 0, 0, 32, "#b97736");
      p.restore();
    }
    rect(p, foil(p, 0, 0, 13, 0), 0, 0, 13, 1280);
    const metal = foil(p, 28, 600, 72, 86);
    jewel(p, 63, 605, 16, "#a97029");
    p.beginPath();
    p.arc(63, 648, 35, 0, 2 * PI);
    p.strokeStyle = metal;
    p.lineWidth = 10;
    p.stroke();
    p.restore();
  }
}
const promise: Film = (s) => {
  const { p, t, u, kind } = s;
  if (!override(s)) {
    const key = s.timing?.paintingAt(s.index);
    const night = key === "sangeet" || key === "wedding";
    const z = 1 + (night ? 0.012 * u : 0.018 * (1 - u));
    s.venue(360 * (1 - z), 805 * (1 - z), 720 * z, 1280 * z);
    petals(s, night ? 14 : 34);
    s.text(360, kind === "cover" ? 365 : 347, kind === "cover" ? 1.08 : 0.96, {
      layout: kind === "cover" ? "inline" : "script",
      monogram: kind === "cover" ? -245 : undefined,
      ...(night ? moonlight : { ink: "#8c1945", gold: "#a06424" }),
    });
  }
  doors(p, Math.max(1 - smooth((t - 0.15) / 1.65), cut(s)));
};

// A lotus grows petal by petal, then opens across the cut like a painted rosette.
function lotus(p: Pen, x: number, y: number, r: number, phase: number) {
  p.save();
  p.translate(x, y);
  for (let j = 0; j < 12; j++) {
    p.rotate(PI / 6);
    const w = r * (0.84 + 0.16 * sin(j * 2 + phase));
    oval(p, 0, w * 0.46, w * 0.196, w * 0.54, "#bb5560");
    oval(p, 0, w * 0.45, w * 0.18, w * 0.51, j % 2 ? "#ed98a0" : "#f6c3b0");
    thread(p, 0, w * 0.14, 0, w * 0.82, "#ae415a", Math.max(1, w * 0.012));
  }
  bead(p, 0, 0, r * 0.26, gold);
  daisy(p, 0, 0, r * 0.2, ivory);
  p.restore();
}
const vrindavan: Film = (s) => {
  const { p, t, local } = s;
  const night = s.celebration === "sangeet";
  if (!override(s)) {
    const garden = s.timing?.paintingAt(s.index);
    if (garden) s.venue(0, 0, 720, 1280);
    else s.picture(0, 0, 720, 1280);
    if (night) dusk(s);
    // Loose petals pass from the lotus to the upturned palm.
    if (garden) petals(s, 19, 540);
    else
      for (let i = 0; i < 6; i++) {
        const v = (i / 6 + t * 0.32) % 1;
        const x = 351 - 111 * v + 12 * sin(v * 6 + i);
        const y = 724 - 27 * sin(v * PI) + 88 * v * v;
        p.save();
        p.globalAlpha = sin(v * PI);
        oval(p, x, y, 10, 3 + 2 * cos(t * 4 + i), "#cf6674", 4 * v + i);
        oval(p, x, y - 1, 9, 2, "#ffb0ab", 4 * v + i);
        p.restore();
      }
    s.text(360, 350 + 12 * (1 - s.enter), 0.86, {
      layout: "duet",
      ...(night ? moonlight : { ink: "#8c2d33" }),
    });
  }
  const spread = Math.max(cut(s), s.index === 0 ? 1 - smooth(local / 1.48) : 0);
  if (spread > 0) {
    const r = spread * 1250;
    bead(p, 360, 652, r * 0.78, "#f8dfb7");
    lotus(p, 360, 652, r, spread * PI);
  }
};
const peacock: Film = (s) => {
  const { p, t, u, local } = s;
  if (!override(s)) {
    const insert = s.timing?.paintingAt(s.index);
    const lake = insert === "wedding";
    const night = s.celebration === "sangeet";
    const zoom = insert ? 1 + 0.05 * u : 1 + 0.06 * (1 - smooth(local / 3.7));
    const x = 360 * (1 - zoom),
      y = 650 * (1 - zoom);
    if (insert) s.venue(x, y, 720 * zoom, 1280 * zoom);
    else s.picture(x, y, 720 * zoom, 1280 * zoom);
    if (night) dusk(s, 900);
    if (lake) {
      for (let j = 0; j < 14; j++) {
        const a = j * 13 + t;
        oval(
          p,
          360 + 300 * sin(a * 0.13),
          1030 + 11 * j + 4 * sin(a),
          13 + 9 * sin(a),
          1.4,
          "#fffae4b0",
        );
      }
    } else if (insert) petals(s, 28);
    else {
      petals(s, 12, 560);
    }
    const cover = s.kind === "cover";
    s.text(360, insert ? 350 : 505, insert ? 0.95 : cover ? 0.91 : 0.79, {
      layout: cover ? "press" : "compact",
      ...(night ? moonlight : { ink: "#76302e", gold: "#a66016" }),
    });
  }
  const r = cut(s) * 1220;
  if (r > 0) heart(p, 360, 625, r, "#ec6474");
};

// A bank of clouds follows the flight over the palace and covers the change of set.
function flight(p: Pen, u: number) {
  const x = -130 + 1030 * u;
  p.save();
  p.translate(x, 96 - 39 * sin(PI * u));
  p.rotate(-0.19 * cos(PI * u));
  const trail = p.createLinearGradient(-260, 0, 0, 0);
  trail.addColorStop(0, "#ffffff00");
  trail.addColorStop(1, "#ffffffca");
  for (const y of [-6, 6]) thread(p, -255, y, 0, y, trail, 3);
  path(p, "#a7b5b6", -40, 0, -54, -16, -42, -16, -18, 0, -42, 16, -52, 16);
  path(p, "#658b9a", 21, 0, -17, -44, -26, -43, -10, 0, -26, 43, -17, 44);
  path(p, "#fffdf7", 21, 0, -17, -42, -23, -42, -7, 0, -23, 42, -17, 42);
  oval(p, 0, 0, 52, 7, "#6f919c");
  oval(p, 0, -2, 52, 6, "#fffdf8");
  oval(p, 38, -2, 6, 4, "#587886");
  p.restore();
}
const haveli: Film = (s) => {
  const { p, t, u, kind } = s;
  const wedding = s.timing?.paintingAt(s.index) === "wedding";
  const night = s.celebration === "sangeet" || wedding;
  if (!override(s)) {
    const zoom = 1 + 0.026 * (kind === "cover" ? 1 - u : u);
    s.venue((1 - zoom) * (190 + 360 * u), 720 * (1 - zoom), 720 * zoom, 1280 * zoom);
    if (kind === "cover") flight(p, u);
    else if (!night && s.celebration) petals(s, 8);
    else if (!night) birds(p, t, 71);
    const heading = kind === "cover";
    s.text(360, wedding ? 364 : night ? 445 : heading ? 318 : 312, night ? 0.88 : 0.89, {
      layout: heading ? "script" : night ? "press" : "compact",
      face: heading ? "calligraphy" : "book",
      ...(night ? moonlight : { ink: "#265446", gold: "#a3581b" }),
    });
  }
  const cloud = cut(s);
  if (cloud > 0) {
    const y = 1640 - 1880 * cloud;
    for (let i = 0; i < 6; i++) bead(p, i * 149, y + 55 * cos(i * 31), 169, "#fffcf1");
    rect(p, "#fffcf1", 0, y + 54, 720, 1560);
  }
};

function silk(p: Pen, closed: number) {
  if (!closed) return;
  for (const d of sides) {
    p.save();
    p.translate(360 + d * 367 * (1 - closed), 0);
    p.scale(d, 1);
    const velvet = p.createLinearGradient(0, 0, 368, 125);
    ["#5d0926", "#ab1e43", "#821235", "#a31942", "#640e28"].forEach((c, i) =>
      velvet.addColorStop(i / 4, c),
    );
    rect(p, velvet, -1, 0, 365, 1280);
    for (let i = -1; i < 10; i++)
      for (let j = 0; j < 3; j++) {
        const x = 42 + j * 148 + 70 * (i % 2),
          y = i * 146;
        daisy(p, x, y + 3, 58, "#650b273d");
        daisy(p, x, y, 56, "#ff90a21e");
        for (let k = 0; k < 12; k++)
          bead(p, x + 62 * cos((k * PI) / 6), y + 62 * sin((k * PI) / 6), 2.3, "#eaa55b");
      }
    rect(p, foil(p, 0, 0, 9, 0), 0, 0, 9, 1280);
    p.restore();
  }
  const size = smooth((closed - 0.61) / 0.39);
  if (size > 0) {
    p.save();
    p.translate(360, 640);
    p.scale(size, size);
    p.rotate(0.25 * (1 - size));
    bead(p, 0, 5, 100, "#610a2b90");
    bead(p, 0, 0, 99, foil(p, -64, -32, 161, 122));
    bead(p, 0, 0, 83, "#ae6427");
    bead(p, 0, 0, 78, foil(p, 10, -64, -60, 180));
    lotus(p, 0, 0, 62, 0);
    p.restore();
  }
}
const pushpanjali: Film = (s) => {
  const { p, t, u } = s;
  if (!override(s)) {
    const key = s.timing?.paintingAt(s.index);
    const dark = key === "sangeet" || key === "wedding";
    const z = 1 + 0.011 * (1 - cos(u * PI));
    s.venue(360 * (1 - z), 865 * (1 - z), 720 * z, 1280 * z);
    petals(s, 22);
    s.text(360, dark ? 374 : 380 + 14 * cos(u * PI), s.kind === "cover" ? 1.07 : 0.93, {
      layout: s.kind === "cover" ? "compact" : "script",
      ...(dark ? moonlight : { ink: "#781630", gold: "#8c4823" }),
    });
  }
  silk(p, Math.max(cut(s), 1 - smooth((t - 0.15) / 1.63)));
};

// The envelope is built in depth order. Its lining stays behind the movable card,
// while the side folds and lower flap obscure the portion still inside.
const letter: Film = (s) => {
  const { p, t, local, kind } = s;
  const opening = kind === "cover";
  const lift = smooth((local - 0.35) / 2.35);
  const read = opening ? smooth((local - 5) / 2.45) : 1;
  const fold = cut(s);
  const drop = read * 620;
  if (!override(s)) {
    s.picture(0, 0, 720, 1280, 0.87 + 0.03 * lift, 0.5);
    const seam = 798 + drop;
    path(p, ivory, 18, seam, 360, seam - 319, 702, seam, 702, seam + 500, 18, seam + 500);
    path(p, jade, 34, seam, 360, seam - 292, 686, seam, 686, seam + 480, 34, seam + 480);
    p.save();
    const w = 541 + 179 * read;
    const top = (1 - read) * (795 - 690 * lift);
    const scale = w / 720;
    p.translate(360, top);
    p.scale(scale, scale);
    p.shadowColor = "#59122566";
    p.shadowOffsetY = 4;
    s.layer("jadeCard", 0, 640, 720);
    p.shadowColor = "transparent";
    if (s.celebration) {
      for (const side of sides) {
        const hue =
          s.celebration === "sangeet"
            ? "#ad3856"
            : s.celebration === "haldi"
              ? "#ef9829"
              : "#4c7966";
        for (let i = 0; i < 3; i++)
          daisy(p, side * (210 + i * 33), 956 + i * 42 + 8 * sin(i + t), 16, hue);
      }
    }
    s.text(0, opening ? 493 : 509, 1.02, { layout: "duet", ink: "#29564a", gold: "#a5503f" });
    p.restore();
    if (drop < 540) {
      const tip = seam + 355;
      const left = wash(p, seam, seam + 507, "#fffcee", "#ead8bc");
      const right = wash(p, seam, seam + 512, "#f8efdb", "#cbbca5");
      path(p, left, 18, seam, 410, tip + 42, 18, seam + 507);
      path(p, right, 702, seam, 308, tip + 42, 702, seam + 507);
      path(p, "#c0a885", 18, seam + 505, 360, tip - 53, 702, seam + 505);
      path(
        p,
        wash(p, tip - 47, seam + 507, "#fffdf4", "#e9d6b9"),
        18,
        seam + 510,
        360,
        tip - 47,
        702,
        seam + 510,
      );
      s.layer("camellias", 360, seam + 220, 824 + 18 * sin(t * 0.92));
    }
  }
  if (fold) {
    // A sheet slides across the lens between programme pages.
    const x = (s.exit > 0 ? -1 : 1) * (1 - fold) * 765;
    rect(p, "#fff7e7", x, 0, 720, 1280);
    for (const edge of [20, 700]) thread(p, x + edge, 0, x + edge, 1280, jade, 3);
    lotus(p, x + 360, 640, 75, 0);
  }
};

function roadside(s: Stage, x: number, y: number) {
  const { p } = s;
  p.save();
  p.translate(x, y);
  rect(p, "#482913", -10, -62, 20, 238);
  rect(p, "#a56533", -7, -59, 9, 233);
  for (const [r, c] of [
    [1, "#4c291a"],
    [0.955, "#995425"],
  ] as const) {
    p.save();
    p.scale(r, r);
    path(p, c, -143, -34, 119, -34, 153, 0, 119, 34, -143, 34);
    p.restore();
  }
  for (const d of sides) {
    thread(p, -137, 26 * d, 117, 26 * d, "#d59554", 1.5);
    bead(p, -129, d * 15, 3, "#e6b375");
  }
  p.restore();
}
function drive(s: Stage, x: number) {
  const { p, t } = s;
  const y = 1062 + 1.5 * sin(t * 13);
  const balloon = x - 135 + 12 * sin(t * 2),
    h = 765 + 15 * sin(t * 3);
  oval(p, x, 1204, 292, 18, "#14200f69");
  thread(p, x - 78, 950, balloon, h + 43, "#8a392c", 2);
  heart(p, balloon, h, 57, wash(p, h - 57, h + 50, "#fc4851", "#ca0019", "#81051d"));
  oval(p, balloon - 29, h - 32, 13, 5, "#ff9896", -0.88);
  path(p, red, balloon, h + 50, balloon - 8, h + 64, balloon + 7, h + 64);
  s.layer("honeymoon", x, y, 604);
  // Roll the tires about their own hubs. The distance, not elapsed time, drives rotation.
  for (const offset of [-185, 192]) {
    p.save();
    p.translate(x + offset, y + 92);
    p.beginPath();
    p.arc(0, 0, 56, 0, PI * 2);
    p.clip();
    p.rotate(x / 57);
    s.layer("honeymoon", -offset, -92, 604);
    p.restore();
  }
}
const roadTrip: Film = (s) => {
  const { p, u, kind } = s;
  if (!override(s)) {
    const night = s.celebration === "sangeet";
    // A wide landscape leaves room for the mountain ridges to track past the car.
    s.picture(0, 0, 720, 1280, 0.18 + 0.65 * u, 1);
    if (night) dusk(s, 1040);
    if (s.celebration && !night) petals(s, 30, 445);
    const x = -360 + 670 * smooth(u / 0.385) + 124 * u + 669 * smooth((u - 0.72) / 0.28);
    drive(s, x);
    if (kind === "cover") {
      const sign = 526 + 374 * (1 - smooth((s.local - 1.1) / 1.4));
      roadside(s, sign, 679);
      s.text(360, 275, 1, {
        layout: "diagonal",
        face: "soft",
        ink: "#183759",
        gold: "#a61839",
        dateSign: { x: sign - 360, y: 404 },
      });
    } else
      s.text(360, 280, 0.92, {
        layout: "compact",
        ...(night ? moonlight : { ink: "#1b3851", gold: red }),
      });
  }
  const c = cut(s);
  if (c) {
    const pos = (s.exit > 0 ? -1 : 1) * 1190 * (1 - c);
    rect(p, "#1c4250", pos - 230, 0, 1180, 1280);
    for (let j = 0; j < 4; j++) {
      const x = pos - 100 + j * 321;
      rect(p, "#f4e6c3", x, 0, 12, 1280);
      for (let y = -32; y < 1350; y += 89) rect(p, "#fff4d8", x + 144, y, 9, 47);
    }
  }
};

// Trackside view. The coach windows, reflections, doors and platform use separate planes.
function train(p: Pen, travel: number) {
  const y = 699;
  rect(p, wash(p, y, y + 350, "#3280c7", "#115598", "#143579", "#112255"), 0, y, 720, 350);
  rect(p, wash(p, y - 21, y, "#8696a1", "#f1ecdd", "#798ca3"), 0, y - 21, 720, 21);
  rect(p, "#86c3e2", 0, y + 72, 720, 158);
  rect(p, "#82b0cc", 0, y + 321, 720, 4);
  rect(p, "#0f203c", 0, y + 339, 720, 34);
  for (let x = -(travel % 890); x < 720; x += 890) {
    rect(p, "#081c41", x + 8, y + 17, 131, 310);
    rect(p, "#133572", x + 19, y + 24, 110, 282);
    rect(p, "#264e91", x + 24, y + 27, 93, 278);
    for (const d of [14, 134]) thread(p, x + d, y + 34, x + d, y + 299, "#ced5d6", 5);
    for (const dy of [305, 321, 337]) rect(p, "#bbc2c2", x + 12, y + dy, 124, 4);
    for (let k = 0; k < 5; k++) {
      const a = x + 161 + k * 145;
      rect(p, "#f3c84d", a + 4, y + 48, 28, 9);
      rect(p, "#f3c84d", a + 94, y + 48, 28, 9);
      p.save();
      p.beginPath();
      p.roundRect(a, y + 85, 123, 132, 13);
      p.strokeStyle = "#ccdee4";
      p.lineWidth = 7;
      p.stroke();
      p.clip();
      rect(p, wash(p, y + 85, y + 212, "#102239", "#29435e", "#10162a"), a, y + 85, 125, 134);
      const strip = a + ((travel * 0.19 + k * 56) % 174);
      path(
        p,
        "#bfd5e947",
        strip,
        y + 84,
        strip + 46,
        y + 84,
        strip - 51,
        y + 218,
        strip - 96,
        y + 218,
      );
      for (let j = 1; j < 5; j++)
        thread(p, a, y + 85 + j * 26, a + 123, y + 85 + j * 26, "#7d919f", 2);
      p.restore();
    }
    rect(p, "#ffce49", x + 360, y + 14, 172, 43);
    for (const side of sides) {
      thread(p, x + 446 + side * 24, y + 35, x + 446 + side * 69, y + 35, "#201f31", 3);
      for (const d of sides)
        thread(p, x + 446 + side * 69, y + 35, x + 446 + side * 58, y + 35 + d * 7, "#201f31", 3);
    }
    heart(p, x + 446, y + 35, 13, "#b51921");
  }
  rect(p, wash(p, 1062, 1280, "#857e82", "#d3bbae"), 0, 1062, 720, 218);
  for (let j = 0; j < 7; j++) {
    const top = 1062 + 21 * j + 2.3 * j * j;
    thread(p, 0, top, 720, top, "#efd6c6", 1.5);
    for (let x = (j % 2) * 54; x < 720; x += 108)
      thread(p, x, top, x + (x - 360) * 0.04, top + 23 + 4.6 * j, "#ead1bc", 1.5);
  }
  rect(p, "#efd487", 0, 1083, 720, 6);
}
const express: Film = (s) => {
  const { p, t, kind, u } = s;
  if (!override(s)) {
    s.picture(0, 0, 720, 881, 0.22 + 0.56 * u, 0.81);
    const night = s.celebration === "sangeet";
    if (night) dusk(s, 866);
    else birds(p, t, 604);
    train(p, 75 + 885 * (1 - (1 - u) ** 3) + 1130 * u ** 5);
    const w = 474;
    const x = 344 + 18 * sin(t * 0.42);
    oval(p, x, 1186, 188, 19, "#2c223d56");
    s.layer("stationCouple", x, 971, w);
    if (s.celebration) petals(s, 20, 510);
    const cover = kind === "cover";
    s.text(360, cover ? 381 : 338 + 22 * (1 - s.enter), cover ? 0.97 : 0.92, {
      layout: cover ? "compact" : "press",
      monogram: cover ? -247 : undefined,
      ...(night ? moonlight : { ink: "#762443", gold: "#975828" }),
    });
  }
  const c = cut(s);
  if (c) {
    const x = (s.exit > 0 ? 1 : -1) * 938 * (1 - c);
    rect(p, "#18385d", x - 32, 0, 784, 1280);
    for (let j = 0; j < 5; j++) {
      rect(p, "#a5cfec", x - 32, 506 + j * 53, 784, 18);
      rect(p, "#5482a2", x - 32, 523 + j * 53, 784, 6);
    }
  }
};

function marquee(p: Pen, x: number, y: number, scale: number) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  for (const d of sides) {
    for (let i = -1; i <= 1; i++)
      oval(p, d * 298, 26 * i, 39, 13, i === 0 ? "#d33325" : "#91ae38", d * i * 0.58);
  }
  for (const [grow, c] of [
    [9, "#70270f"],
    [5, "#f5ac18"],
    [0, "#fff2c9"],
  ] as const) {
    rect(p, c, -229, -146 - grow, 458, 292 + 2 * grow);
    for (const side of sides) {
      for (let j = -1; j <= 1; j++) bead(p, 219 * side, j * 88, 64 + grow, c);
      for (let j = -2; j <= 2; j++) bead(p, j * 82, 127 * side, 53 + grow, c);
    }
  }
  for (const side of sides) {
    for (let i = 1; i < 4; i++)
      oval(
        p,
        side * (24 + i * 13),
        176 + 5 * sin(i),
        11,
        5,
        jade,
        side * (i % 2 === 0 ? 0.5 : -0.45),
      );
    heart(p, side * 256, 0, 13, "#b0261d");
  }
  daisy(p, 0, 177, 20, "#de542d");
  p.restore();
}
const dance: Film = (s) => {
  const { p, t, kind, local } = s;
  if (!override(s)) {
    const cover = kind === "cover";
    const night = s.celebration === "sangeet";
    s.picture(0, 0, 720, 1280, 0.72 + 0.03 * sin(t * 0.52), 1);
    if (night) dusk(s, 1190);
    const beat = local / (night ? 0.405 : 0.52) + s.index * 2;
    const phase = beat - Math.floor(beat);
    // Switch drawings at the planted foot, then lift and settle over the next beat.
    const pose = kind === "closing" ? 2 : [3, 0, 1, 0, 3, 2, 1, 3][Math.floor(beat) % 8];
    const jump = pose === 2 ? 0 : Math.max(0, sin(PI * phase) - 0.13);
    const x = kind === "closing" ? 360 : 360 + sin((beat * PI) / 2) * 26;
    const h = kind === "cover" ? 600 : 532;
    const floor = 1188;
    oval(p, x, floor, 221 - 24 * jump, 24 - 4 * jump, "#913c2852");
    s.layer(
      (["lavani0", "lavani1", "lavani2", "lavani3"] as const)[pose],
      x,
      floor - h / 2 - 34 * jump,
      (h * (pose === 3 ? 660 : 580)) / 600,
    );
    petals(s, 24, 338);
    const y = cover ? 271 + 7 * sin(t * 3) : 315;
    if (cover) marquee(p, 360, y, 0.985 + 0.03 * sin(beat * PI));
    s.text(360, y, cover ? 0.87 : 0.89, {
      layout: cover ? "inline" : "compact",
      face: "decorative",
      ...(night ? moonlight : { ink: "#6c2010", gold: "#bc4014" }),
    });
  }
  const c = cut(s);
  if (c > 0) {
    p.save();
    p.translate(360, 640);
    p.rotate(PI * (1 - c));
    for (let i = 0; i < 18; i++) {
      p.rotate(PI / 9);
      oval(p, 0, c * 535, c * 173, c * 574, i % 2 ? "#e76532" : "#f6ab21");
    }
    daisy(p, 0, 0, c * 295, "#ffe3a5");
    p.restore();
  }
};

export const illustratedFilms: Record<string, Film> = {
  "paper-palace": paperPalace,
  "pinky-promise": promise,
  vrindavan,
  "mor-mahal": peacock,
  sandstone: haveli,
  pushpanjali,
  "rose-post": letter,
  "hill-road": roadTrip,
  platform: express,
  "rangoli-dance": dance,
};
