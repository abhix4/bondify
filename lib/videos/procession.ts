// The procession is painted in the animal's local coordinates. Feet land at y=0.
type Pen = CanvasRenderingContext2D;
type Paint = string;
const turn = Math.PI * 2;
const period = 1.95;
const speed = 82;
const { sin, cos } = Math;
const brown = "#552b21",
  dark = "#30242a",
  ochre = "#ad6028",
  gilt = "#eca843",
  pearl = "#fff3bf";
const paths = new Map<string, Path2D>();

// Cache only fixed silhouettes. Joints, tendons and hanging threads move every frame.
function miniature(p: Pen, d: string, fill: Paint, stroke: Paint = brown, width = 1.4) {
  if (typeof Path2D === "undefined") return;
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
function finish(p: Pen, fill: Paint, stroke: Paint = dark, width = 1.4) {
  if (fill) {
    p.fillStyle = fill;
    p.fill();
  }
  if (stroke) {
    p.strokeStyle = stroke;
    p.lineWidth = width;
    p.stroke();
  }
}
function spot(p: Pen, x: number, y: number, rx: number, ry: number, paint: Paint, angle = 0) {
  p.beginPath();
  p.ellipse(x, y, rx, ry, angle, 0, turn);
  finish(p, paint, "");
}
function strand(
  p: Pen,
  x: number,
  y: number,
  a: number,
  b: number,
  u: number,
  v: number,
  paint: Paint,
  width = 1,
) {
  p.beginPath();
  p.moveTo(x, y);
  p.quadraticCurveTo(a, b, u, v);
  finish(p, "", paint, width);
}

function blossom(p: Pen, x: number, y: number, r: number, color: string) {
  for (let i = 0; i < 7; i++) {
    const a = (turn * i) / 7;
    spot(p, x + cos(a) * r * 0.62, y + sin(a) * r * 0.62, r * 0.45, r * 0.26, color, a);
  }
  spot(p, x, y, r * 0.36, r * 0.36, ochre);
  spot(p, x - 0.5, y - 0.5, r * 0.22, r * 0.22, pearl);
}
function bell(p: Pen, x: number, y: number, angle: number, size: number) {
  p.save();
  p.translate(x, y);
  p.rotate(angle);
  p.scale(size, size);
  strand(p, 0, 0, 0, 5, 0, 10, brown, 2);
  spot(p, 0, 8, 3.2, 3.2, gilt);
  spot(p, 0, 23, 3.2, 4, brown);
  miniature(p, "M-8 19 Q-5 17 -5 13 Q0 6 5 13 Q5 17 8 19 Q0 24 -8 19Z", "#edab47", brown, 1);
  strand(p, -6, 17, 0, 19, 6, 17, brown, 0.8);
  p.restore();
}
function shadow(p: Pen, x: number, y: number, rx: number, ry: number, color: string) {
  p.save();
  p.globalAlpha *= 0.42;
  spot(p, x, y, rx, ry, color);
  p.restore();
}

// Lateral four-beat walk. The stance velocity cancels the 82-unit/s camera translation.
// On recovery the heel comes forward behind a flexed wrist or hock.
function leg(p: Pen, x: number, phase: number, hind: boolean, far: boolean, lift: number) {
  const planted = 0.64;
  const span = speed * period * planted;
  const swing = Math.max(0, (phase - planted) / (1 - planted));
  const bend = sin(Math.PI * swing);
  // Match the toe's velocity on either side of the stance/swing boundary.
  const foot =
    phase < planted
      ? span * (0.5 - phase / planted)
      : -0.5 * span * cos(Math.PI * swing) -
        speed * period * (1 - planted) * swing * (1 - swing) * (1 - 2 * swing);
  const ankle = -28 - 19 * bend;
  const wrist = foot * 0.66 + (hind ? -5 : 4) + (hind ? -6 : 13) * bend;
  const elbow = foot * 0.46 + (hind ? 8 : -4) + (hind ? 12 : -4) * bend;
  const rise = far ? -4 : 0;
  const joint = -85 - 10 * bend;
  const skin = far ? "#524443" : "#796965";
  p.save();
  p.translate(x, rise);
  shadow(p, foot + 6, 0, 52 - 12 * bend, 8, far ? "#3f241c8f" : "#3f241cba");
  p.beginPath();
  p.moveTo(-46, -199 + lift);
  p.bezierCurveTo(-42, -164, elbow - 41, -155, elbow - 39, -129);
  p.bezierCurveTo(elbow - 39, -119, wrist - 27, joint - 15, wrist - 27, joint);
  p.bezierCurveTo(wrist - 25, joint + 21, foot - 20, ankle - 22, foot - 23, ankle - 7);
  p.lineTo(foot + 22, ankle - 6);
  p.bezierCurveTo(foot + 17, ankle - 23, wrist + 24, joint + 21, wrist + 23, joint);
  p.bezierCurveTo(wrist + 23, joint - 23, elbow + 39, -122, elbow + 40, -143);
  p.quadraticCurveTo(47, -164, 47, -199 + lift);
  finish(p, skin, dark, 1.6);
  p.save();
  p.translate(foot, ankle);
  p.rotate(0.22 * bend * cos(Math.PI * swing));
  miniature(
    p,
    "M-23 -11 Q-22 4 -24 13 Q-29 25 -20 27 Q5 30 30 26 Q38 25 34 17 Q31 8 24 5 Q20 0 21 -11",
    skin,
    dark,
    1.6,
  );
  for (let i = 0; i < 4; i++) {
    const x = -5 + 11 * i;
    spot(p, x, 22 - i * 0.8, 6, 6, far ? "#a98a70" : "#d9b58e");
    strand(p, x - 5, 22 - i * 0.8, x, 11 - i, x + 5, 22 - i * 0.8, dark, 1);
  }
  for (const y of [-12, -3]) {
    strand(p, -22, y, 0, y + 7, 21, y, "#46242a", 10);
    strand(p, -22, y, 0, y + 7, 21, y, gilt, 7.5);
    strand(p, -22, y - 2, 0, y + 5, 21, y - 2, pearl, 1.4);
    for (let j = -2; j <= 2; j++)
      spot(p, j * 8, y + 4 - j * j * 0.7, 2.2, 2.2, j % 2 ? "#04635a" : "#b6272a");
  }
  p.restore();
  p.restore();
}

function tail(p: Pen, a: number) {
  const flick = sin(a - 0.5) * 14;
  for (const [paint, width] of [
    [dark, 9],
    ["#826d62", 5],
  ] as const) {
    p.beginPath();
    p.moveTo(-198, -263);
    p.bezierCurveTo(-251, -255, -232, -147, -260 + flick, -108);
    finish(p, "", paint, width);
  }
  p.save();
  p.translate(-260 + flick, -108);
  p.rotate(0.3 - 0.3 * cos(a));
  miniature(p, "M0 -4 Q-20 9 -8 43 L-5 27 L0 50 Q11 26 1 1Z", "#31262a");
  for (let i = -2; i < 2; i++) strand(p, 0, 1, i * 8, 19, i * 3, 49 + i * 4, "#51342d");
  p.restore();
}

function torso(p: Pen) {
  miniature(
    p,
    "M-222 -145 C-246 -188 -246 -265 -183 -289 C-127 -315 -40 -324 47 -293 Q85 -282 110 -272 L142 -202 Q141 -156 127 -135 Q99 -114 47 -127 C6 -105 -69 -103 -120 -135 Q-180 -119 -222 -145Z",
    "#83716b",
    dark,
    2,
  );
  for (let i = 0; i < 7; i++) {
    const y = -198 + i * 7;
    strand(p, -228 + i, y, -219 + i, y + 18, -198 + i, y + 22, "#382a2948");
    strand(p, 114 - i, y, 133 - i, y + 11, 131 - i, y + 22, "#31242544");
  }
  strand(p, -98, -135, -42, -111, 35, -133, "#2a1b2188", 2);
}

function lotus(p: Pen, x: number, y: number, r: number) {
  p.save();
  p.translate(x, y);
  p.scale(r, r);
  for (const i of [-2, 2, -1, 1, 0]) {
    p.save();
    p.rotate(i * 0.56);
    miniature(p, "M0 0 Q-20 -17 0 -38 Q19 -17 0 0Z", i === 0 ? "#ff5854" : "#d82445", pearl, 1.35);
    strand(p, 0, -3, 2, -16, 0, -28, gilt, 1.8);
    p.restore();
  }
  miniature(p, "M-26 -1 Q-21 12 0 5 Q19 13 26 -1 Q12 7 0 -1 Q-13 7 -26 -1Z", "#1a806a", pearl, 1.3);
  spot(p, 0, 2, 3, 3, gilt);
  p.restore();
}

// The centrepiece is a lotus in a lobed emerald cartouche between two flowering vines.
function saddle(p: Pen, a: number) {
  p.save();
  p.translate(-67, -280);
  p.transform(1, 0, 0.022 * sin(a), 1, 0, 0);
  const red = "#ce2840";
  const gold = "#efae46";
  const jade = "#0c7566";
  miniature(
    p,
    "M-128 -9 Q-143 65 -157 141 Q-54 177 4 174 Q84 171 148 142 Q127 58 123 -10Z",
    jade,
    gold,
    5,
  );
  for (let i = -5; i <= 5; i++) {
    const x = i * 27.4,
      y = 171 - i * i * 1.04;
    p.save();
    p.translate(x, y);
    p.rotate(-i * 0.076);
    miniature(p, "M-15 -1 Q-14 12 0 15 Q15 12 15 -1", i % 2 ? "#bc2340" : "#125c54", gold, 2);
    spot(p, 0, 6, 2.6, 2.6, pearl);
    if (i % 2 === 0) bell(p, 0, 14, 0.19 * sin(a * 2 + i * 0.2) + i * 0.076, 0.8);
    p.restore();
  }
  miniature(p, "M-120 0 Q-131 71 -137 134 Q0 179 134 134 Q121 69 120 0Z", red, gold, 4);
  miniature(p, "M-106 0 L-116 123 Q-4 161 112 123 L106 0Z", "", gold, 2);
  // A tonal lattice is woven into the field under the raised gold thread.
  for (let i = 0; i < 12; i++) {
    const x = -102 + i * 17;
    for (let j = 0; j < 5; j++) {
      const y = 28 + 21 * j;
      p.beginPath();
      p.moveTo(x, y);
      p.lineTo(x + 8.5, y - 10.5);
      p.lineTo(x + 17, y);
      p.lineTo(x + 8.5, y + 10.5);
      p.closePath();
      finish(p, "", "#ffc15d51", 0.7);
      spot(p, x + 8.5, y, 1.6, 1.6, "#ffc87396");
    }
  }
  for (let i = -8; i <= 8; i++) {
    const x = i * 15;
    blossom(p, x, 148 - i * i * 0.27, 5.8, i % 2 ? pearl : "#fbbb55");
  }
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    for (let i = 0; i < 7; i++) blossom(p, 114 + i * 1.43, 22 + i * 16.4, 6, pearl);
    miniature(
      p,
      "M53 127 Q99 138 92 98 C84 63 52 80 68 46 Q77 26 97 39 C110 49 93 66 86 55 M92 99 Q96 85 107 79",
      "",
      gilt,
      2,
    );
    for (let i = 0; i < 4; i++) {
      spot(p, 60 + i * 11, 120 - i * 6, 7, 3, "#ffba40", 0.63 - i * 0.48);
      spot(p, 74 + i * 8, 116 - i * 8, 6.5, 2.8, "#5caca0", -0.5);
    }
    lotus(p, 74, 92, 0.61);
    blossom(p, 91, 49, 9, pearl);
    blossom(p, 46, 128, 7, gilt);
    miniature(p, "M22 28 Q38 29 51 46 Q56 29 71 27 Q53 23 22 28Z", "#05574d", gilt, 1.1);
    spot(p, 50, 32, 4, 4, gilt);
    for (let j = 0; j < 7; j++) spot(p, 53 + j * 5, 130 - j * 0.65, 1.4, 1.4, pearl);
    p.restore();
  }
  p.save();
  p.translate(0, 76);
  p.beginPath();
  for (let i = 0; i < 144; i++) {
    const angle = (i * turn) / 144,
      r = 48 + 2.2 * cos(16 * angle);
    p.lineTo(r * cos(angle), r * sin(angle));
  }
  p.closePath();
  finish(p, "#09514d", gold, 3);
  for (let i = 0; i < 32; i++) {
    const angle = (i * turn) / 32;
    spot(p, 42 * cos(angle), 42 * sin(angle), 1.5, 1.5, pearl);
  }
  lotus(p, 0, 14, 1);
  miniature(
    p,
    "M-26 19 Q-18 31 -3 25 Q0 34 3 25 Q18 31 26 19 Q9 23 0 17 Q-9 23 -26 19Z",
    gilt,
    pearl,
    1,
  );
  p.restore();
  p.restore();
}

