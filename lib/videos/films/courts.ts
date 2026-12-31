import type { Film } from "./stage";

type Stage = Parameters<Film>[0];
type Pen = CanvasRenderingContext2D;
type Paint = CanvasGradient | string;
const { sin, cos, PI } = Math;
const circle = PI * 2;
const gold = "#e9a440";
const silk = "#fff0b9";
const burgundy = "#64102b";
const jade = "#075852";
const ivory = "#fff7dc";
const vermilion = "#cb3631";
const marigold = "#ff9924";

function ease(u: number) {
  const v = Math.max(0, Math.min(1, u));
  return v * v * (3 - 2 * v);
}

function linear(p: Pen, x: number, y: number, w: number, h: number, ...stops: string[]) {
  const g = p.createLinearGradient(x, y, x + w, y + h);
  stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
  return g;
}

function fill(p: Pen, paint: Paint) {
  p.fillStyle = paint;
  p.fillRect(0, 0, 720, 1280);
}

function finish(p: Pen, color: Paint, stroke: Paint = "", width = 1) {
  if (color) {
    p.fillStyle = color;
    p.fill();
  }
  if (stroke) {
    p.strokeStyle = stroke;
    p.lineWidth = width;
    p.stroke();
  }
}

function oval(p: Pen, x: number, y: number, rx: number, ry: number, color: Paint, angle = 0) {
  p.beginPath();
  p.ellipse(x, y, rx, ry, angle, 0, circle);
  finish(p, color);
}

function gleam(p: Pen, x: number, y: number, radius: number, color: string) {
  const g = p.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  oval(p, x, y, radius, radius, g);
}

function curve(
  p: Pen,
  x: number,
  y: number,
  a: number,
  b: number,
  u: number,
  v: number,
  color: Paint,
  width = 1,
) {
  p.beginPath();
  p.moveTo(x, y);
  p.quadraticCurveTo(a, b, u, v);
  finish(p, "", color, width);
}

function star(p: Pen, x: number, y: number, r: number) {
  p.beginPath();
  for (let i = 0; i < 8; i++) {
    const d = i % 2 ? r * 0.18 : r;
    p.lineTo(x + d * cos((i * PI) / 4), y + d * sin((i * PI) / 4));
  }
  finish(p, "#fffbd4");
}

function bloom(p: Pen, x: number, y: number, r: number, color: string) {
  p.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (circle * i) / 8;
    p.moveTo(x, y);
    p.ellipse(x + r * 0.56 * cos(a), y + r * 0.56 * sin(a), r * 0.5, r * 0.28, a, 0, circle);
  }
  finish(p, color);
  oval(p, x, y, r * 0.34, r * 0.34, "#8d3c20");
  oval(p, x - r * 0.06, y - r * 0.07, r * 0.19, r * 0.19, silk);
}

function tassel(p: Pen, x: number, y: number, a: number, size: number, color: string) {
  p.save();
  p.translate(x, y);
  p.rotate(a);
  p.scale(size, size);
  curve(p, 0, 0, 0, 22, 0, 46, gold, 2);
  for (let i = 0; i < 4; i++) oval(p, 0, 13 + 8 * i, 2 + i, 3.5, i % 2 ? gold : silk);
  p.beginPath();
  p.moveTo(-4, 43);
  p.lineTo(-14, 73);
  p.quadraticCurveTo(0, 83, 14, 73);
  p.lineTo(4, 43);
  finish(p, color, gold, 1.6);
  for (let i = -2; i <= 2; i++) curve(p, i * 2, 45, i * 4, 64, i * 6, 78, i % 2 ? gold : color, 2);
  oval(p, 0, 44, 8, 5, gold);
  p.restore();
}

// Amber. The far fort, colonnade and near door leaves have separate sightlines.
function stud(p: Pen, x: number, y: number, r: number) {
  oval(p, x + 1, y + 3, r + 1, r + 2, "#300e16a8");
  oval(p, x, y, r, r, gold);
  oval(p, x - r * 0.23, y - r * 0.31, r * 0.27, r * 0.19, silk);
}

function doorLeaf(p: Pen, side: number, open: number, t: number) {
  const w = 364;
  const angle = open * 1.457;
  const shine = sin(angle);
  p.save();
  p.translate(side < 0 ? 0 : 720, 640);
  // The centre seam advances toward the viewer, exposing the gold rebated edge.
  p.scale(-side, 1);
  p.transform(cos(angle), 0, 0, 1 + 0.17 * shine, 0, 0);
  p.translate(0, -640);
  p.fillStyle = "#873324";
  p.fillRect(0, -20, w, 1320);
  for (let i = 0; i < 7; i++) {
    p.fillStyle = i % 2 ? "#2c081224" : "#ffb6410e";
    p.fillRect(i * 52, 0, 51, 1280);
    p.fillStyle = "#3b1319";
    p.fillRect(i * 52, 0, 1.4, 1280);
  }
  const trim = gold;
  for (const x of [18, 332]) {
    p.fillStyle = gold;
    p.fillRect(x, 0, 18, 1280);
    for (let j = 0; j < 24; j++) stud(p, x + 8, 22 + 54 * j, 5);
  }
  for (let j = 0; j < 4; j++) {
    p.save();
    p.translate(181, 160 + 320 * j);
    p.strokeStyle = "#301018";
    p.lineWidth = 10;
    p.strokeRect(-130, -141, 260, 282);
    p.strokeStyle = trim;
    p.lineWidth = 4;
    p.strokeRect(-127, -138, 254, 276);
    p.lineWidth = 1.5;
    p.strokeRect(-117, -128, 234, 256);
    p.beginPath();
    p.moveTo(0, -121);
    for (const d of [1, -1]) {
      p.bezierCurveTo(21 * d, -66 * d, 90 * d, -97 * d, 83 * d, -43 * d);
      p.quadraticCurveTo(121 * d, 0, 83 * d, 43 * d);
      p.bezierCurveTo(90 * d, 97 * d, 21 * d, 66 * d, 0, 121 * d);
    }
    finish(p, "#390e19", trim, 2.5);
    for (let k = 0; k < 12; k++) {
      p.rotate(circle / 12);
      oval(p, 0, 53, 9.5, 25, "#bf7334");
      oval(p, 0, 56, 6, 20, "#7c3025");
      oval(p, 0, 52, 3.6, 8, silk);
    }
    bloom(p, 0, 0, 37, gold);
    stud(p, 0, 0, 14);
    for (const d of [1, -1]) {
      for (const e of [1, -1]) {
        bloom(p, d * 90, e * 96, 17, "#d89741");
        stud(p, d * 106, e * 117, 5.5);
      }
    }
    p.restore();
  }
  for (let i = 0; i <= 4; i++) {
    const y = i * 320;
    p.fillStyle = "#291521";
    p.fillRect(0, y - 13, w, 26);
    p.fillStyle = trim;
    p.fillRect(0, y - 9, w, 18);
    for (let k = 0; k < 9; k++) stud(p, 24 + k * 39, y, 6.4);
  }
  // The brass pull hangs from its own pivot.
  p.translate(273, 608);
  p.rotate(0.067 * sin(t * 3 + side) * shine);
  bloom(p, 0, 0, 46, "#af6931");
  p.beginPath();
  p.ellipse(0, 55, 37, 52, 0, 0, circle);
  finish(p, "", "#270f18", 22);
  finish(p, "", gold, 15);
  stud(p, 0, 0, 20);
  p.restore();
}

function amberArch(p: Pen, y: number, span: number, bottom: number) {
  p.beginPath();
  p.moveTo(360 - span, bottom);
  p.lineTo(360 - span, y + 220);
  p.bezierCurveTo(360 - span, y + 147, 360 - span * 0.84, y + 143, 360 - span * 0.77, y + 140);
  p.bezierCurveTo(360 - span * 0.78, y + 59, 290, y + 102, 360, y);
  p.bezierCurveTo(430, y + 102, 360 + span * 0.78, y + 59, 360 + span * 0.77, y + 140);
  p.bezierCurveTo(360 + span * 0.84, y + 143, 360 + span, y + 147, 360 + span, y + 220);
  p.lineTo(360 + span, bottom);
}

