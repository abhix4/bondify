// A set of independent paper, procession and ceremony films for the portrait canvas.
import type { Film, Stage } from "./stage";
import { bead, bell, daisy, foil, jewel, oval, thread } from "../stationery";

type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const { sin, cos, PI } = Math;
const tau = 2 * PI;
const wine = "#711d35",
  red = "#b6293d",
  brass = "#b77d35",
  butter = "#ffedb7",
  parchment = "#fff4dd",
  emerald = "#164b45";
const sides = [-1, 1];
function ease(t: number) {
  const v = Math.min(1, Math.max(0, t));
  return v * v * (3 - 2 * v);
}
function transition(s: Stage) {
  return s.index ? Math.max(1 - s.enter, s.exit) : s.exit;
}
function wash(p: Pen, y: number, h: number, ...colors: string[]) {
  const g = p.createLinearGradient(0, y, 0, y + h);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}
function box(p: Pen, c: Paint, x = 0, y = 0, w = 720, h = 1280) {
  p.fillStyle = c;
  p.fillRect(x, y, w, h);
}
function stroke(p: Pen, c: Paint, w = 2) {
  p.strokeStyle = c;
  p.lineWidth = w;
  p.stroke();
}
function polygon(p: Pen, c: Paint, ...xy: number[]) {
  p.beginPath();
  for (let j = 0; j < xy.length; j += 2) p.lineTo(xy[j], xy[j + 1]);
  p.closePath();
  p.fillStyle = c;
  p.fill();
}
function ring(p: Pen, x: number, y: number, r: number, c: Paint, w = 2) {
  p.beginPath();
  p.arc(x, y, r, 0, tau);
  stroke(p, c, w);
}
function glow(p: Pen, x: number, y: number, r: number, c: string) {
  // Tiny flat wick and pendant marks, with diffuse colour reserved for the sky.
  if (r > 0) bead(p, x, y, Math.min(r * 0.14, 4.5), c);
}
function shadow(p: Pen, amount: number) {
  p.shadowBlur = 0;
  p.shadowColor = "#37141477";
  p.shadowOffsetY = Math.min(4, amount * 0.2);
}
function sparkle(p: Pen, x: number, y: number, r: number, c: Paint) {
  polygon(
    p,
    c,
    x - r,
    y,
    x - 0.19 * r,
    y - 0.17 * r,
    x,
    y - 1.6 * r,
    x + 0.19 * r,
    y - 0.17 * r,
    x + r,
    y,
    x + 0.19 * r,
    y + 0.17 * r,
    x,
    y + 1.6 * r,
    x - 0.19 * r,
    y + 0.17 * r,
  );
}
// The tracery is mapped to the inside edge of each painted or embossed opening.
function arch(p: Pen, x: number, y: number, w: number, h: number) {
  p.beginPath();
  p.moveTo(x, y + h);
  p.lineTo(x, y + 0.51 * w);
  for (const side of [0, 1]) {
    p.save();
    p.translate(x + side * w, y);
    p.scale(1 - 2 * side, 1);
    if (!side) {
      p.bezierCurveTo(-0.011 * w, 0.41 * w, 0.008 * w, 0.34 * w, 0.094 * w, 0.313 * w);
      p.bezierCurveTo(0.068 * w, 0.194 * w, 0.166 * w, 0.154 * w, 0.227 * w, 0.154 * w);
      p.bezierCurveTo(0.281 * w, 0.061 * w, 0.407 * w, 0.104 * w, 0.5 * w, 0);
    } else {
      p.bezierCurveTo(0.407 * w, 0.104 * w, 0.281 * w, 0.061 * w, 0.227 * w, 0.154 * w);
      p.bezierCurveTo(0.166 * w, 0.154 * w, 0.068 * w, 0.194 * w, 0.094 * w, 0.313 * w);
      p.bezierCurveTo(0.008 * w, 0.34 * w, -0.011 * w, 0.41 * w, 0, 0.51 * w);
    }
    p.restore();
  }
  p.lineTo(x + w, y + h);
  p.closePath();
}
function shower(p: Pen, t: number, colors: string[], count: number, wind = 0) {
  for (let i = 0; i < count; i++) {
    const stream = (t * (87 + (i % 7) * 14) + 237 * i) % 1350;
    const x = ((i * 377 + wind * stream + 760) % 800) - 40 + 26 * sin(i + stream * 0.011);
    const y = stream - 35;
    p.save();
    p.globalAlpha *= x > 90 && x < 630 && y < 820 ? 0.22 : 0.87;
    oval(p, x, y, 5 + 4 * sin(3 * t + i), 4 + (i % 8), colors[i % colors.length], t + i);
    p.restore();
  }
}
function blossom(
  p: Pen,
  x: number,
  y: number,
  r: number,
  value: number,
  t: number,
  colors: string[],
) {
  p.save();
  p.translate(x, y);
  p.rotate(t);
  const metal = foil(p, -r, 0, r * 2, 0);
  for (let n = 0; n < 16; n++) {
    p.rotate(PI / 8);
    const f = ease(value * 1.5 - n * 0.032);
    if (!f) continue;
    p.save();
    p.scale((r * f) / 100, (r * f) / 100);
    p.beginPath();
    p.moveTo(0, -6);
    p.bezierCurveTo(-9, -31, -21, -66, 0, -98);
    p.bezierCurveTo(21, -66, 9, -31, 0, -6);
    p.fillStyle = colors[n % colors.length];
    p.fill();
    stroke(p, metal, 1.5);
    oval(p, 0, -60, 4, 13, butter);
    bead(p, 0, -82, 2.5, red);
    p.restore();
  }
  bead(p, 0, 0, r * 0.29 * value, metal);
  daisy(p, 0, 0, r * 0.21 * value, colors[1]);
  p.restore();
}

function envelope(p: Pen, x: number, y: number, w: number, angle: number) {
  p.save();
  p.translate(x, y);
  p.rotate(angle);
  p.scale(w / 240, w / 240);
  p.save();
  shadow(p, 15);
  box(p, "#ffeacb", -120, -76, 240, 152);
  p.restore();
  polygon(p, "#e6bf96", -120, 76, 0, -8, 120, 76);
  polygon(p, "#fff7df", -120, -76, 0, 21, 120, -76);
  for (const d of sides) thread(p, 0, 22, 120 * d, -76, brass, 1.6);
  bead(p, 0, 16, 21, "#8b132b");
  ring(p, 0, 16, 17, "#eb9366");
  daisy(p, 0, 16, 10, butter);
  p.restore();
}
function mailbox(s: Stage, arrival: number) {
  const { p, local } = s;
  // The slot is 36% down the painting. The leading edge of the envelope
  // disappears behind its brass lip as the camera follows it in.
  const flight = ease(local / 1.53);
  const w = 465 + 139 * flight;
  const slot = 644 + 75 * flight + 1115 * arrival;
  const x = 360 + 100 * (1 - flight);
  s.layer("letterbox", x, slot + w * 0.272, w);
  p.save();
  p.beginPath();
  p.rect(-180, -300, 1140, slot + 318);
  p.clip();
  envelope(
    p,
    x - 418 * (1 - flight) + 60 * sin(2 * PI * flight),
    slot - 444 + 539 * flight,
    255 - 43 * flight,
    -0.38 * (1 - flight) + 0.12 * sin(tau * flight),
  );
  p.restore();
}

function wax(p: Pen, x: number, y: number, t: number) {
  p.save();
  p.translate(x, y);
  p.rotate(-0.21);
  p.save();
  shadow(p, 20);
  const metal = foil(p, -34, -29, 69, 81);
  const wax = wash(p, -65, 130, "#f19462", "#bc1028", "#7e0b28", "#be3134");
  for (let i = 0; i < 18; i++) {
    const a = (tau * i) / 18,
      r = 52 + 2 * sin(5 * a) + 3 * sin(8 * a);
    bead(p, r * cos(a), r * sin(a), 12, wax);
  }
  p.restore();
  bead(p, 0, 0, 58, wax);
  ring(p, 0, 0, 51, "#ffc28a", 2);
  ring(p, 0, 0, 47, "#7e102a", 5);
  for (let i = 0; i < 23; i++)
    bead(p, 41 * cos((i * tau) / 23), 41 * sin((i * tau) / 23), 1.7, butter);
  for (let j = 0; j < 8; j++) {
    p.rotate(PI / 4);
    oval(p, 0, 20, 7, 13, metal);
  }
  bead(p, 0, 0, 9, metal);
  sparkle(p, 33, -36, 6 + 5 * cos(3 * t), parchment);
  p.restore();
}