function howdah(p: Pen, a: number) {
  p.save();
  p.translate(-67, -295);
  p.rotate(0.012 * sin(a - 0.6));
  const gold = "#f5b24e";
  const silk = "#de3743";
  // The rear valance hangs behind an open arch.
  miniature(
    p,
    "M-85 -118 L85 -118 L85 -86 Q62 -108 43 -94 Q0 -123 -43 -94 Q-62 -108 -85 -86Z",
    "#752538",
    gilt,
    2,
  );
  for (const s of [-1, 1]) {
    p.save();
    p.scale(s, 1);
    const post = "#e69e43";
    miniature(p, "M70 -19 L72 -111 L83 -111 L85 -19Z", post);
    for (const y of [-98, -90, -40, -31]) spot(p, 77, y, 9, 3, gilt);
    p.save();
    p.translate(0, -113);
    p.transform(1, 0, 0.026 * sin(a * 2 + s), 1, 0, 0);
    miniature(
      p,
      "M30 0 Q33 31 63 63 Q52 83 45 99 L92 104 Q78 78 77 61 Q66 30 87 0Z",
      "#b2263d",
      gilt,
      2,
    );
    for (let i = 0; i < 3; i++) {
      strand(
        p,
        39 + 13 * i,
        0,
        41 + 12 * i,
        33,
        65 + i * 4,
        59,
        i % 2 ? "#8a1022" : "#ffb35e",
        1.4,
      );
      strand(p, 65 + 4 * i, 64, 63 + 6 * i, 73, 52 + 15 * i, 97, "#ffaf50", 1);
    }
    strand(p, 61, 62, 70, 57, 79, 59, gilt, 6);
    bell(p, 61, 63, 0.2 * sin(a * 2 + s), 0.68);
    p.restore();
    // Cylindrical embroidered bolsters.
    p.save();
    p.translate(53, -23);
    p.rotate(0.18);
    miniature(p, "M-32 -13 L13 -13 Q29 0 13 13 H-32 Q-43 0 -32 -13Z", "#e76336", brown, 1);
    for (const x of [-25, -20, 5, 10]) strand(p, x, -12, x - 7, 0, x, 12, pearl, 1.5);
    spot(p, 13, 0, 8, 12, "#cf4024");
    blossom(p, 13, 0, 6, gilt);
    p.restore();
    p.restore();
  }
  miniature(p, "M-106 -19 Q0 -11 106 -19 L98 15 Q0 25 -98 15Z", gold, brown, 2);
  miniature(p, "M-102 -14 Q0 -6 102 -14 L97 8 Q0 17 -97 8Z", "#085557");
  for (let i = -5; i <= 5; i++) blossom(p, i * 18, 1 - i * i * 0.16, 6, i % 2 ? gilt : pearl);
  miniature(p, "M-110 10 Q0 18 110 10 L113 21 Q0 32 -113 21Z", silk, gilt, 2);
  for (let i = -11; i <= 11; i++) spot(p, i * 9.5, 21 - i * i * 0.04, 1.9, 2, pearl);

  // A fluted silk chhatri, each panel separately lit along its fold.
  miniature(
    p,
    "M-108 -121 Q-91 -132 -80 -154 C-64 -174 -20 -174 0 -191 C20 -174 64 -174 80 -154 Q91 -132 108 -121Z",
    silk,
    brown,
    2,
  );
  for (let i = -4; i <= 4; i++) {
    const x = i * 22;
    p.beginPath();
    p.moveTo(0, -187);
    p.bezierCurveTo(x * 0.3, -169, x - 10, -165, x - 11, -120);
    p.lineTo(x + 11, -120);
    p.bezierCurveTo(x + 10, -165, x * 0.3, -169, 0, -187);
    finish(p, "#e1483c", gilt, 1.5);
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 23.5;
    p.save();
    p.translate(x, -119);
    miniature(p, "M-12 -5 V3 Q-7 12 0 13 Q7 12 12 3 V-5Z", "#137768", gilt, 1.4);
    blossom(p, 0, 3, 5, pearl);
    p.restore();
    if (i % 2 === 0) bell(p, x, -107, 0.16 * sin(a * 2 + i), 0.55);
  }
  miniature(p, "M-116 -126 Q0 -132 116 -126 L111 -119 Q0 -115 -111 -119Z", gold);
  // Tiny mirror work follows the meridians of the canopy.
  for (let i = -4; i <= 4; i++) {
    const x = i * 19.4;
    p.save();
    p.translate(x, -137);
    p.rotate(-0.081 * i);
    miniature(p, "M0 -12 L5 -1 L0 6 L-5 -1Z", "#8b1926", "#ffa948", 1);
    spot(p, 0, -1, 2.6, 3.7, pearl);
    spot(p, 0, -16, 1.8, 1.8, gilt);
    p.restore();
  }
  for (let i = -10; i <= 10; i++) {
    spot(p, i * 10, -123 + i * i * 0.006, 2.2, 2.2, i % 2 ? pearl : "#89431f");
  }
  miniature(p, "M-22 -178 Q-8 -184 0 -209 Q8 -184 22 -178Z", gold);
  for (const y of [-184, -193, -201]) spot(p, 0, y, 9 - (Math.abs(y) - 184) * 0.29, 3, pearl);
  p.restore();
}