// The nagara player's two strokes alternate. The sticks pivot at the wrists,
// touching different spots on the stretched skin as their pitch changes.
function drummer(p: Pen, x: number, y: number, side: number, t: number, k: number) {
  p.save();
  p.translate(x, y);
  p.scale(k * side, k);
  const beat = t * 5 + side * 1.37;
  const dye = side > 0 ? "#194d51" : "#8f1732";
  oval(p, 8, 0, 101, 13, "#3a19167e");
  for (const d of [-1, 1]) {
    curve(p, d * 12, -100, d * 14, -53, d * 29, -13, ivory, 23);
    oval(p, d * 29 + 7, -10, 24, 9, "#532229");
    curve(p, d * 29, -12, d * 29 + 23, -1, d * 29 + 31, -16, gold, 3);
  }
  p.beginPath();
  p.moveTo(-32, -194);
  p.quadraticCurveTo(0, -222, 35, -194);
  p.lineTo(34, -159);
  p.lineTo(62, -84);
  p.quadraticCurveTo(0, -63, -63, -83);
  p.quadraticCurveTo(-29, -159, -32, -194);
  finish(p, dye, gold, 2);
  curve(p, -51, -90, 0, -81, 52, -89, gold, 4);
  curve(p, -22, -195, 31, -153, 80, -137, ivory, 11);
  for (let i = 0; i < 6; i++) oval(p, 0, -186 + 12 * i, 3.5, 4, gold);
  p.save();
  p.translate(4, -222 + 5 * cos(beat * 2));
  p.rotate(0.13 * cos(beat));
  oval(p, 0, -5, 31, 39, "#481721");
  oval(p, 8, 1, 26, 32, "#ca7850");
  oval(p, -14, 1, 7, 10, "#ca7850");
  stud(p, -14, 13, 5);
  p.beginPath();
  p.moveTo(-27, -30);
  p.quadraticCurveTo(-59, -6, -48 - 16 * cos(t), 59);
  p.lineTo(-34, 45);
  p.quadraticCurveTo(-26, -11, 0, -17);
  finish(p, vermilion, gold, 2);
  oval(p, -2, -32, 46, 26, marigold, -0.18);
  for (let i = 0; i < 4; i++) oval(p, -3, -46 + i * 9, 42, 7, i % 2 ? "#d2322e" : "#f97f18", 0.23);
  bloom(p, 21, -35, 13, silk);
  stud(p, 20, -35, 6);
  p.restore();
  p.save();
  p.translate(83, -118);
  p.rotate(0.23);
  p.beginPath();
  p.moveTo(-67, 0);
  p.bezierCurveTo(-66, 133, 67, 124, 67, 0);
  finish(p, gold, "#6e2c20", 2);
  for (let i = -4; i < 4; i++) {
    curve(p, i * 16, 2, i * 15, 36, (i + 0.5) * 10, 64, burgundy, 3);
    curve(p, (i + 1) * 16, 2, (i + 1) * 15, 36, (i + 0.5) * 10, 64, burgundy, 3);
  }
  oval(p, 0, 1, 69, 23, "#924428");
  oval(p, 0, -2, 67, 20, ivory);
  oval(p, 4, -3, 29, 10, "#cb9e62");
  p.restore();
  for (const d of [-1, 1]) {
    const v = 0.5 + 0.5 * cos(beat + (d > 0 ? PI : 0));
    const u = d < 0 ? 40 : 71,
      w = -160 - 36 * v;
    curve(p, 24 * d, -181, 2 * d + 7, -128, u, w, dye, 22);
    oval(p, u, w, 11, 10, "#d78948");
    oval(p, u - 10, w + 3, 5, 12, gold, 0.22);
    const tipX = d < 0 ? 66 : 108,
      tipY = -121 + 6 * d - 94 * v;
    curve(p, u - 5, w, tipX - 14, tipY - 14, tipX, tipY, "#592922", 6);
    oval(p, tipX, tipY, 5, 6, "#c98443");
  }
  p.restore();
}

function amber(s: Stage) {
  const { p, t, local, kind } = s;
  const door = s.enter * (1 - s.exit);
  const final = kind === "closing";
  const event = kind === "event";
  const sky = linear(p, 0, 0, 0, 1230, "#3c0c21", "#831635", "#671123", "#ac3823");
  fill(p, sky);
  const archY = final ? 44 : event ? 616 : 684;
  const opening = final ? 604 : 1260;
  p.save();
  amberArch(p, archY, 310, opening);
  p.closePath();
  p.clip();
  const track = 1 + 0.13 * s.u + 0.15 * (1 - s.enter);
  p.save();
  p.translate(360, opening);
  p.scale(track, track);
  p.translate(-360, -opening);
  if (event) s.venue(48, archY, 624, opening - archY, 0.5, 1);
  else s.picture(48, archY, 624, opening - archY, 0.38 + s.u * 0.23, 0.7);
  p.restore();
  if (kind === "cover") {
    p.fillStyle = linear(p, 0, 1062, 0, 212, "#f6bd7100", "#cf884e", "#8f3931");
    p.fillRect(0, 1062, 720, 218);
    for (let i = 0; i < 6; i++)
      curve(p, 0, 1140 + 18 * i, 360, 1141 + 18 * i, 720, 1140 + 18 * i, "#fff8b64b", 1.5);
    s.actor(360 + 65 * (local - 3.65), 1210, 1.06, (65 * local) / 1.06);
  }
  p.restore();
  for (const [r, w] of [
    [327, 5],
    [315, 8],
    [309, 2],
  ]) {
    amberArch(p, archY - (r - 309), r, opening);
    finish(p, "", gold, w);
  }
  for (const d of [-1, 1]) {
    const procession = ease((local - 0.35) / 1.7);
    const x = 360 + d * (271 + 102 * (1 - procession) + 7 * cos(t + d));
    drummer(p, x, opening - 3, -d, t, final ? 0.96 : event ? 0.81 : 0.7);
  }
  if (final) {
    p.fillStyle = gold;
    p.fillRect(0, opening - 5, 720, 10);
    for (let i = 0; i < 21; i++)
      tassel(p, 60 + i * 30, opening, 0.11 * sin(t * 2 + i), i % 2 ? 0.8 : 0.52, "#ff8530");
  } else {
    for (const d of [1, -1]) {
      for (let j = 0; j < 4; j++) {
        const x = 360 + d * (152 + 42 * j),
          h = 28 + j * j * 13;
        curve(p, x, 0, x, h / 2, x, h, gold, 1.5);
        tassel(p, x, h, 0.09 * sin(1.8 * t + j), 0.85, "#ff932a");
      }
    }
    bloom(p, 360, 63, 30, gold);
  }
  for (let i = 0; i < 50; i++) {
    const y = ((i * 137 + t * (33 + (i % 44))) % 1340) - 20;
    const x = ((i * 487) % 720) + 32 * sin(i + y * 0.01);
    if (x > 97 && x < 623 && (final ? y > 603 : y < archY)) continue;
    oval(p, x, y, 6 + (i % 4), 2.6 + sin(i + 3 * t), i % 3 ? "#ffbd43cf" : "#d9283edb", i + t);
  }
  s.text(360, final ? 946 : event ? 316 : 369, event ? 0.93 : 1, {
    ink: "#fff3d6",
    gold: "#ffd684",
    face: "fashion",
    italic: true,
  });
  doorLeaf(p, -1, door, t);
  doorLeaf(p, 1, door, t);
}

// Mandawa. The miniature theatre uses a fly curtain, suspension strings,
// and two kathputli puppets with independently hinged wooden arms.
function marionette(p: Pen, x: number, y: number, side: number, t: number) {
  const bride = side < 0;
  const dress = bride ? "#c42641" : "#116155";
  const wave = 0.5 + 0.5 * sin(t * 2 + side);
  p.save();
  p.translate(x, y + 15 * sin(t * 2.2 + side));
  p.scale(side, 1);
  p.rotate(0.14 * cos(t * 2 + side));
  for (const anchor of [-1, 0, 1]) {
    curve(p, anchor * 100, -470, anchor * 87, -370, anchor * 74, -160, "#cc8f59ab", 1.3);
  }
  p.save();
  const flare = 0.91 + 0.19 * sin(3.1 * t + side);
  p.transform(flare, 0, 0.12 * sin(t * 2.2), 1, 14 * sin(t * 2.2), 0);
  p.beginPath();
  p.moveTo(-32, -160);
  p.quadraticCurveTo(-36, -68, -100, -12);
  p.quadraticCurveTo(0, 21, 100, -12);
  p.quadraticCurveTo(37, -84, 32, -160);
  finish(p, dress, burgundy, 2);
  for (let i = -3; i <= 3; i++) {
    curve(p, i * 8, -154, i * 10, -66, i * 25, -10, gold, 1.3);
    bloom(p, i * 22, -28 - i * i, 8, ivory);
  }
  curve(p, -92, -21, 0, 6, 92, -21, gold, 6);
  p.restore();
  for (const dir of [-1, 1]) {
    const hand = -146 - (dir > 0 ? wave : 1 - wave) * 88;
    curve(p, dir * 69, -422, dir * 87, -300, dir * 82, hand, "#b07642", 1.2);
    curve(p, dir * 25, -146, dir * 80, -88, dir * 82, hand, burgundy, 26);
    curve(p, dir * 25, -146, dir * 80, -88, dir * 82, hand, dress, 21);
    oval(p, dir * 82, hand + 3, 12, 6, gold);
    oval(p, dir * 82, hand - 10, 9, 13, "#aa5d32");
  }
  p.beginPath();
  p.moveTo(-40, -155);
  p.lineTo(40, -155);
  p.lineTo(28, -98);
  p.lineTo(-27, -98);
  finish(p, dress, gold, 3);
  bloom(p, 0, -126, 17, gold);
  p.translate(0, -196);
  p.rotate(0.13 * cos(t * 2.1 + side));
  oval(p, 0, 0, 43, 55, "#41212b");
  oval(p, 5, 3, 36, 46, "#eda865");
  for (const dir of [-1, 1]) {
    tassel(p, dir * 39, 7, 0.15 * sin(t * 3 + dir), 0.46, gold);
  }
  if (bride) {
    p.beginPath();
    p.moveTo(-53, 55);
    p.quadraticCurveTo(-77, -59, -4, -70);
    p.quadraticCurveTo(48, -62, 47, -6);
    p.quadraticCurveTo(0, -67, -36, -9);
    p.lineTo(-35, 54);
    finish(p, dress, gold, 3);
    bloom(p, 5, -35, 12, gold);
  } else {
    oval(p, -3, -43, 53, 29, vermilion, -0.22);
    oval(p, -4, -40, 54, 10, marigold, 0.12);
    bloom(p, 22, -42, 13, silk);
  }
  p.restore();
}