function stamp(p: Pen, x: number, y: number, n: number) {
  p.save();
  p.translate(x, y);
  p.rotate(-0.17);
  p.scale(n, n);
  p.globalAlpha *= 0.74;
  ring(p, 0, 0, 43, "#373047", 3);
  ring(p, 0, 0, 37, "#373047", 1.6);
  for (let j = 0; j < 4; j++) {
    const v = (j - 1.5) * 11;
    p.beginPath();
    p.moveTo(-40, v);
    p.bezierCurveTo(-80, v + 24, -115, v - 24, -150, v);
    stroke(p, "#373047", 2.3);
  }
  p.rotate(0.72);
  daisy(p, 0, 0, 18, "#373047");
  p.restore();
}
// The letter drops into a pillar box. A postmark travels across the paper between stops.
const post: Film = (s) => {
  const { p, kind, t, local, u } = s;
  const cover = kind === "cover",
    end = kind === "closing";
  s.picture(-25 * u, 0, 785, 1280, 0.6 - 0.36 * u, 0.35);
  box(p, wash(p, 0, 1280, "#751e294b", "#65132331", "#3c191fa3"));
  const arrives = cover ? ease((local - 1.48) / 1.28) : s.enter;
  if (cover && arrives < 1) mailbox(s, arrives);
  const flap = (cover ? 982 : 1061 + 38 * (1 - u)) + 795 * (1 - arrives);
  if (cover || end) {
    box(p, "#57132a", 0, flap - 150, 720, 520);
    polygon(p, "#75152b", 0, flap - 150, 360, flap - 439, 720, flap - 150);
  }
  const x = 360 + (end ? 0 : 16 * sin(t * 0.59)),
    y = cover ? 511 + 1390 * (1 - arrives) : end ? 636 : 655;
  p.save();
  p.translate(x, y);
  p.rotate((end ? 0.043 : cover ? -0.055 : 0.032) + 0.28 * (1 - arrives));
  p.scale(0.86 + 0.14 * arrives, 0.86 + 0.14 * arrives);
  p.save();
  shadow(p, 27);
  box(p, wash(p, -418, 836, "#f9dcbb", "#fff4dc", "#fff9e9", "#f5d7aa"), -299, -418, 598, 836);
  for (let j = 0; j < 68; j++)
    thread(p, -269, -404 + j * 12, 269, -408 + j * 12, "#995f3112", 0.85);
  p.restore();
  for (const side of sides) {
    for (let n = 0; n < 22; n++)
      polygon(
        p,
        n % 2 ? red : "#17505c",
        side * 298,
        -415 + n * 37,
        side * 298,
        -394 + n * 37,
        side * 279,
        -378 + n * 37,
        side * 279,
        -399 + n * 37,
      );
    thread(p, side * 269, -400, side * 269, 400, brass, 1.5);
  }
  if (kind === "event") {
    p.save();
    p.beginPath();
    p.rect(-256, -408, 512, 258);
    p.clip();
    s.venue(-256, -408, 512, 258, u, 0.6);
    p.restore();
    s.text(0, 110, 0.94, { face: "book", ink: "#2c4353", gold: brass, layout: "inline" });
  } else {
    box(p, "#deab8b", 143, -388, 106, 122);
    for (let j = 0; j < 9; j++)
      for (const d of sides) bead(p, 196 + d * 53, -383 + 14 * j, 4, parchment);
    s.picture(154, -377, 84, 100, 0.39, 0.32);
    const a = ease((local - (cover ? 2.21 : 1.12)) / 0.4);
    if (a > 0) stamp(p, 161, -319, 1 + 1.1 * (1 - a));
    s.text(0, 28, 0.99, { face: "calligraphy", ink: wine, gold: brass, layout: "script" });
    s.layer("rose", -207, 387, 116, 1.43);
    s.layer("rose", -227, -351, 147, -1.48);
  }
  p.restore();
  if (cover || end) {
    p.save();
    p.translate(360, flap);
    p.save();
    shadow(p, 19);
    polygon(
      p,
      wash(p, -148, 507, "#7d1335", "#a61738", "#520f23"),
      -391,
      -150,
      0,
      118,
      391,
      -150,
      391,
      512,
      -391,
      512,
    );
    polygon(p, wash(p, 65, 328, "#d54049", "#89112b"), -391, 373, 0, 65, 391, 373);
    p.restore();
    for (const d of sides) {
      for (const j of [0, 10]) thread(p, 0, 111 + j, d * 391, -148 + j, "#ffd580", j ? 1 : 4);
      thread(p, 0, 65, d * 391, 374, "#cc8054", 2);
      thread(p, 0, 75, d * 391, 384, "#ffc686", 1);
    }
    wax(p, 0, 105, t);
    if (end) bead(p, 0, 105, 43, wine);
    if (end) {
      // The courier's seal is completed as the recipient opens the last envelope.
      const done = ease((local - 1.38) / 0.78);
      ring(p, 0, 105, 43, butter, 2.3);
      p.beginPath();
      p.moveTo(-23, 104);
      p.lineTo(-23 + 17 * Math.min(1, 3 * done), 104 + 16 * Math.min(1, 3 * done));
      if (done > 1 / 3) p.lineTo(-6 + 31 * (1.5 * done - 0.5), 120 - 34 * (1.5 * done - 0.5));
      stroke(p, butter, 7);
    }
    p.restore();
  }
  const a = transition(s);
  if (a > 0) {
    // Follow the moving fold of the envelope. Its edge passes the lens only once.
    const y = s.exit ? -340 + a * 1700 : 1360 + (1 - a) * 1660;
    p.save();
    p.save();
    shadow(p, 32);
    polygon(
      p,
      wash(p, y - 1560, 1740, "#6c0d23", "#a92238", "#741125"),
      -5,
      y - 1560,
      -5,
      y,
      360,
      y + 229,
      725,
      y,
      725,
      y - 1560,
    );
    p.restore();
    for (const h of [0, 11, 17])
      thread(p, 0, y - 1560 + h, 720, y - 1560 + h, foil(p, 0, y, 720, 0), h ? 1 : 5);
    p.save();
    p.translate(360, y - 711);
    p.scale(2.2, 2.2);
    for (let j = 0; j < 42; j++) {
      p.rotate(tau / 42);
      thread(p, 0, 78, 0, j % 3 ? 92 : 106, foil(p, 0, 75, 0, 29), 1.3);
      bead(p, 0, 113, 1.7, butter);
    }
    ring(p, 0, 0, 72, brass, 1.5);
    wax(p, 0, 0, t);
    p.restore();
    for (const d of sides)
      for (const h of [0, 10, 14])
        thread(p, 360, y + 229 - h, 360 + d * 363, y - h, foil(p, 0, y, 720, 80), h ? 1 : 4);
    wax(p, 360, y + 202, t);
    p.restore();
  }
};

// The doorway, musicians and the rice flour rangoli belong to one 9:16 painting.
// All the lamps use the same coordinates as the floor and balcony in that painting.
function courtyardLamps(p: Pen, t: number, twilight: number) {
  for (const side of sides) {
    for (const [i, distance] of [96, 122, 150].entries()) {
      const x = 360 + side * distance;
      const y = 1073 - i * 40;
      const light = ease((t - 0.19 * i - (side + 1) * 0.09) / 0.78);
      p.save();
      p.globalAlpha *= light;
      oval(p, x, y + 7, 16, 3, "#671e155e");
      glow(p, x, y, 42 + 7 * sin(t * 3 + i), "#ffb93e66");
      diya(p, x, y, 0.29 - 0.031 * i, t + i + side);
      p.restore();
    }
  }
  if (twilight <= 0) return;
  p.save();
  p.globalAlpha *= twilight;
  // Follow the four swags along the painted first-floor balcony.
  const posts = [148, 267, 359, 452, 573];
  for (let i = 0; i < posts.length - 1; i++) {
    for (let j = 0; j < 10; j++) {
      const u = j / 10;
      const x = posts[i] + (posts[i + 1] - posts[i]) * u;
      const y = 738 + 37 * 4 * u * (1 - u);
      glow(p, x, y, 13 + 4 * sin(t * 2 + i + j), "#ffbd46c7");
      bead(p, x, y, 2.5, "#fffbd7");
    }
  }
  for (const x of [108, 196, 264, 360, 456, 524, 612]) {
    glow(p, x, 713, 33 + 4 * sin(t * 2 + x), "#ffa23288");
    glow(p, x, 713, 14, "#ffcf6499");
  }
  p.restore();
}

function courtyardWind(p: Pen, t: number, gust: number, turmeric: boolean) {
  // Petals fall along the columns. A gust carries the loose petals over the
  // rooftop as one inscription fades and the next one starts.
  for (const d of sides) {
    for (let j = 0; j < 7; j++) {
      const u = (j * 0.619 + (t + 0.5 * d) * (0.087 + j * 0.006) + 1) % 1;
      const x = 360 + d * (286 + 24 * sin(t + j * 2) + 13 * cos(u * 13));
      const y = 87 + 1082 * u;
      p.save();
      p.globalAlpha *= 0.83 * sin(PI * u);
      oval(
        p,
        x,
        y,
        2.7 + 2.1 * sin(t * 2 + j),
        6 + (j % 4),
        j % 3 || turmeric ? "#ef971d" : "#bc3f23",
        j + t * 1.63,
      );
      p.restore();
    }
  }
  if (gust <= 0) return;
  p.save();
  p.globalAlpha *= gust;
  for (let i = 0; i < 23; i++) {
    const u = (t * 0.44 + i * 0.473) % 1;
    const x = 882 * u - 80;
    const y = 605 - 91 * sin(PI * u) + 39 * sin(i * 2.4 + u * 9);
    oval(p, x, y, 2 + 1.8 * sin(i + t * 5), 4 + (i % 6), i % 4 ? "#ed991d" : "#c64b27", t * 3 + i);
  }
  p.restore();
}

// Parakeets alight below the date. Use a separate clock for each bird's
// approach, wing strokes, final hops along the ridge and head movements.
function roofParakeet(p: Pen, t: number, side: number) {
  const time = t - (side > 0 ? 0.47 : 0.08);
  if (time <= 0) return;
  const land = ease(time / 1.86);
  const flap = sin(time * 19 + side);
  const hop = Math.max(0, Math.min(3, (time - 2.1) / 0.88));
  const x = 360 + side * (455 - 316 * land - 36 * hop);
  const y = 645 - 185 * (1 - land) ** 2 - 8 * Math.abs(sin(hop * PI)) + 8 * flap * (1 - land);
  if (x < -70 || x > 790) return;
  p.save();
  p.translate(x, y);
  p.scale(-side * (side === 1 ? 0.93 : 1), side === 1 ? 0.93 : 1);
  if (land === 1) {
    oval(p, 0, 0, 18, 2.5, "#6d301e82");
    for (const dx of [-4, 4]) {
      thread(p, dx, -9, dx, 0, "#5c4023", 1.7);
      thread(p, dx - 2, 0, dx + 4, 0, "#5c4023", 1.7);
    }
  }
  p.translate(0, -14);
  p.rotate(0.4 * (1 - land) + 0.07 * cos(time * 2));
  polygon(p, "#104d42", -7, 0, -56, 23, -34, 10, -58, 16, -9, -3);
  thread(p, -11, 1, -47, 17, "#92ae3d", 1.6);
  oval(p, 0, 0, 16, 10, wash(p, -11, 19, "#256934", "#7ca32f", "#c2cd49"), -0.45);
  p.save();
  p.rotate(-0.44 + (1 - ease((time - 1.26) / 0.65)) * 1.3 * flap);
  oval(p, -10, -1, 14, 7, "#23663c");
  for (let i = 0; i < 4; i++)
    oval(p, -17 + i * 3, 3 - i * 2, 11 - i, 1.65, i % 2 ? "#518d35" : "#115846", 0.09 * i);
  oval(p, -6, -4, 6, 2, "#99ae30");
  p.restore();
  p.translate(9, -10 + 2 * cos(time * 3));
  p.rotate(0.22 * sin(time * 3.8));
  oval(p, 0, 3, 8, 5, "#183a2e", 0.39);
  bead(p, 1, -1, 8.8, wash(p, -10, 15, "#cad84e", "#5f9832"));
  p.beginPath();
  p.moveTo(7, -4);
  p.quadraticCurveTo(17, -3, 12, 6);
  p.lineTo(6, 1);
  p.fillStyle = "#bd3721";
  p.fill();
  bead(p, 4, -4, 2.25, butter);
  bead(p, 4, -4, 1.45, "#142825");
  p.restore();
}

