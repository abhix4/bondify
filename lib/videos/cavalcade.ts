type Pen = CanvasRenderingContext2D;
type Paint = CanvasGradient | string;
type Mount = "horse" | "camel";
type Step = { foot: number; lift: number; bend: number; pitch: number };

const { sin, cos, PI } = Math;
const tau = 2 * PI;
const ink = "#482520";
const shade = "#812b1e";
const ochre = "#b06929";
const vermilion = "#ce3021";
const marigold = "#f99416";
const gold = "#edac37";
const cream = "#ffedb4";
const jade = "#09605b";
const ivory = "#fffae6";
const outlines = new Map<string, Path2D>();

// Only fixed ornament and outlines use this cache. All moving contours are
// traced directly into the current frame so a long call never grows the cache.
function paint(p: Pen, d: string, fill: Paint, stroke: Paint = ink, width = 1.35) {
  if (typeof Path2D === "undefined") return;
  let path = outlines.get(d);
  if (!path) {
    path = new Path2D(d);
    outlines.set(d, path);
  }
  if (fill) {
    p.fillStyle = fill;
    p.fill(path);
  }
  if (stroke) {
    p.lineWidth = width;
    p.strokeStyle = stroke;
    p.stroke(path);
  }
}

function finish(p: Pen, fill: Paint, stroke: Paint = ink, width = 1.3) {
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

function oval(p: Pen, x: number, y: number, rx: number, ry: number, fill: Paint, angle = 0) {
  p.beginPath();
  p.ellipse(x, y, rx, ry, angle, 0, tau);
  finish(p, fill, "");
}

function arc(
  p: Pen,
  x: number,
  y: number,
  a: number,
  b: number,
  endX: number,
  endY: number,
  stroke: Paint,
  width = 1,
) {
  p.beginPath();
  p.moveTo(x, y);
  p.quadraticCurveTo(a, b, endX, endY);
  finish(p, "", stroke, width);
}

function shadow(p: Pen, x: number, w: number, h: number, color: string) {
  p.save();
  p.translate(x, 0);
  p.scale(w, h);
  oval(p, 0, 0, 1, 1, color);
  p.restore();
}

function bloom(p: Pen, x: number, y: number, r: number, color: string) {
  p.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7;
    p.moveTo(x, y);
    p.ellipse(x + r * 0.56 * cos(a), y + r * 0.56 * sin(a), r * 0.5, r * 0.3, a, 0, tau);
  }
  finish(p, color, "");
  oval(p, x, y, r * 0.35, r * 0.35, shade);
  oval(p, x - r * 0.05, y - r * 0.07, r * 0.21, r * 0.21, cream);
}

function tassel(p: Pen, x: number, y: number, angle: number, size: number, color: string) {
  p.save();
  p.translate(x, y);
  p.rotate(angle);
  p.scale(size, size);
  arc(p, 0, 0, 0, 6, 0, 15, shade, 1.8);
  oval(p, 0, 4, 2.7, 3, cream);
  oval(p, 0, 9, 3.5, 3.5, gold);
  paint(p, "M-2 12 Q-3 20 -8 26 Q1 31 8 26 L3 12Z", color, shade, 0.9);
  for (let i = -2; i <= 2; i++) arc(p, i, 13, i, 22, i * 3.6, 29, i % 2 ? "#fff6bb9e" : color, 1.3);
  oval(p, 0, 14, 4.2, 2, gold);
  p.restore();
}

function mirror(p: Pen, x: number, y: number, size: number, color: string) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  paint(p, "M0 -11 L9 0 0 11 -9 0Z", color, cream, 1);
  oval(p, 0, 0, 3.6, 4.5, gold);
  oval(p, -1, -1, 2, 2.4, ivory);
  p.restore();
}

// The ground under the animal recedes exactly one unit per unit travelled.
// The recovery stroke has matching toe velocity at both ends of the stride.
function step(cycle: number, stride: number, height: number, stance = 0.63): Step {
  const u = cycle - Math.floor(cycle);
  const v = Math.max(0, (u - stance) / (1 - stance));
  const span = stride * stance;
  const foot =
    u < stance
      ? span * 0.5 - stride * u
      : -span * 0.5 * cos(PI * v) - stride * (1 - stance) * v * (1 - v) * (1 - 2 * v);
  const bend = sin(PI * v);
  return { foot, bend, lift: height * bend, pitch: 0.32 * sin(tau * v) };
}

function foot(p: Pen, animal: Mount, far: boolean, pose: Step, color: string, skin: Paint) {
  const camel = animal === "camel";
  p.save();
  p.translate(pose.foot, -pose.lift - 15);
  p.rotate(pose.pitch);
  if (camel) {
    paint(p, "M-8 -13 Q-7 -3 -10 4 Q-17 14 -8 15 L24 15 Q34 11 22 5 L10 0 L6 -12", skin);
    paint(p, "M-12 10 Q5 13 15 7 Q23 4 29 12 Q21 17 -10 15Z", far ? "#633d30" : "#884833");
    arc(p, 15, 9, 20, 9, 22, 14, ink, 1.2);
  } else {
    paint(p, "M-8 -14 Q-11 -5 -6 -1 L-9 6 L12 5 Q7 -5 7 -15", skin);
    paint(p, "M-8 3 Q2 0 12 3 L20 13 Q12 17 -12 14Z", far ? "#32252a" : "#534444");
    arc(p, -10, 11, 4, 14, 17, 11, "#cbad83", 1.6);
  }
  arc(p, -9, -13, 0, -10, 9, -13, ink, 9);
  arc(p, -9, -13, 0, -10, 9, -13, color, 7);
  for (let i = -1; i <= 1; i++) oval(p, i * 7, -12, 1.8, 2.5, gold);
  p.restore();
}

