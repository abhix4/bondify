import type { Stage } from "./stage";

type Pen = CanvasRenderingContext2D;
const { PI, sin, cos, abs } = Math;
const gold = "#b88643",
  light = "#ffe1a0",
  ruby = "#982348",
  ivory = "#fffbec";
const smooth = (v: number) => {
  const x = Math.max(0, Math.min(v, 1));
  return x * x * (3 - 2 * x);
};
const paths = new Map<string, Path2D>();
function draw(p: Pen, d: string, color: string, stroke = "", w = 1.5) {
  let path = paths.get(d);
  if (!path) {
    path = new Path2D(d);
    paths.set(d, path);
  }
  if (color) {
    p.fillStyle = color;
    p.fill(path);
  }
  if (stroke) {
    p.lineWidth = w;
    p.strokeStyle = stroke;
    p.stroke(path);
  }
}
function dot(p: Pen, x: number, y: number, r: number, c: string, h = r, a = 0) {
  p.beginPath();
  p.ellipse(x, y, r, h, a, 0, PI * 2);
  p.fillStyle = c;
  p.fill();
}
function flower(p: Pen, x: number, y: number, r: number, c: string) {
  p.save();
  p.translate(x, y);
  for (let i = 0; i < 7; i++) {
    p.rotate((PI * 2) / 7);
    dot(p, 0, r * 0.55, r * 0.29, c, r * 0.54, 0.15);
  }
  dot(p, 0, 0, r * 0.25, light);
  p.restore();
}

// A pair of suspended pearl chandeliers. The drops lag behind the canopy.
export function pendant(p: Pen, t: number, length: number, scale: number) {
  p.save();
  p.scale(scale, scale);
  p.rotate(0.029 * sin(t * 1.27));
  p.fillStyle = gold;
  p.fillRect(-1, -20, 2, length + 20);
  for (let i = 0; i < length; i += 14) dot(p, 0, i, 2.8, gold);
  p.translate(0, length);
  draw(p, "M-44 0 Q-32 -20 -14 -20 L0 -42 L14 -20 Q32 -20 44 0Z", "#ebbc72", gold);
  for (let i = -4; i <= 4; i++) {
    p.save();
    p.translate(i * 10, 0);
    p.rotate(0.04 * sin(t * 1.27 - 0.6 + i * 0.13));
    const h = 104 - abs(i) * 11;
    p.fillStyle = "#c7a062";
    p.fillRect(-0.5, 0, 1, h);
    for (let j = 6; j < h; j += 9) dot(p, 0, j, 2.3, "#dfb976");
    dot(p, 0, h + 6, 4, gold, 8);
    dot(p, 0, h + 4, 2, ivory, 4);
    p.restore();
  }
  dot(p, 0, 0, 47, gold, 4);
  dot(p, 0, -4, 44, light, 2);
  p.restore();
}