const tulsi: Film = (s) => {
  const { p, t, kind, celebration } = s;
  const gust = transition(s);
  const presence = 1 - gust;
  const evening = celebration === "sangeet";
  const haldi = celebration === "haldi";
  const alternate = kind === "event" && s.alternateVenue && !celebration;
  const twilight = evening ? presence : 0;
  // Time runs continuously across the cut so the timber frame and toran
  // never jump. Keep even the closest view inside the carved door posts.
  const zoom = 1 + 0.025 * (1 - ease(t / 3.7)) + 0.004 * (1 - cos(t * 0.45));
  p.save();
  p.translate(360, 780);
  p.scale(zoom, zoom);
  p.translate(-360, -780);
  s.picture(0, 0, 720, 1280);
  if (evening || haldi || celebration === "mehndi") {
    p.save();
    p.globalAlpha *= presence;
    if (evening) {
      // Let the door carving catch warm light even when the sky turns blue.
      box(p, "#21102d62");
      p.beginPath();
      p.moveTo(30, 1280);
      p.lineTo(30, 170);
      p.quadraticCurveTo(62, 101, 162, 58);
      p.lineTo(558, 58);
      p.quadraticCurveTo(658, 101, 690, 170);
      p.lineTo(690, 1280);
      p.closePath();
      p.clip();
      box(p, wash(p, 58, 1120, "#181331ff", "#2a173bec", "#773552c9", "#39153055", "#280f2800"));
      for (let i = 0; i < 35; i++) {
        const x = 73 + ((i * 173) % 574),
          y = 121 + ((i * 93) % 486);
        sparkle(p, x, y, 1.9 + 1.6 * sin(t * 1.81 + i), "#ffdb9095");
      }
    } else {
      box(p, wash(p, 0, 1100, haldi ? "#fbb40054" : "#638d573f", "#fff1b240", "#e98a2400"));
    }
    p.restore();
  }
  p.save();
  p.globalAlpha *= 1 - twilight;
  glow(p, 133, 635, 118 + 14 * sin(t * 1.43), "#fff6bea8");
  glow(p, 133, 635, 233 + 24 * sin(t * 0.86), "#ffcc524a");
  p.restore();
  courtyardLamps(p, t, twilight);
  if (kind === "cover" || kind === "closing") {
    p.save();
    p.globalAlpha *= presence;
    p.beginPath();
    p.rect(31, 425, 658, 286);
    p.clip();
    for (const d of sides) roofParakeet(p, s.local, d);
    p.restore();
  }

  // A manually chosen setting fills the lower doorway. Automatic events
  // keep the same painted courtyard, changing its light and decorations.
  if (alternate) {
    p.save();
    p.globalAlpha *= presence;
    arch(p, 31, 598, 658, 720);
    stroke(p, foil(p, 30, 600, 659, 80), 12);
    p.clip();
    s.venue(31, 598, 658, 686, 0.5, 0.95);
    p.restore();
  }
  for (const d of sides) {
    s.layer("toran", 360 + d * 143, 79 + 2.4 * sin(t * 1.13 + d), 298, 0.014 * cos(t * 1.13 + d));
  }
  courtyardWind(p, t, gust, haldi);
  p.restore();

  p.save();
  p.globalAlpha *= presence;
  s.text(360, 370 - 9 * s.exit, kind === "cover" ? 0.94 : 0.93, {
    ink: evening ? "#fff0cf" : celebration === "mehndi" ? "#204c36" : "#73251c",
    gold: evening ? "#ffc076" : "#9b5915",
    face: kind === "cover" || kind === "event" ? "calligraphy" : "book",
    layout: kind === "cover" ? "press" : "duet",
  });
  p.restore();
};

function ripples(p: Pen, t: number, y: number, depth: number, c: string) {
  for (let j = 0; j < 76; j++) {
    const a = j * 1.76 + t * 2.3;
    const x = 360 + sin(j * 12.7) * 297 + 11 * cos(a),
      cy = y + ((j * 97) % depth) + 3 * sin(a);
    oval(p, x, cy, 13 + 12 * sin(a), 1.4, c);
  }
}
// The two painted leaves meet at x=360. Foreshorten each towards its own
// hinge, keeping the shadow on the stationery beneath it.
function peacockDoors(s: Stage) {
  const { p, t } = s;
  const turn = ease((t - 0.53) / 1.86);
  if (turn >= 1) return;
  const w = 360 * (1 - turn);
  const light = sin((PI * turn) / 2);
  for (const d of sides) {
    p.save();
    p.translate(360 + d * 360, 640);
    p.scale(-d, 1);
    const shade = p.createLinearGradient(w, 0, w + 102, 0);
    shade.addColorStop(0, "#47140587");
    shade.addColorStop(1, "#48150500");
    p.globalAlpha *= 1 - turn;
    box(p, shade, w, -640, 102, 1280);
    p.restore();
    p.save();
    p.translate(360 + d * 360, 640);
    p.scale(w / 360, 1 + 0.17 * light);
    const left = d === 1 ? -360 : 0;
    p.beginPath();
    p.rect(left, -641, 360.5, 1282);
    p.clip();
    s.layer("rajDoors", -360 * d, 0, 722);
    p.restore();
  }
}

// Two garland chains hang from a gold rail. The seat travels in a shallow
// arc and its cast shadow stays on the terrace, below the couple's feet.
function gardenSwing(s: Stage) {
  const { p, t } = s;
  const a = 0.055 * sin((t - 4.4) * 1.78);
  const size = 448;
  const y = 716;
  const metal = foil(p, 0, y - 3, 0, 8);
  thread(p, 80, y, 640, y, "#824916", 8);
  thread(p, 80, y, 640, y, metal, 6);
  // Three scallops of jasmine, wound around the bar between the two chains.
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 23; i++) {
      const u = i / 22;
      const x = 180 + 120 * (j + u);
      const h = y + 3 + sin(PI * u) * (16 + 2 * cos(t * 1.78 + j));
      bead(p, x, h, 4.2, "#b77a3f");
      bead(p, x, h - 0.8, 3.75, i % 9 === 0 ? "#c64c46" : "#fff6d8");
      bead(p, x - 0.6, h - 2.3, 1.8, "#fffdea");
    }
  }
  for (const d of sides) {
    const x = 360 + d * 180;
    for (const k of [60, 180, 246]) {
      const bx = 360 + d * k;
      oval(p, bx - 9, y - 2, 12, 4, "#577032", 0.55);
      oval(p, bx + 9, y - 2, 12, 4, "#374e31", -0.55);
      daisy(p, bx, y, 10, "#be323c");
    }
    thread(p, x, y, x - 17 * sin(a), y + 21 + 180 * d * sin(a), brass, 3);
    jewel(p, x, y + 2, 6, "#19573d");
  }
  oval(p, 360 - 424 * sin(a), 1193, 181, 14, "#782a1825");
  oval(p, 360 - 424 * sin(a), 1192, 126, 8, "#70210b21");
  p.save();
  p.translate(360, y);
  p.rotate(a);
  s.layer("rajSwing", 0, 18 + size / 2, size);
  p.restore();
}

function raasLights(p: Pen, t: number) {
  for (const side of sides) {
    p.save();
    p.translate(360, 0);
    p.scale(side, 1);
    for (const row of [0, 1]) {
      const y = 696 + row * 58;
      p.beginPath();
      p.moveTo(0, y);
      p.quadraticCurveTo(188, y + 92, 337, y - 87);
      stroke(p, "#ffd88cbe", 1.45);
      for (let i = 0; i < 10; i++) {
        const u = (i + 0.5) / 10;
        const x = 376 * u - 39 * u * u;
        const by = y + 184 * u - 271 * u * u + 5;
        glow(p, x, by, 17 + 6 * cos(3 * t + i + row), "#ffb438af");
        bead(p, x, by, 3.7, "#fff2a8");
      }
    }
    p.restore();
  }
}

function gardenRitual(s: Stage, page: number) {
  const { p, t, timing } = s;
  const event = timing.paintingAt(page);
  const setting = timing.venueAt(page);
  const night = event === "sangeet";
  s.picture(0, 0, 720, 1280);
  p.save();
  p.beginPath();
  p.rect(18, 18, 684, 1244);
  p.clip();
  if (night) {
    box(p, wash(p, 0, 1280, "#143632cd", "#00333bea", "#043e46f5", "#0b344695", "#24143680"));
    raasLights(p, t);
  } else if (event) {
    const tone = event === "mehndi" ? "#7eae654f" : event === "haldi" ? "#ffc31266" : "#ef7b8844";
    box(p, wash(p, 0, 1160, "#fff7d100", tone, "#fbe09600"));
  }
  p.save();
  p.beginPath();
  p.rect(116, 1000, 488, 75);
  p.clip();
  ripples(p, t, 1005, 62, night ? "#ffbf7d66" : "#fff9ca88");
  p.restore();
  glow(p, 360, 124, 105 + 9 * cos(t * 1.6), night ? "#ffb343a1" : "#fff6bead");
  s.ganapati(360, 124, 142);
  if (event) {
    const size = night ? 446 : 480;
    const left = 360 - size / 2;
    const top = 1207 - size;
    oval(p, 360, 1200, size * 0.51, 18, "#73290933");
    s.venue(left, top, size, size, 0.5, 0.5, page);
    if (event === "wedding") {
      // The flame and sparks rise out of the havan kund between the couple.
      p.save();
      p.translate(left + size * 0.521, top + size * 0.823);
      p.scale(0.91, 0.91);
      p.translate(-357, -535);
      havanLight(p, t);
      p.restore();
    } else if (event === "mehndi") {
      p.save();
      p.translate(0, 53);
      marigoldButterfly(p, t);
      p.restore();
    }
  } else if (setting && setting !== "destination") {
    p.save();
    arch(p, 102, 704, 516, 502);
    p.closePath();
    stroke(p, foil(p, 102, 700, 516, 450), 14);
    p.clip();
    s.venue(102, 704, 516, 502, 0.5, 0.88, page);
    p.restore();
  } else {
    gardenSwing(s);
  }
  terracePetals(p, t, event !== "haldi");
  p.restore();
}

// A diagonal crease travels from the bottom right corner to the top left.
// Paint the next illustration under the turning sheet, so a seek midway
// through the turn is identical to live playback.
function kankotriPage(s: Stage) {
  const { p, exit } = s;
  const x = 836 - 952 * exit;
  const angle = 0.164;
  const curl = 126 * sin(PI * exit);
  p.save();
  p.translate(x, 640);
  p.rotate(angle);
  p.beginPath();
  p.rect(0, -900, 1200, 1800);
  p.clip();
  p.rotate(-angle);
  p.translate(-x, -640);
  gardenRitual(s, s.index + 1);
  p.restore();
  p.save();
  p.translate(x, 640);
  p.rotate(angle);
  const shade = p.createLinearGradient(0, 0, 104, 0);
  shade.addColorStop(0, "#422709ab");
  shade.addColorStop(1, "#42270900");
  box(p, shade, 0, -900, 104, 1800);
  const paper = p.createLinearGradient(-curl, 0, 0, 0);
  ["#8e582a", "#ffe5b5", "#fff8db", "#e4bb7e", "#965824"].forEach((c, i) =>
    paper.addColorStop(i / 4, c),
  );
  box(p, paper, -curl, -900, curl + 0.5, 1800);
  p.scale(curl / 126, 1);
  box(p, "#972127", -120, -900, 19, 1800);
  for (let y = -690; y < 720; y += 24) {
    polygon(p, "#ffcb6b", -110, y - 8, -104, y, -110, y + 8, -116, y);
    bead(p, -110, y, 2.5, "#981b20");
  }
  p.restore();
}