function leg(
  p: Pen,
  animal: Mount,
  x: number,
  pose: Step,
  rear: boolean,
  far: boolean,
  lift: number,
  color: string,
) {
  const camel = animal === "camel";
  const root = (camel ? -196 : -176) + lift;
  const limb = camel ? 12 : 10;
  const { bend, foot: xf } = pose;
  const yf = -27 - pose.lift;
  const xk = xf * 0.57 + (rear ? -12 - 5 * bend : 4 + 30 * bend);
  const yk = (camel ? -91 : -82) - pose.lift * 0.78;
  const thigh = xf * 0.32 + (rear ? 18 + 14 * bend : -3);
  const skin = camel ? (far ? "#9e5832" : "#ce864a") : far ? "#b4a29a" : "#fff8e6";
  const deeper = camel ? "#663828" : far ? "#796868" : "#b49883";
  p.save();
  p.translate(x, far ? -4 : 0);
  shadow(p, xf + 3, (camel ? 35 : 28) - bend * 9, 5, "#43241d99");
  const light = skin;
  p.beginPath();
  p.moveTo(rear ? -37 : -27, root);
  p.bezierCurveTo(-35, root + 39, thigh - 31, yk - 35, xk - limb, yk - 6);
  p.quadraticCurveTo(xk - limb - 3, yk, xk - limb + 2, yk + 9);
  p.bezierCurveTo(xk - 7, yk + 16, xf - 5, yf - 14, xf - 8, yf + 2);
  p.lineTo(xf + 7, yf + 2);
  p.bezierCurveTo(xf + 6, yf - 18, xk + 5, yk + 18, xk + limb, yk + 6);
  p.quadraticCurveTo(xk + limb + 3, yk, xk + limb, yk - 6);
  p.bezierCurveTo(thigh + 18, yk - 29, thigh + 30, root + 42, 29, root + 1);
  finish(p, light, ink, 1.35);
  arc(p, xf - 4, yf - 5, (xf + xk) / 2 - 4, (yf + yk) / 2, xk - 5, yk + 7, deeper, 1);
  arc(p, xk - 6, yk - 3, xk, yk + 2, xk + 7, yk - 5, deeper, 1.5);
  foot(p, animal, far, pose, color, skin);
  p.restore();
}

function tail(p: Pen, camel: boolean, phase: number) {
  p.save();
  p.translate(-169, camel ? -211 : -199);
  p.rotate(0.08 * sin(phase));
  if (camel) {
    arc(p, 0, 0, -37, 25, -29, 114, "#622f1b", 8);
    arc(p, 0, 0, -37, 25, -29, 114, "#be7438", 5);
    p.translate(-29, 109);
    p.rotate(0.34 * sin(phase - 0.8));
    paint(p, "M0 -6 C-19 5 -1 30 -14 46 Q13 26 0 -6Z", "#4a2924");
  } else {
    p.transform(1, 0, 0.096 * sin(phase - 0.35), 1, 0, 0);
    paint(
      p,
      "M5 -3 C-83 -3 -34 107 -105 144 Q-68 141 -55 116 L-66 137 Q-20 125 -23 65 Q-27 26 7 28Z",
      ivory,
    );
    for (let i = 0; i < 9; i++) {
      p.beginPath();
      p.moveTo(1, i * 2);
      p.bezierCurveTo(-55, 9 + i, -27 - i * 4, 114, -63 - i * 5, 133 + 7 * sin(phase + i));
      finish(p, "", i % 2 ? "#ad807090" : ivory, 1.1);
    }
  }
  p.restore();
}

function quilt(p: Pen, phase: number, accent: string, camel: boolean) {
  p.save();
  p.translate(-70, camel ? -244 : -220);
  p.transform(1, 0, 0.024 * sin(phase * 2), 1, 0, 0);
  const brocade = vermilion;
  const trim = "#f4b94f";
  paint(p, "M-83 -1 Q-87 42 -106 89 Q-24 128 96 101 L80 0Z", brocade, trim, 4);
  for (let i = -6; i <= 6; i++) {
    const x = i * 15 - 4;
    const y = 110 + i * 0.6 - i * i * 0.42;
    p.save();
    p.translate(x, y);
    paint(p, "M-8 -3 Q-6 8 0 10 Q8 7 8 -3", i % 2 ? jade : accent, gold, 1);
    oval(p, 0, 3, 2.4, 2.4, cream);
    if (i % 2 === 0) tassel(p, 0, 9, 0.19 * sin(phase * 2 + i * 0.12), 0.7, vermilion);
    p.restore();
  }
  paint(p, "M-80 2 L75 3 L84 94 Q-30 116 -94 84Z", accent, gold, 2.6);
  paint(p, "M-70 9 L67 10 L73 86 Q-10 104 -82 78Z", "", cream, 1.1);
  for (let i = -5; i <= 5; i++) {
    const x = -4 + i * 14;
    mirror(p, x, 99 - 0.41 * i * i + 0.75 * i, 0.42, vermilion);
  }
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    paint(p, "M28 84 Q60 87 62 64 Q65 42 49 50 Q36 54 53 66 M54 48 Q34 31 59 24", "", gold, 1.9);
    bloom(p, 51, 61, 8, marigold);
    for (let i = 0; i < 4; i++) {
      oval(p, 33 + i * 6, 77 - i * 2, 3, 6, cream, -0.8 + i * 0.25);
      oval(p, 44 + i * 2, 22 + i * 5, 5, 2.3, gold, i * 0.5);
    }
    p.restore();
  }
  p.save();
  p.translate(-3, 48);
  for (let i = 0; i < 8; i++) {
    paint(p, "M0 1 Q-17 -21 0 -38 Q17 -21 0 1Z", i % 2 ? jade : vermilion, cream, 1);
    oval(p, 0, -24, 2.7, 5.5, gold);
    p.rotate(tau / 8);
  }
  oval(p, 0, 0, 15, 15, gold);
  oval(p, 0, 0, 13, 13, "#a6262b");
  bloom(p, 0, 0, 11, ivory);
  p.restore();
  p.restore();
}

