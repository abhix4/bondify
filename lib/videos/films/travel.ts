import type { Film } from "./stage";

type Pen = CanvasRenderingContext2D;
type Shot = Parameters<Film>[0];
type Paint = string | CanvasGradient;
const { PI, sin, cos } = Math;
const tau = 2 * PI;
const cream = "#fff1cc";

function ramp(v: number) {
  const n = Math.max(0, Math.min(1, v));
  return n * n * (3 - 2 * n);
}

function change(s: Shot) {
  return Math.max(s.exit, s.kind === "cover" ? 0 : 1 - s.enter);
}

function wash(p: Pen, from: number, to: number, ...colours: string[]) {
  const g = p.createLinearGradient(0, from, 0, to);
  colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
  return g;
}

function box(p: Pen, x: number, y: number, w: number, h: number, fill: Paint) {
  p.fillStyle = fill;
  p.fillRect(x, y, w, h);
}

function stroke(p: Pen, colour: Paint, width: number) {
  p.strokeStyle = colour;
  p.lineWidth = width;
  p.stroke();
}

function disc(p: Pen, x: number, y: number, r: number, fill: Paint, h = r, angle = 0) {
  p.beginPath();
  p.ellipse(x, y, r, h, angle, 0, tau);
  p.fillStyle = fill;
  p.fill();
}

function path(p: Pen, d: string, fill: Paint | null, outline?: Paint, width = 2) {
  const shape = new Path2D(d);
  if (fill) {
    p.fillStyle = fill;
    p.fill(shape);
  }
  if (outline) {
    p.strokeStyle = outline;
    p.lineWidth = width;
    p.stroke(shape);
  }
}

function scene(s: Shot, x: number, y: number, w: number, h: number, focus = 0.5) {
  if (s.kind === "event") s.venue(x, y, w, h, focus, 1);
  else s.picture(x, y, w, h, focus, 0.65);
}

// The five panoramas have the same straight kerb. Neighbouring locations
// share a gatepost so we can track the riders through a cut in either direction.
const seafrontWidth = 1680;
const seafrontTop = 335;
const kerb = 1184;

function goanPromenade(s: Shot, page: number, x: number) {
  const { p, t, timing } = s;
  const event = timing.paintingAt(page);
  const setting = timing.venueAt(page);
  s.venue(x, seafrontTop, seafrontWidth + 1, 1280 - seafrontTop, 0.5, 0.9, page);
  p.save();
  p.translate(x, seafrontTop);
  if (!event && setting && setting !== "destination") {
    // The editor's alternate venues can have architecture all the way up
    // to the top edge. Give the event address the same clear sky.
    box(
      p,
      0,
      0,
      seafrontWidth + 1,
      472,
      wash(p, 0, 472, "#fff6dd", "#fff6dd", "#fff6dd", "#ffefdcf5", "#ffefdc00"),
    );
  } else if (event === "sangeet") {
    // Follow the two painted strings of lanterns on each side of the stage.
    for (const side of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const bulb = 9 + 1.5 * sin(t * 2 + j + side);
        disc(
          p,
          840 + side * (270 + 45 * j),
          554 + 68 * sin((PI * j) / 6),
          bulb,
          "#ffe4a7",
          bulb * 1.24,
        );
        disc(p, 840 + side * (309 + 39 * j), 528 + 35 * sin((PI * j) / 6), bulb * 0.76, "#fff4c1");
      }
    }
  } else if (event === "wedding") {
    for (let i = 0; i < 28; i++) {
      const wave = 1.9 * t + 4.4 * i;
      disc(
        p,
        1184 + 37 * sin(wave * 0.4) + 14 * sin(wave),
        654 + 3.6 * i,
        6 + 5 * cos(wave),
        "#fffbc2cc",
        1.05,
      );
    }
  }
  p.restore();
}

function tiledGate(s: Shot, x: number, page: number) {
  const { p } = s;
  // Feather the change of sky directly above the lantern.
  const sky = p.createLinearGradient(x - 134, 0, x + 134, 0);
  sky.addColorStop(0, "#ffefdc00");
  sky.addColorStop(0.5, "#ffefdc");
  sky.addColorStop(1, "#ffefdc00");
  box(p, x - 134, seafrontTop, 268, 420, sky);
  disc(p, x, 1194, 109, "#86472341", 8);
  s.layer("goaPillar", x, 894, 400, 0, page % 2 === 0);
}

function waterfront(s: Shot, road: number) {
  const { p, u, index, kind } = s;
  const w = seafrontWidth;
  // Ease out of Fontainhas, linger by each venue, then come to rest with
  // the lighthouse between the houses in the centre of the last frame.
  const x =
    kind === "cover"
      ? -120 - (w - 480) * u * (0.25 + 0.75 * u)
      : kind === "closing"
        ? 360 - (w / 2) * u * (2 - u)
        : 360 - w * (u + (0.15 * sin(tau * u)) / tau);
  if (x > 0) goanPromenade(s, index - 1, x - w);
  goanPromenade(s, index, x);
  if (x + w < 720) goanPromenade(s, index + 1, x + w);
  // Continue the foreground cobbles at constant speed, independent of
  // the length of each event.
  p.save();
  p.beginPath();
  p.rect(0, kerb, 720, 1280 - kerb);
  p.clip();
  const left = -(road % w);
  s.picture(left, seafrontTop, w + 1, 1280 - seafrontTop);
  if (left + w < 720) s.picture(left + w, seafrontTop, w + 1, 1280 - seafrontTop);
  p.restore();
  box(p, 0, kerb, 720, 23, wash(p, kerb, kerb + 23, "#98552957", "#aa692300"));
  if (index > 0 && x > -200) tiledGate(s, x, index);
  if (kind !== "closing" && x + w < 920) tiledGate(s, x + w, index + 1);
  box(p, 0, 0, 720, seafrontTop, "#fff6dd");
  box(
    p,
    0,
    seafrontTop,
    720,
    315,
    wash(p, seafrontTop, 650, "#fff6dd", "#fff6ddd9", "#fbf6e18c", "#fbf6e100"),
  );
}

// Wheel centres are measured in the original 1536 x 1024 painting. Finish
// the bottom of the tyres, then turn the tread and hub lights in road units.
function honeymoonRide(s: Shot, road: number) {
  const { p, t, kind, u } = s;
  const away = kind === "closing" ? ramp((u - 0.32) / 0.65) : 0;
  const size = 440 + 146 * (1 - ramp((t - 4.2) / 4)) + 18 * sin(0.97 * t);
  const x =
    366 + 105 * sin((t - 3.52) * 0.68) * ramp(t / 6) - 58 * (1 - ramp(t / 2.3)) + 845 * away;
  const scale = size / 1536;
  const distance = road + x;
  // Keep the wheel phase independent of the camera zoom.
  const rotation = distance / 42;
  const ground = 1227 + 1.1 * sin(distance * 0.036) + 0.7 * sin(distance * 0.083);
  p.save();
  p.translate(x, ground);
  p.scale(scale, scale);
  p.translate(-768, -1041);
  disc(p, 806, 1041, 745, "#6d30152e", 44);
  disc(p, 800, 1041, 621, "#632a1e49", 25);
  for (const hub of [303, 1297]) {
    disc(p, hub, 1041, 151, "#35151ba1", 13);
    disc(p, hub, 903, 138, "#352c2a");
    disc(p, hub, 903, 120, "#f7e1b8");
  }
  s.layer("goaRiders", 768, 512, 1536);
  for (const hub of [303, 1297]) {
    p.save();
    p.translate(hub, 903);
    p.beginPath();
    p.rect(-140, hub === 303 ? 34 : 0, 280, 140);
    p.clip();
    p.rotate(rotation);
    for (let i = 0; i < 24; i++) {
      p.rotate(tau / 24);
      p.beginPath();
      p.moveTo(0, 125);
      p.lineTo(5, 136);
      stroke(p, "#fbeacd66", 2.5);
      if (i % 4 === 0) disc(p, 0, 68, 5, "#fff7d7c7", 4);
    }
    p.restore();
  }
  p.restore();
}

