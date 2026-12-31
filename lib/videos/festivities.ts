// Painted theatre sets for the three invitations in the procession.
type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
type Kind = "mehndi" | "sangeet" | "haldi";
const { sin, cos, PI } = Math;
const tau = PI * 2;
const ivory = "#fff4d8",
  gilt = "#ebb34e";
const marigolds = ["#f7811b", "#ffbd09", "#ffe864", "#fff0bf"];
const meadow = ["#ffdf36", "#f9ab23", "#fff3cf", "#ec5680", "#c6305a"];
const greens = ["#233f33", "#3a623c", "#6f9247", "#9da84e", "#c7c877"];

// Local seeds keep the flowers and foliage identical across frames.
function seed(n: number) {
  return () => {
    n = (1664525 * n + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function wash(p: Pen, x: number, y: number, u: number, v: number, ...cols: string[]) {
  const g = p.createLinearGradient(x, y, u, v);
  cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
  return g;
}
function box(p: Pen, x: number, y: number, w: number, h: number, c: Paint) {
  p.fillStyle = c;
  p.fillRect(x, y, w, h);
}
function oval(p: Pen, x: number, y: number, w: number, h: number, c: Paint, angle = 0) {
  p.fillStyle = c;
  p.beginPath();
  p.ellipse(x, y, w, h, angle, 0, tau);
  p.fill();
}
function dot(p: Pen, x: number, y: number, r: number, c: Paint) {
  oval(p, x, y, r, r, c);
}
function shape(p: Pen, c: Paint, ...points: number[]) {
  p.fillStyle = c;
  p.beginPath();
  for (let i = 0; i < points.length; i += 2) p.lineTo(points[i], points[i + 1]);
  p.closePath();
  p.fill();
}
function line(p: Pen, x: number, y: number, u: number, v: number, c: Paint, w = 1) {
  p.strokeStyle = c;
  p.lineWidth = w;
  p.beginPath();
  p.moveTo(x, y);
  p.lineTo(u, v);
  p.stroke();
}
function stroke(p: Pen, c: Paint, w: number) {
  p.strokeStyle = c;
  p.lineWidth = w;
  p.stroke();
}
function flower(p: Pen, x: number, y: number, r: number, color: string) {
  dot(p, x, y + r * 0.28, r, "#70300c77");
  for (let j = 0; j < 7; j++) {
    const a = (tau * j) / 7;
    dot(p, x + r * 0.61 * cos(a), y + r * 0.61 * sin(a), r * 0.44, color);
  }
  dot(p, x, y, 0.48 * r, "#dd6519");
  dot(p, x - r * 0.14, y - r * 0.14, r * 0.28, "#fff1ad");
}
function shrub(p: Pen, x: number, y: number, w: number, h: number, colors: string[], key: number) {
  const random = seed(key);
  const count = Math.round((w * h) / 38) + 18;
  for (let i = 0; i < count; i++) {
    const a = random() * tau,
      b = Math.sqrt(random());
    const u = x + w * b * cos(a),
      v = y + h * b * sin(a);
    const r = 4 + random() * 8;
    oval(p, u, v + 4, r, r * 0.72, "#102b25aa");
    oval(p, u, v, r, r * 0.72, greens[Math.floor(random() * 4)], a);
    if (i % 4 === 0) flower(p, u, v, r, colors[Math.floor(random() * colors.length)]);
  }
}
function foliage(p: Pen, x: number, y: number, s: number, night = false) {
  const random = seed(Math.abs(x) + 88);
  p.save();
  p.translate(x, y);
  p.scale(s, s);
  for (let i = 0; i < 28; i++) {
    const a = -1.55 + random() * 3.1,
      h = 72 + random() * 95;
    p.save();
    p.rotate(a);
    const w = h * (0.095 + random() * 0.07);
    p.fillStyle = night ? ["#133e4a", "#11545b", "#518776"][i % 3] : greens[i % 4];
    p.beginPath();
    p.moveTo(0, 0);
    p.quadraticCurveTo(-w, -h * 0.71, 5, -h);
    p.quadraticCurveTo(w, -h * 0.5, 0, 0);
    p.fill();
    line(p, 0, 0, 5, -h, "#f2eab14a");
    p.restore();
  }
  p.restore();
}
function cypress(p: Pen, x: number, y: number, h: number, shade: string) {
  const random = seed(x + h);
  for (let i = 0; i < 88; i++) {
    const f = i / 88,
      w = 3 + h * 0.09 * Math.sin(Math.pow(f, 1.55) * PI);
    const u = x + random() * w - w / 2,
      v = y - h * f;
    oval(p, u, v, w * 0.8, 10, shade);
    dot(p, u - w * 0.55, v, 3, "#ffe28d44");
  }
}
function palm(p: Pen, x: number, y: number, s: number, lean: number) {
  p.save();
  p.translate(x, y);
  p.scale(s, s);
  p.beginPath();
  p.moveTo(0, 0);
  p.quadraticCurveTo(lean, -165, lean, -254);
  stroke(p, "#90622d", 12);
  stroke(p, "#cd9347", 5);
  p.translate(lean, -254);
  // Curved blades fan outward from the crown of each coconut palm.
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    for (let i = 0; i < 5; i++) {
      p.save();
      p.rotate(-1.57 + i * 0.47);
      const span = 102 + 34 * sin(i * 0.85);
      for (let j = 0; j < 21; j++) {
        const f = j / 21,
          a = span * f,
          b = 53 * f * f;
        const length = (1 - f ** 2) * 43;
        for (const k of [-1, 1]) {
          p.fillStyle = greens[(i + (j % 2) + 1) % 4];
          const end = a + length * (0.5 + 0.7 * f),
            height = b + length * (k * 0.72 + 0.4 + f * 0.4);
          p.beginPath();
          p.moveTo(a, b);
          p.quadraticCurveTo(a + 4, b + k * length * 0.45, end, height);
          p.quadraticCurveTo(a + 12, b + k * length * 0.45, a + 4, b + 4 * f);
          p.fill();
        }
      }
      p.beginPath();
      p.moveTo(0, 0);
      p.quadraticCurveTo(span / 2, 0, span, 53);
      stroke(p, "#948933", 1.4);
      p.restore();
    }
    p.restore();
  }
  p.restore();
}

function arch(p: Pen, x: number, y: number, w: number, h: number, c: Paint) {
  const r = w / 2;
  p.beginPath();
  p.moveTo(x - r, y + h);
  p.lineTo(x - r, y + r);
  p.bezierCurveTo(x - r, y + r * 0.41, x - 0.25 * r, y + r * 0.28, x, y);
  p.bezierCurveTo(x + 0.25 * r, y + r * 0.28, x + r, y + r * 0.41, x + r, y + r);
  p.lineTo(x + r, y + h);
  p.closePath();
  p.fillStyle = c;
  p.fill();
}

function dome(p: Pen, x: number, y: number, r: number, shade: string, lit: string) {
  p.fillStyle = shade;
  p.beginPath();
  p.moveTo(x - r, y);
  p.bezierCurveTo(x - r * 1.2, y - r * 0.65, x - r * 0.38, y - r * 0.66, x, y - r * 1.12);
  p.bezierCurveTo(x + r * 0.38, y - r * 0.66, x + r * 1.2, y - r * 0.65, x + r, y);
  p.fill();
  for (let i = -2; i <= 2; i++) {
    p.beginPath();
    p.moveTo(x, y - r * 1.1);
    p.quadraticCurveTo(x + r * i * 0.47, y - r * 0.5, x + r * i * 0.37, y);
    stroke(p, lit, 1.6);
  }
  box(p, x - r * 1.1, y, r * 2.2, r * 0.09, gilt);
  line(p, x, y - r, x, y - r * 1.45, gilt, 2);
  dot(p, x, y - r * 1.18, r * 0.07, ivory);
}

function skyline(p: Pen, night: boolean) {
  const shade = night ? "#302448" : "#cc7745",
    lit = night ? "#be7654" : "#f8c275";
  const glass = night ? "#ffc777" : "#aa4e37";
  const stone = night ? "#422b49" : "#ef9850";
  for (let i = 0; i < 11; i++) {
    const x = i * 72,
      y = 895 + 14 * cos(i * 0.9);
    box(p, x - 38, y, 76, 171, stone);
    box(p, x - 38, y, 76, 4, gilt);
    for (let j = 0; j < 3; j++) arch(p, x - 23 + j * 23, y + 17, 15, 40, glass);
    arch(p, x, y + 75, 43, 83, glass);
    stroke(p, lit, 4);
    for (let j = 0; j < 6; j++) box(p, x - 35 + j * 12, y - 9, 6, 9, lit);
  }
  for (const i of [0, 1, 2, 3, 4]) {
    const x = 40 + i * 160;
    const r = i === 2 ? 56 : 40,
      y = i === 2 ? 860 : 878 + 10 * cos(i * 2);
    box(p, x - r, y, 2 * r, 104, stone);
    for (let j = -1; j <= 1; j++) {
      arch(p, x + j * r * 0.58, y + 10, r * 0.43, 62, glass);
      stroke(p, lit, 2);
    }
    box(p, x - r - 7, y + 78, 2 * r + 14, 6, gilt);
    box(p, x - r - 3, y + 84, 2 * r + 6, 6, shade);
    for (let j = -5; j <= 5; j++) dot(p, x + j * r * 0.18, y + 81, 1.7, ivory);
    dome(p, x, y, r, shade, lit);
    if (night) {
      for (let j = -1; j <= 1; j++) {
        line(p, x + j * r * 0.58, y + 11, x + j * r * 0.58, y + 72, shade, 1.1);
        line(p, x + j * r * 0.58 - r * 0.2, y + 34, x + j * r * 0.58 + r * 0.2, y + 34, shade, 1.1);
      }
    }
  }
}

function pot(p: Pen, x: number, y: number, s: number, brass = false) {
  p.save();
  p.translate(x, y);
  p.scale(s, s);
  p.fillStyle = brass ? gilt : "#294d8f";
  p.beginPath();
  p.moveTo(-23, -69);
  p.bezierCurveTo(-13, -46, -54, -34, -22, -4);
  p.lineTo(22, -4);
  p.bezierCurveTo(54, -34, 13, -46, 23, -69);
  p.fill();
  if (brass) {
    for (let i = -2; i <= 2; i++) {
      const u = i * 12;
      oval(p, u, -28, 4, 13, "#7d421f65");
      oval(p, u + 1, -30, 2, 11, "#fff6af88");
    }
  } else
    for (let i = -3; i <= 3; i++) {
      const u = i * 9;
      oval(p, u, -28, 3, 8, ivory, 0.43);
      dot(p, u, -43, 2.6, "#ffcc6f");
      dot(p, u, -15, 2, ivory);
    }
  for (const v of [-70, -61, -7]) box(p, -26, v, 52, 5, gilt);
  p.restore();
}

function tileWall(p: Pen, x: number, y: number, w: number, h: number) {
  arch(p, x, y, w, h, "#fff1d7");
  stroke(p, "#cd9138", 4);
  arch(p, x, y + 19, w - 30, h - 19, "#17377e");
  stroke(p, "#315092", 4);
  p.save();
  p.clip();
  const size = w < 200 ? 26 : 35;
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j <= h / size; j++) {
      const u = x + size * i,
        v = y + size * j;
      const alt = (i + j) % 2 === 0;
      shape(
        p,
        alt ? "#e6efe3" : "#4d95ba",
        u - size * 0.49,
        v,
        u,
        v - size * 0.49,
        u + size * 0.49,
        v,
        u,
        v + size * 0.49,
      );
      for (let k = 0; k < 4; k++) {
        const a = (k * PI) / 2;
        oval(
          p,
          u + cos(a) * size * 0.255,
          v + sin(a) * size * 0.255,
          size * 0.122,
          size * 0.071,
          alt ? "#295291" : "#fff9d3",
          a,
        );
      }
      dot(p, u, v, size * 0.125, alt ? "#e39526" : "#fdf1b8");
    }
  p.restore();
  arch(p, x, y + 24, w - 42, h - 24, "transparent");
  stroke(p, "#ffedba", 2);
  const rand = seed(x);
  for (let i = 0; i < 100; i++) {
    const a = PI * (i / 99);
    const u = x + (w * 0.47 + rand() * 13) * cos(a),
      v = y + 113 - (105 + rand() * 24) * sin(a);
    oval(p, u, v, 10, 20, greens[i % 4], a);
    dot(p, u, v, 9, "#457130");
  }
  for (let i = 0; i < 61; i++) {
    const a = (PI * i) / 60;
    const u = x + (w * 0.47 + rand() * 16) * cos(a),
      v = y + 113 - (106 + rand() * 25) * sin(a);
    flower(p, u, v, 6 + rand() * 7, meadow[Math.floor(rand() * 5)]);
  }
}

function stall(p: Pen, x: number, y: number) {
  p.save();
  p.translate(x, y);
  box(p, -72, -190, 144, 190, "#70301e");
  for (let i = -1; i <= 1; i += 2) {
    box(p, 67 * i - 5, -237, 10, 237, gilt);
    dot(p, 67 * i, -239, 8, gilt);
  }
  for (let i = 0; i < 3; i++) {
    const v = -182 + i * 43;
    box(p, -63, v, 126, 37, "#421e20");
    for (let j = 0; j < 7; j++) {
      const c = ["#ffba34", "#158489", "#ee6187", "#7a9bb2"][(3 * i + j) % 4];
      const u = -53 + j * 17;
      box(p, u - 6, v + 15, 12, 17, c);
      box(p, u - 3, v + 10, 6, 7, c);
      box(p, u - 4, v + 8, 8, 4, gilt);
      box(p, u - 4, v + 17, 2, 11, ivory);
    }
    box(p, -68, v + 32, 136, 4, gilt);
  }
  for (let i = 0; i < 9; i++) {
    const c = i % 2 ? "#c9335b" : "#fff0cc";
    shape(p, c, -88 + i * 20, -190, -68 + i * 20, -190, -47 + i * 14, -240, -61 + i * 14, -240);
    dot(p, -78 + i * 20, -190, 10, c);
  }
  box(p, -65, -244, 130, 6, gilt);
  for (let j = 0; j < 8; j++) flower(p, -54 + j * 15, -242, 7, marigolds[j % 3]);
  box(p, -82, -63, 164, 67, "#0f5763");
  box(p, -85, -67, 170, 9, gilt);
  for (let j = 0; j < 6; j++) flower(p, -65 + j * 26, -31, 9, ivory);
  p.restore();
}

function garden(p: Pen) {
  for (let i = 0; i < 15; i++) cypress(p, i * 58, 1040, 145 + Math.abs(i - 6) * 31, "#859449");
  box(p, 0, 1026, 720, 254, wash(p, 0, 1026, 0, 1280, "#73932f", "#a4b440", "#596f32"));
  const rand = seed(3123);
  for (let i = 0; i < 2600; i++) {
    const x = rand() * 720,
      y = 1030 + rand() * 250;
    line(p, x, y, x + rand() * 5, y - 4, rand() > 0.5 ? "#fff6aa40" : "#29360b30", 2);
  }
  tileWall(p, 153, 862, 178, 188);
  tileWall(p, 567, 862, 178, 188);
  tileWall(p, 360, 793, 270, 267);
  box(p, 204, 1047, 312, 13, ivory);
  box(p, 192, 1060, 336, 11, "#e3c59c");
  // A hand-knotted runner leads across the lawn to the embroidered settee.
  for (let i = 0; i < 4; i++) {
    const w = 170 - i * 10;
    shape(
      p,
      ["#962549", "#ffd285", "#ac2857", "#d54f74"][i],
      360 - w * 0.53,
      1071,
      360 + w * 0.53,
      1071,
      360 + w,
      1280,
      360 - w,
      1280,
    );
  }
  for (let j = 0; j < 4; j++) {
    const v = 1092 + j * 55,
      d = 18 + j * 4;
    shape(p, "#ffb359", 360 - d, v, 360, v - d * 0.76, 360 + d, v, 360, v + d * 0.76);
    flower(p, 360, v, d * 0.46, "#b8314a");
    for (const side of [-1, 1]) flower(p, 360 + side * d * 2.5, v, d * 0.39, "#ffdc9b");
  }
  for (const side of [-1, 1]) {
    const x = 360 + side * 105;
    box(p, x - 4, 1006, 8, 42, "#8a4a2a");
    dot(p, x, 1006, 9, gilt);
    oval(p, 360 + side * 160, 1097, 40, 6, "#2521066e");
    pot(p, 360 + side * 160, 1100, 0.94);
    shrub(p, 360 + side * 160, 1022, 37, 25, meadow, 45);
    stall(p, 360 + side * 305, 1157);
    foliage(p, 360 + side * 358, 1275, 1.29);
    shrub(p, 360 + side * 276, 1240, 90, 55, meadow, 123);
    pot(p, 360 + side * 238, 1294, 1.4);
    shrub(p, 360 + side * 238, 1185, 51, 29, meadow, 230);
  }
  oval(p, 360, 1047, 126, 7, "#9e67306b");
  oval(p, 360, 987, 87, 31, gilt);
  oval(p, 360, 991, 83, 31, "#dd4d72");
  for (let i = 0; i < 8; i++) dot(p, 297 + i * 18, 983, 2, ivory);
  for (let i = 0; i < 7; i++) dot(p, 306 + i * 18, 970, 2, "#ffd687");
  box(p, 252, 1005, 216, 19, "#d54066");
  box(p, 248, 1024, 224, 10, gilt);
  for (const side of [-1, 1]) {
    const u = 360 + side * 83;
    shape(p, "#006669", u - 24, 992, u, 970, u + 24, 992, u, 1014);
    flower(p, u, 992, 8, ivory);
  }
}

function candle(p: Pen, x: number, y: number, r: number) {
  box(p, x - r, y - r * 3, r * 2, r * 3, "#e8ae6f");
  oval(p, x, y - 3 * r, r, r * 0.31, "#fff0b6");
  oval(p, x, y - 3.7 * r, r * 0.28, r * 0.76, "#fffce6");
}

function danceHall(p: Pen) {
  skyline(p, true);
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 48; i++) {
      const u = i / 48,
        x = 360 + side * u * 295,
        y = 844 - 44 * cos(2 * PI * u) + u * 49;
      dot(p, x, y, 1.6, "#f9a956");
      if (i % 3 === 0) {
        dot(p, x, y, 2.8, ivory);
      }
    }
  }
  box(p, 0, 1020, 720, 260, "#ededda");
  // Project square dance tiles towards the palace doors.
  const rows = [1020, 1035, 1054, 1079, 1112, 1157, 1215, 1280];
  for (let j = 0; j < rows.length - 1; j++) {
    const y = rows[j],
      v = rows[j + 1],
      w = (y - 893) * 0.34,
      r = (v - 893) * 0.34;
    for (let i = -10 + (j % 2); i < 10; i += 2) {
      shape(
        p,
        "#111729",
        360 + i * w,
        y,
        360 + (i + 1) * w,
        y,
        360 + (i + 1) * r,
        v,
        360 + i * r,
        v,
      );
    }
  }
  box(p, 0, 1020, 720, 260, wash(p, 0, 1020, 0, 1280, "#b9917840", "#32304111", "#150f3a77"));
  for (const side of [-1, 1]) {
    const x = 360 + side * 278;
    foliage(p, x, 1027, 1.36, true);
    shrub(p, x, 1014, 113, 40, [ivory, "#f4db83"], 87);
    pot(p, x, 1095, 1.38, true);
    foliage(p, x, 998, 0.66, true);
    foliage(p, 360 + side * 359, 1277, 1.55, true);
    shrub(p, x, 1260, 108, 60, ["#df9a63", ivory, "#fff9e5"], 1988);
    for (let j = 0; j < 5; j++)
      candle(p, 360 + side * (130 + 27 * j), 1276 - (j % 2) * 26, 9 + (j % 3) * 3);
  }
}