function stageCurtain(p: Pen, offset: number, w: number, h: number, t: number) {
  p.save();
  p.translate(offset, h - 1490);
  const fold = w / 12;
  for (let i = 0; i < 12; i++) {
    const x = i * fold;
    const end = 1445 + 26 * cos(i * 0.92);
    const edge = x + fold;
    const ripple = 6 * sin(t * 2.4 + i);
    p.beginPath();
    p.moveTo(x - 1, 0);
    p.lineTo(edge + 1, 0);
    p.lineTo(edge + 1, end);
    p.quadraticCurveTo(x + fold / 2, end + 28, x - 1, end);
    finish(p, i % 2 ? "#c02944" : "#961934");
    curve(p, x, end - 17, x + fold / 2, end + 14 + ripple, edge, end - 17, gold, 5);
    tassel(p, x + fold / 2, end, 0.18 * sin(t + i), 0.81, marigold);
  }
  p.restore();
}

function mandawa(s: Stage) {
  const { p, kind, t, u } = s;
  fill(p, "#f6d398");
  gleam(p, 360, 522, 520, "#fffce7dd");
  if (kind === "event") {
    s.venue(36, 102, 648, 505, 0.5, 1);
    p.fillStyle = linear(p, 0, 500, 0, 140, "#ffe6b500", "#ffe6b5", "#ffe6b500");
    p.fillRect(0, 500, 720, 140);
    for (const d of [-1, 1]) {
      p.save();
      p.translate(360 + d * (178 + 39 * cos(t * 1.4)), 554);
      p.scale(0.73, 0.73);
      marionette(p, 0, 0, -d, t);
      p.restore();
    }
    s.text(360, 859, 0.89, { ink: burgundy, gold: "#a35225", face: "book" });
  } else {
    s.picture(38, 715, 644, 455, 0.4 + u * 0.2, 0.6);
    p.fillStyle = linear(p, 0, 699, 0, 120, "#ffedc500", "#ffedc5", "#ffedc500");
    p.fillRect(30, 699, 660, 120);
    p.fillStyle = "#45191e55";
    p.fillRect(38, 826, 644, 344);
    if (kind === "cover") {
      const dance = 34 * s.enter + 37 * sin(t * 1.6) + 18 * sin(t * 2.7);
      for (const d of [-1, 1]) {
        const x = 360 + d * (184 - dance),
          y = 1113 + 18 * sin(t * 2.2 + d);
        oval(p, x, 1144, 103, 12, "#41132265");
        p.save();
        p.translate(x, y);
        p.scale(1.12, 1.12);
        marionette(p, 0, 0, -d, t);
        p.restore();
      }
    } else {
      const x = 360 + 60 * sin(1.35 * t);
      const y = 1130 + 14 * cos(2.7 * t);
      for (const d of [-1, 1]) {
        curve(p, 360 + d * 234, 187, x + d * 174, 553, x + d * 96, y - 234, "#d7a56eab", 1.5);
        curve(p, 360 + d * 282, 187, x + d * 222, 553, x + d * 180, y - 145, "#c08e5072", 1.4);
      }
      s.actor(x, y, 0.765, 55 * t);
    }
    s.text(360, 479, 0.87, { ink: burgundy, gold: "#a85a2b", face: "book" });
  }
  // Painted footlights and gathered side drapery.
  p.fillStyle = "#9b452e";
  p.fillRect(0, 1162, 720, 118);
  for (let i = 0; i < 11; i++) {
    oval(p, 34 + i * 65, 1179, 10, 10, silk);
    bloom(p, 34 + i * 65, 1237, 18, gold);
  }
  const open = kind === "cover" ? s.enter : 1;
  for (const side of [-1, 1]) {
    p.save();
    if (side < 0) {
      p.translate(720, 0);
      p.scale(-1, 1);
    }
    p.scale(1 + 7 * (1 - open), 1);
    for (let j = 3; j >= 0; j--) {
      const x = 30 + j * 38,
        tie = 21 + j * 11;
      p.beginPath();
      p.moveTo(0, -2);
      p.lineTo(x, -2);
      p.quadraticCurveTo(x * 0.68, 449, tie, 711);
      p.quadraticCurveTo(29 + j * 12 + 6 * sin(t + j), 937, x * 0.66, 1186);
      p.lineTo(0, 1210);
      finish(p, "#ad1539", j === 3 ? gold : "#801c34", 3);
    }
    curve(p, 0, 690, 23, 716, 58, 700, gold, 12);
    tassel(p, 54, 699, 0.16 * cos(t * 2), 1.45, marigold);
    p.restore();
  }
  stageCurtain(p, 0, 720, 213, t);
  const drop = Math.max(s.exit, kind === "cover" ? 0 : 1 - s.enter);
  if (drop) stageCurtain(p, 0, 720, 1412 * drop, t);
}

function dunes(p: Pen, y: number, slope: number, wind: number, light: string, shadow: string) {
  const peak = 320 + 100 * sin(wind);
  p.beginPath();
  p.moveTo(-15, y + slope);
  p.bezierCurveTo(158, y + slope, peak - 40, y, peak, y);
  p.bezierCurveTo(peak + 122, y, 666, y + 87, 735, y - slope);
  p.lineTo(735, 1300);
  p.lineTo(-15, 1300);
  finish(p, shadow, "#ffe89265", 2);
  p.beginPath();
  p.moveTo(peak, y);
  p.bezierCurveTo(peak + 138, y + 33, peak - 126, y + 97, peak + 15, y + 264);
  p.lineTo(-15, y + 264);
  p.lineTo(-15, y + slope);
  p.bezierCurveTo(158, y + slope, peak - 40, y, peak, y);
  finish(p, linear(p, 0, y, 0, 220, shadow, shadow + "00"));
}

// A widescreen mirage between two moving ridges, followed by a night sky.
function falcon(p: Pen, x: number, y: number, k: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(k, k);
  p.rotate(-0.09 + 0.14 * cos(t));
  p.beginPath();
  p.moveTo(-18, -9);
  p.lineTo(-111, -28);
  p.lineTo(-117, 6);
  p.lineTo(-21, 9);
  finish(p, "#4c2430");
  for (let i = 0; i < 3; i++) curve(p, -99, -19 + i * 10, -38, -9, -19, 2, "#dd9755", 2);
  const flap = sin(t * 4) * 0.76 - 0.12;
  for (const d of [-1, 1]) {
    if (d > 0) {
      oval(p, 0, 1, 59, 17, "#e59d5a");
      oval(p, 47, -9, 19, 16, "#563037");
      oval(p, 52, -11, 8, 5, "#ffb846");
      oval(p, 54, -11, 3, 4, "#181523");
      p.beginPath();
      p.moveTo(60, -11);
      p.quadraticCurveTo(84, -11, 76, 3);
      p.quadraticCurveTo(74, -3, 59, -4);
      finish(p, gold);
    }
    p.save();
    p.translate(6, d * 5);
    p.transform(0.78, -0.09, d * 0.46, flap + d * 0.43, 0, 0);
    for (let i = 0; i < 8; i++) {
      const reach = 142 - i * 8;
      const a = -65 + i * 13;
      p.beginPath();
      p.moveTo(7, 2);
      p.lineTo(a - 12, -74);
      p.quadraticCurveTo(a - 11, -reach + 7, a - 24, -reach);
      p.quadraticCurveTo(a + 7, -reach + 23, a + 8, -55);
      p.lineTo(24, 1);
      finish(p, i % 2 ? "#442130" : "#66322e", "#b86743", 1.3);
    }
    for (let i = 0; i < 6; i++)
      oval(p, -25 + 9 * i, -36 + 3 * i, 11, 42, "#b26137", -0.54 + i * 0.11);
    p.restore();
  }
  p.restore();
}