const kankotri: Film = (s) => {
  const { p, index, kind, timing } = s;
  const event = timing.paintingAt(index);
  const night = event === "sangeet";
  gardenRitual(s, index);
  p.save();
  p.globalAlpha *= 1 - s.exit;
  s.text(360, kind === "event" ? 436 : 445, 0.97, {
    layout: kind === "event" ? "duet" : "press",
    face: kind === "family" ? "book" : "calligraphy",
    italic: false,
    ink: night ? "#ffefc9" : event === "mehndi" ? "#1c4a37" : "#831c2d",
    gold: night ? "#faca6b" : "#a66017",
  });
  p.restore();
  if (s.exit > 0 && kind !== "closing") kankotriPage(s);
  if (!index) peacockDoors(s);
};

// A flower releases its petals from the sides of the canopy. Keep their fall
// outside the lettering and let them drift inwards below the couple's faces.
function terracePetals(p: Pen, t: number, rose: boolean) {
  for (let i = 0; i < (rose ? 5 : 1); i++) {
    const side = i % 2 ? -1 : 1;
    const u = (t * (0.111 + (i % 5) * 0.018) + 0.618 * i) % 1;
    const y = 38 + 1260 * u;
    const turn = t * 2.5 + i * 5;
    const x =
      360 +
      side *
        (289 + 39 * sin(u * 14 + i) + 22 * cos(t + i) - ease((y - 900) / 340) * ((i * 59) % 236));
    const r = 0.48 + 0.12 * (i % 6);
    p.save();
    p.globalAlpha *= 0.88 * ease(u * 6) * ease((1 - u) * 8);
    p.translate(x, y);
    p.rotate(0.9 * sin(4 * u + i) + turn * 0.48);
    p.scale(r * (0.59 + 0.42 * cos(turn)), r);
    const pink = rose || i % 4 === 1;
    p.beginPath();
    p.moveTo(0, 11);
    p.bezierCurveTo(-14, 0, -10, -15, 0, -9);
    p.bezierCurveTo(10, -17, 13, -1, 0, 11);
    p.fillStyle = pink
      ? wash(p, -12, 23, "#ffb39c", "#ed5366", "#87213c")
      : wash(p, -12, 23, "#ffdb48", "#ff9902", "#bb3c0c");
    p.fill();
    p.beginPath();
    p.moveTo(-5, -9);
    p.quadraticCurveTo(-6, 0, 0, 9);
    stroke(p, "#fff8c38a", 1.2);
    p.restore();
  }
}

// The butterfly visits the two brass pots. Its wings slow to a fan as it
// settles, and its flight clears the lettering and both faces.
function marigoldButterfly(p: Pen, t: number) {
  const local = t % 8;
  const reverse = t % 16 >= 8;
  const flight = ease((local - 0.56) / 4.74);
  const u = reverse ? 1 - flight : flight;
  const airborne = sin(PI * u);
  const x = 96 + 529 * u;
  const y = 652 + 174 * (1 - u) ** 7 + 196 * u ** 7 + 10 * sin(u * 5 * PI) * airborne;
  const flap = sin(t * 3.6 + 16 * PI * flight);
  const heading = (reverse ? -1 : 1) * (1 - 2 * ease((local - 5.5) / 1.9));
  p.save();
  p.translate(x, y);
  p.rotate(heading * (0.55 - 0.27 * cos(PI * u) + 0.24 * sin(u * 6 * PI)));
  const scale = 0.72 + 0.22 * airborne;
  p.scale(scale, scale);
  for (const side of sides) {
    p.save();
    p.scale(side * (0.59 + 0.38 * flap + 0.11 * side), 1);
    p.beginPath();
    p.moveTo(0, -4);
    p.bezierCurveTo(4, -14, 21, -25, 29, -24);
    p.bezierCurveTo(28, -9, 23, -1, 14, 1);
    p.bezierCurveTo(27, 11, 11, 23, 1, 6);
    p.closePath();
    p.fillStyle = wash(p, -24, 40, "#59221c", "#f56a18", "#ffcd46", "#d2440d");
    p.fill();
    stroke(p, "#59251f", 2.5);
    for (let j = 0; j < 4; j++) {
      const dx = 25 - j * 3.3,
        dy = -19 + j * 5.24;
      thread(p, 1, 1, dx, dy, "#6e331b99", 0.85);
      bead(p, dx, dy, 1.55, "#fff7cc");
    }
    thread(p, 0, -5, 5, -15, "#4e2718", 1);
    p.restore();
  }
  oval(p, 0, 1, 1.9, 9, "#4e2718");
  p.restore();
}

function terraceLights(p: Pen, t: number) {
  for (const side of sides) {
    p.beginPath();
    p.moveTo(360 + side * 355, 32);
    p.quadraticCurveTo(360 + side * 300, 126, 360 + side * 190, 50);
    stroke(p, "#eab76d", 1.5);
    for (let i = 0; i < 11; i++) {
      const u = i / 10;
      bead(
        p,
        360 + side * (355 - 110 * u - 55 * u * u),
        36 + 188 * u - 170 * u * u,
        4 + 0.5 * sin(i + t),
        "#ffe2a1",
      );
    }
  }
}

// Continue the jasmine ropes of the garden swing from the painted ends.
function swingRopes(p: Pen, t: number) {
  for (const side of sides) {
    const x = 360 + side * 338;
    const sway = 5 * sin(t * 1.7 + side);
    p.beginPath();
    p.moveTo(x, 208);
    p.quadraticCurveTo(x + 2 * sway, 426, x, 646);
    stroke(p, "#98602c", 4);
    stroke(p, butter, 1.5);
    for (let j = 0; j < 28; j++) {
      const u = j / 27;
      const cx = x + sway * u * (1 - u) * 4;
      const y = 216 + u * 422;
      oval(p, cx - 5, y, 4.6, 8, "#b79b55", -0.65);
      oval(p, cx + 5, y, 4.6, 8, "#b79b55", 0.65);
      for (const d of sides) oval(p, cx + 5 * d, y - 1, 3.8, 7, "#fff9dd", 0.65 * d);
      if (j % 9 === 0) daisy(p, cx, y, 13, "#fff9d6");
    }
  }
}

// A single length of embroidered silk passes the camera. Both sides of a cut
// meet at travel = 0, where the fabric extends beyond both canvas edges.
function saffronVeil(s: Stage, travel: number) {
  const { p, t } = s;
  const cx = 360 - 1180 * travel;
  const edge = (y: number) => cx + 103 * sin(y * 0.0039 - 1.8 * t) + 46 * cos(y * 0.006 + t);
  p.save();
  p.beginPath();
  for (let y = -40; y <= 1320; y += 10) p.lineTo(edge(y) - 575, y);
  for (let y = 1320; y >= -40; y -= 10) p.lineTo(edge(y) + 575, y);
  p.closePath();
  p.clip();
  box(p, "#f9b024");
  s.layer("dupatta", cx, 640 + 96 * travel, 1690, 0.058 * sin(t * 1.6));
  const zari = foil(p, 0, 0, 780, 1280);
  for (const d of sides) {
    if (Math.abs(cx + d * 540 - 360) > 568) continue;
    p.beginPath();
    for (let y = -40; y < 1321; y += 10) p.lineTo(edge(y) + d * 543, y);
    stroke(p, "#ad4a1e", 63);
    stroke(p, zari, 60);
    stroke(p, "#d25019", 48);
    stroke(p, "#ffde7f", 40);
    stroke(p, "#ad341b", 36);
    for (let i = -1; i < 39; i++) {
      const y = 35 * i - travel * 23;
      const x = edge(y) + d * 543;
      daisy(p, x, y, 12, "#ffcf58");
      bead(p, x, y, 3, parchment);
    }
  }
  p.restore();
}

// The cover, family, photo and Haldi pages share the same terrace. Reserve
// the veil for a change of scenery, even if events are added or reordered.
function terraceAt(timing: Stage["timing"], page: number) {
  const painting = timing.paintingAt(page);
  if (painting) return painting === "haldi" ? null : painting;
  const setting = timing.venueAt(page);
  return setting && setting !== "destination" ? "custom-" + setting : null;
}

const haldi: Film = (s) => {
  const { p, kind, t, timing, index } = s;
  const painting = terraceAt(timing, index);
  const night = painting === "sangeet" || painting === "custom-sangeet";
  const wedding = painting === "wedding";
  const garden = painting === "mehndi";
  const custom = painting?.startsWith("custom-");
  const cover = kind === "cover";
  const arrival = 1 - ease(t / 3.8);
  p.save();
  const zoom = 1 + 0.008 * arrival;
  p.translate(360, 858);
  p.scale(zoom, zoom);
  p.translate(-360, -858);
  if (custom) {
    s.venue(0, 0, 720, 1280);
    if (night)
      box(
        p,
        wash(p, 0, 790, "#0d153a", "#1d224af0", "#2b2451df", "#171d488a", "#10174100"),
        0,
        0,
        720,
        790,
      );
    else
      box(
        p,
        wash(p, 0, 790, "#fff0cf", "#ffedcaef", "#fff1d6f0", "#ffe8c8da", "#fff1d600"),
        0,
        0,
        720,
        790,
      );
  } else {
    (painting ? s.venue : s.picture)(0, 0, 720, 1280);
    if (night) terraceLights(p, t);
    else if (garden) swingRopes(p, t);
    else if (!wedding) {
      marigoldButterfly(p, t);
    }
  }
  p.restore();
  if (!night) terracePetals(p, t, wedding || garden);
  // Leave the greeting clear of the centre leaves throughout the sway.
  if (!night && !garden && !wedding)
    s.layer("toran", 360, -16 + 4 * sin(t * 1.4) - 14 * arrival, 764, 0.012 * sin(t * 1.12));
  p.save();
  p.globalAlpha *= 1 - s.exit;
  s.text(360, 351, 1, {
    face: kind === "closing" ? "calligraphy" : "fashion",
    italic: cover,
    ink: night ? "#fff0d4" : garden ? "#164837" : wedding ? "#731735" : "#792719",
    gold: night ? "#ffd27e" : "#a1501f",
    layout: cover ? "duet" : "press",
  });
  p.restore();
  if (s.exit > 0 && terraceAt(timing, index + 1) !== painting)
    saffronVeil(s, -Math.sqrt(1 - s.exit));
  else if (index && s.enter < 1 && terraceAt(timing, index - 1) !== painting)
    saffronVeil(s, Math.sqrt(s.enter));
};