function canopy(p: Pen, x: number, y: number, w: number, h: number) {
  for (const side of [-1, 1]) {
    const u = x + side * w * 0.75;
    box(p, u - 7, y, 14, h, gilt);
    // Drapery gathered around each post.
    for (let i = 0; i < 4; i++) {
      const edge = x + side * (w * 0.25 + i * 12);
      const waist = u + side * i * 4;
      p.fillStyle = ["#b54129", "#ff9142", "#f65a3c", "#ffcd44"][i];
      p.beginPath();
      p.moveTo(edge, y + 3);
      p.quadraticCurveTo(edge, y + h * 0.25, waist, y + h * 0.56);
      p.lineTo(waist - side * (27 - i * 5), y + h);
      p.lineTo(waist + side * 19, y + h);
      p.lineTo(waist + side * 3, y + h * 0.56);
      p.lineTo(x + side * w * 0.89, y);
      p.fill();
    }
    flower(p, u + side * 7, y + h * 0.56, 18, "#ffc61c");
    flower(p, u + side * 7, y + h * 0.56 + 20, 10, ivory);
  }
  for (let i = 0; i < 13; i++) {
    const u = x + ((i * 2) / 13 - 1) * w;
    const shade = i % 2 ? "#ff8c0c" : "#fff1ad";
    shape(p, shade, u, y, u + (2 * w) / 13 + 1, y, x, y - w * 0.4);
    dot(p, u + w / 13, y, w / 13, shade);
  }
  box(p, x - w, y - 5, w * 2, 5, "#c25218");
  line(p, x, y - w * 0.48, x, y - w * 0.34, gilt, 4);
  dot(p, x, y - w * 0.43, w * 0.026, "#d15223");
  for (let i = 0; i < 39; i++) {
    const u = x + ((i * 2) / 39 - 1) * w;
    const v = y + 5 + 14 * Math.abs(sin((i * PI) / 13));
    flower(p, u, v, 9, marigolds[i % 3]);
  }
}