function thar(s: Stage) {
  const { p, kind, t, u, local } = s;
  const final = kind === "closing";
  const event = kind === "event";
  const horizon = event ? 458 : final ? 1015 : 775;
  fill(
    p,
    final
      ? linear(p, 0, 0, 0, 1190, "#110f32", "#143856", "#855069", "#fdad65")
      : linear(p, 0, 0, 0, 990, "#211c3d", "#60243a", "#b73d2c", "#ff962c", "#ffe183"),
  );
  for (let i = 0; i < 85; i++) {
    const a = (i * 263) % 720,
      b = (i * 67) % horizon;
    const twinkle = 1 + sin(i + t * 0.83);
    if (i % 9 === 0) star(p, a, b, 3.5 * twinkle);
    else oval(p, a, b, 1.1 * twinkle, twinkle, "#fce49d85");
  }
  if (event) {
    s.venue(0, 0, 720, 564, 0.5, 1);
  } else if (final) {
    const x = 460 - u * 35;
    p.beginPath();
    p.arc(x, 174, 78, -0.28, 4.24);
    p.bezierCurveTo(x - 55, 178, x + 36, 215, x + 75, 152);
    finish(p, "#ffdf9e");
    for (let i = 0; i < 3; i++) {
      const progress = ease((local - 1 - i * 2) / 1.2);
      const dx = 160 + 293 * progress;
      const dy = 32 + 195 * progress;
      p.save();
      p.globalAlpha = sin(progress * PI);
      curve(p, dx - 112, dy - 82, dx - 40, dy - 25, dx, dy, "#fff6c193", 2);
      star(p, dx, dy, 10);
      p.restore();
    }
  } else {
    // A falling sun in graduated bands of desert haze.
    const x = 465 - 118 * u,
      y = (kind === "cover" ? 615 : 681) + 135 * u;
    p.save();
    oval(p, x, y, 193, 193, "#ffd15a");
    p.clip();
    for (let j = 0; j < 8; j++) {
      p.fillStyle = "#db592c63";
      p.fillRect(x - 200, y + 18 + j * 22, 400, 1 + j);
    }
    p.restore();
    // The distant dunes disappear into the evening haze behind the silhouette.
    p.save();
    p.beginPath();
    p.moveTo(0, 743);
    p.bezierCurveTo(248, 690, 339, 798, 524, 726);
    p.quadraticCurveTo(650, 681, 720, 722);
    p.lineTo(720, 920);
    p.lineTo(0, 920);
    p.closePath();
    p.clip();
    p.globalAlpha = 0.25;
    p.globalCompositeOperation = "multiply";
    s.picture(0, 681, 720, 242, 0.5, 0.52);
    p.restore();
  }
  if (!event) {
    const x = 188 - s.u * 120;
    p.save();
    p.translate(x, horizon);
    for (let j = 0; j < 13; j++) {
      const v = -75 - 83 * Math.abs(cos(0.37 * j));
      const u = j * 44 - 236;
      p.fillStyle = final ? "#28213b" : "#94352c";
      p.fillRect(u, v, 45, 262);
      for (let i = 0; i < 3; i++) p.fillRect(u + i * 16, v - 8, 11, 10);
      for (let i = 0; i < 3; i++) oval(p, u + i * 13 + 8, v + 15, 2, 6, final ? gold : "#e38c51");
      if (j % 4 === 0) {
        p.fillRect(u, v - 45, 45, 47);
        oval(p, u + 22, v - 46, 27, 19, final ? "#28213b" : "#94352c");
        curve(p, u + 22, v - 60, u + 22, v - 81, u + 22, v - 98, "#632331", 3);
        p.beginPath();
        p.moveTo(u + 22, v - 98);
        p.lineTo(u + 75, v - 91 + 9 * cos(t * 2 + j));
        p.lineTo(u + 22, v - 78);
        finish(p, "#ad2428");
      }
    }
    p.restore();
  }
  dunes(p, horizon, 86, t * 0.21, "#f7a541", "#a4462d");
  if (event) {
    dunes(p, horizon + 94, -26, t * 0.27, "#ffc669", "#9b492a");
    p.fillStyle = linear(p, 0, 496, 0, 725, "#f9bb6500", "#ffe4a4", "#ffe6b2", "#ffd178");
    p.fillRect(0, 496, 720, 784);
    s.text(360, 856, 1.04, { ink: "#672333", gold: "#b25a1b", face: "classic" });
    dunes(p, 1225, 32, t * 0.45, "#e28b3a", "#a13a23");
  } else {
    const lead = 372 + (local - 3.6) * 62;
    if (!final) {
      p.save();
      p.globalAlpha = 0.78;
      s.actor(lead * 0.7 + 307, 844, 0.38, (43 * local) / 0.38);
      s.actor(lead * 0.7 - 42, 844, 0.38, (43 * local) / 0.38);
      p.restore();
    }
    dunes(p, 900, 48, t * 0.44, "#f39735", "#963329");
    dunes(p, 1037, 61, t * 0.52, "#ffc95e", "#c35a25");
    if (!final) s.actor(lead, 1142, 0.87, (local * 62) / 0.87);
    else {
      for (let j = 0; j < 3; j++) {
        s.actor(lead + 268 - j * 257, 1007, 0.38, (62 * local) / 0.38);
      }
    }
    dunes(p, 1217, 81, t * 0.7, final ? "#6f3544" : "#cf6923", "#661c29");
    s.text(360, final ? 547 : 254, final ? 0.98 : 0.94, {
      ink: "#fff4c7",
      gold: "#ffc764",
      face: "classic",
      layout: "compact",
    });
  }
  const flightY = event ? 289 : final ? 149 : 515;
  for (let i = 0; i < 3; i++) {
    const x = -105 + ((t * 139 + 1090 - 125 * i) % 1060);
    falcon(p, x, flightY + 32 * sin(t * 1.29 + i) - i * 29, 0.69 - i * 0.18, t + i);
  }
  for (let j = 0; j < 4; j++) {
    const x = ((j * 399 + 1550 - 280 * s.u) % 1510) - 55;
    for (let i = -6; i < 7; i++) {
      const y = 1249 - (1 + sin(j * 4 + i)) * 48;
      const tip = x + 14 * i + 21 * sin(t * 1.92 + j);
      curve(p, x, 1305, x + 2 * i, 1210, tip, y, "#783330", 4);
      oval(p, tip, y, 6, 23, "#65232e", i * 0.19);
      oval(p, tip + 1, y, 3, 17, "#cd733d", i * 0.19);
    }
  }
  // A moving wall of sand takes over the lens at every cut.
  const drift = Math.max(1 - s.enter, s.exit);
  if (drift > 0) {
    const y = 1450 - 1700 * drift;
    dunes(p, y - 76, 100, 2.1, "#f9bf61", "#d67726");
    dunes(p, y, 105, 1.4, "#fed977", "#8f3525");
    for (let i = 0; i < 58; i++) {
      const x = (i * 59 + t * 470) % 770;
      oval(p, x, y - 70 - ((i * 79) % 87), 8 + (i % 6), 1.5, "#ffe0a2c9", -0.24);
    }
  }
}

// Kutch. Individual shisha mirrors are set between couched chain stitches.
function shisha(p: Pen, r: number, light: number) {
  oval(p, 0, 0, r + 4, r + 4, "#50153d");
  oval(p, 0, 0, r + 2, r + 2, gold);
  oval(p, 0, 0, r, r, "#a5d4d1");
  if (light > 0.76) star(p, r * 0.27, -r * 0.42, (light - 0.76) * r * 5.5);
}

function embroidery(p: Pen, radius: number, pieces: number, spin: number, t: number) {
  p.save();
  p.rotate(spin);
  for (let i = 0; i < pieces; i++) {
    p.rotate(circle / pieces);
    p.save();
    p.translate(0, -radius);
    const w = (0.98 * PI * radius) / pieces;
    p.scale(w / 42, w / 42);
    p.beginPath();
    p.moveTo(0, -90);
    p.lineTo(39, -12);
    p.bezierCurveTo(42, 31, 17, 21, 0, 52);
    p.bezierCurveTo(-17, 21, -42, 31, -39, -12);
    p.closePath();
    finish(p, i % 2 ? "#c81f53" : "#087b76", "#ffc863", 2.8);
    for (const d of [-1, 1]) {
      curve(p, 0, -73, d * 43, -7, d * 20, 6, silk, 2.2);
      for (let j = 0; j < 4; j++)
        oval(p, d * (7 + j * 6), -40 + j * 10, 3, 5, "#f4aa33", -d * 0.44);
    }
    shisha(p, 14, sin(t * 2 + i * 1.9));
    p.restore();
  }
  p.restore();
}

function textileGround(p: Pen, t: number) {
  fill(p, linear(p, 0, 0, 720, 1280, "#160e3c", "#15305e", "#210d3a"));
  for (let y = 0; y < 1280; y += 8) {
    p.fillStyle = "#99a4f30d";
    p.fillRect(0, y, 720, 1.4);
  }
  for (const y of [0, 1280]) {
    p.save();
    p.translate(360, y);
    if (y) p.rotate(PI);
    for (let i = -6; i <= 6; i++) {
      const x = 60 * i;
      p.beginPath();
      p.moveTo(x - 30, 0);
      p.lineTo(x, 110);
      p.lineTo(x + 30, 0);
      finish(p, i % 2 ? "#e03556" : "#107368", "#e8af48", 3);
      p.save();
      p.translate(x, 36);
      shisha(p, 11, sin(i + t * 3));
      p.restore();
      tassel(p, x, 106, 0.06 * sin(i + t * 1.8), i % 2 ? 0.95 : 0.6, "#fe5173");
    }
    p.restore();
  }
}