function garden(p: Pen, t: number) {
  const wash = p.createRadialGradient(360, 500, 175, 360, 500, 830);
  wash.addColorStop(0, "#fffbf2");
  wash.addColorStop(0.68, "#fcf0db");
  wash.addColorStop(1, "#ecc7af");
  p.fillStyle = wash;
  p.fillRect(0, 0, 720, 1280);
  // Faint garden arcade behind the stage.
  p.save();
  p.globalAlpha = 0.42;
  for (let i = 0; i < 6; i++) {
    p.save();
    p.translate(i * 120, 1010);
    draw(
      p,
      "M0 0 V-118 Q0 -155 26 -157 Q25 -184 60 -204 Q95 -184 94 -157 Q120 -155 120 -118 V0",
      "#f1d8bf",
      "#cd965d",
      2,
    );
    draw(
      p,
      "M10 0 V-112 Q10 -147 35 -149 Q39 -173 60 -186 Q81 -173 85 -149 Q110 -147 110 -112 V0",
      "#fffaeb",
      "#d7a673",
    );
    p.restore();
  }
  p.restore();
  p.fillStyle = "#eac9a8";
  p.fillRect(0, 1010, 720, 3);
  for (const dir of [1, -1]) {
    p.save();
    p.translate(dir === 1 ? 0 : 720, 0);
    p.scale(dir, 1);
    draw(
      p,
      "M-5 1008 V-5 H380 V14 C335 100 185 4 144 107 Q75 110 46 180 V1008Z",
      "#ecd0ac",
      "#bc8b50",
      3,
    );
    draw(p, "M53 1008 V186 Q77 119 152 116 C193 13 331 109 367 27", "", "#cf9f5c", 2);
    for (let i = 0; i < 4; i++) {
      p.fillStyle = ["#fff3d7", "#d7aa77", "#f5deba", "#fff2da"][i];
      p.fillRect(7 + i * 9, 215, 9, 747);
    }
    for (const y of [191, 204, 947, 959, 980, 998]) {
      p.fillStyle = gold;
      p.fillRect(0, y, 58, 3);
      p.fillStyle = light;
      p.fillRect(0, y + 3, 56, 6);
    }
    p.save();
    p.translate(91, 0);
    pendant(p, t + dir, 243, 0.88);
    p.restore();
    p.save();
    p.translate(158, 0);
    pendant(p, t - dir, 163, 0.67);
    p.restore();
    for (let i = 0; i < 38; i++) {
      const x = i * 9,
        y = 88 * Math.exp(-i / 9) + 14 * sin(i * 0.32);
      const a = i * 2.4 + 0.06 * sin(t + i);
      dot(p, x, y, 9, i % 2 ? "#748263" : "#a6ac76", 32, a);
      if (i % 2 === 0)
        flower(p, x, y + 14, 12 + 8 * cos(i), ["#c36b73", "#efabaa", "#fcdfba"][i % 3]);
    }
    p.restore();
  }
}

function carpet(p: Pen, u: number) {
  if (u <= 0) return;
  p.save();
  p.translate(360, 1030);
  p.beginPath();
  p.rect(-380, 0, 760, u * 250);
  p.clip();
  draw(p, "M-208 0 H208 L358 250 H-358Z", "#ab4552", gold, 5);
  draw(p, "M-192 9 H192 L318 236 H-318Z", "#f6d39b", ivory, 3);
  draw(p, "M-173 17 H173 L286 220 H-286Z", "#c45a59", gold, 4);
  p.save();
  p.translate(0, 118);
  p.scale(1, 0.43);
  for (let i = 0; i < 24; i++) {
    p.rotate(PI / 12);
    dot(p, 0, 107, 12, "#efb474", 59);
    dot(p, 0, 85, 6, ruby, 36);
  }
  dot(p, 0, 0, 48, gold);
  flower(p, 0, 0, 44, light);
  p.restore();
  for (const side of [-1, 1])
    for (let i = 0; i < 10; i++) flower(p, side * (189 + i * 12), 20 + i * 22, 6 + i * 0.3, ruby);
  p.restore();
  if (u < 1) dot(p, 360, 1030 + 250 * u, 210 + 150 * u, gold, 9);
}

function elephants(s: Stage, arrival: number) {
  const { p, local } = s;
  for (const dir of [1, -1]) {
    p.save();
    p.translate(dir === 1 ? 0 : 720, 0);
    p.scale(dir, 1);
    const x = -156 + arrival * 358;
    s.actor(x, 1156, 0.51, (x + 156) / 0.51 + dir * 12 + 4 * sin(local * 1.4), "elephant");
    p.restore();
  }
}

const skin = "#c77d54",
  hair = "#3a2029",
  silk = "#f6e1b9";