// Tapered trunk. Each pair of edges shares a normal with the centre curve.
function trunk(p: Pen, a: number) {
  const sway = sin(a - 0.58);
  const root = { x: 157, y: -236 };
  const end = { x: 215 + 14 * sway, y: -42 - 8 * cos(a) };
  const tip = { x: 277 + 13 * sway, y: -92 - 21 * sin(a - 0.3) };
  const points: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = Math.min(1, i / 25),
      v = Math.max(0, (i - 25) / 15);
    const x =
      i <= 25
        ? root.x * (1 - u) ** 3 +
          3 * (195 + sway * 8) * u * (1 - u) ** 2 +
          3 * (159 + sway * 28) * u * u * (1 - u) +
          end.x * u ** 3
        : end.x * (1 - v) ** 3 +
          3 * (end.x + 25) * v * (1 - v) ** 2 +
          3 * (tip.x + 9) * v * v * (1 - v) +
          tip.x * v ** 3;
    const y =
      i <= 25
        ? root.y * (1 - u) ** 3 +
          3 * -197 * u * (1 - u) ** 2 +
          3 * (end.y - 21) * u * u * (1 - u) +
          end.y * u ** 3
        : end.y * (1 - v) ** 3 +
          3 * (end.y + 10) * v * (1 - v) ** 2 +
          3 * (tip.y + 29) * v * v * (1 - v) +
          tip.y * v ** 3;
    points.push({ x, y, r: 12 + 25 * (1 - i / 40) ** 2 + Math.max(0, i - 37) * 0.8 });
  }
  const edges = points.map(({ x, y, r }, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(40, i + 1)];
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    return { x, y, r, angle, nx: sin(angle) * r, ny: -cos(angle) * r };
  });
  p.beginPath();
  for (const { x, y, nx, ny } of edges) p.lineTo(x + nx, y + ny);
  for (let i = 40; i >= 0; i--) {
    const { x, y, nx, ny } = edges[i];
    p.lineTo(x - nx, y - ny);
  }
  finish(p, "#896e66", dark, 1.6);
  for (let i = 4; i < 40; i++) {
    const { x, y, r, angle } = edges[i];
    p.save();
    p.translate(x, y);
    p.rotate(angle - Math.PI / 2);
    strand(p, -r + 1, 0, -0.25 * r, 3, 0.75 * r, 1, "#34232c86", 1);
    strand(p, -r + 2, 1.4, -0.32 * r, 4, 0.35 * r, 2, "#f4bb8b60", 0.8);
    if (i % 4 === 0) blossom(p, r * 0.35, 0, Math.max(3, r * 0.27), i % 8 ? pearl : "#ec723b");
    else spot(p, r * 0.35, 0, 1.6, 1.6, "#f2a842");
    p.restore();
  }
  spot(p, tip.x, tip.y, 14.5, 5, "#ad7968", -0.26);
  spot(p, tip.x - 2, tip.y, 7, 2.8, "#38272d", -0.26);
}