function flame(p: Pen, x: number, y: number, scale: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  glow(p, 0, -30, 105 + 10 * sin(9 * t), "#ff9b04ce");
  for (let i = 0; i < 4; i++) {
    const h = 87 - i * 15 + 6 * sin(t * 12 + i),
      b = 9 * sin(t * 6 + i);
    p.beginPath();
    p.moveTo(0, 0);
    p.bezierCurveTo(-41 + i * 7, -8, 6, -44, b, -h);
    p.bezierCurveTo(1, -49, 44 - i * 7, -12, 0, 0);
    p.fillStyle = ["#ff6609", "#ffb310", "#fff182", "#fffde0"][i];
    p.fill();
  }
  p.restore();
}
function diya(p: Pen, x: number, y: number, k: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(k, k);
  p.beginPath();
  p.moveTo(-41, 0);
  p.quadraticCurveTo(-6, 60, 44, 0);
  p.fillStyle = foil(p, -45, 0, 82, 0);
  p.fill();
  oval(p, 0, 0, 43, 8, "#f79e22");
  oval(p, 0, -3, 39, 4, "#ffd765");
  flame(p, 0, -4, 0.74, t);
  p.restore();
}
// The four paintings share the same steps and waterline. All light sources are
// registered to that 720 x 1280 view, before the camera moves.
function havanLight(p: Pen, t: number) {
  const pulse = 0.5 + 0.28 * sin(7.5 * t) + 0.14 * sin(18 * t) + 0.08 * cos(23 * t);
  p.save();
  p.globalCompositeOperation = "source-over";
  glow(p, 357, 518, 102 + 44 * pulse, "#ff781269");
  glow(p, 357 + 4 * sin(5 * t), 505 - 14 * pulse, 32 + 20 * pulse, "#ffb40cab");
  // A bright, wavering core follows the shape of the painted fire.
  for (let i = -1; i <= 1; i++) {
    const x = 357 + 13 * i;
    const bend = 6 * sin(6 * t + i * 2.4) + 3 * cos(14 * t + i);
    const top = 475 + 21 * Math.abs(i) + 7 * sin(t * 9 + 3 * i);
    p.beginPath();
    p.moveTo(x - 8, 535);
    p.bezierCurveTo(x - 14, 518, x + bend * 2, top + 28, x - bend, top);
    p.bezierCurveTo(x + 14 + bend, top + 26, x + 4, 516, x + 10, 535);
    p.fillStyle = wash(p, top, 538 - top, "#ff680000", "#ffc13fcf", "#fff4a0ad");
    p.fill();
  }
  for (const side of sides) {
    glow(p, 360 + side * 103, 465, 107 + 34 * pulse, "#fc641826");
    glow(p, 360 + side * 318, 560, 40 + 10 * sin(6 * t + side), "#ffbe5391");
  }
  p.restore();
  for (let i = 0; i < 21; i++) {
    const u = (t * (0.35 + (i % 5) * 0.052) + 0.618 * i) % 1;
    const x = 357 + (16 + 63 * u) * sin(i * 27 + u * 5.3) + 11 * sin(u * 13 + i);
    const y = 520 - u * (133 + (i % 7) * 19);
    const r = (1 - u) * (0.8 + (i % 4) * 0.42);
    glow(p, x, y, 6 * r, "#ff9a388e");
    oval(p, x, y, r * 0.64, r * 1.64, "#fff19d", 0.3 * cos(i + t * 5));
  }
}

// Fine trails open and fall under gravity in the empty sky over the dancers.
function palaceFireworks(p: Pen, t: number) {
  for (const [i, x] of [191, 452, 321].entries()) {
    const u = (t * 0.29 + i / 3) % 1;
    if (u > 0.65) continue;
    const y = [91, 96, 65][i];
    const reach = [82, 64, 48][i] * (1 - (1 - u) ** 8);
    p.save();
    p.globalAlpha *= 0.87 * ease((0.65 - u) / 0.4);
    glow(p, x, y, 38 * (1 - u) ** 9, "#ffcc738d");
    for (let j = 0; j < 34; j++) {
      const angle = j * 2.4;
      const r = reach * (0.72 + 0.28 * sin(j * 6.89));
      const dx = cos(angle) * r,
        dy = sin(angle) * r;
      const fall = 148 * u * u;
      const tx = x + dx,
        ty = y + dy + fall;
      p.beginPath();
      p.moveTo(x + dx * 0.48, y + dy * 0.48);
      p.quadraticCurveTo(tx, ty - fall, tx, ty);
      stroke(p, i === 1 ? "#ff98b17a" : "#ffd7937d", 0.9);
      bead(p, tx, ty, 1.25 + 0.68 * cos(t * 13 + j), "#fff0c0");
    }
    p.restore();
  }
}

// Light broken into short, independently moving strokes on the surface.
function lamplight(p: Pen, x: number, y: number, depth: number, width: number, t: number) {
  p.save();
  const opacity = p.globalAlpha;
  for (let j = 0; j < 17; j++) {
    const u = j / 17;
    const wave = t * 2.6 - j * 1.3 + x * 0.17;
    const offset = (sin(wave) + cos(j * 37.5 + t)) * width * (0.24 + u);
    p.globalAlpha = opacity * (1 - u) * (0.49 + 0.27 * cos(wave - t));
    oval(
      p,
      x + offset,
      y + u * depth + 1.4 * sin(wave),
      width * (0.14 + 0.69 * sin(wave + j * 4) ** 2),
      0.55 + 0.55 * (1 - u),
      j % 4 ? "#e98733" : "#ffda85",
    );
  }
  p.restore();
}

function lotusLight(s: Stage, x: number, y: number, w: number, phase: number) {
  const { p, t } = s;
  const sway = t * 1.92 + phase;
  const flicker = 0.86 + 0.09 * sin(7 * t + phase) + 0.05 * cos(13 * t);
  x += 7 * sin(t * 0.37 + phase) + 2.5 * cos(sway);
  y += 3.5 * sin(sway) + 7 * cos(t * 0.32 + phase);
  const base = y + w * 0.21;
  glow(p, x, y, w * 0.77, "#ee5b1529");
  lamplight(p, x, base, 0.88 * w, w * 0.16, t);
  for (let i = 0; i < 2; i++) {
    const u = (sway * 0.26 + 0.5 * i) % 1;
    p.save();
    p.globalAlpha *= (1 - u) * 0.49;
    p.beginPath();
    p.ellipse(x, base, w * (0.4 + 0.46 * u), w * (0.044 + 0.085 * u), 0, 0, tau);
    stroke(p, "#febf69", 1.2);
    p.restore();
  }
  s.layer("floatingDiya", x, y, w, 0.035 * sin(sway - 1), x > 360);
  glow(p, x, y - w * 0.14, w * 0.41 * flicker, "#ff9e2a80");
  glow(p, x, y - w * 0.16, w * 0.12 * flicker, "#fff7c2d2");
}

// A few lanterns ascend from the palace steps while the shore recedes into
// darkness. Their clock runs continuously across both sides of the change.
function palaceLanterns(s: Stage, dusk: number) {
  if (!dusk) return;
  const { p, t } = s;
  p.save();
  p.globalAlpha *= dusk;
  s.layer("palaceNight", 360, 352, 720);
  // Carry the same dark water across the seam between two different paintings.
  box(p, wash(p, 675, 37, "#080e2300", "#080e23"), 0, 675, 720, 37);
  box(p, wash(p, 712, 568, "#080e23", "#05091a"), 0, 712, 720, 568);
  for (let i = 0; i < 44; i++) {
    const u = (t * (0.12 + 0.032 * cos(i * 8)) + i * 0.618) % 1;
    const x = 40 + ((i * 87) % 640) + 24 * cos(3 * i + t * 0.65);
    const y = 607 - 671 * u;
    const r = (3 + ((i * 7) % 13)) * (1 - 0.54 * u);
    p.save();
    p.globalAlpha *= ease(u * 6);
    p.translate(x, y);
    p.rotate(0.14 * sin(i + t * 1.5));
    glow(p, 0, 0, r * 4.9, "#ff801b7c");
    p.beginPath();
    p.moveTo(-r * 0.7, r);
    p.bezierCurveTo(-r, -1.6 * r, -r, -1.3 * r, 0, -1.3 * r);
    p.bezierCurveTo(r, -1.3 * r, r, -1.6 * r, r * 0.7, r);
    p.closePath();
    p.fillStyle = wash(p, -1.3 * r, 2.3 * r, "#c43912", "#ff9b21", "#ffe687");
    p.fill();
    oval(p, 0, r, r * 0.7, 0.22 * r, "#fff7b7");
    p.restore();
  }
  p.restore();
}

function lakesideSet(timing: Stage["timing"], page: number) {
  const painting = timing.paintingAt(page);
  if (painting) return painting;
  const setting = timing.venueAt(page);
  return setting && setting !== "destination" ? "custom-" + setting : "mandap";
}

const agni: Film = (s) => {
  const { p, t, timing, index, kind } = s;
  const scene = lakesideSet(timing, index);
  const dusk =
    s.exit && scene !== lakesideSet(timing, index + 1)
      ? s.exit
      : index && s.enter < 1 && scene !== lakesideSet(timing, index - 1)
        ? 1 - s.enter
        : 0;
  const custom = scene.startsWith("custom-");
  // Hold the waterline at y = 674 as the camera settles on the courtyard.
  const zoom = 1 + 0.021 * (1 - ease(t / 4.3)) + 0.005 * (1 - cos(t * 0.57));
  p.save();
  p.translate(360, 674);
  p.scale(zoom, zoom);
  p.translate(-360, -674);
  if (custom) {
    s.picture(0, 0, 720, 1280);
    s.venue(0, 0, 720, 626, 0.5, 0.94);
    box(p, wash(p, 563, 64, "#230a1600", "#461814bb", "#290f16"), 0, 563, 720, 64);
  } else {
    (scene === "mandap" ? s.picture : s.venue)(0, 0, 720, 1280);
    if (scene === "mandap") havanLight(p, t);
    if (scene === "sangeet") palaceFireworks(p, t);
    if (scene === "mehndi") {
      for (const [x, y] of [
        [126, 221],
        [241, 169],
        [381, 132],
        [655, 194],
      ]) {
        glow(p, x, y, 56 + 14 * sin(t * 4 + x), "#ffbd4b88");
        glow(p, x, y, 19 + 3 * sin(t * 7 + y), "#fff7c1c0");
      }
    }
    if (scene === "haldi") {
      glow(p, 460 + 43 * sin(t * 0.73), 84, 245, "#ffca7099");
      p.save();
      p.beginPath();
      p.rect(0, 0, 720, 622);
      p.clip();
      terracePetals(p, t, false);
      p.restore();
    }
  }
  palaceLanterns(s, dusk);
  for (const side of sides) {
    p.save();
    p.globalAlpha *= 1 - dusk;
    for (const dx of [77, 103, 129, 156, 184, 226, 267]) {
      const x = 360 + side * dx;
      glow(p, x, 628, 17 + 6 * sin(t * 5 + dx), "#ffb42d73");
    }
    p.restore();
    for (const dx of [109, 195, 273, 321]) {
      lamplight(p, 360 + side * dx, 678, dx > 250 ? 136 : 50, dx > 250 ? 25 : 10, t);
    }
  }
  p.restore();

  // Seven lights drift in the foreground, leaving the central column open.
  for (const [i, [x, y, w]] of [
    [138, 710, 32],
    [551, 703, 24],
    [644, 741, 44],
    [55, 851, 58],
    [663, 935, 62],
    [54, 1097, 76],
    [663, 1216, 86],
  ].entries()) {
    lotusLight(s, x, y, w, i * 2.39);
  }
  p.save();
  p.globalAlpha *= 1 - s.exit;
  s.text(360, 978, kind === "cover" ? 1.01 : 1, {
    face: kind === "cover" || kind === "closing" ? "calligraphy" : "fashion",
    layout: "press",
    ink: "#fff1d7",
    gold: "#f2bf74",
  });
  p.restore();
};