function groom(p: Pen, walk: number, meet: number, t: number, travel: number) {
  for (const side of [-1, 1]) {
    // Plant one foot while the other swings forward along the carpet.
    const phase = (travel / 108 + (side === 1 ? 0 : 0.5)) % 1;
    const swing = Math.max(0, 2 * phase - 1);
    const stride = 27 - phase * 108 + 108 * smooth(swing);
    const moving = 1 - smooth((travel - 287) / 43);
    p.save();
    p.translate(stride * moving + side * 17 * (1 - moving), -3 - 13 * sin(swing * PI) * moving);
    draw(p, "M-13 -165 L15 -167 L8 -6 H-9Z", "#e5bf85", gold);
    draw(p, "M-12 -11 Q3 -15 18 -8 Q30 -5 33 -12 Q37 1 18 2 H-14Z", "#99384a", gold);
    p.restore();
  }
  p.save();
  p.translate(0, -4 * walk ** 2);
  draw(
    p,
    "M-34 -333 Q-20 -343 3 -341 L35 -330 Q38 -222 59 -116 Q7 -97 -62 -119 Q-40 -214 -34 -333Z",
    silk,
    gold,
  );
  draw(p, "M-35 -306 Q-20 -214 -14 -113 L-61 -120Z", "#e6c697");
  draw(p, "M-61 -128 Q0 -110 58 -126 L59 -116 Q5 -97 -62 -119Z", gold);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) flower(p, -29 + j * 20, -276 + i * 26, 3.5, "#c89850");
  draw(p, "M-10 -355 L19 -360 L22 -328 L-12 -331Z", skin);
  draw(p, "M-16 -344 L23 -345 L25 -329 L-15 -326Z", ruby, gold);
  for (let i = 0; i < 3; i++) {
    p.save();
    p.translate(0, i * 6);
    draw(p, "M-30 -332 Q14 -207 32 -331", "", i === 1 ? gold : ivory, 3);
    p.restore();
  }
  p.save();
  p.translate(0, -365);
  p.rotate(0.1 * meet + 0.02 * sin(t));
  draw(p, "M-25 -24 Q32 -44 31 -15 L28 9 Q22 24 4 22 L-16 10Z", skin);
  draw(p, "M-24 -19 Q-7 8 11 6 L29 3 Q34 31 16 36 Q-15 29 -21 5Z", hair);
  draw(p, "M-29 -1 Q-54 -47 -7 -62 Q37 -65 39 -34 L18 -21 Q-12 -16 -29 -1Z", "#a7183b", ruby);
  draw(p, "M-35 -13 Q-7 -45 36 -46 Q26 -27 -1 -23Z", "#de4054", "#f68378");
  draw(p, "M-36 -37 Q-8 -41 12 -29 Q-21 -58 -36 -37Z", "#fa8077");
  dot(p, 26, -38, 7, gold, 10);
  dot(p, 26, -38, 4, "#146857", 6);
  p.restore();
  draw(p, "M-34 -334 Q-9 -354 6 -318 L-12 -200 L-28 -59 L-58 -80 L-28 -205Z", ruby, light, 3);
  draw(p, "M-34 -312 Q-12 -245 -47 -82", "", gold, 4);
  p.save();
  p.translate(-31, -318);
  p.rotate(0.1 * walk);
  draw(p, "M-11 1 Q-38 64 -23 149 L-1 149 L15 11 Q7 -24 -11 1Z", silk, gold);
  dot(p, -12, 161, 9, skin, 15);
  p.restore();
  p.save();
  p.translate(32, -319);
  p.rotate(0.13 * walk + 0.16 * meet);
  draw(p, "M-15 2 L-2 91 L65 98 L66 70 L26 62 L18 0 Q6 -27 -15 2Z", silk, gold);
  draw(p, "M51 68 L66 70 L65 98 L51 96Z", gold);
  dot(p, 79, 85, 18, skin, 8);
  p.restore();
  p.restore();
}