function coastalBreeze(s: Shot) {
  const { p, t } = s;
  // Overhanging flowers and the fronds drift on a nearer plane.
  s.layer("goaCanopy", 360 + 9 * sin(0.62 * t), 142 + 5 * cos(t), 820, 0.014 * sin(1.07 * t));
  // A small flock glides across the open strip of sky below the invitation.
  for (let i = 0; i < 3; i++) {
    const wing = 7 + i * 2;
    const x = 842 - ((t * 104) % 1280) - i * 52;
    const y = 687 + 21 * cos(i * 4 + t * 1.6);
    const lift = 4 + 5 * sin(6 * t + i);
    p.beginPath();
    p.moveTo(x - wing, y - lift);
    p.quadraticCurveTo(x - 3, y - 3, x, y + 1);
    p.quadraticCurveTo(x + 3, y - 4, x + wing, y - lift);
    stroke(p, "#344a47aa", 1.9);
  }
  for (let i = 0; i < 22; i++) {
    const u = (i * 0.617 + t * (0.11 + (i % 3) * 0.013)) % 1;
    const x = 764 - 810 * u;
    const y = 652 + ((i * 149) % 610) + 31 * sin(10 * u + i);
    const turn = i + 3 * t;
    disc(
      p,
      x,
      y,
      3.8 + 2.1 * sin(i * 2),
      i % 2 ? "#de345aab" : "#ef647d99",
      2.1 + 1.5 * cos(turn),
      turn,
    );
  }
}

const goa: Film = (s) => {
  const { p, kind } = s;
  const road = 318 * (s.t - (kind === "closing" ? (s.local * s.u) / 2 : 0));
  waterfront(s, road);
  coastalBreeze(s);
  honeymoonRide(s, road);
  p.save();
  p.globalAlpha *= 1 - s.exit;
  s.text(360, 357, 1, {
    layout: kind === "cover" ? "script" : "press",
    face: kind === "cover" || kind === "closing" ? "calligraphy" : "soft",
    ink: "#0d504e",
    gold: "#b94732",
  });
  p.restore();
};

function express(p: Pen, x: number, y: number, t: number) {
  p.save();
  p.translate(x, y);
  for (let i = 0; i < 12; i++) {
    const f = (i * 0.08333 + t * 0.63) % 1;
    disc(
      p,
      99 - 230 * f,
      -112 - 85 * f + 9 * cos(21 * f),
      10 + 26 * f,
      "rgba(255,240,204," + 0.66 * (1 - f) + ")",
      9 + 14 * f,
    );
  }
  const metal = wash(p, -86, -25, "#9f482d", "#ffe396", "#ba773c", "#77432d");
  for (const shift of [-401, -235]) {
    box(p, shift, -75, 156, 54, "#194846");
    box(p, shift - 4, -83, 164, 9, "#521738");
    box(p, shift, -31, 156, 5, "#f8b360");
    for (let i = 0; i < 5; i++) {
      const a = shift + 9 + i * 29;
      box(p, a, -68, 22, 31, "#ffda7f");
      disc(p, a + 11, -52, 6, "#6b2b30");
      disc(p, a + 11, -41, 10, "#6b2b30", 6);
      path(p, `M${a} -68l6 3l-6 19`, "#bf3935");
    }
  }
  box(p, -65, -92, 80, 71, "#923633");
  box(p, -73, -100, 97, 10, metal);
  box(p, -49, -81, 45, 37, "#ffd681");
  box(p, -29, -81, 5, 37, "#6d2825");
  box(p, 89, -102, 22, 47, "#38222c");
  path(p, "M77 -111H124L110 -89H90Z", metal);
  box(p, 11, -73, 116, 49, metal);
  for (let i = 0; i < 3; i++) box(p, 32 + 33 * i, -72, 7, 48, "#733424");
  path(p, "M125 -31L165 -2H92V-31Z", "#b04d33", cream);
  box(p, -404, -26, 536, 9, "#59302b");
  for (const a of [-380, -271, -210, -107, -38, 32, 95]) {
    const r = a >= -38 ? 22 : 14;
    disc(p, a, -r, r, "#261d28");
    stroke(p, "#ffcf7a", 3);
    for (let k = 0; k < 7; k++) {
      const angle = x / r + (tau * k) / 7;
      disc(
        p,
        a + r * 0.48 * cos(angle),
        -r + r * 0.48 * sin(angle),
        r * 0.49,
        "#b36c46",
        1.6,
        angle,
      );
    }
    disc(p, a, -r, 5, cream);
  }
  box(p, -38 + 8 * cos(x / 22), -24 + 8 * sin(x / 22), 133, 5, "#ffc576");
  disc(p, 131, -57, 9, cream);
  p.restore();
}

