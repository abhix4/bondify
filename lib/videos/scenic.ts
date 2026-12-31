type Pen = CanvasRenderingContext2D;
type Art = HTMLImageElement;
const { sin, cos, PI } = Math;

function veil(p: Pen, stops: [number, string][]) {
  const wash = p.createLinearGradient(0, 0, 0, 1280);
  for (const [y, col] of stops) wash.addColorStop(y / 1280, col);
  p.fillStyle = wash;
  p.fillRect(0, 0, 720, 1280);
}

function dot(p: Pen, x: number, y: number, r: number) {
  p.beginPath();
  p.arc(x, y, r, 0, 2 * PI);
  p.fill();
}

function paint(p: Pen, d: string, fill: string | CanvasGradient | null, outline?: string, w = 1.5) {
  const shape = new Path2D(d);
  if (fill) {
    p.fillStyle = fill;
    p.fill(shape);
  }
  if (outline) {
    p.strokeStyle = outline;
    p.lineWidth = w;
    p.stroke(shape);
  }
}

function floatLamp(p: Pen, x: number, y: number, size: number, t: number) {
  p.save();
  p.translate(x, y + 2 * cos(t * 1.6 + x * 0.01));
  p.scale(size, size);
  // Petal-filled leaf cups, reflected in broken strokes on the backwater.
  for (let i = 0; i < 11; i++) {
    p.fillStyle = i % 2 ? "#ffe394bd" : "#dc952bba";
    const shimmer = sin(t * 3.2 + i * 11);
    p.fillRect(-19 + i + 7 * shimmer, i * 4.3 + 7, 35 - 2 * i - 7 * shimmer, 2.1);
  }
  for (let i = 0; i < 2; i++) {
    const u = (t * 0.47 + i * 0.5) % 1;
    p.beginPath();
    p.ellipse(0, 4, 39 + u * 59, 5 + u * 12, 0, 0, 2 * PI);
    p.strokeStyle = "rgba(255,241,172," + (1 - u) * 0.74 + ")";
    p.lineWidth = 1.8;
    p.stroke();
  }
  p.rotate(0.045 * sin(t * 2.3 + y));
  paint(p, "M-47 -14Q-4 -26 43 -13L21 4Q-28 11 -47 -14Z", "#425834", "#524120");
  paint(p, "M-45 -13L-28 0L-20 -8L12 3L37 -12Q-6 -7 -45 -13", "#748238", "#bf8937");
  for (let i = -5; i <= 5; i++) {
    p.fillStyle = ["#feae1b", "#bd3f17", "#ffd341"][(i + 5) % 3];
    dot(p, i * 6.9, -15 + 2 * cos(i * 3), 5.7);
  }

  paint(p, "M-18 -23H18Q10 -7 0 -10Q-14 -10 -18 -23", "#b04718", "#742412");
  p.translate(0, -21);
  p.rotate(0.15 * sin(t * 6 + y) - 0.12);
  paint(p, "M0 0C-20 -4 2 -21 5 -36Q5 -24 10 -14Q16 -2 0 0", "#ff9e26");
  paint(p, "M0 0Q-12 -7 2 -25Q13 -4 0 0", "#fffcdc");
  p.restore();
}

// Ripples cross the path of the sun on the lake.
function ripples(p: Pen, x: number, y: number, spread: number, t: number) {
  p.save();
  p.fillStyle = "#ffefb4";
  for (let i = 0; i < 68; i++) {
    const f = (i * 0.618) % 1;
    const pulse = sin(i * 8.1 + t * (1.7 + f));
    const u = x + sin(i * 35) * (spread + f * 24) + sin(t * 0.8 + i) * 9;
    const v = y + f * (1280 - y) + 2 * pulse;
    p.globalAlpha = 0.65 * Math.max(0, pulse) ** 3;
    p.beginPath();
    p.ellipse(u, v, 4 + 6 * f, 1.1 + f, 0, 0, 2 * PI);
    p.fill();
  }
  p.restore();
}