function courtyard(p: Pen) {
  skyline(p, false);
  for (const side of [-1, 1]) {
    palm(p, 360 + side * 343, 991, 1.13, side * 71);
    palm(p, 360 + side * 288, 995, 0.6, side * 15);
    shrub(p, 360 + side * 284, 967, 118, 63, marigolds, 414);
  }
  box(p, 0, 1000, 720, 80, wash(p, 0, 1000, 0, 1080, "#d17e41", "#fff1bb"));
  for (let i = 0; i < 18; i++) {
    const x = 242 + i * 14;
    box(p, x, 870, 14, 141, "#f2be39");
    for (let j = 0; j < 4; j++) dot(p, x + 6, 913 + j * 23 + (i % 2) * 10, 2, ivory);
  }
  canopy(p, 360, 875, 185, 153);
  oval(p, 360, 1031, 114, 11, "#ad552973");
  // A shallow brass urli filled with turmeric and flower petals.
  oval(p, 360, 996, 91, 40, gilt);
  oval(p, 360, 992, 95, 20, "#fff0a7");
  oval(p, 360, 992, 87, 14, "#ef9320");
  for (let i = 0; i < 28; i++) {
    const a = (i * tau) / 28;
    flower(p, 360 + 85 * cos(a), 992 + 17 * sin(a), 8, meadow[i % 4]);
  }
  for (const side of [-1, 1]) {
    canopy(p, 360 + side * 324, 926, 107, 126);
    pot(p, 360 + side * 177, 1050, 1.2, true);
    shrub(p, 360 + side * 177, 957, 41, 20, marigolds, 9);
  }
  box(p, 0, 1065, 720, 215, wash(p, 0, 1065, 0, 1280, "#63a9a5", "#66cdcb", "#24869d"));
  box(p, 0, 1060, 720, 8, "#fcfff0");
  const random = seed(374);
  for (let i = 0; i < 730; i++) {
    const x = random() * 720,
      y = 1068 + random() * 213;
    oval(
      p,
      x,
      y,
      8 + random() * 32,
      1.5 + random() * 2,
      random() > 0.5 ? "#e8fff04e" : "#197e864d",
    );
  }
  for (let i = 0; i < 200; i++) {
    const x = random() * 720,
      y = 1068 + random() * 148;
    oval(p, x, y, 4 + random() * 28, random() * 4, "#fff9a839");
  }
  for (const side of [-1, 1]) {
    foliage(p, 360 + side * 355, 1243, 1.14);
    shrub(p, 360 + side * 318, 1260, 117, 75, meadow, 72);
    pot(p, 360 + side * 269, 1286, 1.33, true);
    shrub(p, 360 + side * 269, 1189, 53, 32, marigolds, 5);
  }
}

