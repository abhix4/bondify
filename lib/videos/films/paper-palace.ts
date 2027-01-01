import type { Film, Stage } from "./stage";

type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const { PI, sin } = Math;
const cream = "#fff2ce";
const jade = "#105054";
const pine = "#073739";
const coral = "#e55e48";
const wine = "#8e2e32";
const saffron = "#f5ad42";
const petal = "M0 0Q-25 -25 0 -66Q25 -25 0 0";
const star = "M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10";

function paper(p: Pen, top: string, bottom: string, end = 1280) {
  const paint = p.createLinearGradient(0, 0, 0, end);
  paint.addColorStop(0, top);
  paint.addColorStop(1, bottom);
  return paint;
}

// Only the browser has Path2D. The gallery also imports these films on the server.
const shapes = new Map<string, Path2D>();
function shape(outline: string) {
  let path = shapes.get(outline);
  if (!path) {
    path = new Path2D(outline);
    shapes.set(outline, path);
  }
  return path;
}

function cut(p: Pen, outline: string, color: Paint, depth = 0) {
  if (depth) {
    p.save();
    const d = (depth * p.canvas.width) / 720;
    p.shadowColor = "#59120f80";
    p.shadowOffsetX = d * 0.4;
    p.shadowOffsetY = d;
    p.shadowBlur = d * 1.5;
  }
  p.fillStyle = color;
  p.fill(shape(outline));
  if (depth) p.restore();
}

function dot(p: Pen, x: number, y: number, r: number, color: Paint) {
  p.fillStyle = color;
  p.beginPath();
  p.arc(x, y, r, 0, 2 * PI);
  p.fill();
}

function flower(p: Pen, x: number, y: number, scale: number, yellow = false) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  for (let i = 0; i < 12; i++) {
    cut(p, petal, yellow ? (i % 2 ? saffron : "#ffe58b") : i % 2 ? coral : "#ffa16c");
    p.rotate(PI / 6);
  }
  dot(p, 0, 0, 18, wine);
  dot(p, 0, 0, 13, saffron);
  cut(p, star, cream);
  p.restore();
}

// Concentric cusped openings, cut from single sheets so the shadows follow the scallops.
const arch =
  "M-500 1420V-200H500V1420H300V260 Q300 211 261 203 Q278 150 213 146 Q208 95 147 95 Q120 53 81 62 Q32 43 0 0 Q-32 43 -81 62 Q-120 53 -147 95 Q-208 95 -213 146 Q-278 150 -261 203 Q-300 211 -300 260 V1420Z";

function proscenium(p: Pen, t: number, open: number) {
  p.save();
  p.translate(360, 0);
  for (const [width, top, color] of [
    [280, 146, "#ffa170"],
    [291, 118, cream],
    [295, 111, coral],
    [312, 78, wine],
    [324, 59, saffron],
    [327, 53, jade],
  ] as const) {
    p.save();
    p.translate(0, top + (1 - open) * (146 - top) * 0.35);
    p.scale((width - 4 * (1 - open)) / 300, 1);
    cut(p, arch, color, color === coral || color === jade ? 0 : 8);
    p.restore();
  }
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    for (let i = 0; i < 3; i++) {
      p.save();
      p.translate(336, 11);
      p.rotate(-1.72 - i * 0.66);
      p.scale(1.55, 1.9);
      cut(p, petal, "#35887a", 4);
      p.scale(0.35, 0.87);
      cut(p, petal, jade);
      p.restore();
    }
    for (let i = 0; i < 4; i++) {
      flower(p, 82 + i * 77, [46, 67, 111, 180][i], [0.33, 0.46, 0.65, 0.46][i]);
    }
    for (let i = 0; i < 11; i++) {
      dot(p, 342, 320 + i * 66, 3, saffron);
    }
    p.restore();
  }
  p.save();
  p.translate(0, 32);
  p.rotate(0.05 * sin(2 * t));
  p.fillStyle = saffron;
  p.fillRect(-1, 0, 2, 160);
  for (let i = 0; i < 5; i++) dot(p, 0, i * 18 + 91, 4, saffron);
  flower(p, 0, 184, 0.49);
  dot(p, 0, 222, 4, wine);
  p.restore();
  p.restore();
}