// Awadh. A foil train ticket slides from an Art Deco brass gate. The
// perforations and scenic stub turn over together when a new stop is called.
const awadh: Film = (s) => {
  const { p, kind, u, t, enter, local } = s;
  const cover = kind === "cover";
  const closing = kind === "closing" || kind === "photo";
  const wine = "#431633";
  const metal = "#f6ce86";
  box(p, 0, 0, 720, 1280, "#231024");
  for (let i = 0; i < 64; i++) {
    const a = (i * tau) / 64;
    p.beginPath();
    p.moveTo(360, 640);
    p.lineTo(360 + 840 * cos(a), 640 + 840 * sin(a));
    stroke(p, "#a5694670", 2);
  }
  p.save();
  p.translate(360, 640 + (cover ? -550 * (1 - enter) : 0));
  p.rotate((cover ? 0.12 * (1 - enter) : 0) + 0.008 * sin(t * 0.77));
  p.translate(-360, -640);
  box(p, 40, 45, 640, 1190, wash(p, 45, 1235, "#752946", wine, "#381329"));
  const perforation = cover || closing ? 528 : 746;
  const top = cover || closing ? 76 : 784;
  const h = cover || closing ? 415 : 413;
  p.save();
  p.beginPath();
  p.roundRect(75, top, 570, h, [123, 123, 8, 8]);
  p.clip();
  scene(s, 75, top, 570, h, 0.1 + 0.8 * u);
  if (cover) {
    const v = ramp((local + 1) / 8.3);
    // The motor rolls across the viaduct while the train overtakes below it.
    const deck = top + h - 107;
    box(p, 75, deck - 5, 570, 17, wash(p, deck - 5, deck + 12, "#ffe19f", "#8e5033", "#522535"));
    box(p, 75, deck + 12, 570, 95, "#39212c");
    for (let i = 0; i < 6; i++) {
      const a = 96 + 110 * i;
      p.save();
      p.translate(a, deck + 13);
      path(
        p,
        "M-47 92V51C-47 -7 47 -7 47 51V92Z",
        wash(p, 0, 96, "#e6a568", "#c97848", "#7c3a39"),
        "#ffdd8f",
        2.4,
      );
      for (let j = -1; j <= 1; j++) box(p, j * 25 - 7, 45, 14, 36, "#783231");
      p.restore();
    }
    s.actor(77 + 553 * v, deck, 0.5, v * 989);
  }
  p.restore();
  p.beginPath();
  p.roundRect(75, top, 570, h, [123, 123, 8, 8]);
  stroke(p, metal, 4);
  for (const side of [1, -1]) {
    p.save();
    p.translate(side === 1 ? 0 : 720, 0);
    p.scale(side, 1);
    for (let i = 0; i < 5; i++) {
      const offset = 51 + 5 * i;
      p.beginPath();
      p.moveTo(360, offset);
      p.lineTo(218 - i * 8, offset);
      p.quadraticCurveTo(offset, offset, offset, 228 - i * 5);
      p.lineTo(offset, 1220);
      p.lineTo(360, 1220);
      stroke(p, i % 2 === 0 ? metal : "#a15a44", 1.5);
    }
    disc(p, 39, perforation, 34, "#231024");
    p.restore();
  }
  for (let i = 0; i < 32; i++) disc(p, 91 + i * 17.4, perforation, 3.6, "#e9ae64");
  const centre = cover || closing ? 861 : 403;
  // The fan opens outward as the ticket settles.
  p.save();
  p.translate(360, centre - 264);
  for (let i = -10; i <= 10; i++) {
    p.save();
    p.rotate(i * 0.14 * enter);
    box(p, -1.1, -51, 2.2, 51, metal);
    if (i % 2 === 0) disc(p, 0, -49, 3.3, metal);
    p.restore();
  }
  disc(p, 0, 0, 8, metal);
  p.restore();
  s.text(360, centre, 1.02, { face: "highContrast", layout: "stack", ink: "#fff1d3", gold: metal });
  const base = centre + 277;
  for (let i = 0; i < 3; i++) box(p, 214 - i * 21, base + i * 8, 292 + i * 42, 2, metal);
  if (closing) {
    // The conductor's punched star on the scenic stub.
    p.save();
    p.translate(569, 413);
    p.scale(enter, enter);
    disc(p, 0, 0, 44, wine);
    stroke(p, metal, 4);
    path(p, "M0 -35L9 -9L33 0L9 9L0 35L-9 9L-33 0L-9 -9Z", metal);
    p.restore();
  }
  p.save();
  p.beginPath();
  p.rect(75, top, 570, h);
  p.clip();
  const along = ramp((u - 0.27) / 0.69);
  const trainX = -101 + 1309 * (cover ? along : u);
  if (!cover || along > 0.018) express(p, trainX, top + h - 3, t);
  p.restore();
  p.restore();
  const gate = change(s);
  if (gate)
    for (const side of [-1, 1]) {
      p.save();
      p.translate(360 + side * 365 * (1 - gate), 0);
      p.scale(side, 1);
      box(p, -2, 0, 369, 1280, "#30142b");
      for (let i = 0; i < 9; i++) {
        p.beginPath();
        p.moveTo(i * 7, 0);
        p.lineTo(68 + i * 19, 640);
        p.lineTo(i * 7, 1280);
        stroke(p, "#c88c50", 2.1);
      }
      p.restore();
    }
};

// Chettinad. The flower seller's painted fascia, the open street and the
// baskets at the counter form three different layers of the shopfront.
function genda(p: Pen, x: number, y: number, r: number, colour: string) {
  disc(p, x, y + r * 0.2, r, "#79261b");
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9 + x * 0.11;
    disc(p, x + 0.68 * r * cos(a), y + 0.68 * r * sin(a), r * 0.43, colour);
  }
  disc(p, x, y, 0.65 * r, colour);
  disc(p, x, y, 0.42 * r, "#d25423");
  disc(p, x - r * 0.12, y - r * 0.12, 0.27 * r, "#ffd771");
}

function basket(p: Pen, x: number, y: number, size: number, colour: string) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  path(
    p,
    "M-133 -91Q-117 4 0 2Q119 2 133 -91Z",
    wash(p, -91, 0, "#ffd183", "#ba6436", "#76442d"),
    "#552617",
    3.5,
  );
  for (let i = -5; i <= 5; i++) {
    p.beginPath();
    p.moveTo(i * 23, -81);
    p.lineTo(i * 12, -6 - i * i * 0.3);
    stroke(p, "#ffbc5f", 3);
  }
  for (let i = 0; i < 3; i++) {
    const w = 120 - 11 * i;
    const h = -77 + 18 * i;
    p.beginPath();
    p.moveTo(-w, h);
    p.quadraticCurveTo(0, h + 23, w, h);
    stroke(p, "#884122", 4);
  }
  disc(p, 0, -90, 135, "#d88a38", 22);
  for (let row = 0; row <= 2; row++) {
    for (let i = row - 4; i <= 4 - row; i++)
      genda(p, i * 27, -97 - row * 19 + 3 * sin(i * 3.6), 17, colour);
  }
  path(p, "M-133 -90Q0 -58 133 -90", null, "#ffd67e", 8);
  p.restore();
}

function toran(p: Pen, y: number, t: number) {
  for (let i = 0; i <= 24; i++) {
    const x = i * 30;
    const drop = y + 30 * (1 - cos((x * PI) / 180));
    p.save();
    p.translate(x, drop);
    p.rotate(0.09 * sin(t * 2 + i * 0.4) + 0.13 * cos(i));
    path(p, "M0 0Q-29 38 0 82Q24 25 0 0Z", i % 2 ? "#277053" : "#428449", "#194a38");
    path(p, "M0 7Q-5 35 0 69", null, "#96bb57", 2.3);
    p.restore();
    genda(p, x, drop, 17, i % 3 === 0 ? "#f86724" : "#ffb427");
  }
}

function garlandParrot(p: Pen, x: number, y: number, t: number, flight: number) {
  p.save();
  p.translate(x, y);
  const flap = Math.sin(flight * PI);
  p.rotate(-0.37 * flap);
  path(p, "M-32 -10L-132 112L-107 94L-102 99L-3 12", "#136449", cream);
  disc(p, -15, -17, 60, wash(p, -78, 12, "#add442", "#6fab39", "#368649"), 43, -0.94);
  p.save();
  p.translate(8, -56);
  p.rotate(0.18 + 0.31 * cos(4 * t));
  disc(p, 0, -12, 40, "#acd246");
  stroke(p, "#366535", 2);
  path(p, "M-22 6Q-6 26 28 9Q24 19 7 27Q-21 22 -22 6", "#103b36");
  path(p, "M22 -19Q69 -26 48 18Q43 1 24 1", "#df4228", "#692626", 2);
  disc(p, 9, -19, 9, cream);
  disc(p, 9, -19, 6, "#153a3d");
  disc(p, 10, -21, 2, cream);
  for (let j = 0; j < 9; j++) {
    const a = 0.9 * sin(t * 3 - j * 0.19) + 2 * flap;
    genda(p, 48 + j * a * 5, 17 + j * 12, 8, j % 3 ? cream : "#ffad21");
  }
  genda(p, 48 + 40 * (0.9 * sin(t * 3 - 1.52) + 2 * flap), 124, 16, "#cc2945");
  p.restore();
  p.save();
  p.translate(-15, -41);
  p.rotate(flap * (1 + 0.9 * cos(t * 12)));
  for (let i = 0; i < 7; i++) {
    disc(p, -25 + i * 4, 24 + i, 62 - i * 5, i % 2 ? "#21885a" : "#309353", 10, -0.91 - 0.1 * i);
    stroke(p, "#a2c245", 1.5);
  }
  p.restore();
  p.restore();
}