// The groom wears a long safa with a jewelled sarpech. The bearers wear
// shorter folded turbans with the same diagonally wound silk.
function profile(p: Pen, accent: string, phase: number, groom: boolean) {
  const silk = "#ec3833";
  p.save();
  p.translate(-18, -34);
  p.rotate(0.08 * sin(phase));
  p.transform(1, 0, 0.06 * sin(phase - 0.6), 1, 0, 0);
  paint(p, "M-4 0 Q-21 19 -11 46 L-21 60 L-7 55 Q1 48 -2 26 L5 7Z", silk, shade);
  arc(p, -6, 8, -15, 40, -8, 49, gold);
  p.restore();
  paint(p, "M-11 2L-14 -29Q19 -44 18 -24Q20 -3 12 -2L6 -2L6 6Z", "#c47643", "");
  paint(p, "M-19 -38 Q-25 -16 -10 -8 L-7 -19 Q-2 -11 0 -23 L2 -35Z", "#302021", "");
  oval(p, -5, -17, 4.9, 6.4, "#c47643");
  oval(p, -5, -11, 2.5, 2.8, gold);
  paint(p, "M-20 -24 Q-32 -40 -20 -47 Q-13 -56 1 -53 Q21 -52 23 -41 L20 -29 Q1 -34 -20 -24Z", silk);
  paint(
    p,
    "M-24 -31 Q-9 -42 21 -43 L23 -35 Q-4 -31 -19 -24Z",
    groom ? accent : "#c82022",
    gold,
    1.6,
  );
  for (let i = 0; i < 4; i++) {
    arc(
      p,
      -22 + i * 4,
      -38 - i * 3,
      -10,
      -45 - i * 2,
      4 + i * 5,
      -43,
      i % 2 ? "#ffb650" : shade,
      1.2,
    );
  }
  if (groom) {
    p.save();
    p.translate(12, -38);
    p.rotate(0.06 * sin(phase - 0.4));
    paint(
      p,
      "M0 -6 C-8 -15 -24 -26 -19 -40 Q-7 -38 -2 -28 Q-7 -40 2 -43 Q12 -28 0 -6Z",
      ivory,
      "#956128",
    );
    arc(p, -17, -36, -8, -24, 0, -8, gold);
    arc(p, 0, -11, -1, -23, 2, -36, gold);
    mirror(p, 0, -1, 0.95, jade);
    p.restore();
    for (let i = 0; i < 7; i++) oval(p, -18 + i * 4, -29 - i * 0.9, 1.4, 1.4, ivory);
  }
}

function groom(p: Pen, phase: number, accent: string) {
  p.save();
  p.translate(-46, -226);
  p.rotate(0.016 * sin(phase * 2 - 0.9));
  const silk = "#ffe5a3";
  // Boot, stirrup leather and folded churidar.
  arc(p, -22, 7, -7, 48, 22, 106, ink, 5);
  paint(p, "M-11 -7 Q62 0 68 30 Q68 41 35 87 L11 82 L34 39 L-23 30Z", silk);
  paint(p, "M14 78 L34 82 Q46 102 63 91 Q68 107 28 106 L8 98Z", "#963424", gold, 2);
  arc(p, 10, 96, 30, 119, 51, 104, ink, 3);
  arc(p, 12, 96, 30, 116, 51, 104, gold, 1.4);
  for (let j = 0; j < 4; j++)
    arc(p, 19 + j * 3, 74 - j * 6, 34, 83 - j * 7, 40 + j * 3, 77 - j * 6, "#a86439", 1.3);
  paint(
    p,
    "M-15 -87 Q-40 -87 -32 -48 L-25 -21 Q-34 7 -52 28 Q-10 51 24 39 Q46 43 66 35 Q50 15 22 -4 Q15 -20 23 -50 Q26 -73 9 -82Z",
    silk,
    shade,
    1.6,
  );
  paint(p, "M-52 23 Q6 44 62 29 L66 35 Q0 57 -52 28Z", accent, gold, 1.5);
  for (let i = 0; i < 6; i++) {
    bloom(p, -30 + i * 14, 20 + 5 * sin(i * 0.7), 3.7, ochre);
    oval(p, 10, -70 + 8 * i, 2, 2, shade);
  }
  paint(p, "M-27 -23 Q4 -19 21 -29 L22 -15 Q-2 -2 -28 -12Z", vermilion, gold, 1.4);
  p.save();
  p.translate(-15, -74);
  p.rotate(0.058 * sin(phase));
  paint(p, "M-12 0 C-18 47 -51 68 -88 69 L-76 88 Q-18 69 7 1Z", accent, gold, 2);
  arc(p, -8, 4, -18, 54, -78, 76, cream, 1.6);
  for (let i = 0; i < 6; i++) strandFringe(p, -86 + i * 2.2, 72 + i * 3, phase, i);
  p.restore();
  p.save();
  p.translate(-4, -81);
  profile(p, accent, phase, true);
  p.restore();
  arc(p, -10, -79, 14, -32, 20, -71, gold, 4);
  arc(p, -11, -77, 13, -24, 21, -70, cream, 2);
  mirror(p, 11, -48, 0.65, vermilion);
  // Reins meet the brass bit at the muzzle.
  arc(p, 71, -47, 150, 18, 237, 4, ink, 3.2);
  arc(p, 70, -45, 174, 30, 237, 5, "#af5228", 2.8);
  paint(p, "M-25 -72 Q-12 -87 1 -60 L18 -42 L55 -52 L62 -37 Q24 -18 5 -25 Q-15 -40 -25 -72Z", silk);
  paint(p, "M52 -52 L63 -55 L69 -39 L57 -34Z", accent, gold, 1.7);
  paint(p, "M63 -53 Q78 -62 84 -53 L79 -43 L67 -40Z", "#ca7544");
  for (let j = 0; j < 3; j++) arc(p, 73 + 3 * j, -53, 77 + j, -50, 74 + 2 * j, -47, shade);
  p.restore();
}