// From the terraces to street level, looking through an illuminated scroll.
// The camera and the horse continue travelling under the moving hem.
const miniature: Film = (s) => {
  const { p, t, u, kind, local } = s;
  const end = kind === "closing",
    dance = s.celebration === "sangeet",
    cover = kind === "cover";
  const dark = dance || end;
  const raised = cover ? 1 - ease((local - 0.37) / 1.92) : 0;
  const pan = 1 + 0.2 * raised + 0.055 * cos(PI * u);
  const titleY = end ? 902 : 384 - 558 * raised;
  const top = end ? -103 : kind === "event" ? 647 : 484 - 349 * raised;
  const w = (kind === "event" ? 999 : 1400) * pan;
  const sky = dark ? "#0b2538" : "#153e45";
  box(p, sky);
  (kind === "event" ? s.venue : s.picture)(
    360 - w * 0.5 + 162 * (0.5 - u),
    top,
    w,
    (kind === "event" ? 666 : 932) * pan,
    0.5,
    0.56,
  );
  if (end) {
    box(p, wash(p, 253, 527, "#08273800", "#082738"), 0, 253, 720, 676);
    s.actor(90 + 555 * u, 433, 0.75, 815 * u);
  } else {
    box(p, wash(p, top, kind === "event" ? 72 : 305, sky, sky + "00"), 0, top, 720, 305);
    if (cover) s.actor(67 + 694 * u, 1181 - 96 * raised, 0.98, 708 * u);
    s.layer("balcony", 360 + 123 * (0.5 - u), 1304 - 81 * raised, 1062);
  }
  const length = 628 + 101 * raised;
  p.save();
  p.translate(360, titleY);
  const gold = foil(p, -319, -249, 714, 630);
  // Narrow folds at either edge, with a small gold finial at each scallop.
  p.save();
  shadow(p, 29);
  p.beginPath();
  p.moveTo(-305, -length * 0.5);
  p.lineTo(305, -length * 0.5);
  p.lineTo(305, 247);
  for (let j = 0; j < 5; j++) {
    const x = 305 - j * 122;
    p.quadraticCurveTo(x - 61, j === 2 ? 388 : j % 2 ? 338 : 296, x - 122, 247);
  }
  p.closePath();
  p.fillStyle = dark
    ? wash(p, -285, 597, "#081b31", "#123e4a", "#0a202f")
    : wash(p, -285, 597, "#ac381d", "#9b192e", "#580e2a");
  p.fill();
  stroke(p, gold, 6);
  p.restore();
  for (const d of sides) {
    thread(p, d * 287, -length * 0.5, d * 287, 245, gold, 2);
    for (let j = 0; j < 33; j++) bead(p, d * 295, j * 16 - 279, 3, gold);
  }
  for (let j = -2; j <= 2; j++) {
    const y = 316 - Math.abs(j) * 22;
    const x = 122 * j;
    jewel(p, x, y, 9, "#cb4333");
    bell(p, x, y + 9, 0.12 * cos(1.8 * t + j), 0.66);
  }
  s.text(0, -11, 0.98, {
    face: dance ? "calligraphy" : "fashion",
    ink: "#fff3c7",
    gold: "#ffc470",
    layout: cover ? "press" : "inline",
  });
  p.restore();
  s.layer("toran", 360, 16 + 7 * sin(t), 768, 0.017 * cos(t));
  if (dance) for (let i = 0; i < 6; i++) diya(p, 54 + i * 121, 1163, 0.67, t + i);
  const a = transition(s);
  if (a > 0) {
    // A rolling screen advances in one direction at the cut.
    const y = (s.exit ? 1 : -1) * (1 - a) * 1430;
    p.save();
    p.translate(0, y);
    silk(p, "#0e3940", "#275d59");
    zari(p, 14, 16, 692, 1248, t);
    for (let j = 0; j < 3; j++) {
      blossom(p, 360, 290 + j * 350, 155, 1, 0.05 * t + j, [
        "#feb654",
        "#0a2d37",
        "#94612b",
        "#faf0bc",
      ]);
    }
    for (const e of [0, 1280])
      box(p, wash(p, e - 19, 38, "#7c421e", "#ffe395", "#bc7628"), 0, e - 19, 720, 38);
    p.restore();
  }
};

function pillarFrame(p: Pen, y: number, edge: string) {
  for (let j = 0; j < 4; j++) {
    arch(p, 22 + j * 7, y + j * 10, 676 - 14 * j, 1320 - y);
    stroke(p, j % 2 ? edge : foil(p, 12, 0, 710, 0), j === 0 ? 12 : 3);
  }
  for (const side of sides)
    for (let j = 0; j < 11; j++) {
      const x = 360 + side * 328,
        cy = 423 + j * 86;
      jewel(p, x, cy, 6, edge);
      thread(p, x, cy + 11, x, cy + 75, brass, 2);
    }
}
function bird(p: Pen, x: number, y: number, scale: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  p.rotate(0.24 * sin(t));
  polygon(p, parchment, -40, 6, -17, 3, 14, -3, 2, 8, -26, 17);
  oval(p, 0, 2, 20, 8, parchment, -0.21);
  bead(p, 17, -5, 7, parchment);
  bead(p, 20, -6, 1.4, wine);
  polygon(p, "#d99452", 22, -5, 34, -3, 22, -1);
  for (let j = 0; j < 6; j++) {
    p.save();
    p.rotate(0.12 * j);
    const flap = sin(t * 5.6 + 0.07 * j);
    oval(
      p,
      -15,
      -21 * flap,
      6,
      9 + 17 * Math.abs(flap),
      j % 2 ? "#fffbe0" : "#efe0c5",
      -0.29 * flap,
    );
    p.restore();
  }
  p.restore();
}
const ganesh: Film = (s) => {
  const { p, t, kind, local, u } = s;
  const end = kind === "closing",
    event = kind === "event",
    archY = 118 + 26 * (1 - s.enter);
  box(p, wash(p, 0, 1280, "#edd7ab", "#ffeed5", "#ffb98a"));
  arch(p, 19, archY, 682, 1310);
  p.fillStyle = wash(p, 120, 1160, "#fff2cf", "#fffdf0", "#ffebdc", "#f8b184");
  p.fill();
  if (!event) {
    p.save();
    arch(p, 19, archY, 682, 1310);
    p.clip();
    s.picture(-292 + u * 65, 856, 1212, 487, 0.59, 0.49);
    box(p, wash(p, 640, 648, "#ffeed600", "#ffe8d4", "#ffdcc792", "#ffd2a551"), 0, 640, 720, 648);
    p.restore();
    glow(p, 360, 173, 290, "#fff9c0ad");
  }
  pillarFrame(p, archY, "#be7c4b");
  for (const side of sides) {
    for (let j = 0; j < 9; j++)
      daisy(p, 360 + side * (75 + 30 * j), 100 + 2.43 * j * j, 12, "#dc793d");
    thread(p, 360 + side * 253, 183, 360 + side * 253, 353, brass);
    bell(p, 360 + side * 253, 338, 0.1 * cos(t + side), 1.26);
  }
  const blessing = kind === "cover" ? 1 - ease((local - 0.55) / 1.36) : 0;
  const y = 164 + 231 * blessing;
  glow(p, 360, y, 172 + 99 * blessing, "#fff9bc");
  s.ganapati(360, y, 218 + 248 * blessing);
  if (event) {
    p.save();
    arch(p, 99, 813, 522, 459);
    p.clip();
    s.venue(99, 813, 522, 459, 0.41 + 0.23 * u, 0.7);
    p.restore();
    arch(p, 99, 813, 522, 459);
    stroke(p, foil(p, 91, 0, 517, 0), 6);
    for (const d of sides) diya(p, 360 + d * 269, 1197, 1.17, t + d);
  } else if (end) {
    for (const side of sides)
      s.actor(360 + side * (172 + 18 * sin(t)), 1175, 0.49, t * 57, "horse");
    blossom(p, 360, 1016, 67, 1, t * 0.15, [wine, red, brass, emerald]);
  } else {
    box(p, wash(p, 1162, 44, "#e4b77e00", "#b06c30", "#e19f56"), 0, 1162, 720, 120);
    const x = -148 + 1140 * u;
    s.actor(x + 244, 1162, 0.34, (1140 * u) / 0.34);
    s.actor(x, 1167, 0.45, (1140 * u) / 0.45, "palanquin");
    s.actor(x - 242, 1170, 0.45, (1140 * u) / 0.45, "horse");
  }
  if (!event) s.layer("balcony", 360 + 88 * (0.5 - u), 1294, 921);
  bird(p, ((t * 92 + 430) % 864) - 65, 335 + 41 * sin(t), 0.86, t);
  s.text(360, (event ? 527 : 597) + 322 * blessing, event ? 0.9 : 1.01, {
    ink: "#8d2324",
    gold: "#bb7328",
    face: "classic",
    layout: event ? "compact" : "press",
  });
  const a = transition(s);
  if (a > 0) {
    const edge = (s.exit ? 1 : -1) * 1436 * (1 - a);
    p.save();
    p.translate(0, edge);
    box(p, wash(p, 0, 1280, "#e59540", "#fff4ca", "#f4b75c"));
    for (const side of sides) {
      p.save();
      p.translate(360, 640);
      p.scale(side, 1);
      for (let j = 0; j < 12; j++) {
        p.rotate(PI / 12);
        polygon(p, "#c1591821", 0, 0, 32, -940, 133, -940);
      }
      p.restore();
    }
    for (let i = 0; i < 3; i++)
      ring(p, 360, 640, 210 + 24 * i, foil(p, 70, 310, 610, 613), i % 2 ? 3 : 6);
    s.ganapati(360, 640, 399);
    s.layer("balcony", 360, 1197, 824);
    s.layer("balcony", 360, 81, 824, PI);
    p.restore();
  }
};