const chettinad: Film = (s) => {
  const { p, t, u, enter, kind } = s;
  const cover = kind === "cover";
  const final = kind === "closing" || kind === "photo";
  const red = "#ae271a";
  const yellow = "#ffbe3f";
  const green = "#094c42";
  // The auto pulls away from the counter to reveal the hanging sign.
  if (cover) {
    box(p, 0, 0, 720, 1280, green);
    s.picture(0, 577, 720, 703, 0.25 + 0.63 * u, 1);
    p.save();
    p.translate(0, -247 * (1 - enter));
    path(
      p,
      "M-2 0H722V603Q673 661 584 636Q518 686 453 664Q360 728 267 664Q202 686 136 636Q47 661 -2 603Z",
      green,
      yellow,
      8,
    );
    path(
      p,
      "M20 18H700V568Q634 628 561 601Q498 653 451 629Q360 691 269 629Q222 653 159 601Q86 628 20 568Z",
      red,
      cream,
      3,
    );
    path(
      p,
      "M54 77Q181 78 209 104Q360 16 511 104Q539 78 666 77L666 543Q557 571 497 558Q360 638 223 558Q163 571 54 543Z",
      "#ffe994",
      yellow,
      7,
    );
    toran(p, 11, t);
    for (const x of [26, 694]) {
      for (let j = 0; j < 11; j++) disc(p, x, 154 + j * 40, 7.8, j % 2 ? cream : yellow);
    }
    s.text(360, 362, 1.03, {
      face: "decorative",
      layout: "compact",
      ink: "#812119",
      gold: "#12614a",
    });
    p.restore();
    const along = ramp((u + 0.14) / 1.1);
    s.actor(-48 + along * 965, 1196 - 7 * cos(8 * u), 0.88, along * 1096);
    basket(p, -14, 1281, 0.95, "#ffe7b3");
    basket(p, 672, 1303, 0.79, "#db423a");
  } else {
    box(p, 0, 0, 720, 1280, final ? "#073e38" : "#d44b29");
    if (final) {
      // The flower wreath closes around the family's message.
      p.save();
      p.beginPath();
      p.ellipse(360, 570, 349, 501, 0, 0, tau);
      p.clip();
      s.picture(0, 60, 720, 1020, 0.65 - 0.25 * u, 0.5);
      box(p, 0, 60, 720, 1020, "#0e3f38eb");
      p.restore();
      for (let i = 0; i < 78; i++) {
        const a = (i * tau) / 78;
        const d = 32 * (1 - enter);
        genda(
          p,
          360 + (321 + d) * cos(a),
          555 + (455 + d) * sin(a),
          19,
          i % 4 === 0 ? cream : i % 2 ? yellow : "#ef5b28",
        );
      }
      s.text(360, 557, 0.96, { face: "classic", ink: cream, gold: yellow });
    } else {
      scene(s, 0, -10, 720, 484, 0.5);
      box(p, 0, 459, 720, 800, "#feecb7");
      for (const x of [14, 683]) {
        box(p, x, 490, 23, 692, green);
        for (let i = 0; i < 29; i++) disc(p, x + 11, 501 + i * 24, 4.3, yellow);
      }
      toran(p, 402 + 35 * (1 - enter), t);
      s.text(360, 829, 1.06, { face: "decorative", ink: "#772417", gold: green });
    }
    box(p, 0, 1190, 720, 90, "#703023");
    for (let i = 0; i < 4; i++)
      basket(
        p,
        55 + i * 208 - 12 * u,
        1248 + (i % 2) * 27,
        0.85,
        ["#ff8a2d", "#fff9d3", "#ea543a", "#ffd042"][i],
      );
  }
  const fly = ramp((u - 0.33) / 0.48);
  garlandParrot(
    p,
    68 + 560 * fly,
    (cover ? 1142 : 1179) - sin(PI * fly) * (cover ? 360 : 20),
    t,
    fly,
  );
  // An opening marigold masks every cut. Its heart fills the whole frame.
  const iris = change(s);
  if (iris) genda(p, 360, 640, 2980 * iris ** 2, yellow);
};

// Shimla. Snow lies outside the leaded window. The candle flames and the
// letter rest on the warm side of the sill, so flakes never cross the copy.
function snow(p: Pen, t: number, height: number) {
  for (let i = 0; i < 103; i++) {
    const y = ((i * 263 + t * (27 + (i % 7) * 9)) % (height + 18)) - 9;
    const x = ((i * 149) % 743) + 14 * sin(0.013 * y + 0.77 * i);
    disc(p, x, y, 1.6 + (i % 5) * 0.85, i % 4 === 0 ? "#fffaff9e" : "#fffff8");
  }
}

function candle(p: Pen, x: number, y: number, h: number, t: number) {
  const glow = 0.9 + 0.06 * sin(t * 5 + x) + 0.04 * cos(t * 8);
  p.save();
  p.translate(x, y);
  const wax = "#ffeba8";
  disc(p, 0, 0, 44, "#b27340", 13);
  box(p, -34, -h, 68, h, wax);
  disc(p, 0, -h, 34, "#ffdb8a", 10);
  disc(p, 0, -h, 25, "#ffb944", 6);
  p.translate(0, -h);
  path(p, "M-32 4Q-14 9 -10 12Q-6 30 0 37Q4 37 3 19Q12 8 22 16Q29 16 34 2Q-1 14 -32 4Z", "#fff0b4");
  path(p, "M0 -1L-3 -24", null, "#824132", 3);
  p.rotate(0.12 * sin(5 * t + x));
  p.scale(1, glow);
  path(p, "M0 -6Q-27 -13 1 -70C-5 -46 32 -25 0 -6", "#fff5aa");
  disc(p, 0, -22, 7, "white", 15);
  p.restore();
}

function fir(p: Pen, x: number, y: number, angle: number, scale: number) {
  p.save();
  p.translate(x, y);
  p.rotate(angle);
  p.scale(scale, scale);
  path(p, "M0 0Q88 -33 205 -8", null, "#594022", 5);
  for (let i = 0; i < 28; i++) {
    const u = i / 28;
    const base = -66 * u * (1 - u) - 8 * u * u;
    const tip = 43 - u * 26;
    for (const side of [-1, 1]) {
      disc(
        p,
        i * 7.1 + 17,
        base + side * tip * 0.51,
        27 - 8 * u,
        i % 2 ? "#1d4c3a" : "#326b4d",
        4,
        side * (0.83 - u * 0.43),
      );
    }
  }
  for (const [x, y] of [
    [69, -23],
    [83, -17],
    [72, -8],
  ]) {
    disc(p, x, y, 9, "#a3282d");
    disc(p, x - 3, y - 3, 2.8, "#ffac71");
  }
  p.restore();
}