function bower(p: Pen, kind: Kind) {
  const night = kind === "sangeet",
    yellow = kind === "haldi";
  const rand = seed(5);
  // Thread strings of beads or fresh flowers in overlapping arcs.
  for (let j = 0; j < (yellow ? 2 : 3); j++) {
    const fall = night ? 126 - j * 39 : yellow ? 136 - j * 45 : 81 - j * 29;
    for (let i = 0; i <= (night ? 100 : 65); i++) {
      const u = i / (night ? 100 : 65);
      const x = u * 720,
        y = fall * Math.abs(sin(PI * u * (j + 1))) + 12;
      if (yellow && i % 2 === 0) {
        oval(p, x, y + 14, 6, 21, greens[i % 4], i % 4 ? 0.28 : -0.4);
        line(p, x, y + 8, x, y + 28, "#ebc659");
      }
      if (night) {
        dot(p, x, y, 1.8, "#fdd9a0");
        if (i % 6 === 0) {
          dot(p, x, y, 2.8, ivory);
        }
      } else {
        dot(p, x, y + 3, 8, "#6e6027");
        flower(p, x, y, 8 + rand() * 3, yellow ? marigolds[(i + j) % 3] : meadow[(i + j) % 5]);
      }
    }
  }
  if (night) {
    for (let i = 0; i < 79; i++) {
      const x = i * 9 + 7,
        m = 20 + rand() * 88;
      line(p, x, 0, x, m, "#e0b6965e");
      for (let v = 0; v < m; v += 7) dot(p, x, v, 1.7, "#fff8c3aa");
    }
  } else {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        const x = 360 + side * (358 - i * 11),
          h = 45 + rand() * 75 + 114 * (1 - i / 12);
        for (let j = 0; j < h; j += 11)
          flower(
            p,
            x,
            j,
            5 + 4 * rand(),
            yellow ? marigolds[Math.floor(rand() * 3)] : i % 3 ? "#da3b73" : "#fff4cb",
          );
      }
      shrub(p, 360 + side * 280, 5, 155, 54, yellow ? marigolds : meadow, 101);
    }
  }
}