function lotus(p: Pen, x: number, y: number, k: number, v: number) {
  p.save();
  p.translate(x, y);
  p.scale(k, k);
  oval(p, 0, 4, 82, 17, "#48815a", -0.06);
  for (let j = 4; j >= 0; j--)
    for (const side of sides) {
      p.save();
      p.rotate(side * (0.23 * j + (0.5 * v * j) / 4));
      p.beginPath();
      p.moveTo(0, 0);
      p.bezierCurveTo(-22, -19, -25, -40, 0, -73);
      p.bezierCurveTo(25, -40, 22, -19, 0, 0);
      p.fillStyle = wash(p, -74, 77, j % 2 ? "#be3260" : "#e34b7b", "#f6a1a5", "#fff8db");
      p.fill();
      stroke(p, "#fff1c9", 1.5);
      p.restore();
    }
  oval(p, 0, -3, 19, 6, "#ffd585");
  p.restore();
}
const pond: Film = (s) => {
  const { p, t, kind, local, u } = s;
  const end = kind === "closing",
    v = ease(local / 2.4),
    event = kind === "event";
  const scale = 1 + 0.16 * (1 - v);
  s.picture(360 * (1 - scale), 1280 * (1 - scale), 720 * scale, 1280 * scale, 0.51, 0.5);
  if (s.alternateVenue) {
    p.save();
    p.beginPath();
    p.ellipse(360, 957, 235, 142, 0, 0, tau);
    p.clip();
    s.venue(125, 815, 470, 284, 0.49, 0.78);
    p.restore();
    p.beginPath();
    p.ellipse(360, 957, 235, 142, 0, 0, tau);
    stroke(p, foil(p, 140, 0, 440, 0), 5);
  }
  ripples(p, t, 1108, 166, "#fff7e887");
  for (let i = 0; i < 7; i++) {
    const x = 126 + 78 * i,
      h = (i === 3 ? 196 : 116 + 40 * cos(i * 2.1)) * (end ? 0.66 : 1);
    p.save();
    p.translate(x, 0);
    p.rotate(0.05 * sin(t * 1.9 + i));
    const drop = h * ease((local - i * 0.087) / 1.22);
    if (drop > 0) {
      thread(p, 0, 0, 0, drop, brass, 1.3);
      for (let k = 0; k < drop - 4; k += 24) bead(p, 0, k, 4, k % 48 ? "#e36b75" : parchment);
      daisy(p, 0, drop, 13, "#ce446c");
      bell(p, 0, drop + 4, 0.12 * cos(t * 1.7 + i), i === 3 ? 1.76 : 0.94);
    }
    p.restore();
  }
  const ty = event ? 534 : 577;
  for (const side of sides) {
    s.layer(
      "gardenia",
      360 + side * 336,
      90,
      252,
      side * (0.26 + 0.036 * sin(0.77 * t + side)),
      side > 0,
    );
    s.layer("gardenia", 360 + side * 356, 1299, 391 + 121 * (1 - v), side * 0.22, side > 0);
  }
  // A blue butterfly settles on the lily as its petals open.
  if (!event) {
    const flight = ease(local / 5.25);
    const flap = Math.abs(cos(10 * t));
    p.save();
    p.translate(
      895 - 644 * flight + 26 * cos(t) * (1 - flight),
      670 + 469 * flight - 76 * sin(PI * 3 * flight),
    );
    p.rotate(-0.34 + 0.37 * sin(t * 1.7));
    for (const d of sides) {
      p.save();
      p.scale(d * (0.24 + 0.76 * flap), 1);
      for (const k of [0, 1]) {
        const size = k ? 14 : 23;
        oval(p, 18, k ? 12 : -9, size, 12, "#0a3540", k ? 0.61 : -0.62);
        oval(p, 16, k ? 11 : -8, size * 0.8, 9, "#187f89", k ? 0.61 : -0.62);
        oval(p, 12, k ? 7 : -5, size * 0.58, 4, "#93ced5", k ? 0.61 : -0.62);
        bead(p, 24, k ? 15 : -13, 2.7, parchment);
      }
      thread(p, 0, -6, 6, -21, "#281426", 1);
      p.restore();
    }
    oval(p, 0, 0, 3, 14, "#1b2425");
    p.restore();
  }
  s.text(360, ty, 1.01, {
    face: "calligraphy",
    ink: "#5f3649",
    gold: "#967039",
    layout: event ? "inline" : "script",
  });
  for (let j = 0; j < 4; j++) {
    const x = 61 + j * 202 + 13 * sin(t * 0.51 + j);
    const y = 1164 + (j % 2) * 83 + 9 * sin(t + j * 1.72);
    lotus(p, x, y, 0.7 + 0.48 * sin(j + 1.45), 0.4 + 0.55 * v);
  }
  if (end)
    for (let j = 0; j < 3; j++)
      bird(p, u * 1070 - 164 - j * 91, 376 - j * 38 + 24 * cos(t), 1 - j * 0.14, t + j);
  const a = transition(s);
  if (a > 0) {
    // Pass through an opening flower at water level.
    for (const side of sides) {
      p.save();
      p.translate(360 + side * 933 * (1 - a), 1279);
      p.scale(side, 1);
      p.rotate(0.23 * (1 - a));
      oval(p, 315, 0, 565, 1580, "#eea4aa");
      oval(p, 247, 0, 467, 1544, "#ffe3d3");
      p.restore();
    }
    const open = ease((a - 0.48) / 0.52);
    for (let j = 0; j < 9; j++) {
      p.save();
      p.translate(360, 1376);
      p.rotate((j - 4) * 0.197 * open);
      const r = 1435 * open;
      p.beginPath();
      p.moveTo(0, 0);
      p.bezierCurveTo(-302, -r * 0.4, -197, -r * 0.82, 0, -r);
      p.bezierCurveTo(197, -r * 0.82, 302, -r * 0.4, 0, 0);
      p.fillStyle = wash(p, -r, Math.max(1, r), "#db6579", "#ffe6ce", "#f7a4ac");
      p.fill();
      stroke(p, "#f6c38b", 2);
      p.restore();
    }
  }
};

// From close on the joined hands to a terrace on Lake Pichola. The
// balustrade travels farther than the people and the distant shore.
const varmala: Film = (s) => {
  const { p, t, local, u, kind } = s;
  const closing = kind === "closing",
    event = kind === "event";
  const close = kind === "cover" ? 1 - ease((local - 0.25) / 2.48) : 0;
  const gold = foil(p, 26, 96, 692, 322);
  box(p, wash(p, 0, 1280, "#081e32", "#124b57", "#de9b81", "#faa778"));
  const y = closing ? -165 : 410 - 336 * close;
  const w = 1320 + 184 * close;
  const h = closing ? 877 : 930 + 339 * close;
  if (!event) s.picture(360 - w * 0.5 + 95 * sin(u * 1.66), y, w, h, 0.5, 0.42);
  if (closing) {
    box(p, wash(p, 452, 341, "#0a344100", "#113848", "#0c3041"), 0, 452, 720, 833);
  } else {
    box(p, wash(p, 0, y + 487, "#071e30", "#144754", "#15515c", "#15515c00"), 0, 0, 720, y + 487);
    if (!event) ripples(p, t, 950, 321, "#fff6d45e");
  }
  if (!event) {
    const size = 544 + 560 * close - (closing ? 62 : 0);
    const top = closing ? 80 : 676 - 407 * close - 18 * sin(u * PI);
    const x = 360 - 4 * close + 5 * sin(u * PI);
    glow(p, x - 15, top + 58, 185 + 210 * close, "#ffe69eb8");
    for (let j = 0; j < 3; j++)
      bird(p, -160 + u * 1078 - j * 64, top + 30 + 20 * sin(j + t) + j * 34, 0.54 - j * 0.1, t + j);
    s.layer("varmalaCouple", x, top + size * 0.625, size);

    s.layer("balcony", 360, closing ? 635 : 1241 + 286 * close, 905 + 279 * close);
  } else {
    // The event illustration occupies the whole lower terrace.
    s.venue(-20 - u * 38, 647, 796, 642, 0.5, 0.6);
    box(p, wash(p, 292, 510, "#14475400", "#144754", "#104654", "#18566000"), 0, 292, 720, 510);
    s.layer("balcony", 360, 1293, 873);
  }
  // The roses sweep across the lens in opposite directions during the handoff.
  const a = transition(s);
  if (!closing) {
    for (const d of sides) {
      p.beginPath();
      p.moveTo(360 + d * 389, 14);
      p.quadraticCurveTo(360 + d * 225, 149, 360, 43);
      stroke(p, gold, 1.7);
      for (let j = 0; j < 22; j++) {
        const v = j / 22;
        const x = 360 + d * (389 * (1 - v) ** 2 + 450 * v * (1 - v));
        const y = 14 * (1 - v) ** 2 + 298 * v * (1 - v) + 43 * v * v;
        bead(p, x, y, 3.1, j % 3 ? butter : gold);
      }
    }
    jewel(p, 360, 52, 13, wine);
  }
  s.text(360, closing ? 959 : 365 - 452 * close, closing ? 0.94 : 1.05, {
    face: "calligraphy",
    ink: "#fff3db",
    gold: "#ffd593",
    layout: event ? "inline" : "script",
  });
  shower(p, t, ["#ae173f", "#de4560", "#fff1d4", "#ec7781"], 9, 0.32);
  for (const d of sides) {
    const x = 360 + d * (329 - 132 * a);
    const angle = d * (0.16 + 0.054 * sin(t + d) - 0.3 * a);
    s.layer("rose", x, closing ? 265 : 89 + 125 * a, 182 + 638 * a, angle, d === 1);
    s.layer("rose", x, 1190 - 142 * a, 162 + 655 * a, PI - angle, d < 0);
  }
  if (a > 0.56) {
    const r = ease((a - 0.56) / 0.44);
    glow(p, 360, 640, r * 1620, "#6a142c");
    s.layer("rose", 420, 708, 1090 * r, 0.42 * r);
  }
};

// The first rays fall through a carved doorway. A pair of hanging jasmine
// garlands rises clear of the newlyweds and returns to frame the final note.
const pranam: Film = (s) => {
  const { p, t, kind, u, local } = s;
  const event = kind === "event",
    closing = kind === "closing";
  const open = ease((local - 0.14) / 1.98);
  const pull = kind === "cover" ? 1 - open : 0;
  const hinge = Math.max(1 - open, s.exit);
  const metal = foil(p, 55, 92, 649, 847);
  box(p, wash(p, 0, 1280, "#173c32", "#376252", "#123b34"));
  p.save();
  arch(p, 32, 52, 656, 1286);
  p.clip();
  box(p, wash(p, 0, 1280, "#fffce9", "#fff1c8", "#df944a"));
  if (event) {
    // Reserve the entire upper portion of the portrait for faces and headpieces.
    const w = 745 + 62 * sin(PI * u);
    s.venue(360 - w * 0.5, 647, w, 725, 0.5, 0);
    box(p, wash(p, 560, 174, "#fff2d100", "#fff2d1", "#fff2d100"), 0, 560, 720, 174);
  } else {
    const w = 1161 + 420 * pull;
    s.picture(360 - w * 0.5 - 55 * u, 547, w, 737, 0.46, 0.54);
    box(p, wash(p, 0, 890, "#fff8e0", "#fff8e0", "#fff3d4", "#ffefd100"), 0, 0, 720, 890);
    const lightX = 180 + 200 * u;
    glow(p, lightX, 695, 292, "#fffddb");
    for (let j = 0; j < 11; j++) {
      const x = lightX + (j - 5) * 144 + 32 * sin(j + t * 0.59);
      polygon(p, "#fffbd631", lightX, 693, x, 1280, x + 59, 1280);
    }
    const size = closing ? 399 : 526 + 190 * pull;
    const cy = closing ? 1016 : 994 + 20 * pull;
    oval(p, 360, cy + size * 0.58, size * 0.48, 22, "#551c152f");
    s.layer("pranamCouple", 363, cy, size);
    if (closing) s.layer("balcony", 360, 1260, 798);
  }
  p.restore();
  pillarFrame(p, 52, "#d59b54");
  for (const d of sides) {
    const drop = 267 - 29 * d + 430 * pull;
    p.save();
    p.translate(360 + 257 * d, 0);
    p.rotate(0.04 * sin(t * 0.97 + d));
    thread(p, 0, 0, 0, drop, metal, 2);
    for (let j = 0; j < drop - 13; j += 13) bead(p, 0, j, 5.2, j % 39 ? parchment : metal);
    bell(p, 0, drop, 0.11 * cos(1.95 * t), 1.21);
    p.restore();
    s.layer("gardenia", 360 + d * 256, 50 + pull * 184, 336 + 216 * pull, -d * 0.21, d > 0);
    s.layer("gardenia", 360 + d * 340, 1284 + 21 * d, 305 + 115 * pull, d * 0.3, d > 0);
  }
  s.text(360, closing ? 438 : 413, closing ? 0.93 : 1.01, {
    ink: "#632317",
    gold: "#a46724",
    face: "classic",
    layout: event ? "compact" : "press",
  });
  shower(p, t, ["#fffef4", "#efa735", "#fff5ca"], 31, -0.25);
  if (hinge > 0) {
    // Two lattice doors meet along the spine. Relief and light change with the angle.
    for (const d of sides) {
      p.save();
      p.translate(360 + d * 360, 640);
      p.transform(-d * hinge, 0.18 * sin(hinge * PI), 0, 1, 0, 0);
      p.translate(0, -710);
      box(p, wash(p, 0, 1420, "#0f3733", "#1a5341", "#062f2b"), 0, 0, 362, 1420);
      zari(p, 7, 92, 344, 1236, t);
      for (let j = 0; j < 5; j++) {
        const y = 230 + j * 240;
        ring(p, 178, y, 106, metal, 1.6);
        blossom(p, 178, y, 100, 1, 0.14 * t, [emerald, "#b98239", "#2b5947", "#f4d68f"]);
      }
      s.layer("gardenia", 151, 200, 317, 0.19);
      s.layer("gardenia", 212, 1235, 326, PI + 0.12);
      p.restore();
    }
  }
};