function spicedTea(p: Pen, x: number, y: number, t: number) {
  p.save();
  p.translate(x, y);
  disc(p, 0, 0, 124, "#240d1c8a", 28);
  disc(p, 0, -11, 119, "#e4bd87", 27);
  stroke(p, "#aa6140", 5);
  disc(p, 0, -15, 96, "#572f39", 16);
  path(
    p,
    "M-72 -103C-163 -137 -142 -19 -68 -43L-76 -61C-118 -56 -128 -100 -79 -89Z",
    "#eed092",
    "#a16b37",
  );
  path(
    p,
    "M-92 -119Q-95 -56 -47 -18Q0 -6 47 -18Q95 -56 92 -119Z",
    wash(p, -127, -12, "#97b397", "#305855", "#14333c"),
    "#fdc46d",
    4,
  );
  for (let i = -3; i <= 3; i++) {
    const a = i * 20;
    disc(p, a, -66 - i * i * 1.9, 6, "#ffc974", 12, i * 0.22);
    disc(p, a, -46 - i * i * 1.9, 3, cream);
  }
  disc(p, 0, -119, 92, "#ffe0a3", 24);
  disc(p, 0, -117, 79, "#5d2920", 18);
  disc(p, 0, -115, 67, "#d58148", 12);
  path(p, "M-45 -112Q-28 -132 5 -115Q24 -98 47 -117Q27 -111 4 -121Q-34 -135 -45 -112", cream);
  for (let i = 0; i < 3; i++) {
    p.beginPath();
    for (let j = 0; j < 31; j++) {
      const a = j / 30;
      p.lineTo((i - 1) * 21 + (9 + a * 14) * sin(8 * a - t * 2 + i), -120 - 180 * a);
    }
    stroke(p, wash(p, -305, -123, "#fff5d300", "#fff4d687", "#fff5d32e"), 7 + i);
  }
  p.restore();
}

const snowfall: Film = (s) => {
  const { p, t, enter, u, kind } = s;
  const cover = kind === "cover";
  const end = kind === "closing" || kind === "photo";
  const mulberry = "#79172d";
  const wood = "#432427";
  const sill = cover ? 594 : end ? 954 : 459;
  box(p, 0, 0, 720, 1280, wash(p, 0, 1280, "#4e2924", "#281820", wood));
  scene(s, 0, 0, 720, sill, 0.28 + 0.46 * u);
  if (cover) {
    const v = ramp((u + 0.1) / 1.1);
    s.actor(34 + v * 800, sill - 25, 0.47, v * 1700);
  }
  snow(p, t, sill);
  for (const x of [13, 164, 542, 689]) {
    box(p, x, 0, 18, sill, wood);
    box(p, x + 3, 0, 2.5, sill, "#ad6045");
  }
  box(p, 0, 112, 720, 19, wood);
  box(p, 0, sill - 9, 720, 43, wash(p, sill - 9, sill + 34, "#f0a968", "#83412a", "#250f19"));
  if (end) {
    // The last message is read through translucent ice on the window.
    p.save();
    p.beginPath();
    p.roundRect(51, 158, 618, 723, [290, 290, 38, 38]);
    p.fillStyle = "#fff5dbee";
    p.fill();
    stroke(p, "#fffbef", 9);
    p.restore();
    s.text(360, 544, 1.03, { face: "book", ink: "#591d2c", gold: "#a56038" });
    for (const x of [133, 224, 475, 560]) candle(p, x, 1198, 122 + (x % 3) * 38, t);
  } else {
    const centre = cover ? 890 : 767;
    // The letter rises from a red-lined envelope and settles against the sill.
    const rise = cover ? 355 * (1 - enter) : 110 * (1 - enter);
    path(p, "M24 1280L50 845Q360 469 670 845L696 1280Z", "#5b1024", "#b9744b", 5);
    p.save();
    p.translate(360, centre + rise);
    p.rotate(cover ? -0.052 : 0.032);
    box(p, -299, -323, 615, 703, "#240d1ca8");
    box(p, -308, -334, 616, 706, wash(p, -334, 372, "#ffe2a5", "#fff5db", "#fff8e8", "#ebbb75"));
    p.strokeStyle = "#ba774a";
    p.lineWidth = 1.8;
    p.strokeRect(-289, -315, 578, 667);
    fir(p, -304, -312, 0.13, 0.82);
    fir(p, -294, -318, 1.35, 0.63);
    s.text(0, -15, 0.97, {
      face: cover ? "calligraphy" : "book",
      layout: "stack",
      ink: mulberry,
      gold: "#a66734",
    });
    p.restore();
    const top = centre + 181;
    p.save();
    p.translate(0, top);
    path(p, "M19 0L363 152L699 0L694 410H22Z", mulberry, "#c88c5e", 3);
    path(p, "M20 220L359 101L696 222V420H20Z", "#9a2934", "#bd7249", 3);
    disc(p, 359, 135, 41, "#55132a");
    disc(p, 359, 131, 38, "#d49849");
    disc(p, 359, 131, 31, "#933833");
    path(p, "M359 152Q321 118 345 116Q357 114 359 123Q378 106 380 124Q382 134 359 152", "#efcb80");
    p.restore();
    candle(p, 58, 1294, cover ? 126 : 193, t);
    candle(p, 651, 1281, cover ? 104 : 148, t);
  }
  fir(p, 705, 1273, -2.96, 1.5);
  fir(p, 5, 1275, -0.26, 1.33);
  fir(p, 716, 0, 2.88, 0.95);
  spicedTea(p, end ? 359 : 159 - 237 * (1 - enter), 1266, t);
  const frost = change(s);
  if (frost) {
    for (let i = 0; i < 3; i++) {
      const baseline = 1395 - frost * 1590 + i * 57;
      p.beginPath();
      p.moveTo(-10, 1300);
      for (let j = -1; j < 20; j++) p.lineTo(j * 42, baseline + 58 * sin(j * 0.44 + i * 1.5));
      p.lineTo(730, 1300);
      p.fillStyle = ["#bcd8e6", "#e1eff7", "#fff9ec"][i];
      p.fill();
    }
  }
};

// Panjim. The two sides of a postcard are laid on a tiled café table.
function azulejo(p: Pen) {
  box(p, 0, 0, 720, 1280, "#173d68");
  const print = new Path2D(
    "M0 0C-58 -26 -50 -57 0 -89C50 -57 58 -26 0 0M0 -15Q-28 -51 0 -66Q28 -51 0 -15M39 -89Q45 -45 89 -39V-55Q55 -58 55 -89Z",
  );
  p.fillStyle = "#61b5be";
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 4; col++) {
      p.save();
      p.translate(col * 180 + 90, row * 180 + 90);
      for (let k = 0; k < 4; k++) {
        p.rotate(PI / 2);
        p.fillStyle = (row + col) % 2 === 1 ? "#326b92" : "#2b7f97";
        p.fill(print, "evenodd");
        disc(p, 0, -43, 6, "#78c9bd", 13);
      }
      disc(p, 0, 0, 9, "#efae64");
      p.restore();
    }
  }
}