function bride(p: Pen, walk: number, meet: number, t: number) {
  const rose = "#c5345e",
    blush = "#ef7790";
  p.save();
  p.translate(0, -3 * walk ** 2);
  draw(p, "M-33 -354 Q-84 -229 -72 -160 L-151 -11 L-56 -32Z", "#b5264f", gold, 3);
  draw(p, "M-13 -337 L13 -334 L15 -300 L-14 -296Z", "#e5a171");
  draw(p, "M-24 -312 Q2 -296 19 -312 L36 -282 L29 -211 L-39 -209 L-42 -287Z", rose, gold);
  p.save();
  p.translate(0, -340);
  p.rotate(0.12 * meet + 0.017 * cos(t));
  dot(p, -23, -15, 26, hair);
  dot(p, 3, -12, 29, hair, 32);
  draw(p, "M-17 -11 Q0 -10 22 -31 Q36 -3 20 18 Q10 27 -11 13Z", "#e8a575");
  draw(p, "M-40 26 Q-50 -50 1 -46 Q26 -43 31 -23 Q-14 -33 -21 30Z", blush, light, 4);
  dot(p, -13, 5, 6, gold, 9);
  dot(p, -13, 16, 4, ivory);
  dot(p, 21, -21, 4, light, 8);
  p.restore();
  for (let i = 0; i < 3; i++) {
    p.save();
    p.translate(0, i * 6);
    draw(p, "M-17 -312 Q8 -282 20 -310", "", light, 3);
    p.restore();
  }
  p.save();
  p.transform(1, 0, 0.045 * walk, 1, 0, 0);
  draw(p, "M-37 -220 Q-79 -153 -122 -21 Q-31 17 91 -13 Q67 -156 31 -219Z", rose, gold, 3);
  for (let i = -3; i <= 3; i++) {
    p.save();
    p.translate(-13 + i * 10, -214);
    p.rotate(-i * 0.109);
    draw(p, "M0 0 Q-9 63 -13 182 L7 181Z", "#ab264e");
    for (let j = 0; j < 5; j++) flower(p, 0, 23 + j * 29, 3 + j * 0.8, light);
    p.restore();
  }
  draw(p, "M-115 -45 Q-6 -13 87 -37 L91 -13 Q-31 17 -122 -21Z", gold, light, 3);
  for (let i = 0; i < 15; i++) flower(p, -108 + i * 13.6, -29 + 14 * sin((i * PI) / 15), 6, ruby);
  p.restore();
  p.save();
  p.rotate(0.018 * sin(t * 1.6));
  draw(
    p,
    "M-28 -377 Q-65 -351 -61 -237 Q-70 -126 -146 -27 L-111 -12 Q-25 -119 -26 -249 L-12 -366Z",
    "#f27489dc",
    light,
    4,
  );
  for (let i = 0; i < 13; i++) flower(p, -39 - i * i * 0.42, -344 + i * 25, 4.5, ivory);
  p.restore();
  p.save();
  p.translate(-18, -294);
  p.rotate(-0.055 * walk + 0.08 * meet);
  draw(p, "M-12 4 Q-4 70 26 90 L98 76 L94 58 L44 61 L16 0 Q-3 -21 -12 4Z", "#e8a575", gold);
  draw(p, "M-14 4 L7 71 L39 55 L15 -2 Q-7 -22 -14 4Z", rose, light, 3);
  for (let i = 0; i < 7; i++) {
    p.fillStyle = i % 2 ? light : ruby;
    p.fillRect(66 + i * 4, 57 - i * 0.4, 3, 24);
  }
  dot(p, 105, 65, 18, "#e8a575", 8);
  p.restore();
  p.restore();
}

function couple(s: Stage, progress: number) {
  const { p, t } = s;
  const travel = 330 * progress;
  const step = sin((travel * PI) / 54) * sin(progress * PI);
  const meet = smooth((progress - 0.68) / 0.32);
  for (const side of [1, -1]) {
    p.save();
    p.translate(360 - side * (102 + 330 - travel + 90 * (1 - smooth(progress / 0.36))), 1182);
    p.scale(side * 1.06, 1.06);
    dot(p, 0, 0, side === 1 ? 73 : 127, "#69253936", 12);
    if (side === 1) groom(p, step, meet, t, travel);
    else bride(p, -step, meet, t);
    p.restore();
  }
}

function feast(s: Stage, progress: number) {
  const { p, t } = s;
  p.save();
  p.translate(360, 1310 - 213 * progress + 140 * (1 - smooth(progress / 0.5)));
  dot(p, 0, 32, 252, "#78402834", 40);
  dot(p, 0, 10, 248, gold, 59);
  dot(p, 0, 0, 246, light, 59);
  dot(p, 0, 0, 232, "#c8924d", 52);
  for (let i = -1; i <= 1; i++) {
    p.save();
    p.translate(132 * i, abs(i) * 28 - 17);
    draw(p, "M-56 -22 Q-44 43 44 43 Q56 15 56 -22Z", "#d39241", gold);
    dot(p, 0, -22, 58, light, 19);
    dot(p, 0, -22, 52, i === 0 ? "#fcb748" : "#9f4929", 15);
    for (let j = 0; j < 8; j++)
      dot(p, 34 * sin(j * 8), -26 + 6 * cos(j * 5), 5, i ? "#7d932e" : ivory, 3);
    for (let j = 0; j < 3; j++) {
      p.save();
      p.translate(19 * (j - 1), -42);
      p.rotate(0.1 * sin(t * 2 + j));
      draw(p, "M0 0 C33 -40 -34 -66 5 -102", "", "#fff9e8cb", 4);
      p.restore();
    }
    p.restore();
  }
  for (const side of [1, -1])
    for (let i = 0; i < 4; i++)
      flower(p, side * (200 + i * 19), 49 - 12 * i, 25, i % 2 ? ruby : "#ef912d");
  p.restore();
}