function gulls(p: Pen, t: number, y: number, ink: string) {
  p.fillStyle = ink;
  for (let i = 0; i < 4; i++) {
    const x = ((158 + t * 40 + i * 78) % 1080) - 130;
    const v = y + sin(t * 0.6 + i) * 8 + Math.abs(i - 2) * 17;
    const s = 0.65 + 0.15 * i;
    const flap = sin(t * 3 + i * 3) * 10;
    p.save();
    p.translate(x, v);
    p.scale(s, s);
    p.rotate(sin(t + i) * 0.2);
    p.beginPath();
    p.moveTo(-28, -7 - flap);
    p.quadraticCurveTo(-12, -14, 1, -1);
    p.quadraticCurveTo(13, -17, 29, -10 - flap);
    p.quadraticCurveTo(14, -10, 1, 4);
    p.quadraticCurveTo(-13, -9, -28, -7 - flap);
    p.fill();
    p.restore();
  }
}

// The palm rachis curves under its own weight. Blades fan away from the stem
// and catch the evening light on alternating faces.
function frond(p: Pen, t: number, angle: number, scale: number) {
  p.save();
  p.rotate(angle + 0.035 * sin(t * 0.93 + angle * 3));
  p.scale(scale, scale);
  const colors = ["#203e28", "#35532a", "#536732", "#8a8b38", "#687b36"];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 26; i++) {
      const s = i / 26;
      const x = s * 315,
        y = 130 * s * s;
      const len = (1 - s ** 2) ** 0.77 * (103 + 22 * sin(i * 9.2 + side));
      const tip = x + len * (0.38 + 0.38 * s) + 6 * sin(1.7 * t + s);
      const drop = y + len * (side * 0.86 + s * 0.51 + 0.21);
      const shoulder = y + len * (side * 0.57 + s * 0.19);
      const bend = x + len * 0.13;
      p.fillStyle = colors[Math.floor(2.45 + 2.45 * sin(i * 8.79 + angle + side * 1.6))];
      p.beginPath();
      p.moveTo(x, y);
      p.quadraticCurveTo(bend - 3, shoulder, tip, drop);
      p.quadraticCurveTo(bend + 11, shoulder, x + 4, y + 3 * s);
      p.fill();
    }
  }
  p.lineWidth = 3;
  p.strokeStyle = "#868849";
  p.beginPath();
  p.moveTo(0, 0);
  p.quadraticCurveTo(158, 0, 315, 130);
  p.stroke();
  p.restore();
}

function kerala(p: Pen, art: Art, t: number) {
  // Extend a clear wash above the house, leaving the palms at their drawn size.
  p.fillStyle = "#fdf1d0";
  p.fillRect(0, 0, 720, 850);
  const w = 961 + sin(t * 0.23) * 31;
  const x = 346 - w * 0.5 + 17 * sin(t * 0.3);
  p.drawImage(art, x, 1280 - (w * 2) / 3, w, (w * 2) / 3);
  veil(p, [
    [0, "#9fc8ad99"],
    [352, "#fff4d474"],
    [592, "#fff2d5e8"],
    [692, "#fff2d5f7"],
    [808, "#fff1d000"],
    [1160, "#fff0c100"],
    [1280, "#28371e6b"],
  ]);

  ripples(p, 235, 1118, 213, t);
  for (let i = 0; i < 6; i++) {
    const x = 831 - ((54 + i * 383 + t * (21 + (i % 3) * 6)) % 942);
    floatLamp(p, x, 1164 + (i % 3) * 38, 0.58 + (i % 3) * 0.26, t);
  }
  gulls(p, t, 169, "#6e6545");
  for (const side of [1, -1]) {
    p.save();
    p.translate(side === 1 ? -71 : 785, side === 1 ? -59 : -48);
    p.scale(side, 1);
    frond(p, t + side, 0.99, 1.36);
    frond(p, t + side, 0.42, side === 1 ? 0.85 : 0.77);
    frond(p, t + side, -0.14, side === 1 ? 1.19 : 1.05);
    p.restore();
  }
  p.strokeStyle = "#b39252";
  p.lineWidth = 2;
  p.strokeRect(25, 25, 670, 1230);
}