function airmail(p: Pen, width: number) {
  for (let i = 0; i < Math.floor(width / 40); i++) {
    p.save();
    p.translate(i * 40, 0);
    path(p, "M0 3H20L32 19H12Z", i % 2 === 0 ? "#d14f42" : "#1a5987");
    p.restore();
  }
}

function cancellation(p: Pen, x: number, y: number, local: number) {
  const hit = ramp((local - 1.1) / 0.23);
  if (hit <= 0) return;
  p.save();
  p.translate(x, y);
  p.rotate(-0.16);
  p.globalAlpha *= 0.76 * hit;
  p.scale(2 - hit, 2 - hit);
  const navy = "#243950";
  for (const r of [56, 49, 36]) {
    p.beginPath();
    p.arc(0, 0, r, 0, tau);
    stroke(p, navy, r === 56 ? 4 : 1.8);
  }
  path(p, "M0 21Q-38 -11 -18 -17Q-8 -22 0 -10Q13 -28 23 -12Q29 -3 0 21", navy);
  for (let i = -2; i <= 2; i++) {
    p.save();
    p.translate(-58, i * 14);
    path(p, "M0 0C-42 21 -83 -28 -116 -8S-171 12 -191 -2", null, navy, 2.8);
    p.restore();
  }
  p.restore();
}

function writeFlourish(p: Pen, u: number) {
  const f = ramp((u - 0.15) / 0.55);
  let x = 0,
    y = 0;
  p.beginPath();
  for (let i = 0; i <= 124; i++) {
    const a = (i * f) / 124;
    x = -238 + 421 * a + 31 * sin(12 * PI * a);
    y = 335 + 18 * cos(12 * PI * a) - 24 * sin(PI * a);
    p.lineTo(x, y);
  }
  stroke(p, "#214069", 3.4);
  p.save();
  p.translate(x + 572 * (1 - ramp(u / 0.17)) + 201 * ramp((u - 0.7) / 0.13), y);
  p.rotate(1.16 + 0.1 * cos(f * 12 * PI));
  path(
    p,
    "M0 0L-21 -58L-13 -91H13L21 -58Z",
    wash(p, -86, 0, "#8b4823", "#ffda79", "#c98a39"),
    "#815025",
  );
  path(p, "M0 0V-42", null, "#532d1f", 2);
  disc(p, 0, -42, 4, "#432c24");
  const enamel = "#176173";
  path(p, "M-18 -81Q-36 -223 -25 -361Q0 -417 25 -361Q36 -225 18 -81Z", enamel, "#212538", 3);
  for (const j of [0, 1, 17, 18, 26]) {
    box(p, -(j === 0 ? 19 : 25), -91 - j * 10, j === 0 ? 38 : 50, 6, "#e9bd68");
  }
  path(p, "M3 -349V-294Q0 -283 -3 -294V-349", "#f0b954");
  p.restore();
}

const panjim: Film = (s) => {
  const { p, local, kind, u, enter } = s;
  const cover = kind === "cover";
  const end = kind === "closing" || kind === "photo";
  azulejo(p);
  // The glossy side peeks out from under the handwritten side.
  p.save();
  p.translate(cover ? 339 : 366, (cover ? 283 : 1010) + (cover ? -90 : 130) * (1 - enter));
  p.rotate((cover ? 0.11 : -0.14) + 0.025 * u);
  box(p, -314, -224, 660, 503, "#0c213da8");
  box(p, -330, -245, 660, 506, "#fff7e1");
  p.beginPath();
  p.rect(-312, -226, 624, 466);
  p.clip();
  scene(s, -312, -226, 624, 466, 0.24 + 0.6 * u);
  if (cover || end) {
    const v = ramp((u + 0.27) / 1.45);
    s.actor(-240 + 605 * v, 106, 0.6, v * 1008);
  }
  p.restore();
  const drop = 1 - enter;
  p.save();
  p.translate(360 + drop * (cover ? -452 : 196), (cover ? 801 : 467) + drop * 89);
  p.rotate((cover ? -0.085 : 0.068) + drop * 0.26);
  box(p, -310, -377, 653, 808, "#11263885");
  box(p, -328, -400, 656, 810, wash(p, -400, 410, "#ffe8be", "#fff8e9", "#fff1cd"));
  for (let side = 0; side < 4; side++) {
    p.save();
    p.rotate((PI * side) / 2);
    p.translate(side % 2 ? -397 : -316, side % 2 ? -325 : -396);
    airmail(p, side % 2 ? 808 : 643);
    p.restore();
  }
  p.save();
  p.translate(162, -348);
  p.rotate(0.07);
  box(p, -6, -6, 115, 132, "#d0664d");
  for (const x of [-6, 109]) for (let i = 0; i < 11; i++) disc(p, x, i * 12, 3.6, cream);
  for (const y of [-6, 126]) for (let i = 0; i < 9; i++) disc(p, i * 12 + 4, y, 3.6, cream);
  box(p, 2, 2, 99, 116, "#fff9db");
  s.picture(6, 6, 91, 108, cover ? 0.14 : 0.78, 0.12);
  p.restore();
  cancellation(p, 125, -280, local);
  for (let i = 0; i < 3; i++) box(p, -253, 302 + 22 * i, 354 + 66 * i, 1.3, "#b89969");
  writeFlourish(p, u);
  s.text(0, 42, 1, {
    face: end ? "calligraphy" : "fashion",
    italic: !end,
    layout: cover ? "diagonal" : "compact",
    align: cover || end ? "center" : "left",
    ink: "#183965",
    gold: "#ae413d",
  });
  p.restore();
  if (end) cancellation(p, 595, 1162, local - 1.1);
  // The striped edge of the next envelope sweeps diagonally across the desk.
  const mail = change(s);
  if (mail) {
    p.save();
    p.translate(360, 640);
    p.rotate(-0.43);
    p.translate(-750, 760 - 1575 * mail);
    box(p, 0, 0, 1500, 1700, "#ffedcd");
    p.scale(2, 2);
    airmail(p, 752);
    p.restore();
  }
};

// Sonar. Opposite pans establish the city and follow the car in two
// successive strips of film. Events take over the projection screen.
function caravan(p: Pen, x: number, y: number, scale: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  for (let i = 0; i < 4; i++) {
    p.save();
    p.translate(-200 * i, 7 * cos(i));
    const cycle = t * 4.3 + i;
    const tone = i % 2 ? "#4b1c21" : "#653027";
    for (let k = 0; k < 4; k++) {
      const bend = cycle + k * 2.25;
      const dx = k > 1 ? 36 : -39;
      p.save();
      p.translate(dx, -53);
      p.rotate(0.35 * cos(bend));
      path(p, "M-5 0L-6 30L-1 57L11 57L5 51L3 29L8 0", tone);
      p.restore();
    }
    p.translate(0, 3 * sin(cycle * 2));
    path(
      p,
      "M-51 -55Q-64 -86 -37 -85Q-12 -135 18 -91Q57 -56 68 -110L66 -124Q76 -138 100 -116L94 -109L78 -111Q72 -24 18 -51L-25 -51Q-40 -37 -51 -55",
      tone,
    );
    path(
      p,
      "M-39 -79Q-23 -115 24 -85L24 -53L-36 -56Z",
      i % 2 ? "#aa3731" : "#19554f",
      "#efa552",
      3,
    );
    disc(p, -4, -111, 12, tone, 26, -0.1);
    disc(p, -4, -141, 11, tone);
    disc(p, -4, -147, 15, "#dd8430", 6);
    path(p, "M-10 -124L19 -100L74 -119M-12 -120L23 -95L31 -60", null, "#f1c480", 2.8);
    for (let j = -2; j <= 2; j++) disc(p, j * 11 - 6, -54, 4, "#ffba51");
    p.restore();
  }
  p.restore();
}