function paintSet(p: Pen, kind: Kind) {
  const night = kind === "sangeet",
    yellow = kind === "haldi";
  const sky = night
    ? ["#151638", "#071128", "#1c2150", "#583551"]
    : yellow
      ? ["#ffac37", "#ffe088", "#fff2c9", "#f6ac56"]
      : ["#77bedb", "#e0eef4", "#ffe1df", "#f4a39a"];
  box(p, 0, 0, 720, 1280, wash(p, 0, 0, 0, 1000, ...sky));
  const rand = seed(1398);
  if (night) {
    for (let i = 0; i < 90; i++)
      dot(p, rand() * 720, rand() * 815, 0.7 + rand() * 0.9, "#e8d5b679");
  } else {
    for (let i = 0; i < 20; i++) {
      const side = i % 2 ? 1 : -1;
      const x = 360 + side * (240 + rand() * 200),
        y = 158 + rand() * 620;
      for (let j = -2; j <= 2; j++)
        oval(p, x + j * 49, y + j * j * 6, 61, 28 - j * j * 5, "#fff9e51e");
    }
  }
  if (kind === "mehndi") garden(p);
  else if (night) danceHall(p);
  else courtyard(p);
  bower(p, kind);
}

const sets: Partial<Record<Kind, HTMLCanvasElement>> = {};
// Paint each venue once. The recorder can warm these before the first camera move.
export function venueBackdrop(kind: Kind) {
  if (typeof document === "undefined") return;
  let art = sets[kind];
  if (!art) {
    art = document.createElement("canvas");
    art.width = 720;
    art.height = 1280;
    const ctx = art.getContext("2d");
    if (!ctx) return;
    paintSet(ctx, kind);
    sets[kind] = art;
  }
  return art;
}