const dome = "M-40 0C-58 -38 -7 -43 0 -66 C7 -43 58 -38 40 0Z";
const rib = "M-20 0 Q-28 -32 0 -66 Q28 -32 20 0Z";
const niche = "M-11 0V-24Q-11 -31 -6 -31Q-6 -36 0 -38Q6 -36 6 -31Q11 -31 11 -24V0Z";
function gallery(p: Pen, y: number, count: number, scale: number, shade: string) {
  for (let i = 0; i < count; i++) {
    p.save();
    p.translate((i - (count - 1) / 2) * 34 * scale, y);
    p.scale(scale, scale);
    cut(p, niche, cream);
    p.scale(0.76, 0.92);
    cut(p, niche, shade);
    p.fillStyle = "#9637376b";
    p.fillRect(-1, -26, 2, 26);
    p.restore();
  }
}

function pavilion(p: Pen, x: number, y: number, scale: number, lit: boolean) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  const shade = lit ? "#ffdb81" : wine;
  p.fillStyle = wine;
  p.fillRect(-2, -87, 4, 27);
  dot(p, 0, -77, 5, saffron);
  cut(p, dome, lit ? pine : coral, 4);
  cut(p, rib, lit ? jade : "#ff9163");
  p.fillStyle = cream;
  p.fillRect(-48, -4, 96, 5);
  p.fillStyle = lit ? jade : "#ffac75";
  p.fillRect(-43, 0, 86, 188);
  p.fillStyle = lit ? pine : wine;
  p.fillRect(-50, 0, 100, 4);
  gallery(p, 43, 3, 0.84, shade);
  p.fillStyle = cream;
  p.fillRect(-48, 43, 96, 5);
  p.fillStyle = wine;
  p.fillRect(-46, 48, 92, 5);
  gallery(p, 90, 3, 0.82, shade);
  p.fillStyle = cream;
  p.fillRect(-45, 92, 90, 3);
  gallery(p, 158, 1, 1.65, shade);
  p.fillStyle = saffron;
  p.fillRect(-44, 157, 88, 3);
  p.restore();
}

const dunes = "M-100 843Q105 815 298 973Q560 877 820 824V1280H-100Z";
const ridge = "M-100 950C162 798 478 1070 830 840V1280H-100Z";
const cypress = "M0 -134C-14 -102 -47 -6 0 0C50 -8 14 -102 0 -134";
const bank = "M-90 1068Q63 1101 160 1146Q459 1080 816 1067V1350H-90Z";

function palace(p: Pen, s: Stage) {
  const lit = s.celebration === "sangeet";
  const yellow = s.celebration === "haldi";
  const drift = sin(s.t * 0.52);
  p.save();
  p.translate(drift * 12, 0);
  cut(p, dunes, lit ? "#b494af" : "#f7b681", 6);
  p.translate(-24 * drift, 0);
  cut(p, ridge, lit ? "#866588" : "#f59367", 8);
  p.restore();

  p.save();
  const center = 360 + drift * 6;
  const rise = 52 * (1 - s.enter);
  p.translate(center, 978 + rise);
  if (lit) p.translate(0, 26);
  else if (yellow) p.translate(0, 44);
  for (const side of [-1, 1]) {
    pavilion(p, side * 219, -29, 0.77, lit);
    pavilion(p, side * 147, 6, 0.58, lit);
    pavilion(p, side * 81, -33, 0.73, lit);
  }
  p.fillStyle = lit ? "#7a4060" : "#d9503f";
  p.fillRect(-254, 52, 508, 148);
  gallery(p, 97, 15, 1, lit ? saffron : wine);
  const vows = !s.manualArtwork && s.timing.venueAt(s.index) === "destination";
  if (vows) {
    // A garlanded mandap in the foreground on the wedding day.
    p.scale(1.1, 1.1);
    p.fillStyle = wine;
    p.fillRect(-112, -70, 224, 210);
    p.fillStyle = cream;
    p.fillRect(-121, -71, 242, 8);
    for (const x of [-104, 104]) {
      p.fillRect(x - 6, -67, 12, 204);
      p.fillRect(x - 11, -56, 22, 8);
    }
    p.translate(0, -71);
    p.scale(2.5, 1.15);
    cut(p, dome, coral, 4);
    cut(p, rib, "#ff9163");
    p.scale(0.4, 1 / 1.15);
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 12; i++) {
        const y = 7 + 45 * sin((PI * i) / 12) + 1.5 * sin(s.t * 2 + i / 4);
        dot(p, side * 8.3 * i, y, 6, i % 3 ? saffron : cream);
      }
    }
    for (let i = 1; i < 7; i++) {
      for (const side of [-1, 1]) dot(p, 90 * side, i * 21 + 24, 3.6, saffron);
    }
    // A small hand-cut flame above the altar.
    p.translate(0, 143);
    p.fillStyle = cream;
    p.fillRect(-36, 0, 72, 11);
    p.rotate(0.1 * sin(6 * s.t));
    cut(p, petal, saffron);
    p.scale(0.58, 0.63);
    cut(p, petal, cream);
  } else {
    pavilion(p, 0, -64, 1.34, lit);
  }
  p.restore();
  for (const side of [-1, 1]) {
    p.save();
    p.translate(360 + side * 255, 1107);
    for (let i = 0; i < 5; i++) {
      p.translate(-side * 23, 8);
      p.save();
      p.scale(1, 1.21 - i * 0.14);
      cut(p, cypress, i % 2 ? "#24796c" : jade, 5);
      p.restore();
    }
    p.restore();
  }
  cut(p, bank, jade, 10);
  if (lit || yellow || s.celebration === "mehndi") {
    // Marigolds by day, strings of lights at the sangeet.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 17; i++) {
        const x = center + side * 18 * i;
        const y = 836 + (yellow ? 19 : 0) + rise + (49 + 6 * sin(2 * s.t)) * sin((i * PI) / 16);
        if (lit) {
          dot(p, x, y, 6, "#9f592e");
          dot(p, x, y, 4 + 1.5 * sin(s.t * 4 + i / 4), i % 3 ? saffron : cream);
        } else flower(p, x, y, 0.21, yellow && i % 3 !== 0);
      }
    }
  }
}