function strandFringe(p: Pen, x: number, y: number, phase: number, i: number) {
  arc(p, x, y, x - 5, y + 4, x - 13, y + 5 + 3 * sin(phase + i * 0.5), gold, 1.5);
}

function horse(p: Pen, phase: number, accent: string) {
  const coat = "#f6ebd6";
  paint(
    p,
    "M-183 -161 Q-200 -225 -147 -236 C-93 -242 -65 -195 1 -221 Q35 -228 75 -204 Q100 -164 58 -143 Q-6 -104 -114 -134 Q-170 -127 -183 -161Z",
    coat,
    ink,
    1.6,
  );
  arc(p, -170, -204, -160, -226, -132, -224, ivory, 4);
  // The withers rise into a swan neck. Wisps lift along its far side.
  p.save();
  p.translate(48, -202);
  p.rotate(0.033 * sin(phase * 2 - 0.4));
  paint(
    p,
    "M-49 -13 C-5 -55 3 -128 92 -110 Q155 -113 116 -66 C68 -63 82 44 13 57 L-5 39",
    ivory,
    ink,
    1.5,
  );
  for (let i = 0; i < 7; i++) {
    const x = 70 - i * 13;
    const y = -110 + i * i * 2.05;
    p.beginPath();
    p.moveTo(x + 21, y + 1);
    p.bezierCurveTo(x - 19, y - 18, x - 26, y + 30, x - 58, y + 23 + sin(phase + i) * 4);
    p.quadraticCurveTo(x - 34, y + 41, x + 21, y + 1);
    finish(p, i % 2 ? "#fff8e2" : "#eddcc5", "#916853", 0.85);
  }
  // Inward tips of a Marwari horse's ears.
  paint(p, "M78 -101 Q48 -144 67 -153 Q63 -137 93 -115Z", coat);
  paint(p, "M95 -109 Q126 -142 108 -155 Q114 -139 84 -129Z", coat);
  paint(p, "M93 -112 L107 -138 L87 -124Z", "#e6ab99", "");
  paint(
    p,
    "M53 -85 Q64 -123 104 -117 C129 -112 125 -92 141 -70 L173 -35 Q182 -22 163 -13 Q157 -6 147 -10 Q128 -15 116 -36 Q102 -48 88 -44 Q57 -40 54 -64",
    ivory,
  );
  paint(p, "M144 -37 Q160 -56 174 -34 Q183 -21 161 -14 Q148 2 136 -19Z", "#a38379", "#69473d");
  oval(p, 163, -30, 6.4, 3.8, "#372427", -0.6);
  arc(p, 144, -22, 151, -19, 166, -16, ink, 1.8);
  arc(p, 64, -68, 74, -44, 94, -57, "#b87961", 1.5);
  paint(p, "M90 -83 Q98 -94 108 -87 Q102 -75 90 -83Z", "#3b2529", ink, 1.7);
  oval(p, 102, -86, 1.7, 1.7, ivory);
  arc(p, 87, -88, 95, -99, 109, -93, "#966d62", 1.6);
  // Gold-bound bridle, bit, and a swept horsehair aigrette.
  paint(p, "M66 -108 Q97 -127 117 -112 L123 -95 Q86 -105 72 -91Z", accent, gold, 2);
  arc(p, 68, -105, 103, -56, 143, -22, "#8b1e23", 7);
  arc(p, 68, -105, 103, -56, 143, -22, gold, 3);
  arc(p, 128, -30, 139, -37, 153, -56, accent, 11);
  arc(p, 131, -26, 142, -33, 157, -52, gold, 2);
  for (let i = 0; i < 4; i++) oval(p, 72 + i * 12, -102 - sin(i) * 2, 3.2, 3.2, cream);
  oval(p, 139, -20, 8, 8, gold);
  oval(p, 139, -20, 5, 5, ink);
  p.save();
  p.translate(114, -104);
  p.rotate(0.09 * sin(phase - 0.2));
  paint(p, "M-2 0 Q-10 -29 10 -58 Q21 -37 3 -4Z", vermilion, ochre);
  paint(p, "M1 -6 Q7 -35 31 -44 Q25 -16 1 -6Z", marigold, ochre);
  arc(p, 1, -4, 16, -27, 26, -38, cream);
  arc(p, 1, -4, 2, -31, 9, -54, gold);
  mirror(p, 0, 0, 1.3, jade);
  p.restore();
  // Pearl swags and marigolds over the shoulder.
  arc(p, -28, -38, 28, 31, 63, -7, shade, 10);
  arc(p, -28, -38, 28, 31, 63, -7, accent, 7);
  for (let i = 0; i <= 11; i++) {
    const u = i / 11;
    const x = -24 + 89 * u;
    const y = -57 + 33 * u + 17 * sin(PI * u);
    bloom(p, x, y, 7, i % 3 ? marigold : vermilion);
    if (i % 3 === 1) tassel(p, x, y + 14, 0.28 * sin(phase * 2 + u), 0.7, vermilion);
  }
  p.restore();
  quilt(p, phase, accent, false);
  paint(p, "M-139 -240 Q-76 -200 -7 -231 L9 -209 Q-66 -175 -142 -216Z", "#7b2923", gold, 2);
  groom(p, phase, accent);
}