// Small glazed tiles turn as one band inside an opaque paper ornament.
function mirrorBall(p: Pen, x: number, y: number, r: number, t: number) {
  line(p, x, 0, x, y - r + 2, "#e6cca6", 1.5);
  dot(p, x, y - r, 5, gilt);
  dot(p, x, y, r + 2, "#eed294");
  dot(p, x, y, r, "#56527c");
  p.save();
  p.beginPath();
  p.arc(x, y, r - 1, 0, tau);
  p.clip();
  p.translate(x, y);
  p.rotate(-0.12);
  const colors = ["#c9c6e1", "#e9c7a7", "#888bb5", "#f7e9cc", "#8e85a8"];
  const step = r / (r > 45 ? 5 : 4);
  const shift = (t * 1.25 + x * 0.16) % colors.length;
  for (let row = -5; row < 5; row++)
    for (let col = -11; col <= 5; col++) {
      const u = (col + shift) * step;
      const index = (col * 2 + row * row + row * 3 + 50) % 5;
      box(p, u, row * step, step - 1.5, step - 1.5, colors[index]);
    }
  p.restore();
}

function danceLights(p: Pen, t: number) {
  for (const side of [-1, 1]) {
    mirrorBall(p, 360 + side * 302, 159 + side * 10, 49, t);
    mirrorBall(p, 360 + side * 192, 91 + side * 13, 66, t);
    mirrorBall(p, 360 + side * 114, 188 - side * 13, 33, t);
  }
  // Reflections travel in small arcs on the parquet.
  for (let i = 0; i < 13; i++) {
    const phase = t * 0.56 + i * 1.7;
    const x = 360 + (144 + i * 12) * sin(phase);
    const y = 1040 + i * 16 + cos(phase) * 8;
    oval(p, x, y, 8 + i * 0.7, 1.9, i % 2 ? "#ffdaab82" : "#8794dc89", 0.18 * sin(phase));
  }
  for (const side of [-1, 1])
    for (let n = 0; n < 3; n++) {
      const len = 275 + 71 * n;
      p.save();
      p.translate(360 + side * (269 + 33 * n), 0);
      p.rotate(0.039 * sin(t * 1.05 + side + n * 0.72));
      line(p, 0, 0, 0, len, "#ffe5bd91", 1.4);
      for (let y = 30; y < len; y += 23) dot(p, 0, y, 2.7, "#ffe4b3");
      p.translate(0, len);
      const width = 12 + 7 * cos(t * 1.64 + n);
      shape(p, "#f1d79e", 0, -15, width, 7, 0, 41, -width, 7);
      shape(p, "#9380ae", 0, -12, width - 2, 7, 0, 36, 2 - width, 7);
      shape(p, "#fff8dc", 0, -12, width - 2, 7, 0, 36);

      p.restore();
    }
}