function sprockets(p: Pen, travel: number) {
  for (const x of [0, 680]) {
    box(p, x, 0, 40, 1280, "#1b100f");
    for (let i = -1; i < 25; i++) {
      const y = i * 55 + (travel % 55);
      p.beginPath();
      p.roundRect(x + 9, y, 22, 32, 5);
      p.fillStyle = i % 2 === 0 ? "#ffe3b3" : "#ffcf9e";
      p.fill();
    }
  }
}

function frameBead(p: Pen, y: number) {
  p.save();
  p.translate(360, y);
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    path(p, "M31 0L247 -1L255 -7L263 0L255 7L247 1Z", "#eba658");
    disc(p, 25, 0, 3, cream);
    p.restore();
  }
  path(p, "M-17 0Q0 -3 0 -18Q3 0 17 0Q0 3 0 18Q-3 0 -17 0", cream);
  p.restore();
}

const sonar: Film = (s) => {
  const { p, kind, u, enter, local, t } = s;
  const cover = kind === "cover";
  const last = kind === "closing" || kind === "photo";
  const run = (1 - enter) ** 2;
  const leader = 343 * run;
  const amber = "#f5bb71";
  box(p, 0, 0, 720, 1280, wash(p, 0, 1280, "#120e12", "#441e1a", "#261112", "#160e0b"));
  if (cover) {
    // The leader runs fast and catches in the gate on the names.
    p.save();
    p.translate(0, leader);
    p.save();
    p.beginPath();
    p.rect(40, -360, 640, 689);
    p.clip();
    s.picture(40, -60 - leader, 640, 709, 0.91 - 0.8 * u, 0.03);
    path(p, "M20 284Q238 225 721 298V344H20Z", "#b56132");
    caravan(p, 53 + 1004 * u, 281, 0.77, t);
    p.restore();
    box(p, 40, 0, 640, 329, wash(p, 0, 329, "#7c281d69", "#ec732f05", "#250c098f"));
    box(p, 40, 345, 640, 571, "#201012");
    frameBead(p, 384);
    frameBead(p, 877);
    s.text(360, 630, 1.01, {
      face: "fashion",
      layout: "inline",
      italic: true,
      ink: "#fff1c9",
      gold: amber,
    });
    p.save();
    p.beginPath();
    p.rect(40, 932, 640, 348);
    p.clip();
    s.picture(40, 690, 640, 590, 0.12 + 0.85 * u, 1);
    box(p, 40, 932, 640, 348, "#d46d2326");
    const progress = ramp((local + 1.7) / 11);
    s.actor(116 + 612 * progress, 1260, 0.86, progress * 1070);
    p.restore();
    p.restore();
  } else if (!last) {
    const reel = s.index % 2 === 0;
    const start = reel ? 0 : 648;
    p.save();
    p.beginPath();
    p.rect(40, start, 640, 632);
    p.clip();
    scene(s, 40, start, 640, 632, reel ? u : 1 - u);
    caravan(p, 93 + 1092 * u, start + 605, 0.75, t);
    box(p, 40, start, 640, 632, wash(p, start, start + 632, "#ffad4624", "#ffce7300", "#38110892"));
    p.restore();
    const center = reel ? 956 : 325;
    frameBead(p, center - 267);
    s.text(360, center, 1.01, {
      face: "classic",
      layout: "inline",
      ink: cream,
      gold: amber,
    });
    frameBead(p, center + 267);
  } else {
    // Final shot. The amber sun sinks behind the dunes as the iris narrows.
    const radius = 250 - 47 * ramp(u);
    p.save();
    p.beginPath();
    p.arc(360, 321, radius, 0, tau);
    p.clip();
    s.picture(99, 69, 522, 511, u, 0.27);
    box(p, 99, 69, 522, 511, "#c0491d60");
    disc(p, 366, 302 + u * 87, 108, "#ffe9aa");
    path(p, "M65 405Q177 321 354 401T698 391V590H65Z", "#913b24");
    caravan(p, 116 + 760 * u, 397, 0.61, t);
    path(p, "M60 479Q256 505 428 416T699 469V600H60Z", "#432024");
    p.restore();
    p.beginPath();
    p.arc(360, 321, radius + 9, 0, tau);
    stroke(p, amber, 2);
    s.text(360, 874, 1.06, { face: "classic", ink: cream, gold: amber });
    frameBead(p, 1168);
  }
  sprockets(p, leader + t * 9);
  const flare = change(s);
  if (flare) {
    // The next frame of the filmstrip slides across on a cream leader.
    const x = 980 * flare;
    box(p, 0, 0, x - 140, 1280, "#fff5cc");
    box(p, x - 141, 0, 23, 1280, "#f8983e");
  }
};

// Cedar Lane. A layered railway-poster landscape. The upper road disappears
// behind a stand of trees, then reappears on the near side of the hillside.
function cedarTree(p: Pen, x: number, y: number, height: number, colour: string, caps = false) {
  p.save();
  p.translate(x, y);
  p.scale(height / 180, height / 180);
  box(p, -3.8, -123, 7.6, 125, colour);
  path(
    p,
    "M0 -180L-15 -136L-9 -139L-27 -105L-17 -109L-37 -76L-24 -81L-46 -43L-31 -49L-54 -15L-14 -21L0 -15L18 -21L51 -14L30 -48L45 -42L23 -81L36 -77L15 -111L24 -106L8 -140L14 -137Z",
    colour,
  );
  if (caps) {
    path(
      p,
      "M0 -180L-16 -136L-3 -142L12 -136ZM-8 -134L-29 -104L-14 -108L-3 -128ZM-22 -78L-49 -42L-27 -48L-15 -68ZM-30 -47L-56 -15L-33 -20L-19 -39Z",
      "#dbeae4",
    );
  }
  p.restore();
}

function peaks(p: Pen, y: number, night: boolean) {
  p.save();
  p.translate(0, y);
  path(
    p,
    "M-20 248L48 138L81 149L188 43L229 76L280 17L321 58L356 39L476 148L629 58L695 130L747 90V367H-20Z",
    night ? "#53677b" : "#b9d0d0",
  );
  path(
    p,
    "M-15 107L112 0L167 90L189 84L289 181L319 160L371 221L426 163L473 157L587 7L624 58L640 57L744 169V343H-15Z",
    night ? "#2b465e" : "#5d8699",
  );
  path(
    p,
    "M112 0L167 90L189 84L289 181L220 151L186 158L132 106L151 161L99 136Z M587 7L624 58L640 57L744 169L661 115L683 171L593 113L541 174Z",
    night ? "#1b374e" : "#375d76",
  );
  path(
    p,
    "M-15 107L112 0L178 110L140 74L146 103L111 54L70 123L79 77L34 103L52 76Z M450 172L587 7L624 58L640 57L687 113L637 88L636 102L591 57L568 119L567 79L511 148L521 117Z",
    night ? "#bdc7c8" : "#fff6df",
  );
  path(p, "M-5 146L108 102L204 191L356 243L587 155L725 108V357H-5Z", night ? "#17344a" : "#315870");
  p.restore();
}