function camelPacks(p: Pen, phase: number, accent: string) {
  p.save();
  p.translate(-69, -262);
  p.rotate(0.02 * sin(phase));
  const rug = "#cc3b21";
  // Carved saddle horns and a rolled dhurrie bound by two woven straps.
  for (const s of [-1, 1]) {
    p.save();
    p.scale(s, 1);
    paint(p, "M51 17 Q78 -16 73 -57 L85 -57 Q91 -32 99 18Z", "#8d4022", ink);
    oval(p, 79, -55, 9, 8, "#f4b94f");
    arc(p, 79, -65, 79, -69, 79, -73, ochre, 4);
    oval(p, 79, -72, 4, 4, gold);
    for (let i = 0; i < 3; i++) arc(p, 72, -43 + i * 7, 79, -40 + i * 7, 87, -44 + i * 7, gold, 2);
    p.restore();
  }
  paint(p, "M-63 -7 Q-80 -23 -61 -38 H50 Q80 -14 51 -3Z", rug);
  paint(p, "M-46 -35 C-69 -38 -57 -75 -36 -73 L37 -73 Q64 -64 51 -38Z", accent, ink);
  for (let i = -2; i <= 2; i++) {
    mirror(p, i * 19, -55, 0.77, vermilion);
    oval(p, i * 19, -67, 1.75, 1.75, gold);
    oval(p, i * 19, -43, 1.75, 1.75, gold);
  }
  for (const x of [-29, 28]) {
    arc(p, x, -74, x - 8, -33, x + 5, -4, ink, 9);
    arc(p, x, -74, x - 8, -33, x + 5, -4, gold, 5);
    arc(p, x, -74, x - 8, -33, x + 5, -4, shade, 1.3);
  }
  paint(p, "M-69 -23 L69 -23 L74 25 Q-12 46 -80 18Z", rug, gold, 2.5);
  for (let j = -4; j <= 4; j++) {
    const x = j * 15;
    mirror(p, x, -7, 0.71, j % 2 ? jade : vermilion);
    bloom(p, x, 15 - j * j * 0.18, 5.6, j % 2 ? gold : cream);
  }
  for (const side of [-1, 1]) {
    p.save();
    p.translate(side * 76, -7);
    p.rotate(0.055 * sin(phase + side));
    const bag = accent;
    arc(p, -21, 17, 2, -37, 24, 19, "#8b4728", 5);
    paint(p, "M-24 11 L23 12 Q35 44 27 77 Q-2 92 -27 77 Q-33 42 -24 11Z", bag, gold, 2.8);
    paint(p, "M-25 11 L25 11 L27 27 L0 45 L-27 27Z", vermilion, gold, 2);
    mirror(p, 0, 25, 1, jade);
    bloom(p, 0, 60, 11, marigold);
    for (const dir of [-1, 1]) {
      for (let j = 0; j < 4; j++) oval(p, dir * 20, 43 + 9 * j, 2.5, 2.5, cream);
      tassel(p, dir * 20, 78, 0.25 * sin(phase * 2 + side), 0.75, marigold);
    }
    p.restore();
  }
  p.restore();
}