// Cable cars share the same shallow catenary as their guide wheels.
function gondola(p: Pen, x: number, y: number, size: number, t: number, far: boolean) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  const dark = "#112335";
  const enamel = far ? "#2b4451" : "#9d3227";
  const glass = "#ffdc9d";
  p.rotate(0.045 * sin(1.57 * t + (far ? 3 : 0)));
  paint(p, "M-15 -2H14L10 7H3V34H-3V7H-10Z", dark);
  p.fillStyle = "#1e3740";
  for (const u of [-11, 11]) dot(p, u, -3, 4.5);
  paint(p, "M-51 41Q-50 32 -38 31L-23 29L-15 22H18L25 29L43 32Q53 32 53 41Z", dark, "#d7a160");
  paint(p, "M-47 41H47L57 89L50 115Q-2 129 -49 115L-57 89Z", enamel, dark, 3);
  paint(p, "M-41 45H41L50 86Q-2 94 -50 86Z", glass, dark, 3);
  if (!far) {
    // Two travellers turned towards the sunset.
    p.fillStyle = dark;
    dot(p, -11, 66, 8);
    dot(p, 9, 69, 7);
    dot(p, 16, 67, 4);
    paint(p, "M-25 90Q-24 68 -10 71Q0 70 0 81Q4 68 14 74Q22 74 25 90Z", dark);
  }
  paint(p, "M-22 44L-24 88M22 44L24 88M-34 94H36M-47 107Q0 116 47 107", null, dark, 3);
  paint(p, "M-49 96Q0 102 49 96M-45 102Q0 108 45 102", null, "#f4b061", 2);
  p.restore();
}

function cableway(p: Pen, t: number) {
  for (const far of [true, false]) {
    const cableY = far ? 824 : 953;
    const camber = far ? 136 : 217;
    const rise = far ? -80 : 84;
    p.beginPath();
    p.moveTo(0, cableY);
    p.quadraticCurveTo(360, cableY + (camber + rise) / 2, 720, cableY + rise);
    p.strokeStyle = far ? "#283548ab" : "#132b39";
    p.lineWidth = far ? 1.8 : 3.8;
    p.stroke();
    const x = far ? 833 - ((102 + 46 * t) % 920) : ((285 + t * 68) % 950) - 114;
    const u = x / 720;
    gondola(p, x, cableY + rise * u + camber * u * (1 - u), far ? 0.57 : 1.1, t, far);
  }
}

function alpine(p: Pen, art: Art, t: number) {
  const w = 965 + 34 * sin(0.22 * t);
  p.drawImage(art, 360 - w / 2 + 32 * sin(0.29 * t), 767 - w * 0.636, w, w * 1.5);
  veil(p, [
    [0, "#0f2438"],
    [240, "#1c3e55"],
    [470, "#354e70f5"],
    [590, "#5d4b69f0"],
    [662, "#834e68e6"],
    [717, "#d37d77a7"],
    [779, "#ffc08e33"],
    [916, "#37516c55"],
    [1280, "#031d32bf"],
  ]);
  p.save();
  for (let i = 0; i < 61; i++) {
    const x = (i * 521.4) % 720,
      y = (i * i * 29.2) % 540;
    p.globalAlpha = 0.54 * (1 - y / 630);
    p.fillStyle = "#fff3d1";
    dot(p, x, y, i % 8 === 0 ? 1.9 : 1);
  }
  p.restore();
  // A brief meteor crosses the sky between the stars.
  const phase = (t % 9) - 1.75;
  if (phase > 0 && phase < 1.6) {
    const x = 685 - phase * 189,
      y = 22 + phase * 71;
    p.save();
    p.globalAlpha = sin((PI * phase) / 1.6);
    p.strokeStyle = "#ffe9bd";
    p.lineWidth = 1.5;
    p.beginPath();
    p.moveTo(x, y);
    p.lineTo(x + 90, y - 34);
    p.stroke();
    p.fillStyle = "#fff6d4";
    dot(p, x, y, 2);
    p.restore();
  }
  const moonY = 120 + 4 * cos(t * 0.31);
  p.fillStyle = "#ffe6af";
  dot(p, 360, moonY, 32);
  p.lineWidth = 1;
  p.strokeStyle = "#fbe4a980";
  p.beginPath();
  p.arc(360, moonY, 43, 0, 2 * PI);
  p.stroke();
  // An airy layer of valley fog drifts horizontally beneath the snow line.
  for (let j = 0; j < 3; j++) {
    p.save();
    p.translate(150 + j * 174 + 115 * sin(t * 0.33 + j * 2), 854 + j * 75);
    p.scale(1, 0.16);
    paint(p, "M-351 0Q-220-116-95-47Q62-157 213-36L314-49Q232 11 34 10T-351 0", "#eee4d646");
    p.restore();
  }
  cableway(p, t);
}