// Paired parrots worked in satin stitch with a moving mirror for an eye.
function stitchBird(p: Pen, x: number, y: number, d: number, t: number) {
  p.save();
  p.translate(x, y + 8 * sin(t));
  p.scale(d, 1);
  p.rotate(0.095 * sin(2 * t));
  const teal = "#139581";
  for (let j = -1; j < 2; j++) {
    const a = 24 * j + 17 * sin(t * 1.4 + j);
    curve(p, -40, 8, -100, 17 + a, -169, 10 + a, j ? teal : "#ed4959", 15);
    curve(p, -40, 8, -100, 17 + a, -169, 10 + a, champagneThread, 2);
  }
  oval(p, -5, 0, 77, 43, champagneThread, -0.31);
  oval(p, -5, 0, 74, 40, teal, -0.31);
  p.save();
  p.translate(46, -35);
  p.rotate(0.21 * cos(t * 2.5));
  oval(p, 1, 0, 38, 38, champagneThread);
  oval(p, 1, 0, 35, 35, teal);
  p.beginPath();
  p.moveTo(33, -12);
  p.quadraticCurveTo(74, -11, 52, 21);
  p.quadraticCurveTo(51, 8, 34, 8);
  finish(p, "#f73856", gold, 2);
  p.translate(13, -7);
  shisha(p, 9, sin(t * 2));
  p.restore();
  p.save();
  p.translate(12, -2);
  p.rotate(0.37 * sin(t * 2 + 0.2));
  p.beginPath();
  p.moveTo(0, 0);
  p.quadraticCurveTo(-20, -54, -116, -26);
  p.quadraticCurveTo(-59, 32, 0, 0);
  finish(p, "#e32c58", gold, 3);
  for (let j = 0; j < 10; j++)
    curve(
      p,
      -100 + 9 * j,
      -24,
      -75 + 7 * j,
      -22,
      -83 + 9 * j,
      -7 + 9 * sin(j * 0.3),
      j % 2 ? gold : ivory,
      3,
    );
  p.restore();
  for (let i = -4; i < 5; i++) oval(p, i * 8, 23 - i * 2, 3, 4, ivory);
  p.restore();
}
const champagneThread = "#ffc358";
function kutch(s: Stage) {
  const { p, kind, t, local } = s;
  const event = kind === "event";
  const final = kind === "closing";
  textileGround(p, t);
  const y = event ? 302 : final ? 509 : 640;
  p.save();
  p.translate(360, y);
  if (!event && !final) {
    embroidery(p, 445 + 16 * sin(t * 1.9), 23, -0.17 * t, t);
    embroidery(p, 350 + 11 * cos(t * 1.9), 21, 0.18 * t, t);
  } else embroidery(p, event ? 279 : 352, 22, 0.1 * t, t);
  const r = event ? 220 : 285;
  for (let i = 0; i < 3; i++) {
    p.beginPath();
    p.arc(0, 0, r + i * 6, 0, circle);
    finish(p, i === 0 ? "#172349" : "", i === 1 ? "#e43765" : gold, i === 1 ? 6 : 2);
  }
  p.setLineDash([3, 8]);
  p.beginPath();
  p.arc(0, 0, r - 9, 0, circle);
  finish(p, "", silk, 2);
  p.setLineDash([]);
  if (event) {
    p.beginPath();
    p.arc(0, 0, r - 13, 0, circle);
    p.clip();
    s.venue(-r, -r, 2 * r, 2 * r, 0.5, 1);
  }
  p.restore();
  for (const d of [-1, 1]) {
    const x = 360 + d * (162 + 26 * sin(t * 1.7));
    const y = event ? 561 : final ? 139 : 191;
    stitchBird(p, x, y, -d, t + d * 0.82);
    if (!event && !final) {
      p.save();
      p.translate(720, 1280);
      p.rotate(PI);
      stitchBird(p, x, y, -d, t - d * 0.74);
      p.restore();
    }
  }
  if (final) {
    const x = 360 + 39 * (local - 3.5);
    p.save();
    p.beginPath();
    p.rect(0, 884, 720, 251);
    p.clip();
    s.picture(0, 884, 720, 250, 0.5, 0.74);
    p.fillStyle = "#44255655";
    p.fillRect(0, 884, 720, 250);
    s.actor(x, 1124, 0.59, (39 * local) / 0.59);
    p.restore();
    for (const edge of [884, 1133]) {
      curve(p, 0, edge, 360, edge, 720, edge, "#cb2550", 13);
      for (let i = 0; i < 31; i++) oval(p, i * 24, edge, 4, 3, gold);
    }
  }
  s.text(360, event ? 877 : y, event ? 0.92 : 0.8, {
    face: "soft",
    ink: "#fff0be",
    gold: "#ffbd54",
    layout: "diagonal",
  });
  // Twelve opaque folds fan over one another and collapse to a point of mirror light.
  const seal = Math.max(1 - s.enter, s.exit);
  if (seal > 0) {
    p.save();
    p.translate(360, 640);
    p.rotate(seal * 1.1);
    const gap = (1 - seal) * 800;
    for (let i = 0; i < 12; i++) {
      p.rotate(circle / 12);
      p.beginPath();
      p.moveTo(-gap * 0.28 - 2, -gap);
      p.lineTo(-244, -880);
      p.lineTo(242, -880);
      p.lineTo(gap * 0.28 + 2, -gap);
      p.closePath();
      finish(p, i % 2 ? "#761133" : "#b11646", "#da993b", 2);
    }
    if (gap < 600) {
      p.save();
      p.globalAlpha = ease((600 - gap) / 175);
      embroidery(p, 437, 24, 0.03, 0);
      p.restore();
    }
    if (seal > 0.7) {
      const size = (seal - 0.7) * 3.33;
      p.scale(size, size);
      embroidery(p, 206, 16, 0, 0);
      shisha(p, 108, 0.99);
    }
    p.restore();
  }
}

// Mor Chowk. The eye lies on the shaft so that each feather can turn on its
// own pivot as the train opens, instead of stretching an illustration.
function feather(p: Pen, reach: number, w: number, shift: number) {
  p.beginPath();
  p.moveTo(0, 0);
  p.bezierCurveTo(-w * 0.45, -reach * 0.55, -w * 1.75, -reach * 0.96, 0, -reach);
  p.bezierCurveTo(w * 1.75, -reach * 0.96, w * 0.45, -reach * 0.55, 0, 0);
  finish(p, "#19785a", "#e2b157", 1.1);
  curve(p, 0, -3, -w * 0.07, -reach / 2, 0, -reach + w * 2, "#bdc563", 2);
  for (const d of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const y = -reach + w * (2.65 + 0.7 * j);
      curve(
        p,
        0,
        y,
        d * w * 0.7,
        y - w * 0.57,
        d * w * 0.91,
        y - w * 1.38,
        j % 2 ? "#e2cf688c" : "#8ae6b97a",
        1.15,
      );
    }
  }
  p.save();
  p.translate(0, -reach + w * 1.55);
  oval(p, 0, 0, w * 0.72, w * 1.04, "#0e474d");
  oval(p, 0, 0, w * 0.64, w * 0.95, "#ffe787");
  oval(p, 0, w * 0.14, w * 0.55, w * 0.73, "#35c7b2");
  oval(p, w * 0.05, w * 0.25, w * 0.42, w * 0.52, "#215cba");
  oval(p, 0, w * 0.29, w * 0.33, w * 0.39, "#16194e");
  oval(p, w * 0.19, w * 0.45, w * 0.14, w * 0.14, "#59bcad");
  if (shift > 0.63) star(p, -w * 0.32, -w * 0.45, (shift - 0.63) * w);
  p.restore();
}

function tailFan(p: Pen, spread: number, t: number) {
  for (let row = 0; row < 3; row++) {
    const n = 14 - row * 3;
    const reach = 581 - 119 * row;
    const width = 46 - 5 * row;
    for (let i = -n; i <= n; i++) {
      p.save();
      const angle = (i + 0.5 * (row % 2)) / n;
      const ripple = sin(2.7 * t + i * 0.44 + row * 0.6);
      p.rotate(angle * spread * (1.44 + 0.105 * sin(t * 1.48)) + 0.036 * ripple);
      feather(p, reach + 14 * sin(i + t * 1.27), width, sin(t * 2 + i * 0.72 + row));
      p.restore();
    }
  }
}

function peafowl(p: Pen, x: number, y: number, size: number, side: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(side * size, size);
  for (const leg of [-1, 1]) {
    curve(p, leg * 13, -61, leg * 15, -24, leg * 21, 0, "#a26319", 5);
    curve(p, leg * 22, -2, leg * 11, -2, leg * 20 - 25, 0, "#a26319", 3);
  }
  const blue = "#216dc0";
  oval(p, 7, -87, 69, 63, blue, -0.23);
  p.save();
  p.translate(-20, -112);
  p.rotate(0.09 * sin(1.47 * t + side));
  p.beginPath();
  p.moveTo(-42, 37);
  p.bezierCurveTo(-55, -14, -9, -76, -39, -109);
  p.lineTo(-6, -121);
  p.bezierCurveTo(30, -70, -12, -38, 44, -16);
  p.quadraticCurveTo(11, 14, 1, 28);
  finish(p, blue);
  curve(p, -40, 24, -37, -16, -19, -51, "#50bec7", 3);
  for (let i = 0; i < 5; i++) {
    const x = -29 + i * 13;
    curve(p, -25, -132, x - 2, -153, x, -174, "#a99757", 1.7);
    oval(p, x, -174, 7, 8, "#397d65");
    oval(p, x, -175, 4, 5, "#11376e");
  }
  p.beginPath();
  p.moveTo(-53, -120);
  p.lineTo(-90, -112);
  p.lineTo(-45, -105);
  finish(p, "#d49b48", "#622b1a");
  oval(p, -35, -123, 33, 23, blue, -0.31);
  oval(p, -42, -124, 20, 9, ivory, -0.27);
  oval(p, -46, -123, 7, 7, "#132336");
  oval(p, -44, -125, 2.6, 2.6, ivory);
  p.restore();
  oval(p, 50, -91, 38, 74, "#054649", -0.81);
  for (let i = 0; i < 6; i++) {
    const x = 20 + i * 10,
      y = -72 - i * 4;
    oval(p, x, y, 12, 38, i % 2 ? "#7f9e4e" : "#2f8f79", -0.65);
    oval(p, x - 1, y, 9, 33, "#126660", -0.65);
  }
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 4 - i; j++) {
      const x = 9 + j * 19 + i * 10,
        y = -121 + 12 * i - j * 3;
      oval(p, x, y, 12, 12, gold);
      oval(p, x, y - 2, 10, 11, jade);
    }
  }
  p.restore();
}