function zari(p: Pen, x: number, y: number, width: number, height: number, t: number) {
  const shift = 128 * cos(0.87 * t);
  const g = foil(p, x + shift, y, width, height * 0.65);
  for (const k of [0, 7, 28, 34]) {
    p.lineWidth = k === 7 ? 4 : 1.6;
    p.strokeStyle = g;
    p.strokeRect(x + k, y + k, width - 2 * k, height - 2 * k);
  }
  for (const d of sides) {
    const cx = x + width * 0.5 + d * (width / 2 - 18);
    const cy = y + height * 0.5 + d * (height / 2 - 18);
    for (let j = 44; j < height - 31; j += 22) oval(p, cx, y + j, 3.9, 8, g, 0.55);
    for (let j = 43; j < width - 31; j += 22) oval(p, x + j, cy, 8, 3.9, g, 0.55);
    for (const edge of [x + 20, x + width - 20]) jewel(p, edge, cy, 10, "#dc173e");
  }
}
function silk(p: Pen, c: string, d: string) {
  box(p, wash(p, 0, 1280, c, d, c));
  for (let y = 0; y < 1280; y += 5) thread(p, 0, y, 720, y - 52, "#e9b59110", 1);
  for (let y = 21; y < 1380; y += 83)
    for (let x = (y % 2) * 45; x < 785; x += 90) {
      for (let j = 0; j < 4; j++)
        oval(
          p,
          x + 9 * cos((j * PI) / 2),
          y + 9 * sin((j * PI) / 2),
          8,
          4,
          "#fcc77b1e",
          (j * PI) / 2,
        );
      bead(p, x, y, 2, "#f9c77144");
    }
}
const shubh: Film = (s) => {
  const { p, t, kind, local } = s;
  const end = kind === "closing",
    event = kind === "event";
  const reveal = ease((local - 0.05) / 1.53),
    seam = Math.max(1 - reveal, s.exit);
  const metal = foil(p, 28 + 237 * cos(t * 0.88), 13, 720, 917);
  silk(p, "#430a21", "#9c112e");
  zari(p, 14, 14, 692, 1252, t);
  p.save();
  p.translate(360, 559);
  p.rotate(t * 0.017);
  for (let j = 0; j < 48; j++) {
    p.rotate(tau / 48);
    p.beginPath();
    p.moveTo(0, -268);
    p.bezierCurveTo(-34, -347, 10, -421, 0, -506);
    stroke(p, "#fff3ac24", 1.5);
  }
  p.restore();
  if (event) {
    p.save();
    arch(p, 101, 85, 518, 430);
    p.clip();
    s.venue(101, 85, 518, 430, 0.5, 0.73);
    p.restore();
    arch(p, 101, 85, 518, 430);
    stroke(p, metal, 8);
    s.text(360, 827, 0.97, { ink: butter, gold: "#ffba54", face: "classic" });
  } else {
    const y = end ? 313 : 258;
    glow(p, 360, y, 215, "#ff8f2c5c");
    for (let j = 0; j < 3; j++) ring(p, 360, y, 143 + j * 9, metal, j % 2 ? 5 : 1.8);
    for (let j = 0; j < 48; j++) {
      const a = (tau * j) / 48;
      const r = 164 + 9 * cos(j * PI);
      sparkle(p, 360 + cos(a) * r, y + r * sin(a), 5 + 3 * cos(j + 2 * t), metal);
    }
    s.ganapati(360, y, 252);
    s.text(360, end ? 775 : 726, 0.99, {
      face: "fashion",
      italic: true,
      ink: "#fff4c5",
      gold: "#edb455",
    });
  }
  for (let j = 0; j < 3; j++) {
    const x = 360 + (j - 1) * 116;
    diya(p, x, 1154 - 31 * (j % 2), j % 2 ? 1.1 : 0.74, t + j);
  }
  for (const d of sides) {
    s.layer(
      "rose",
      360 + d * 345,
      kind === "closing" ? 203 : 1179,
      284,
      d * (0.49 + 0.045 * cos(t + d)),
      d > 0,
    );
    s.layer("rose", 360 + d * 371, kind === "closing" ? 1191 : 101, 228, PI + d * 0.4, d < 0);
    for (let j = 0; j < 6; j++) {
      const y = 204 + j * 163;
      sparkle(p, 360 + d * 313, y, 4 + 3 * sin(t * 2 + j), metal);
    }
  }
  // Rigid covers pivot around two vertical hinges, with the foil spine visible at the fold.
  if (seam > 0) {
    for (const d of sides) {
      p.save();
      p.translate(360 + d * 360, 640);
      p.transform(-d * seam, 0.11 * sin(PI * seam), 0, 1, 0, 0);
      p.translate(0, -695);
      const cloth = p.createLinearGradient(0, 0, 360, 0);
      ["#501028", "#b71833", "#8f1025", "#4f0924"].forEach((c, j) => cloth.addColorStop(j / 3, c));
      box(p, cloth, 0, 0, 362, 1390);
      zari(p, 15, 76, 330, 1233, t);
      for (let i = 0; i < 6; i++)
        blossom(p, 181, 199 + 198 * i, 83, 1, 0, ["#dd9435", "#b92037", "#fad885", "#b52039"]);
      thread(p, 359, 0, 359, 1382, butter, 4);
      p.restore();
    }
    if (seam > 0.7) {
      const r = ease((seam - 0.7) / 0.3) * 158;
      bead(p, 360, 640, r, metal);
      bead(p, 360, 640, r * 0.91, wine);
      s.ganapati(360, 640, r * 1.58);
    }
  }
};
function kalashVessel(s: Stage, x: number, y: number, w: number) {
  const { p, t } = s;
  const metal = foil(p, x - 220, y - 21, 462, 131);
  glow(p, x, y, w * 0.89, "#ecbc536b");
  p.save();
  p.translate(x, y);
  p.rotate(-t * 0.055);
  for (let i = 0; i < 38; i++) {
    p.rotate(tau / 38);
    polygon(p, "#fff3a927", 0, -w * 0.42, -4, -w * 0.75, 6, -w * 0.65);
  }
  p.restore();
  ring(p, x, y, 0.57 * w, metal, 1.4);
  for (let i = 0; i < 32; i++) {
    const a = (i * PI) / 16 + 0.09 * t;
    const d = w * (0.6 + 0.016 * cos(8 * a));
    sparkle(p, x + d * cos(a), y + d * sin(a), 3.5 + 2 * sin(t * 3 + i), metal);
  }
  oval(p, x, y + w * 0.603, w * 0.46, 13, "#0a170da6");
  s.layer("kalashPot", x, y, w);
}
const kalash: Film = (s) => {
  const { p, t, kind, u } = s;
  const end = kind === "closing",
    event = kind === "event";
  const open = s.enter * (1 - s.exit);
  silk(p, "#350d34", "#7e1744");
  const h = 584 * open + 12;
  p.save();
  p.beginPath();
  p.rect(43, 640 - h, 634, h * 2);
  p.clip();
  silk(p, "#042e36", "#076054");
  zari(p, 54, 63, 612, 1154, t);
  s.layer("toran", 360, 31 + 7 * cos(t), 693, 0.01 * sin(t));
  if (event) {
    s.text(360, 409, 0.93, { face: "book", ink: "#fff1cb", gold: "#f7cb75", layout: "inline" });
    p.save();
    p.beginPath();
    p.roundRect(118, 702, 484, 348, 174);
    p.clip();
    s.venue(118, 702, 484, 348, 0.29 + 0.42 * u, 0.72);
    p.restore();
    p.beginPath();
    p.roundRect(118, 702, 484, 348, 174);
    stroke(p, foil(p, 99, 772, 488, 0), 5);
    kalashVessel(s, 360, 1090, 122);
  } else {
    const y = end ? 946 : 355;
    kalashVessel(s, 360, y, end ? 254 : 306);
    s.text(360, end ? 480 : 812, 0.98, {
      face: "book",
      ink: "#fff5c6",
      gold: "#f9bd6b",
      layout: "press",
    });
    if (!end) for (const d of sides) diya(p, 360 + d * 179, 1101, 0.79, t + d);
  }
  p.restore();
  for (const d of sides) {
    const y = 640 + h * d;
    box(
      p,
      wash(p, y - 26, 52, "#794321", "#ffc05b", "#fff6ae", "#ae6526", "#77331f"),
      27,
      y - 26,
      666,
      52,
    );
    for (const side of sides) {
      jewel(p, 360 + side * 321, y, 25, "#c63549");
      jewel(p, 360 + side * 287, y, 12, "#0b584f");
    }
    for (let j = 0; j < 22; j++) oval(p, 105 + j * 24, y, 6, 14, "#95421c80", 0.49);
  }
};
export const cards: Record<string, Film> = {
  "post-delivered": post,
  "tulsi-aangan": tulsi,
  kankotri,
  "haldi-noon": haldi,
  "agni-pheras": agni,
  chitrakatha: miniature,
  "ganesh-yatra": ganesh,
  "gulabi-talab": pond,
  varmala,
  pranam,
  "shubh-vivah": shubh,
  "mangal-kalash": kalash,
};