function lantern(p: Pen, x: number, y: number, s: number, t: number) {
  p.save();
  p.translate(x, 0);
  p.rotate(0.032 * sin(t * 1.12 + x));
  p.translate(0, y);
  p.scale(s, s);

  p.strokeStyle = "#efc06f";
  p.lineWidth = 1.5;
  p.beginPath();
  p.moveTo(0, -520);
  p.lineTo(0, -65);
  p.stroke();
  p.fillStyle = "#ffc771";
  for (let v = 82; v < 455; v += 28) dot(p, 0, -v, 2.6);
  dot(p, 0, -65, 5);
  dot(p, 0, 63, 5);
  p.fillStyle = "#ffc460";
  p.beginPath();
  p.moveTo(-29, -24);
  p.lineTo(29, -24);
  p.lineTo(20, 36);
  p.lineTo(-20, 36);
  p.closePath();
  p.fill();
  p.stroke();

  p.fillStyle = "#662831";
  p.strokeStyle = "#ffcd71";
  for (const side of [-1, 1]) {
    p.save();
    p.scale(1, side);
    p.beginPath();
    p.moveTo(-31, -24);
    p.bezierCurveTo(-31, -49, -6, -46, 0, -64);
    p.bezierCurveTo(6, -46, 31, -49, 31, -24);
    p.closePath();
    p.fill();
    p.stroke();
    p.save();
    p.fillStyle = "#ffd672";
    for (let i = -2; i < 3; i++) dot(p, i * 9, -32, 2);
    p.restore();
    p.restore();
  }
  p.strokeStyle = "#874825";
  p.beginPath();
  p.moveTo(-12, -24);
  p.lineTo(-8, 24);
  p.moveTo(12, -24);
  p.lineTo(8, 24);
  p.stroke();
  p.restore();
}