// The pond opens from the margins, row by row, with deep shadows under the petals.
function lotusBank(p: Pen, x: number, y: number, k: number, t: number, open: number) {
  p.save();
  p.translate(x, y + 6 * sin(t));
  p.scale(k, k);
  for (let j = -1; j < 2; j++) {
    const a = 0.17 * sin(t + j) + j * 0.23;
    p.save();
    p.translate(j * 70, 38 + 6 * cos(t + j));
    p.rotate(a);
    oval(p, 0, 0, 93, 27, "#073e48");
    oval(p, 0, -4, 86, 22, j ? "#18816f" : "#4e9e71");
    for (let i = 0; i < 13; i++)
      curve(
        p,
        1,
        0,
        44 * cos(i * 0.47),
        -5,
        84 * cos(i * 0.47),
        19 * sin(i * 0.47),
        "#e1ca7185",
        1.6,
      );
    p.restore();
  }
  for (let row = 0; row < 2; row++) {
    const r = row ? 78 : 112;
    for (let i = -3; i <= 3; i++) {
      p.save();
      p.translate(0, 24);
      p.rotate(i * (0.11 + 0.34 * open) + 0.055 * sin(t + i * 0.87));
      p.beginPath();
      p.moveTo(0, 0);
      p.bezierCurveTo(-41, -18, -30, -63, 0, -r);
      p.bezierCurveTo(21, -69, 48, -13, 0, 0);
      finish(p, row ? "#fd9c85" : "#ffb5ab", "#f1cb80", 2);
      curve(p, 0, -r + 8, 7, -36, 0, -5, "#ffdfb2", 1.5);
      p.restore();
    }
  }
  for (let j = -5; j < 6; j++) {
    curve(p, 0, 28, j * 4, 22, j * 7, 8 + 2 * sin(j), silk, 2);
    oval(p, j * 7, 8 + 2 * sin(j), 3, 5, gold);
  }
  p.restore();
}
function peacock(s: Stage) {
  const { p, kind, t, local } = s;
  const final = kind === "closing";
  const event = kind === "event";
  fill(p, linear(p, 0, 0, 0, 1280, "#91cec1", "#fff6d6", "#fffaf1", "#efd7a9"));
  if (final) {
    s.picture(0, 710, 720, 570, 0.5, 0.75);
    p.fillStyle = linear(p, 0, 610, 0, 200, "#fff7df00", "#fff7df", "#fff7df00");
    p.fillRect(0, 610, 720, 200);
    s.actor(162 + 51 * local, 1170, 0.56, (local * 51) / 0.56);
    for (const d of [-1, 1]) {
      p.save();
      p.translate(360 + d * 322, 1266);
      p.rotate(-d * 0.43);
      for (let i = 0; i < 8; i++) {
        p.rotate(d * 0.18);
        feather(p, 396 - i * 28, 36, sin(t + i));
      }
      p.restore();
      peafowl(p, 360 + d * 218, 1254, 1.08, d, t);
    }
    s.text(360, 408, 1.03, { ink: "#243d58", gold: "#9b6825", face: "calligraphy" });
  } else if (event) {
    s.venue(0, 0, 720, 516, 0.5, 1);
    p.fillStyle = linear(p, 0, 364, 0, 228, "#fff6d600", "#fff7dc", "#fff7dc", "#fff7dc00");
    p.fillRect(0, 364, 720, 228);
    p.save();
    p.translate(360, 1504);
    tailFan(p, 0.98, t);
    p.restore();
    s.text(360, 663, 0.91, { ink: "#21365a", gold: "#925320", face: "book" });
  } else {
    p.save();
    p.translate(360, 632);
    tailFan(p, 0.13 + 0.87 * ease((local - 0.12) / 1.66), t);
    p.restore();
    p.fillStyle = linear(p, 0, 600, 0, 123, "#fffaee00", "#fff7db", "#fff7db00");
    p.fillRect(0, 600, 720, 123);
    oval(p, 360, 685, 203, 14, "#98673527");
    peafowl(p, 360 + 17 * sin(t * 1.31), 688, 1.14, 1, t);
    s.text(360, 982, 0.96, {
      ink: "#164651",
      gold: "#a56b25",
      face: "calligraphy",
      layout: "diagonal",
    });
  }
  for (const d of [-1, 1]) {
    const v = event ? 1236 : final ? 1241 : 698;
    for (let j = 0; j < 2; j++) {
      const x = 360 + d * (302 - j * 105 + 14 * sin(t + j));
      lotusBank(
        p,
        x,
        v - (1 - j) * 31,
        j ? 0.52 : 0.88,
        t + d + j,
        ease((local - 0.5 - 0.46 * j) / 2.5),
      );
    }
    if (!final) {
      p.save();
      p.translate(360 + d * 345, 1320);
      p.rotate(-d * (0.08 + 0.23 * sin(t * 0.91)));
      for (let i = 0; i < 3; i++) {
        feather(p, 269 - i * 46, 27, sin(t + i));
        p.rotate(-d * 0.49);
      }
      p.restore();
    }
  }
  // A single plume crosses the lens in the opposite direction to the spreading fan.
  const cover = kind === "cover";
  const shutter = Math.max(cover ? 0 : 1 - s.enter, s.exit);
  if (shutter > 0) {
    p.save();
    const x = 1290 - shutter * 1450;
    p.translate(x, 1380);
    p.rotate(-0.16);
    p.fillStyle = "#163568";
    p.fillRect(0, -1830, 1390, 2000);
    feather(p, 1850, 267, sin(t));
    p.restore();
  }
}

// Madurai. Successive wicks kindle around the central kuthuvilakku and
// catch in the turned brass. A chalk kolam is drawn beneath the closing lamps.
function wick(p: Pen, x: number, y: number, size: number, t: number) {
  if (size < 0.01) return;
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  const offset = 5 * sin(t * 8 + x) + 2 * sin(t * 11.3 + y);
  const height = 46 + 4 * cos(t * 5.8 + x);
  p.beginPath();
  p.moveTo(0, 0);
  p.bezierCurveTo(-20, -1, -7, -30, offset, -height);
  p.bezierCurveTo(-offset, -37, 23, -2, 0, 0);
  finish(p, "#fff6ab");
  oval(p, 0, -11, 5, 12, "#fffdda");
  p.restore();
}

function oilLamp(p: Pen, x: number, y: number, size: number, light: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  const trim = gold;
  oval(p, 0, 1, 127, 17, "#29151eb7");
  p.beginPath();
  p.moveTo(-104, 0);
  p.quadraticCurveTo(0, 12, 104, 0);
  p.quadraticCurveTo(10, -58, 25, -79);
  p.lineTo(10, -182);
  p.quadraticCurveTo(13, -226, 29, -232);
  p.lineTo(-29, -232);
  p.quadraticCurveTo(-13, -226, -10, -182);
  p.lineTo(-25, -79);
  p.quadraticCurveTo(-10, -58, -104, 0);
  finish(p, gold, "#552410", 2);
  for (const [v, r] of [
    [0, 112],
    [-13, 97],
    [-48, 40],
    [-71, 28],
    [-111, 42],
    [-152, 21],
    [-184, 20],
    [-211, 32],
  ]) {
    oval(p, 0, v, r, 9, "#793408");
    oval(p, 0, v - 4, r, 8, gold);
    curve(p, -r * 0.77, v - 1, 0, v + 5, r * 0.77, v - 1, "#ffe9a7", 1.5);
  }
  for (const row of [0, 1]) {
    const tray = row ? -244 : -118;
    const w = row ? 132 : 97;
    p.beginPath();
    p.moveTo(-w, tray);
    p.bezierCurveTo(-91, tray + 54, 91, tray + 54, w, tray);
    finish(p, trim, "#722d0d", 1.9);
    oval(p, 0, tray, w, 14, trim);
    oval(p, 0, tray - 2, w * 0.9, 9, "#863b13");
    for (let j = -2; j <= 2; j++) {
      const sx = j * w * 0.46,
        sy = tray + 7 - j * j * 2.6;
      const fire = ease((light - (row ? 0.05 : 0.47) - 0.085 * Math.abs(j)) * 4.2);
      oval(p, sx, sy, 11, 4.5, gold);
      wick(p, sx, sy - 2, fire * (row ? 1.25 : 0.78), t + row * 0.33);
    }
  }
  p.beginPath();
  p.moveTo(-21, -239);
  p.quadraticCurveTo(0, -272, 0, -338);
  p.quadraticCurveTo(0, -272, 21, -239);
  finish(p, gold);
  oval(p, 0, -283, 12, 16, gold);
  wick(p, 0, -340, ease(light * 6) * 1.12, t);
  p.restore();
}

function templeBell(p: Pen, x: number, length: number, size: number, t: number) {
  p.save();
  p.translate(x, -10);
  p.rotate(0.044 * cos(2.15 * t + x));
  for (let j = 0; j < length; j += 14) {
    p.beginPath();
    p.ellipse(0, j, 4, 10, 0, 0, circle);
    finish(p, "", gold, 2);
  }
  p.translate(0, length);
  p.scale(size, size);
  oval(p, 0, 10, 14, 15, gold);
  p.beginPath();
  p.moveTo(-51, 88);
  p.bezierCurveTo(-25, 65, -41, 21, 0, 16);
  p.bezierCurveTo(41, 21, 25, 65, 51, 88);
  finish(p, gold, "#805121", 2);
  for (let i = 0; i < 3; i++)
    curve(p, -32 - i, 56 + 5 * i, 0, 65 + 5 * i, 32 + i, 56 + 5 * i, "#9b5217", 1.9);
  oval(p, 0, 88, 56, 12, gold);
  oval(p, 0, 91, 49, 7, "#4e2416");
  oval(p, 10 * sin(t * 2.15 + x), 95, 9, 14, gold);
  p.restore();
}