function switchback(s: Shot) {
  const { p, u } = s;
  path(p, "M-5 949Q85 1010 250 954Q424 912 722 891V1300H-5Z", "#1b4752");
  const bend = "M800 893L88 1012C-10 1027 -11 1083 82 1103L800 1228";
  for (const [i, shade] of ["#11383e", "#fff4d7", "#9ab6b6"].entries()) {
    path(p, bend, null, shade, [90, 79, 55][i]);
  }
  for (let i = 0; i < 15; i++) {
    const x = 230 + i * 35;
    cedarTree(p, x, 1061 + 0.146 * (x - 230), 37 + 14 * (1 + sin(i * 2.1)), "#103d43");
  }
  p.save();
  // Wheels follow the pitch of each slope. The car swaps direction out
  // of sight under the canopy at the hairpin.
  if (u < 0.23) {
    const v = u / 0.23;
    const x = 750 - 748 * v;
    p.translate(x, 1041 - 0.167 * x);
    p.rotate(-0.166);
    p.scale(-1, 1);
    s.actor(0, 0, 0.32, v * 2370);
  } else {
    const along = (u - 0.23) / 0.77;
    const v = along + 0.72 * along * (1 - along);
    const x = -46 + 881 * v;
    p.translate(x, 1108 + 0.174 * x);
    p.rotate(0.172);
    s.actor(0, 0, 0.53, v * 1687);
  }
  p.restore();
}

function aerostat(p: Pen, x: number, y: number, size: number, t: number, red: boolean) {
  p.save();
  p.translate(x, y);
  p.rotate(0.08 * sin(t * 1.6 + x * 0.009));
  p.scale(size, size);
  const dark = red ? "#a3372e" : "#1f5366",
    light = red ? "#f07b4c" : "#59adab";
  for (let i = 0; i < 3; i++) {
    p.save();
    p.scale(1 - i * 0.32, 1);
    path(
      p,
      "M0 -122C136 -122 140 3 26 99H-26C-140 3 -136 -122 0 -122",
      i === 1 ? "#fff2c0" : wash(p, -118, 80, light, dark),
      "#7c5335",
      2,
    );
    p.restore();
  }
  path(p, "M-95 -19Q-52 9 0 -12Q52 9 95 -19M-85 0Q-52 24 0 8Q52 24 85 0", null, "#ffdc86", 4);
  path(p, "M-27 99L-20 137H20L27 99ZM0 99V138", null, "#532d22", 3);
  path(p, "M-25 130H25L19 157H-19Z", "#9d4c24", "#66361e", 2);
  for (let j = 0; j < 3; j++) box(p, -19, 135 + j * 7, 38, 3, "#f0bc71");
  box(p, -27, 94, 54, 8, "#e5aa62");
  p.restore();
}

const cedar: Film = (s) => {
  const { p, kind, t, u, enter } = s;
  const cover = kind === "cover";
  const night = kind === "closing" || kind === "photo";
  const shift = 1 - enter;
  const light = night
    ? wash(p, 0, 969, "#0a1c36", "#244363", "#d8876e")
    : wash(p, 0, 808, "#add6d6", "#f3efd6", "#f4c18b");
  box(p, 0, 0, 720, 1280, light);
  if (night) {
    // Stars blink out near the moon. A shooting star travels across the sky.
    for (let i = 0; i < 84; i++) {
      const x = (i * 337) % 720;
      const y = (i * i * 19) % 636;
      if (y < 188 || x < 80 || x > 640) disc(p, x, y, 1.5 + sin(t * 2.2 + i), cream);
    }
    const streak = u * 1060 - 180;
    p.save();
    p.translate(streak, 41 + streak * 0.19);
    path(p, "M-120 -24L0 -2L0 2Z", "#fff1c1b3");
    disc(p, 0, 0, 4, "#fff9cc");
    p.restore();
    disc(p, 356, 132, 49, cream);
  } else {
    const sunY = cover ? 328 + 230 * shift : 287 + 44 * u;
    disc(p, 360, sunY, 287, "#ffedc9b0");
    disc(p, 360, sunY, 267, "#fff4d4");
  }
  const line = (cover ? 585 : night ? 702 : 579) + 184 * shift;
  aerostat(p, 34 + 37 * u, line - 315 + 453 * (1 - u), 0.68, t, true);
  aerostat(p, 671 - 25 * u, line - 47 + 114 * cos(u * PI), 0.51, t + 1, false);
  peaks(p, line, night);
  // A gap between the ridges reveals the chalet, or the selected venue.
  const valley = line + (cover ? 97 : 61);
  p.save();
  p.beginPath();
  p.moveTo(-20, valley + 182);
  p.bezierCurveTo(61, valley + 111, 239, valley - 28, 361, valley + 64);
  p.bezierCurveTo(462, valley + 125, 554, valley + 29, 746, valley + 101);
  p.lineTo(746, 1285);
  p.lineTo(-20, 1285);
  p.clip();
  scene(s, 0, valley, 720, cover ? 309 : 1286 - valley, 0.19 + u * 0.6);
  if (night) box(p, 0, valley, 720, 1286 - valley, "#21365a36");
  p.restore();
  if (cover) {
    p.save();
    p.translate(0, 184 * shift);
    switchback(s);
    p.restore();
  }
  for (let i = 0; i < 14; i++) {
    const x = (i % 2 ? 722 : -2) + (i % 2 ? -1 : 1) * (i % 7) * 26;
    const h = 168 + ((i * 97) % 165);
    cedarTree(p, x, 1324 - (cover && x < 230 ? 130 : 0), h, "#123e46", i % 3 === 1);
  }
  cedarTree(p, 33 - 89 * shift, 1358, 639, "#0b303c", true);
  cedarTree(p, 712 + 121 * shift, 1337, cover ? 354 : 497, "#082b36", true);
  s.text(360, night ? 451 : 306, night ? 0.93 : 0.98, {
    face: "book",
    italic: cover,
    layout: cover ? "stack" : "compact",
    ink: night ? "#fff8df" : "#103e47",
    gold: night ? "#ffcd96" : "#a74725",
  });
  // A forested ridge crosses the camera as the car rounds the bend.
  const climb = change(s);
  if (climb) {
    const y = 1550 - 1700 * climb;
    path(p, `M-10 ${y}Q360 ${y - 121} 730 ${y}V1300H-10Z`, "#082b36");
    for (let i = 0; i < 20; i++) {
      cedarTree(p, i * 39, y + 29 - 48 * sin(i * 0.16), 116 + 61 * sin(i * 3.5), "#082b36");
    }
  }
};

export const travel: Record<string, Film> = {
  "goa-scooter": goa,
  awadh,
  chettinad,
  snowfall,
  panjim,
  sonar,
  cedar,
};