// Fade all the figures together. A translucent wash of the empty stage
// keeps hidden limbs and costume seams from showing through the clothes.
const stages = new WeakMap<Pen, HTMLCanvasElement>();
function clearStage(p: Pen, t: number, amount: number) {
  if (!amount) return;
  const doc = p.canvas.ownerDocument;
  if (!doc) return;
  let layer = stages.get(p);
  if (!layer) {
    layer = doc.createElement("canvas");
    layer.width = p.canvas.width;
    layer.height = p.canvas.height;
    stages.set(p, layer);
  }
  const pen = layer.getContext("2d")!;
  pen.setTransform(layer.width / 720, 0, 0, layer.height / 1280, 0, 0);
  garden(pen, t);
  p.save();
  p.globalAlpha = amount;
  p.drawImage(layer, 0, 0, 720, 1280);
  p.restore();
}

// The set stays in place. Entrances and departures are keyed to local time,
// so a seek into the middle of a walk produces exactly the same pose.
export function pavilion(s: Stage) {
  const { p, local, kind, exit, t, index, timing } = s;
  garden(p, t);

  const detail = timing.venueAt(index) === "destination";
  p.save();

  carpet(p, smooth((local - 0.1) / 1.05));
  if (s.eventName?.trim().toLowerCase() === "langar") feast(s, smooth((local - 0.48) / 1.64));
  else if (detail || kind === "family") elephants(s, smooth((local - 0.27) / 2.72));
  else {
    const approach = smooth((local - 0.39) / 2.21);
    p.save();
    // The final portrait moves in slowly after the couple have met.
    const scale = kind === "closing" ? 1 + 0.12 * smooth((local - 2.4) / 3.5) : 1;
    p.translate(360, 935);
    p.scale(scale, scale);
    p.translate(-360, -935);
    couple(s, approach);
    p.restore();
  }
  garlands(s, ruby);
  p.restore();
  clearStage(p, t, smooth((exit - 0.12) / 0.88));
  if (t < 1.12) {
    p.save();
    p.globalAlpha = 1 - smooth(t / 1.12);
    p.fillStyle = "#f9dbb6";
    p.fillRect(0, 0, 720, 1280);
    p.restore();
  }
}

// Fresh garlands rise from the two corners after the figures have settled.
export function garlands(s: Stage, accent: string) {
  const { p, local, t, exit } = s;
  const rise = smooth((local - 1.55) / 1.6) * (1 - smooth(exit));
  if (!rise) return;
  for (const side of [1, -1]) {
    p.save();
    p.translate(side === 1 ? 0 : 720, 1430 - 150 * rise);
    p.scale(side, 1);
    for (let j = 0; j < 16; j++) {
      const x = j * 12;
      const y = -106 + Math.sqrt(x) * 9 + 11 * sin(j * 2.7);
      const a = 0.6 * sin(j * 4) + 0.09 * sin(t + j);
      dot(p, x, y, 10, j % 2 ? "#42654e" : "#799462", 38, a);
      flower(p, x, y + 24, 17 + 8 * cos(j * 1.9), [accent, "#ef8491", "#f5b263", ivory][j % 4]);
    }
    p.restore();
  }
}

// Let the foreground arrive independently from the regional scenery.
export function welcome(s: Stage) {
  const { p, local, exit } = s;
  const arrival = smooth((local - 0.35) / 2.65);
  p.save();
  p.globalAlpha = smooth(local / 0.64) * (1 - smooth(exit));
  // Gradually clear space in the illustration for the welcome procession.
  const haze = p.createLinearGradient(0, 610, 0, 1120);
  haze.addColorStop(0, "#fff3df00");
  haze.addColorStop(0.7, "#fff3dfed");
  haze.addColorStop(1, "#fff3df");
  p.fillStyle = haze;
  p.fillRect(0, 610, 720, 670);
  carpet(p, smooth(local / 1.03));
  elephants(s, arrival);
  p.restore();
}