function pendant(p: Pen, x: number, y: number, s: number, t: number, bell: boolean) {
  p.save();
  p.translate(x, 0);
  p.rotate(0.036 * sin(t * 1.3 + x));
  p.translate(0, y);
  p.scale(s, s);
  const metal = gilt;
  line(p, 0, -345, 0, 0, "#9c5423", 2);
  for (let i = -295; i < -24; i += 10) dot(p, 0, i, 3, gilt);
  if (bell) {
    for (let i = -68; i <= -18; i += 12) flower(p, 0, i, 9, marigolds[((i + 68) / 12) % 3]);
    dot(p, 0, 18, 9, "#91481e");
    p.fillStyle = metal;
    p.beginPath();
    p.moveTo(-31, 15);
    p.bezierCurveTo(-12, 0, -26, -29, 0, -28);
    p.bezierCurveTo(26, -29, 12, 0, 31, 15);
    p.fill();
    box(p, -31, 13, 62, 5, metal);
    box(p, -22, 3, 44, 2, "#a54616");
    box(p, -19, -10, 38, 2, "#ffe38b");
    for (let j = -2; j <= 2; j++) dot(p, j * 8, -3, 1.8, "#954812");
    line(p, 0, 20, 0, 45, "#82391c", 1.5);
    flower(p, 0, 44, 8, "#e0551b");
    oval(p, 0, 58, 3, 8, "#914b22");
  } else {
    dot(p, 0, 1, 26, "#123f79");
    dot(p, 0, 1, 22, "#fffbdb");
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) * 11;
      const v = 50 + 17 * cos((i * PI) / 4 - PI / 2);
      line(p, u, 14, u, v, "#d89d36", 1.5);
      dot(p, u, v - 14, 4, "#1a628b");
      oval(p, u, v, 3.5, 9, "#144a77");
    }
    for (let i = -2; i <= 2; i++)
      flower(p, i * 12, -18 + Math.abs(i) * 5, 9, i % 2 ? "#d53670" : "#ffbb20");
    dot(p, 0, -33, 6, gilt);
  }
  p.restore();
}