function camel(p: Pen, phase: number, accent: string) {
  const coat = "#e6a455";
  paint(
    p,
    "M-187 -174 Q-207 -222 -163 -235 C-131 -241 -131 -281 -69 -285 Q-28 -289 -3 -243 Q19 -232 48 -234 Q103 -231 80 -164 Q66 -142 31 -139 C-75 -110 -171 -122 -187 -174Z",
    coat,
  );
  arc(p, -187, -200, -176, -219, -150, -222, "#ffcb7b", 3);
  // Long S-shaped throat, loose dewlap and raised muzzle.
  p.save();
  p.translate(45, -204);
  p.rotate(0.041 * sin(phase));
  paint(
    p,
    "M-23 -28 C23 -41 41 -20 62 -52 C84 -81 61 -130 110 -155 L123 -121 C100 -113 117 -53 87 -14 Q49 39 9 51 L-14 34",
    "#a95628",
  );
  for (let i = 0; i < 8; i++) {
    arc(p, 88 + i * 1.6, -109 + i * 9, 95, -97 + i * 8, 104 - i, -103 + i * 10, "#82472aa1", 0.9);
  }
  for (let j = 0; j < 7; j++) {
    const y = -129 + j * 11;
    arc(p, 89 - j * 2, y, 78 - j * 2, y - 12, 73 - j * 2, y - 3, "#6c3526", 2);
  }
  paint(p, "M103 -134 Q73 -144 79 -168 Q98 -165 108 -145Z", "#b46430");
  arc(p, 83, -163, 88, -146, 103, -138, shade, 3);
  paint(
    p,
    "M87 -128 Q88 -158 113 -161 L134 -161 C145 -165 166 -149 182 -147 Q208 -150 204 -132 Q209 -119 193 -118 Q183 -103 147 -110 Q130 -111 120 -101 L97 -109",
    "#d88a44",
    ink,
    1.4,
  );
  paint(
    p,
    "M174 -123 Q188 -137 204 -131 L210 -124 Q211 -115 201 -118 L196 -121 Q187 -113 175 -118Z",
    "#79422e",
    ink,
  );
  oval(p, 197, -135, 6, 2, ink, 0.45);
  arc(p, 157, -121, 172, -114, 192, -120, ink, 1.5);
  arc(p, 165, -115, 177, -110, 185, -113, "#f8d69c", 2);
  paint(p, "M122 -142 Q132 -151 143 -141 Q134 -133 122 -142Z", ink);
  oval(p, 136, -142, 1.8, 1.8, cream);
  arc(p, 121, -147, 134, -157, 144, -146, "#764320", 2.1);
  // Cheek rings, a woven noseband and a row of coloured wool pompons.
  arc(p, 112, -158, 123, -118, 174, -120, "#673328", 7);
  arc(p, 112, -158, 123, -118, 174, -120, gold, 3);
  arc(p, 156, -110, 171, -129, 172, -148, accent, 9);
  arc(p, 160, -111, 175, -129, 176, -148, gold, 2);
  mirror(p, 119, -139, 0.8, vermilion);
  for (let i = 0; i < 6; i++) {
    const x = 101 + i * 8,
      y = -159 - 5 * sin(i * 0.66);
    bloom(p, x, y, 7.5, i % 2 ? marigold : vermilion);
  }
  oval(p, 168, -119, 6, 6, gold);
  oval(p, 168, -119, 3.4, 3.4, ink);
  arc(p, 167, -115, 129, 26, -24, -37, shade, 2.5);
  arc(p, 168, -114, 126, 54, -25, -36, "#cc2923", 2);
  tassel(p, 134, -122, 0.2 * sin(phase + 2), 1.1, vermilion);
  for (let j = 0; j < 3; j++) {
    const x = 68 - j * 9,
      y = -71 + j * 18;
    arc(p, x, y, x + 12, y + 31, x + 34, y + 33, jade, 8);
    for (let i = 0; i < 6; i++)
      bloom(p, x + i * 6, y + i * 6.8 + 4 * sin(i * 0.65), 6, (i + j) % 3 ? gold : vermilion);
    tassel(p, x + 31, y + 32, 0.21 * sin(phase * 2 + j), 0.88, j % 2 ? jade : vermilion);
  }
  p.restore();
  quilt(p, phase, accent, true);
  camelPacks(p, phase, accent);
}

function trouser(p: Pen, far: boolean, pose: Step, lift: number) {
  const { foot: x, bend } = pose;
  const ankle = -14 - pose.lift;
  const knee = x * 0.5 + 7 + 22 * bend;
  const y = -59 - pose.lift * 0.76;
  const linen = far ? "#be8044" : "#fff0bd";
  p.save();
  p.translate(0, far ? -3 : 0);
  shadow(p, x, 31 - bend * 7, 5, "#4d231a94");
  p.beginPath();
  p.moveTo(-20, -113 + lift);
  p.bezierCurveTo(-23, -95, knee - 27, y - 15, knee - 19, y);
  p.quadraticCurveTo(knee - 12, y + 8, x - 11, ankle);
  p.lineTo(x + 11, ankle);
  p.bezierCurveTo(x + 9, ankle - 11, knee + 14, y + 12, knee + 18, y + 3);
  p.quadraticCurveTo(knee + 25, y - 19, 18, -112 + lift);
  finish(p, linen);
  arc(p, knee - 9, y - 4, knee + 6, y, knee + 14, y - 9, "#a86430", 1.6);
  arc(p, knee - 12, y + 1, knee + 7, y + 3, x + 10, ankle - 8, "#a86430", 1.3);
  for (let i = 0; i < 3; i++)
    arc(p, x - 9, ankle - 4 * i, x, ankle - 3 * i + 3, x + 10, ankle - 4 * i, ochre, 1.2);
  p.translate(x, ankle);
  p.rotate(pose.pitch);
  paint(p, "M-9 -1 L8 -2 L13 6 L-9 7Z", "#aa5830");
  paint(p, "M-10 1 Q-2 6 9 2 Q22 11 26 1 Q32 12 16 14 H-11Z", far ? shade : "#a12526", ink);
  arc(p, -10, 10, 13, 14, 25, 8, gold, 2);
  p.restore();
}