const blade = "M0 0 Q-46 -120 18 -216 Q59 -92 0 0";
function bouquet(p: Pen, angle: number, yellow: number) {
  for (let i = 0; i < 5; i++) {
    p.save();
    p.rotate(angle + i * 0.35 - 0.54);
    cut(p, blade, i % 2 ? "#429485" : pine, 8);
    p.strokeStyle = "#d9c264";
    p.lineWidth = 2;
    p.beginPath();
    p.moveTo(0, 0);
    p.lineTo(16, -197);
    p.stroke();
    p.restore();
  }
  flower(p, 96, -34, 1);
  flower(p, 22, -96, 0.72);
  flower(p, 20, -4, 0.9);
  if (yellow > 0) {
    p.globalAlpha = yellow;
    flower(p, 96, -34, 1, true);
    flower(p, 20, -4, 0.9, true);
  }
}

function water(p: Pen, s: Stage) {
  const { t } = s;
  p.save();
  p.translate(360, 1200);
  for (let i = 0; i < 17; i++) {
    const x = ((i * 131) % 270) - 135 + 10 * sin(2 * t + i);
    p.fillStyle = i % 3 ? "#35887a" : "#f6c058";
    p.fillRect(x, -70 + i * 9, 19 + (i % 4) * 6, 2.5);
  }
  if (s.kind === "closing") {
    // Two swans drift together and come to rest below the couple's initials.
    for (const side of [-1, 1]) {
      const approach = Math.max(0, 1 - s.local / 4.8);
      p.save();
      p.translate(-side * (9 + approach ** 2 * 120), 14 + 2 * sin(t * 2 + side));
      p.scale(side, 1);
      cut(
        p,
        "M-123 -32Q-88 -24 -65 -29Q-44 -34 -32 -25C-58 -94 -12 -106 -1 -79Q1 -70 -11 -72C-30 -86 -33 -62 -17 -30C3 13 -89 20 -123 -32",
        cream,
        4,
      );
      cut(p, "M-110 -25Q-84 -32 -69 -41Q-31 -60 -32 -16Q-81 1 -110 -25", "#ffd698", 3);
      dot(p, -10, -81, 2.3, pine);
      cut(p, "M-5 -77L9 -68L-6 -72Z", coral);
      p.restore();
    }
    p.restore();
    return;
  }
  p.translate(17 * sin(t * 0.8), 22 + 3 * sin(t * 2));
  p.fillStyle = pine;
  p.beginPath();
  p.ellipse(0, 0, 75, 7, 0, 0, PI * 2);
  p.fill();
  for (let i = -2; i <= 2; i++) {
    p.save();
    p.rotate(i * (0.54 + sin(t) * 0.04));
    cut(p, petal, i % 2 ? coral : "#ffad8d", 4);
    p.restore();
  }
  dot(p, 0, -7, 7, saffron);
  p.restore();
}