function sunshine(p: Pen, t: number, haldi: boolean) {
  for (const side of [-1, 1]) {
    pendant(p, 360 + side * 298, 205 + side * 11, 1.14, t, haldi);
    pendant(p, 360 + side * 185, 137 - side * 18, 0.82, t, haldi);
    if (!haldi) pendant(p, 360 + side * 95, 113 + side * 9, 0.62, t, haldi);
  }
  p.save();
  const opacity = p.globalAlpha;
  for (let i = 0; i < 27; i++) {
    const x = ((i * 211) % 710) + 28 * cos(t + i);
    const y = (i * 137 + t * (28 + (i % 5) * 9)) % 1270;
    p.globalAlpha = opacity * (y > 231 && y < 758 && x > 88 && x < 626 ? 0.12 : 0.84);
    oval(
      p,
      x,
      y,
      3 + (i % 5),
      1.5 + Math.abs(sin(i + t)) * 2,
      haldi ? marigolds[i % 3] : meadow[i % 5],
      i + t,
    );
  }
  p.restore();
  if (haldi) {
    for (let i = 0; i < 50; i++) {
      const x = 75 + ((i * 257) % 566) + sin(i + t * 0.6) * 20;
      const y = 1074 + ((i * 45) % 206) + 2 * sin(t * 2 + i);
      oval(p, x, y, 9 + 8 * cos(i + t), 1.2, "#f5fff4b3");
      if (i % 4 === 0) {
        oval(p, x, y + 6, 18, 5, "#10556866");
        flower(p, x, y, 8 + (i % 6), marigolds[i % 3]);
      }
    }
  }
}

export function festivities(p: Pen, kind: Kind, t: number): void {
  p.save();
  const art = venueBackdrop(kind);
  if (art) p.drawImage(art, 0, 0);
  else paintSet(p, kind);
  if (kind === "sangeet") danceLights(p, t);
  else sunshine(p, t, kind === "haldi");
  p.restore();
}