function head(p: Pen, a: number) {
  p.save();
  p.translate(78, -234);
  p.rotate(0.034 * sin(a - 0.4));
  p.translate(-78, 234);
  miniature(p, "M126 -171 Q215 -144 268 -198 Q228 -126 129 -158Z", "#e9c491");
  trunk(p, a);
  miniature(
    p,
    "M49 -275 Q71 -309 112 -300 Q146 -315 170 -293 C186 -281 185 -254 192 -236 L199 -202 Q173 -195 157 -170 Q134 -141 115 -151 Q85 -160 72 -185",
    "#957969",
    dark,
    1.7,
  );
  // Lower lip, cheek and a single tapered near tusk.
  miniature(p, "M115 -165 Q135 -139 159 -146 Q167 -150 155 -151 L137 -172", "#5b4442");
  miniature(
    p,
    "M135 -171 C160 -156 208 -120 270 -165 Q229 -106 142 -146 Q133 -151 135 -171Z",
    "#fff1c9",
    brown,
    1.3,
  );
  miniature(
    p,
    "M110 -187 Q142 -194 154 -162 Q143 -164 138 -148 Q120 -151 107 -167",
    "#79594f",
    dark,
    1,
  );
  strand(p, 134, -160, 128, -151, 121, -151, dark, 1.3);
  const blink = Math.max(0.09, 1 - 1.25 * Math.max(0, cos(a * 0.51 + 2.5)) ** 110);
  p.save();
  p.translate(148, -230);
  p.scale(1, blink);
  miniature(p, "M-12 0 Q0 -10 10 0 Q1 9 -12 0Z", "#f3cb96", dark, 2);
  spot(p, 2, 0, 5.4, 5.4, "#21171a");
  spot(p, 3.6, -1, 1.45, 1.45, "#fff5d5");
  p.restore();
  strand(p, 132, -237, 143, -247, 159, -238, dark, 1.8);
  strand(p, 137, -223, 143, -217, 155, -221, "#4e3433", 1.3);
  // Forehead textile and pearl border.
  miniature(
    p,
    "M64 -287 Q91 -320 118 -307 Q167 -321 182 -282 Q187 -260 200 -237 L193 -218 Q176 -251 125 -258 Q98 -265 64 -287Z",
    "#c42639",
    gilt,
    3,
  );
  miniature(p, "M99 -292 Q153 -309 173 -274 L183 -251 Q162 -266 132 -270Z", "#07534f", gilt, 1.5);
  blossom(p, 148, -283, 10, pearl);
  blossom(p, 169, -270, 5.5, gilt);
  for (let i = 0; i < 10; i++) spot(p, 120 + i * 8, -258 + i * i * 0.41, 2.3, 2.3, pearl);
  // The inner fold of the Asian elephant's small rounded ear.
  p.save();
  p.translate(117, -247);
  p.scale(0.99 + 0.085 * sin(a * 2 - 0.27), 1);
  p.rotate(0.033 * sin(a));
  miniature(
    p,
    "M5 9 C31 -37 -42 -66 -75 -33 Q-92 -22 -72 -3 Q-70 18 -48 39 Q-16 66 -6 56 Q6 48 -1 22Z",
    "#ac866f",
    dark,
    1.5,
  );
  miniature(
    p,
    "M-69 -30 Q-20 -54 1 -18 Q-14 -40 -59 -20 Q-57 13 -15 48 Q-78 11 -69 -30",
    "#e5ad788c",
    "",
  );
  p.restore();
  p.restore();
}