function bearer(p: Pen, x: number, cycle: number, lift: number, accent: string) {
  const phase = tau * cycle;
  p.save();
  p.translate(x, 0);
  trouser(p, true, step(cycle + 0.5, 112, 22), lift);
  trouser(p, false, step(cycle, 112, 22), lift);
  p.translate(0, lift);
  // The far hand counterbalances the step, the near hand steadies the rail.
  p.save();
  p.translate(-11, -179);
  p.rotate(0.3 + 0.23 * sin(phase));
  paint(p, "M-9 2 Q-18 33 -13 72 L4 72 L9 13Z", "#e3b26b");
  paint(p, "M-12 69 L3 71 Q7 84 1 93 L-6 93 Q-14 88 -12 69Z", "#ad5933");
  p.restore();
  const fabric = "#fff3cb";
  p.save();
  p.transform(1, 0, 0.035 * sin(phase), 1, 6 * sin(phase), 0);
  paint(
    p,
    "M-8 -203 L10 -204 Q36 -183 18 -136 L36 -82 Q-4 -71 -39 -83 L-23 -137 Q-40 -193 -8 -203Z",
    fabric,
  );
  for (let i = -2; i <= 2; i++) {
    arc(p, i * 5, -132, i * 9 - 5, -99, i * 14, -84, "#af602858", 1.4);
    bloom(p, i * 12, -91 + 3 * cos(i), 3.1, ochre);
  }
  arc(p, -38, -83, 0, -72, 35, -82, accent, 3.4);
  paint(p, "M-25 -145 Q-3 -139 22 -149 L19 -133 Q-1 -121 -24 -132Z", accent, gold, 1.3);
  p.save();
  p.translate(-23, -136);
  p.rotate(0.3 + 0.2 * sin(phase));
  paint(p, "M-6 1 L8 2 Q0 20 5 61 L-7 68 Q-13 38 -6 1Z", vermilion, gold);
  arc(p, -1, 3, -7, 42, -2, 62, marigold, 2);
  p.restore();
  p.restore();
  p.save();
  p.translate(2, -203);
  p.rotate(0.05 + 0.025 * cos(phase * 2));
  profile(p, accent, phase, false);
  p.restore();
  // Deliberate split in the shaft leaves the rear half behind the head.
  paint(p, "M-30 -192 L62 -192 L62 -181 L-30 -181Z", "#f4b94f", ink);
  paint(
    p,
    "M-14 -182 Q-2 -188 8 -173 L19 -156 L33 -179 L47 -170 Q32 -131 17 -129 Q5 -130 -22 -165 Q-25 -176 -14 -182Z",
    fabric,
  );
  arc(p, 0, -165, 9, -154, 14, -153, "#c3894c", 1.5);
  arc(p, 8, -135, 23, -135, 27, -150, "#b47735", 1.4);
  paint(p, "M30 -177 L35 -183 L50 -174 L46 -166Z", accent, gold);
  paint(p, "M34 -182 L36 -193 Q44 -200 54 -192 Q54 -183 47 -176Z", "#c67342");
  for (let i = 0; i < 4; i++)
    arc(p, 38 + 4 * i, -193, 41 + 4 * i, -190, 40 + 4 * i, -185, shade, 0.9);
  p.restore();
}

function bride(p: Pen, a: number, accent: string) {
  p.save();
  p.translate(-11, -224);
  p.rotate(0.012 * sin(a));
  const sari = vermilion;
  paint(p, "M-27 7 Q-7 -9 9 6 Q24 9 21 36 Q60 19 78 58 L80 87 L-45 84Z", sari, shade);
  for (let j = 0; j < 5; j++) {
    arc(p, 37 + j * 5, 41, 9 + j * 9, 56, 10 + j * 15, 83, gold, 1.3);
    bloom(p, 26 + j * 9, 55 + 6 * sin(j), 4, marigold);
  }
  paint(p, "M-17 4L-12 -29Q12 -43 16 -24Q19 2 12 1L7 1L7 12Z", "#e59858", "");
  paint(p, "M-21 -12 Q-17 -49 3 -41 Q18 -39 16 -26 Q-4 -24 -5 -9Z", "#2f1b24", "");
  bloom(p, -5, -10, 5, gold);
  oval(p, -5, -2, 3, 4, cream);
  // An odhni with a gold edge and scattered buti.
  paint(
    p,
    "M-46 57 Q-57 -39 -5 -47 Q16 -49 20 -29 Q-15 -37 -14 -4 Q-12 20 -24 50 Q-37 67 -53 67Z",
    sari,
    gold,
    2,
  );
  arc(p, -37, 51, -16, 28, -23, -10, marigold, 2);
  for (let j = 0; j < 6; j++) bloom(p, -35 + (j % 2 ? 3 : -2), -18 + j * 12, 3, cream);
  mirror(p, 4, -31, 0.67, accent);
  arc(p, -9, 3, 5, 33, 14, 9, cream, 2.5);
  mirror(p, 7, 18, 0.61, jade);
  // Bent arms and stacked bangles.
  paint(p, "M-18 13 Q-5 11 -2 35 L32 47 L29 56 Q7 57 -17 49 Q-30 33 -18 13Z", "#d07b43");
  paint(p, "M-19 9 Q-5 7 -1 28 L-22 36 Q-28 22 -19 9Z", accent, gold, 1.5);
  for (let i = 0; i < 6; i++)
    arc(p, 5 + i * 4, 38 + i, 2 + i * 4, 46, 1 + i * 4, 54 + i * 0.4, i % 2 ? gold : vermilion, 3);
  p.restore();
}