// An evening cruise under a scalloped silk canopy. The boat and the
// oarsman's reflection share the pitch of the hull, the wake does not.
function launch(p: Pen, t: number, x: number, y: number) {
  const ink = "#341423";
  const copper = "#be6132";
  const gold = "#ffc972";
  const rocking = 0.018 * sin(t * 1.68);
  const stroke = sin(t * 2.25);
  p.save();
  p.translate(x, y + 2 * cos(t * 1.68));
  for (let i = 0; i < 5; i++) {
    const w = (t * 0.46 + 0.2 * i) % 1;
    p.save();
    p.globalAlpha = (1 - w) * 0.8;
    p.translate(-119 - 92 * w, -3 + w * 21);
    paint(p, "M-50 0Q13 -8 74 0Q30 -5 -50 0", "#ffdb8a");
    p.restore();
  }
  // The lake breaks up the dark silhouette and its ribbons of reflected gold.
  for (let i = 0; i < 21; i++) {
    p.fillStyle = i % 3 ? "#4a162279" : "#8329208c";
    const l = sin(t * 1.95 + i * 1.2) * 11;
    const a = 130 - i * 1.6;
    p.fillRect(l - a, 1 + i * 3.4, a * 2, i % 2 ? 3 : 1.8);
    p.fillStyle = "#ffd78fb5";
    p.fillRect(l + 19, 1 + i * 3.4, 37 - i, 1.6);
    p.fillRect(l + 130, 5 + i * 4.1, 14 - i * 0.6, 2.2);
  }
  p.rotate(rocking);
  // The deckhand leans into the stroke.
  p.save();
  p.translate(-103, -25);
  p.rotate(stroke * 0.18);
  paint(p, "M-13 2Q-14 -23 -6 -39Q-3 -51 6 -41L14 1Z", ink);
  p.fillStyle = ink;
  dot(p, 2, -50, 9);
  paint(p, "M-8 -49Q-7 -65 10 -56L13 -54Z", copper, ink);
  const arm = -12 - 11 * stroke;
  paint(p, `M2 -38Q-4 -25 ${arm} -20`, null, ink, 6);
  p.translate(arm, -20);
  p.rotate(0.54 * stroke + 0.13);
  paint(p, "M-1 -22V35Q-9 41 -7 56H6Q8 41 2 35V-22Z", ink, "#69252c");
  p.restore();
  const drape = "#ed9d41";
  paint(p, "M-57 -18V-84H96V-18Z", drape, ink, 4);
  for (const k of [-52, 0, 52]) {
    p.save();
    p.translate(k + 21, -80);
    paint(p, "M-24 0Q-9 26 -19 54H-24V0H24V54H19Q10 26 24 0", "#742527", ink);
    paint(p, "M-21 0Q0 24 21 0", null, ink, 2);
    p.fillStyle = "#fff2aa";
    for (let i = 0; i < 7; i++) dot(p, i * 6 - 18, 12 - (i - 3) ** 2, 2.1);
    p.restore();
  }
  paint(
    p,
    "M-69 -84Q-43 -97 -38 -113Q0 -114 18 -135Q41 -114 78 -113Q86 -94 108 -84Z",
    "#6f1e24",
    ink,
    4,
  );
  paint(
    p,
    "M-66 -86H105M-36 -112H77M-21 -85L-15 -111M57 -85L51 -111M18 -112V-143",
    null,
    copper,
    2.8,
  );
  p.fillStyle = gold;
  dot(p, 18, -143, 4);
  paint(
    p,
    "M-160 -50Q-93 -9 113 -31Q149 -32 164 -66Q169 -30 115 0Q29 9 -123 -2Z",
    ink,
    "#733529",
    2,
  );
  paint(p, "M-153 -43Q-77 -8 119 -26Q144 -29 159 -49M-115 -9Q-6 2 114 -9", null, gold, 2);
  for (const u of [-57, 96, 139]) {
    const v = u === 139 ? -60 : -36;

    p.fillStyle = "#fff1b4";
    dot(p, u, v, 4.8);
  }
  p.restore();
}

function lake(p: Pen, art: Art, t: number) {
  const w = 873 + sin(0.23 * t) * 19;
  const x = 361 - w * 0.548 + 17 * sin(0.33 * t);
  const y = 762 - w * 0.647;
  p.drawImage(art, x, y, w, w * 1.5);
  veil(p, [
    [0, "#230f2a"],
    [315, "#542043"],
    [506, "#722440e6"],
    [598, "#822e47ec"],
    [661, "#a63c49d4"],
    [726, "#d9614345"],
    [767, "#f9976700"],
    [1060, "#c4463400"],
    [1280, "#360d3281"],
  ]);
  p.save();

  p.fillStyle = "#ffdb9a";
  for (let i = 0; i < 24; i++) {
    const u = (i * 123.4 + 9 * sin(t * 0.7 + i)) % 720;
    const v = 370 - ((i * 213 + t * (6 + (i % 9))) % 370);
    p.globalAlpha = (0.37 + 0.17 * sin(t * 1.3 + i)) * sin((PI * v) / 370);
    dot(p, u, v, i % 7 === 0 ? 1.9 : 1);
  }
  p.restore();

  ripples(p, x + w * 0.55, y + w * 0.91, 41, t);
  launch(p, t, ((450 + t * 53) % 1220) - 235, 1066 + 14 * sin(t * 0.45));
  for (const side of [1, -1]) {
    lantern(p, 360 + side * 307, 242 + side * 13, 0.86, t);
    lantern(p, 360 + side * 210, 97 - side * 24, 0.58, t);
  }
}