// Aarti thali viewed just above its rim. It is carried in a clockwise arc.
function offering(p: Pen, x: number, y: number, t: number, k: number) {
  p.save();
  p.translate(x, y);
  p.scale(k, k);
  p.rotate(0.044 * sin(t));
  p.beginPath();
  p.moveTo(-139, 0);
  p.quadraticCurveTo(-123, 49, 0, 48);
  p.quadraticCurveTo(122, 50, 139, 0);
  finish(p, gold, gold, 3);
  oval(p, 0, 0, 141, 29, gold);
  oval(p, 0, -2, 129, 22, "#a34915");
  for (let j = 0; j < 15; j++) {
    const a = (j * circle) / 15;
    bloom(p, 113 * cos(a), -6 + 11 * sin(a), 14, j % 3 ? marigold : ivory);
  }
  for (let j = -2; j <= 2; j++) {
    const sx = j * 41,
      sy = 3 - 6 * Math.abs(j);
    oval(p, sx, sy, 26, 11, "#832816");
    oval(p, sx, sy - 5, 25, 8, gold);
    wick(p, sx, sy - 10, j === 0 ? 1.58 : 1, t + j);
  }
  for (let i = 0; i < 2; i++) {
    const dx = -72 - 13 * i;
    curve(p, -65, 0, dx, -66, dx - 17, -121, "#362324", 4);
    oval(p, dx - 17, -121, 2, 5, "#ffe385");
    for (let j = 0; j < 3; j++) {
      const phase = t * 1.08 + j * 0.22;
      p.beginPath();
      p.moveTo(dx - 17, -121);
      p.bezierCurveTo(
        dx - 33 + 21 * cos(phase),
        -158,
        dx + 36 * cos(phase),
        -194,
        dx - 38 * sin(phase),
        -257,
      );
      finish(p, "", linear(p, 0, -121, 0, -138, "#ffedcb88", "#ffeec400"), 4 + j * 3);
    }
  }
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    p.translate(40, 54);
    p.rotate(0.77 + 0.07 * sin(t + d));
    p.beginPath();
    p.moveTo(-17, -10);
    p.quadraticCurveTo(29, -37, 58, -14);
    p.lineTo(271, -25);
    p.lineTo(271, 28);
    p.lineTo(54, 28);
    p.quadraticCurveTo(5, 19, -17, -10);
    finish(p, "#b95737");
    for (let i = 0; i < 6; i++) {
      const u = 54 + i * 9;
      oval(p, u, 4, 8, 29, i % 2 ? gold : "#9a0d2d");
      for (let j = -2; j < 3; j++) oval(p, u + 1, j * 11 + 4, 2, 2, silk);
    }
    p.restore();
  }
  p.restore();
}
function madurai(s: Stage) {
  const { p, kind, local, t } = s;
  const final = kind === "closing";
  const event = kind === "event";
  fill(p, linear(p, 0, 0, 0, 1280, "#0d3734", "#0d3734", "#092726"));
  const fade = ease((local - 0.4) / 1.7);
  if (event) {
    s.venue(0, 0, 720, 490, 0.5, 1);
    p.fillStyle = linear(p, 0, 235, 0, 233, "#0d373400", "#0d3734");
    p.fillRect(0, 269, 720, 254);
  } else if (!final) {
    s.picture(0, 632, 720, 597, 0.54, 0.66);
    p.fillStyle = linear(
      p,
      0,
      580,
      0,
      644,
      "#0d3734",
      "#0d3734",
      "#0d37335e",
      "#873c1f22",
      "#191310",
    );
    p.fillRect(0, 591, 720, 689);
    if (kind === "cover") s.actor(75 + local * 48, 1179, 0.65, (48 * local) / 0.65);
  }
  if (final) {
    p.save();
    p.translate(360, 948);
    p.scale(1, 0.51);
    p.setLineDash([2200 * ease(local / 3), 2400]);
    for (let i = 0; i < 12; i++) {
      p.rotate(PI / 6);
      p.beginPath();
      p.moveTo(0, 0);
      p.bezierCurveTo(-173, -100, 34, -437, 61, -250);
      p.bezierCurveTo(75, -162, -123, -66, 0, 0);
      finish(p, "", "#fff1c8a3", 3.8);
      oval(p, 0, -205, 6, 6, ivory);
    }
    p.restore();
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6;
      const x = 360 + 279 * cos(a),
        y = 979 + 153 * sin(a);
      oval(p, x, y, 37, 15, "#993d1b");
      oval(p, x, y - 4, 35, 11, gold);
      wick(p, x, y - 8, 0.91 * ease((local - j * 0.11) * 2), t + j);
    }
  }
  if (!event) {
    for (const d of [-1, 1]) {
      templeBell(p, 360 + 240 * d, 157, 0.71, t);
      templeBell(p, 360 + 120 * d, 58, 0.52, t);
      for (let i = 0; i < 18; i++) {
        bloom(p, 360 + d * i * 21, 18 + sin((i / 17) * PI) * 76, 14, i % 3 ? marigold : ivory);
      }
    }
    templeBell(p, 360, 86, 1.08, t);
  }
  if (final) oilLamp(p, 360, 977, 0.54, fade, t);
  else if (event) {
    for (const d of [-1, 1]) oilLamp(p, 360 + d * 200, 1236, 0.76, fade, t);
  } else {
    oilLamp(p, 560, 1225, 1.2, fade, t);
    oilLamp(p, 112, 1251, 0.73, fade, t + 1);
  }
  const cycle = t * 1.85;
  offering(
    p,
    360 + 93 * cos(cycle),
    1181 + 42 * sin(cycle) + 257 * (1 - s.enter),
    t,
    final ? 0.84 : 0.91,
  );
  s.text(360, event ? 670 : final ? 491 : 465, event ? 0.96 : 0.91, {
    ink: "#fff2c4",
    gold: "#f2be60",
    face: "book",
  });
  // The votive flame fills the screen with saffron light, then dies back.
  const flare = Math.max(1 - s.enter, s.exit);
  if (flare) {
    gleam(p, 360, 1230 - 600 * flare, flare * 1500, "#ffa400");
    p.fillStyle = "#fff5cb";
    p.save();
    p.globalAlpha = ease((flare - 0.35) / 0.65);
    p.fillRect(0, 0, 720, 1280);
    p.restore();
  }
}

// Gulab Doli. The outer petals roll back first, leaving the darker heart in bud.
function rose(p: Pen, x: number, y: number, r: number, open: number, turn: number, pale = false) {
  const shadow = pale ? "#ab374f" : "#700727";
  const mid = pale ? "#f79c9c" : "#dd2554";
  const edge = pale ? "#ffddc6" : "#ff8090";
  const lip = pale ? "#fff5dd" : "#ffb8af";
  p.save();
  p.translate(x, y);
  p.scale(r / 100, r / 100);
  p.rotate(turn);
  oval(p, 0, 0, 53, 54, shadow);
  for (let layer = 0; layer < 4; layer++) {
    const unfurl = ease((open - layer * 0.12) / 0.64);
    const size = (1 - 0.23 * layer) * (0.65 + 0.35 * unfurl);
    p.save();
    p.scale(size, size);
    p.rotate(layer * 1.6 - 0.33 * unfurl);
    const count = 7 - layer;
    for (let i = 0; i < count; i++) {
      p.rotate(circle / count);
      const tip = -87 - 7 * sin(i * 17 + layer) - 9 * unfurl;
      p.beginPath();
      p.moveTo(-40, -23);
      p.bezierCurveTo(-56, -62, -38, tip + 7, -13, tip + 6);
      p.bezierCurveTo(9, tip + 3, 23, tip - 12, 46, tip + 16);
      p.bezierCurveTo(65, tip + 47, 42, -20, 5, -9);
      p.quadraticCurveTo(-33, 1, -40, -23);
      finish(p, layer === 0 ? edge : mid, shadow, 0.85);
      // A turned-back lip of pale silk on the lit side of each petal.
      p.beginPath();
      p.moveTo(-41, tip + 32);
      p.bezierCurveTo(-24, tip - 4, 26, tip - 12, 46, tip + 16);
      p.bezierCurveTo(23, tip - 1, 7, tip + 23, -8, tip + 16);
      p.quadraticCurveTo(-25, tip + 11, -41, tip + 32);
      finish(p, lip);
      curve(p, -33, tip + 37, -17, tip + 11, 13, tip + 24, "#fff0c56b", 1.1);
    }
    p.restore();
  }
  for (let j = 0; j < 4; j++) {
    p.rotate(2.2);
    const a = 17 - j * 3;
    oval(p, 0, -a * 0.36, a, a * 0.65, shadow);
  }
  p.restore();
}

function roseLeaf(p: Pen, x: number, y: number, size: number, angle: number) {
  p.save();
  p.translate(x, y);
  p.rotate(angle);
  p.scale(size, size);
  p.beginPath();
  p.moveTo(0, 0);
  p.bezierCurveTo(36, -63, 76, -22, 118, -45);
  p.bezierCurveTo(97, -28, 93, 34, 0, 0);
  finish(p, "#3a6145", "#374335", 1.4);
  curve(p, 0, 0, 74, -7, 115, -43, "#dcb56e", 2);
  for (let i = 1; i < 6; i++) {
    const x = i * 15,
      y = -0.1 * x - 0.002 * x * x;
    curve(p, x, y, x + 8, y - 12, x + 20, y - 16, "#f8d47677");
    curve(p, x, y, x + 9, y + 6, x + 21, y + 6, "#aea25999");
  }
  p.restore();
}