function necklace(p: Pen, a: number) {
  for (let i = 0; i < 17; i++) {
    const u = i / 16;
    const x = 25 + 98 * u + 5 * u * sin(a + u * 0.6),
      y = -246 + 132 * u + 31 * sin(u * Math.PI);
    spot(p, x, y, 8.6, 8.7, i % 3 === 0 ? "#91212b" : "#d25e16");
    blossom(p, x, y, 8, i % 3 === 0 ? "#fa5931" : "#ffbe35");
  }
  bell(p, 123 + 5 * sin(a + 0.6), -111, 0.3 * sin(a + 0.4), 1.15);
}

export function procession(p: Pen, t: number): void {
  const phase = t / period - Math.floor(t / period);
  const a = (turn * t) / period;
  const lift = 2.8 * cos(2 * a - 0.42);
  p.save();
  p.lineCap = "round";
  p.lineJoin = "round";
  shadow(p, -57, 0, 253, 13, "#4821198e");
  leg(p, -161, (phase + 0.5) % 1, true, true, lift);
  leg(p, 78, (phase + 0.31) % 1, false, true, lift);
  p.save();
  p.translate(0, lift);
  tail(p, a);
  torso(p);
  p.restore();
  leg(p, -167, phase, true, false, lift);
  leg(p, 79, (phase + 0.81) % 1, false, false, lift);
  p.translate(0, lift);
  saddle(p, a);
  howdah(p, a);
  head(p, a);
  necklace(p, a);
  p.restore();
}