function biplane(p: Pen, t: number) {
  const x = ((277 + t * 114) % 1325) - 130;
  const height = (a: number) => 108 + 20 * sin(a / 123);
  const blue = "#134858";
  const red = "#c23916";
  p.save();
  p.translate(x, height(x));
  // A streamer is stitched to the tail. Its ripples travel toward the free end.
  const ribbon = (u: number) => 10 * sin(0.045 * u + t * 3) + height(x + u) - height(x);
  p.beginPath();
  p.moveTo(-63, -5);
  for (let a = -98; a >= -270; a -= 4) p.lineTo(a, ribbon(a) - 17);
  p.lineTo(-240, ribbon(-240));
  for (let a = -270; a <= -98; a += 4) p.lineTo(a, ribbon(a) + 17);
  p.closePath();
  p.fillStyle = "#ffefbe";
  p.fill();
  p.strokeStyle = red;
  p.lineWidth = 2.3;
  p.stroke();
  for (let i = 0; i < 4; i++) {
    p.save();
    const u = -118 - i * 35;
    p.translate(u, ribbon(u));
    p.rotate(0.3 * cos(u * 0.045 + t * 3));
    paint(p, "M0 10C-24 -5 -6 -15 0 -6C5 -15 24 -5 0 10", red);
    p.restore();
  }
  p.rotate(0.16 * cos(x / 123));
  paint(p, "M-27 -34H36L44 -22H-23Z M-9 -22L-6 14H-2L-5 -22M28 -22L19 11H22L32 -22", blue);
  paint(p, "M-61 -3L-68 -29Q-54 -33 -43 -10L29 -8Q56 -8 56 5Q52 25 -3 15Z", red, blue, 2.5);
  paint(p, "M-63 -19L-50 -12L-55 -20Z M-50 -6L51 0L41 6Z", creamPrint);
  paint(p, "M-3 5H35L-11 30H-46Z", blue);
  paint(p, "M-12 11L-19 15H11L18 11Z", "#eb9536");
  p.fillStyle = blue;
  dot(p, 33, 24, 7);
  dot(p, 60, 4, 6);
  p.beginPath();
  p.ellipse(62, 4, 4, 10 + 19 * Math.abs(cos(t * 15)), 0.1, 0, 2 * PI);
  p.fill();
  p.restore();
}

const creamPrint = "#fff0c0";

function coast(p: Pen, art: Art, t: number) {
  const w = 773 + 15 * sin(0.41 * t);
  const x = 351 - w * 0.5 + 7 * sin(t * 0.5);
  const y = 1280 - w * 1.5;
  p.drawImage(art, x, y, w, w * 1.5);
  // Extend only the printed rays. The car stays at its original proportions.
  const sky = 245;
  p.drawImage(art, 0, 0, 1000, sky, x, 0, w, y + (sky * w) / 1000);
  veil(p, [
    [0, "#fdab28ca"],
    [160, "#ffce5770"],
    [294, "#ffdd7899"],
    [595, "#ffda770d"],
    [872, "#ffda7700"],
  ]);
  biplane(p, t);
  p.strokeStyle = "#fff1c8";
  p.lineWidth = 15;
  p.strokeRect(5, 5, 710, 1270);
  p.strokeStyle = "#174b4d";
  p.lineWidth = 3;
  p.strokeRect(15, 15, 690, 1250);
  p.strokeStyle = "#fff1c8";
  p.lineWidth = 2;
  p.strokeRect(23, 23, 674, 1234);
}

export function scenic(p: Pen, art: Art, id: string, t: number): void {
  p.save();
  if (id === "home") kerala(p, art, t);
  else if (id === "mountain") alpine(p, art, t);
  else if (id === "sunset") lake(p, art, t);
  else coast(p, art, t);
  p.restore();
}