function garland(
  p: Pen,
  x: number,
  y: number,
  scale: number,
  turn: number,
  t: number,
  grow: number,
) {
  p.save();
  p.translate(x, y);
  p.rotate(turn);
  p.scale(scale, scale);
  curve(p, -5, 10, 165, 2, 434, -163, "#747141", 5);
  curve(p, 52, -21, 255, 73, 401, -82, "#c69257", 2);
  curve(p, -45, 35, 104, 143, -51, 380, "#bd8148", 2.5);
  for (let i = 0; i < 10; i++) {
    const v = i / 10;
    roseLeaf(
      p,
      42 + 346 * v,
      -122 * v * v - v * 35,
      1.09 - v * 0.36,
      (i % 2 ? 0.72 : -0.55) + 0.07 * sin(t + i),
    );
    roseLeaf(
      p,
      13 - 67 * v * v,
      48 + 299 * v,
      1.25 - v * 0.68,
      (i % 2 ? 2.65 : 0.97) + 0.06 * sin(t + i * 1.8),
    );
  }
  for (let i = 0; i < 9; i++) {
    const v = i / 9;
    bloom(p, 122 + 213 * v, 19 + v * 68 - 108 * v * v, 12 - 4 * v, ivory);
    bloom(p, 52 - 48 * v * v, 135 + 147 * v, 13 - 4 * v, "#ffbd90");
  }
  rose(p, 321, -92, 59, grow, 2.4, true);
  rose(p, 189, -24, 102, grow, 0.52 + 0.08 * sin(t));
  rose(p, 0, 170, 86, grow, 1.53 + 0.07 * cos(t), true);
  rose(p, -11, -23, 151, grow, 1.1 - grow * 0.35);
  rose(p, 102, 92, 58, grow, 0.4 + 0.1 * cos(0.9 * t), true);
  p.restore();
}

function roseShower(p: Pen, t: number, textY: number, count: number) {
  for (let i = 0; i < count; i++) {
    const y = ((i * 151 + t * (67 + (i % 9) * 9)) % 1400) - 50;
    const spin = t * 1.7 + i * 1.05;
    const x = ((i * 271) % 856) + 46 * sin(spin * 0.65) - 60;
    const w = 6 + (10 * (i % 5)) / 4;
    const side = 0.33 + 0.67 * Math.abs(sin(spin));
    p.save();
    p.globalAlpha = Math.max(
      0.1,
      ease((Math.abs(x - 360) - 206) / 90),
      ease((Math.abs(y - textY) - 224) / 106),
    );
    p.translate(x, y);
    p.rotate(spin * 0.87);
    p.scale(w / 15, (side * w) / 15);
    p.beginPath();
    p.moveTo(-17, -6);
    p.bezierCurveTo(3, -1, 13, -17, 16, -6);
    p.quadraticCurveTo(13, 16, -4, 11);
    p.quadraticCurveTo(-18, 7, -17, -6);
    finish(p, i % 2 ? "#da3562" : "#fb8193");
    curve(p, -15, -4, -4, 3, 12, -6, "#ffe3c3", 1.4);
    p.restore();
  }
}

function roseButterfly(p: Pen, x: number, y: number, k: number, t: number, d: number) {
  p.save();
  p.translate(x, y);
  p.scale(k * d, k);
  p.rotate(0.72 + 0.31 * sin(1.96 * t));
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side * (0.24 + 0.76 * Math.abs(cos(4.7 * t))), 1);
    p.beginPath();
    p.moveTo(0, 8);
    p.bezierCurveTo(19, -62, 99, -72, 91, -44);
    p.quadraticCurveTo(77, 18, 0, 14);
    finish(p, "#176f73", "#41253a", 3);
    p.beginPath();
    p.moveTo(2, 5);
    p.quadraticCurveTo(61, -13, 66, 27);
    p.bezierCurveTo(64, 44, 46, 37, 52, 68);
    p.bezierCurveTo(35, 46, 10, 73, 2, 5);
    finish(p, "#157070", "#32273c", 3);
    for (let i = 0; i < 6; i++) {
      const v = i / 5;
      curve(p, 2, 6, 24, -17 * v, 68 + 11 * v, -3 - 43 * v, "#1d4043", 2);
      oval(p, 66 + 11 * v, -4 - 42 * v, 3.5, 2.1, "#ffe6a6", -0.37);
    }
    for (let j = 0; j < 3; j++) {
      oval(p, 21 + j * 15, 37 - j * 4, 6, 8, "#481b3a", -0.6);
      oval(p, 21 + j * 15, 36 - j * 4, 3, 5, "#ffa25a", -0.6);
    }
    p.restore();
    curve(p, 0, 1, 10 * side, -36, 26 * side, -41, "#401b32", 1.8);
  }
  oval(p, 0, 14, 6, 28, "#361733");
  oval(p, 0, -8, 7, 8, "#3b1b32");
  p.restore();
}
function gulab(s: Stage) {
  const { p, t, local, u, kind } = s;
  const final = kind === "closing";
  const event = kind === "event";
  const grow = ease((local - 0.12) / 2.9);
  fill(
    p,
    event
      ? linear(p, 0, 0, 528, 960, "#bd3458", "#82143d", "#500c2f")
      : linear(p, 0, 0, 600, 1124, "#fb9993", "#ffd3c2", "#fff1dc", "#ffdccd", "#f6a799"),
  );
  if (event || final) {
    // An unfurling wave of petals reveals a changing view of the ceremony.
    const sway = 25 * sin(0.93 * t);
    p.save();
    p.beginPath();
    if (final) {
      p.moveTo(-5, 768);
      p.bezierCurveTo(191, 591 + sway, 397, 831, 724, 656);
      p.lineTo(724, 1282);
      p.lineTo(-5, 1282);
    } else {
      p.moveTo(-5, 612);
      p.bezierCurveTo(176, 367 + sway, 442, 671, 724, 405 + sway);
      p.lineTo(724, -2);
      p.lineTo(-5, -2);
    }
    finish(p, "", "#edb276", 19);
    finish(p, "", "#fff2d7", 10);
    p.clip();
    if (event) s.venue(0, 0, 720, 625, 0.5, 1);
    else {
      s.picture(0, 601, 720, 680, 0.26 + u * 0.48, 1);
      p.fillStyle = linear(p, 0, 630, 0, 590, "#af124074", "#fb96851c", "#84203568");
      p.fillRect(0, 601, 720, 680);
      s.actor(360 + 49 * (local - 3.6), 1147, 0.95, (49 * local) / 0.95);
    }
    p.restore();
    if (final) {
      garland(p, 76, 30, 0.76, 0.12, t, grow);
      garland(p, 619, 1287, 0.86, PI - 0.12, t, grow);
      rose(p, 37, 1261, 91, grow, 1.43);
    } else {
      garland(p, 696, 76, 0.85, 1.57, t, grow);
      garland(p, 35, 1249, 0.97, -1.46, t, grow);
      rose(p, 44, 571, 89, grow, 0.4);
      rose(p, 123, 523, 49, grow, 2.6, true);
    }
  } else {
    gleam(p, 347, 602, 473, "#fff8e6b2");
    for (const side of [-1, 1]) {
      p.save();
      if (side < 0) {
        p.translate(720, 1280);
        p.rotate(PI);
      }
      if (kind === "photo") {
        p.translate(720, 0);
        p.scale(-1, 1);
      }
      garland(p, 86 + 11 * sin(t * 1.4), 119, 1.21 + 0.07 * u, 0.065 * cos(t), t + side, grow);
      for (let j = 0; j < 3; j++) {
        curve(p, 128, 47, 380, 241 + j * 34, 730, 70 + j * 14, "#bc864a", j ? 1 : 2.5);
      }
      roseLeaf(p, 657, 111, 0.83, -2.38);
      roseLeaf(p, 645, 103, 0.91, 2.57);
      rose(p, 682, 96, 77, grow, 0.25 + u, true);
      p.restore();
    }
  }
  const textY = event ? 824 : final ? 427 : 638;
  roseShower(p, t, textY, final ? 74 : 39);
  for (const d of [-1, 1]) {
    const a = t * 0.89 + d;
    const x = 360 - d * (143 + 101 * cos(a)) + 38 * sin(2.62 * a);
    const y = textY + d * (312 + 53 * sin(2 * a)) + 12 * sin(5 * a);
    roseButterfly(p, x, y, d === 1 ? 0.79 : 0.55, t + d, d);
  }
  s.text(360, textY, event || final ? 0.91 : 0.99, {
    face: "calligraphy",
    layout: "diagonal",
    ink: event ? "#fff0d8" : "#811032",
    gold: event ? "#ffc986" : "#a44b37",
  });
  // Match the last and first frames on the same close study of a single rose.
  const petal = Math.max(1 - s.enter, s.exit);
  if (petal > 0) {
    const x = 360 * petal - 90 * (1 - petal);
    const y = 640 * petal + 120 * (1 - petal);
    const radius = 1050 * petal;
    oval(p, x, y, radius * 0.74, radius * 0.74, "#730d37");
    rose(p, x, y, radius, petal, petal * 1.6);
  }
}

export const courts: Record<string, Film> = {
  "amber-ghodi": amber,
  mandawa,
  thar,
  kutch,
  peacock,
  madurai,
  gulab,
};