// Two sliding doors carry opposite halves of the same rosette. At each edit
// they meet in the exact same position, independent of the next scene's content.
function shutters(p: Pen, open: number) {
  if (open === 1) return;
  for (const side of [-1, 1]) {
    p.save();
    p.translate(360 + side * 366 * open, 630);
    p.scale(side, 1);
    cut(p, "M-1 -700H400V700H-1Z", paper(p, "#b93d37", wine, 600), 13);
    p.fillStyle = saffron;
    p.fillRect(4, -700, 3, 1400);
    p.fillStyle = coral;
    p.fillRect(20, -700, 3, 1400);
    for (let i = -5; i <= 5; i++) {
      dot(p, 195, 76 * i, 3, saffron);
      dot(p, 151, 76 * i + 38, 6, "#ff8b60");
      flower(p, 241, 152 * i, 0.39);
      if (Math.abs(i) > 1) flower(p, 78, 116 * i, 0.62, true);
    }
    p.beginPath();
    p.rect(0, -172, 152, 344);
    p.clip();
    dot(p, 0, 0, 138, saffron);
    dot(p, 0, 0, 132, jade);
    dot(p, 0, 0, 121, pine);
    p.rotate(open * 0.7);
    flower(p, 0, 0, 1.74);
    p.restore();
  }
}

// A fixed, lightly speckled rag paper grain. Never regenerate it between frames.
let grain: CanvasPattern | null | undefined;
function texture(p: Pen) {
  if (grain === undefined && typeof document !== "undefined" && document.createElement) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 180;
    const pen = tile.getContext("2d");
    if (!pen) return;
    const pixels = pen.createImageData(180, 180);
    let seed = 32;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = seed >>> 24;
      pixels.data[i + 3] = 13;
    }
    pen.putImageData(pixels, 0, 0);
    grain = p.createPattern(tile, "repeat");
  }
  if (grain) {
    p.fillStyle = grain;
    p.fillRect(0, 0, 720, 1280);
  }
}

export const paperPalace: Film = (s) => {
  const { p, t } = s;
  const open = s.enter * (1 - s.exit);
  const lit = s.celebration === "sangeet";
  const yellow = s.celebration === "haldi";
  p.fillStyle = lit
    ? paper(p, "#31243e", "#75415c")
    : paper(p, yellow ? "#ffe795" : "#ffefcc", "#fff6dc", 650);
  p.fillRect(0, 0, 720, 1280);
  if (s.manualArtwork && s.timing.venueAt(s.index)) {
    // Carry the cut-paper silhouette through to an editor-selected painting.
    const opening = shape(
      "M60 1290V980Q60 920 113 920 Q112 870 178 870 Q180 839 245 839 Q319 835 360 798 Q401 835 475 839 Q540 839 542 870 Q608 870 607 920 Q660 920 660 980V1290Z",
    );
    p.save();
    p.clip(opening);
    s.venue(60, 796, 600, 490, 0.5, 0.91);
    p.strokeStyle = coral;
    p.lineWidth = 14;
    p.stroke(opening);
    p.strokeStyle = saffron;
    p.lineWidth = 6;
    p.stroke(opening);
    p.restore();
  } else {
    dot(p, 360, 944 - 18 * s.u, 144, lit ? cream : "#ffb449");
    if (s.kind === "cover" || s.kind === "family") {
      // A paper flock crosses the gap between the date and the skyline.
      for (let i = 0; i < 3; i++) {
        p.save();
        p.translate(30 + 93 * s.local - i * 44, 831 - i * 16 + 7 * sin(s.t));
        p.scale(1, 0.7 + 0.58 * sin(4 * t + i));
        cut(p, "M-17 -9Q-5 -12 0 -3Q5 -12 17 -9Q5 -7 0 5Q-5 -7 -17 -9", wine);
        p.restore();
      }
    }
    palace(p, s);
    water(p, s);
  }
  s.text(360, 528, s.kind === "family" ? 0.92 : 1, {
    layout: "press",
    advance: s.kind === "cover" ? 0.62 : 0,
    largeTime: true,
    ink: lit ? cream : "#712534",
    gold: lit ? saffron : "#c26726",
  });
  shutters(p, open);
  proscenium(p, t, open);
  for (const side of [-1, 1]) {
    p.save();
    p.translate(360 + side * 314, 1246);
    p.scale(-side * 1.3, 1.3);
    bouquet(p, 0.28 + sin(t * 1.1 + side) * 0.025, yellow ? open : 0);
    p.restore();
  }
  texture(p);
};