function palki(p: Pen, phase: number, t: number, accent: string) {
  p.save();
  p.translate(0, -186);
  p.rotate(0.011 * sin(phase + 0.5));
  const brass = "#f4b94f";
  const velvet = accent;
  // A shadowed silk lining and patterned divan behind the bride.
  paint(p, "M-102 -123 H102 L92 58 H-92Z", "#89432d");
  for (let i = -4; i <= 4; i++) {
    for (let j = 0; j < 6; j++) {
      oval(p, i * 19, -92 + j * 21 + (i % 2) * 9, 1.9, 2.5, "#ffc16177");
    }
  }
  paint(p, "M-90 13 Q-51 -5 0 15 Q52 -2 90 13 L87 34 H-87Z", "#871d3a", gold);
  p.save();
  p.translate(0, 186);
  bride(p, phase, accent);
  p.restore();
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    paint(p, "M85 -118 L101 -118 L101 50 H82Z", "#f4b94f");
    for (let j = 0; j < 5; j++) {
      const y = -97 + 31 * j;
      mirror(p, 93, y, 0.58, accent);
      oval(p, 93, y + 12, 11, 2, gold);
    }
    // Gathered curtains are hooked to the roof and flutter below the tie.
    const brocade = "#ec5134";
    paint(
      p,
      "M16 -120 Q36 -74 70 -38 Q44 -6 43 42 L91 43 Q94 -14 84 -37 Q75 -76 90 -119Z",
      brocade,
      gold,
      2,
    );
    for (let j = 0; j < 4; j++) {
      const c = j % 2 ? "#fc994e" : "#7f122c";
      arc(p, 28 + j * 16, -112, 62 + j * 6, -47, 73 + j * 3, -38, c, 1.6);
      arc(p, 70 + j * 3, -35, 54 + j * 11 + 3 * sin(t * 3), -7, 46 + j * 14, 32, c, 1.7);
    }
    arc(p, 68, -35, 78, -40, 87, -36, gold, 6);
    tassel(p, 69, -35, 0.28 * sin(phase + side), 1.1, accent);
    p.restore();
  }
  // The painted roof ribs spring from a central brass finial.
  paint(
    p,
    "M-132 -113 Q-103 -119 -80 -148 Q-61 -161 0 -185 Q61 -161 80 -148 Q103 -119 132 -113Z",
    velvet,
    brass,
    3,
  );
  for (let i = -4; i <= 4; i++) {
    const x = i * 25;
    arc(p, 0, -180, x * 0.87, -153, x, -114, gold, 1.8);
    if (i !== 4) mirror(p, (i + 0.5) * 22, -130, 0.65, vermilion);
  }
  paint(p, "M-20 -176 Q0 -185 0 -210 Q0 -185 20 -176Z", brass);
  oval(p, 0, -184, 10, 4.7, gold);
  oval(p, 0, -193, 5.2, 5.2, vermilion);
  paint(p, "M-133 -119 Q0 -112 133 -119 L125 -106 Q0 -99 -125 -106Z", brass);
  // Marigold torans and jasmine strands.
  for (let i = 0; i < 37; i++) {
    const x = i * 6.5 - 117;
    const y = -104 + 17 * Math.abs(sin((PI * i) / 12));
    bloom(p, x, y, 5.7, i % 3 ? marigold : "#d03029");
    oval(p, x, y + 7, 2.5, 3.5, cream);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 19; i++) {
      const x = side * (113 + sin((PI * i) / 18) * (9 + 3 * sin(t * 2 + side)));
      bloom(p, x, -102 + 7.8 * i, 6.4, i % 4 ? marigold : cream);
    }
    tassel(p, side * 126, -111, 0.18 * sin(phase + side), 1.15, vermilion);
  }
  paint(p, "M-125 26 Q0 47 125 26 L111 67 Q0 82 -111 67Z", velvet, brass, 3);
  for (let i = -5; i <= 5; i++) {
    const x = i * 20;
    const y = 56 - i * i * 0.26;
    if (i % 2) mirror(p, x, y, 0.93, vermilion);
    else bloom(p, x, y, 7.6, cream);
    if (i % 2) tassel(p, x, y + 14, 0.16 * sin(phase * 2 + i * 0.23), 0.7, vermilion);
  }
  for (let i = -16; i <= 16; i++) {
    bloom(p, i * 7.5, 34 - i * i * 0.034, 6, i % 3 ? "#f09723" : "#ce3234");
  }
  p.restore();
}

function palanquin(p: Pen, distance: number, t: number, accent: string) {
  const cycle = distance / 112;
  const phase = cycle * tau;
  const lift = 2.7 * cos(phase * 2 - 0.7);
  shadow(p, 0, 255, 9, "#43231863");
  p.save();
  p.translate(0, lift);
  paint(p, "M-284 -192 H284 V-181 H-284Z", "#f4b94f");
  for (const side of [-1, 1]) {
    oval(p, 284 * side, -186, 10, 9, gold);
    oval(p, 294 * side, -186, 5, 5, shade);
    tassel(p, 282 * side, -180, 0.2 * sin(phase + side), 1.2, accent);
  }
  palki(p, phase, t, accent);
  p.restore();
  for (const x of [-208, 208]) bearer(p, x, cycle, lift, accent);
}

export function cavalcade(
  p: CanvasRenderingContext2D,
  kind: Mount | "palanquin",
  distance: number,
  t: number,
  accent: string,
): void {
  p.save();
  p.lineCap = "round";
  p.lineJoin = "round";
  if (kind === "palanquin") {
    palanquin(p, distance, t, accent);
  } else {
    const isCamel = kind === "camel";
    const stride = isCamel ? 167 : 146;
    const cycle = distance / stride;
    const phase = cycle * tau;
    const lift = (isCamel ? 3.8 : 3.1) * cos(phase * 2 - 0.4);
    const steps = (offset: number, rear: boolean) =>
      step(
        cycle + offset - (rear ? 0 : isCamel ? 0.09 : 0.23),
        stride,
        isCamel ? 24 : rear ? 27 : 39,
      );
    shadow(p, -46, 227, 12, "#48211767");
    leg(p, kind, -133, steps(0.5, true), true, true, lift, accent);
    leg(p, kind, 50, steps(0.5, false), false, true, lift, accent);
    p.save();
    p.translate(0, lift);
    tail(p, isCamel, phase);
    p.restore();
    leg(p, kind, -143, steps(0, true), true, false, lift, accent);
    leg(p, kind, 60, steps(0, false), false, false, lift, accent);
    p.translate(0, lift);
    if (isCamel) camel(p, phase, accent);
    else horse(p, phase, accent);
  }
  p.restore();
}
