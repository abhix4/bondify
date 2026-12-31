type Pen = CanvasRenderingContext2D;
type Art = HTMLImageElement;
const turn = Math.PI * 2;
const { sin, cos } = Math;

function wash(p: Pen, x: number, y: number, w: number, h: number, ...colors: string[]) {
  const g = p.createLinearGradient(x, y, x + w, y + h);
  colors.forEach((colour, i) => g.addColorStop(i / (colors.length - 1), colour));
  return g;
}

function oval(
  p: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string | CanvasGradient,
  angle = 0,
) {
  p.beginPath();
  p.ellipse(x, y, w, h, angle, 0, turn);
  p.fillStyle = fill;
  p.fill();
}

function detail(
  p: Pen,
  d: string,
  fill: string | CanvasGradient | null,
  edge?: string,
  width = 1.4,
) {
  const line = new Path2D(d);
  if (fill) {
    p.fillStyle = fill;
    p.fill(line);
  }
  if (edge) {
    p.lineWidth = width;
    p.strokeStyle = edge;
    p.stroke(line);
  }
}

function ease(v: number) {
  const u = Math.max(0, Math.min(1, v));
  return u * u * (3 - 2 * u);
}

// Two hamsas swim together. When the distance closes, their necks describe
// a heart. The reflected ivory is painted in short dashes between the pads.
function swan(p: Pen, side: number, t: number) {
  const apart = 49 * (1 - ease(t / 2.55)) + 14 * Math.max(0, -cos((t - 2.55) * 1.35));
  p.save();
  p.translate(360 + side * (apart + 1), 1075 + 2.6 * sin(t * 1.95 + side));
  p.scale(-0.9 * side, 0.9);
  const edge = "#ba8542";
  const plumage = "#fff0cf";
  for (let i = 0; i < 12; i++) {
    const x = -49 - i * 3 + 5 * sin(t + i * 2.1);
    oval(p, x, 10 + i * 4.1, 27 - i * 1.7, 1.7, i % 3 ? "#edac7569" : "#ffe5b588");
  }
  // Neck and breast.
  detail(
    p,
    "M-143 -23Q-100 -4 -68 -36L-38 -50C-80 -128 -19 -144 -17 -111C-31 -128 -62 -102 -25 -65C3 -37 -12 -2 -57 2Q-114 5 -143 -23Z",
    plumage,
    edge,
  );
  detail(p, "M-17 -66Q-41 -91 -40 -102Q-46 -81 -28 -48Q-6 -10 -63 -1Q-1 0 -17 -44Z", "#fff7e0");
  p.save();
  p.translate(-24, -116);
  p.rotate(0.055 * sin(t * 2.4 + side));
  oval(p, -3, 0, 15, 12, "#fff3cd");
  detail(p, "M6 -5Q24 1 24 17Q17 15 4 6Z", "#ec773d", "#864125");
  detail(p, "M1 -4L11 -3L8 8L1 4Z", "#23453e");
  oval(p, 0, -2, 3, 3, "#152f2b");
  oval(p, 0.5, -3, 0.9, 0.9, "#ffffff");
  p.restore();
  // The upper feathers lift as the wings settle.
  p.save();
  p.translate(-54, -17);
  p.rotate(0.06 * cos(t * 1.44 + side));
  for (let i = 0; i < 4; i++) {
    p.save();
    p.translate(i * -3, -i * 5);
    p.rotate(0.1 * i);
    p.scale(1 - i * 0.097, 1 - i * 0.07);
    detail(p, "M11 -3Q-41 20 -106 -24Q-81 -22 -49 -28Q-6 -37 11 -3Z", "#fff1d3", edge);
    detail(p, "M-2 -10Q-30 -21 -73 -19", null, "#d7a662", 1.1);
    p.restore();
  }
  p.restore();
  oval(p, -83, 5, 69, 1.8, "#ffdc85bf");
  p.restore();
}

// Extend the deep green water above the two beds of lotus.
function lotus(p: Pen, art: Art, t: number) {
  p.fillStyle = wash(p, 0, 0, 0, 790, "#082e23", "#0a422e", "#013020");
  p.fillRect(0, 0, 720, 860);
  const sway = 6 * sin(t * 0.46);
  p.drawImage(art, -4 - sway * 0.5, 795 - sway * 0.66, 728 + sway, 485 + sway * 0.66);
  for (const side of [-1, 1]) swan(p, side, t);

  const gold = "#eeba6e";
  p.strokeStyle = gold;
  p.lineWidth = 1.5;
  // Cascades use two independently swaying chains and petals around a sun disc.
  for (const dir of [-1, 1]) {
    p.save();
    p.translate(360, 0);
    p.scale(dir, 1);
    for (let band = 0; band < 3; band++) {
      p.beginPath();
      for (let i = 0; i <= 40; i++) {
        const f = i / 40;
        p.lineTo(f * 360, 30 + band * 19 + (92 + band * 10) * sin(f * Math.PI) - f * 56);
      }
      p.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const f = (i + 1) / 10,
        x = 360 * f,
        y = 68 + 112 * sin(f * Math.PI) - f * 56;
      p.save();
      p.translate(x, y);
      p.rotate(0.06 * sin(t * 1.5 + i * 0.19 + dir));
      const length = 14 + 26 * (i % 2) + (i === 7 ? 42 : 0);
      p.fillStyle = gold;
      p.fillRect(-1, 0, 2, length);
      oval(p, 0, 0, 4, 4, "#f4d791");
      oval(p, 0, length, 5, 8, "#ffce9a");
      if (i % 2) {
        for (const k of [-1, 0, 1]) {
          oval(p, k * 7, length + 16, 4, 11, "#da9962", -k * 0.6);
          oval(p, k * 7, length + 16, 3, 9, k ? "#d78878" : "#f9bea3", -k * 0.6);
        }
        oval(p, 0, length + 31, 2.5, 3, "#fff4c6");
      }
      p.restore();
    }
    p.restore();
  }
  p.save();
  p.translate(360, 163 - 171 * (1 - ease(t / 1.46)));

  for (let i = 0; i < 60; i++) {
    p.rotate(turn / 60);
    p.fillStyle = gold;
    p.fillRect(-0.9, 62, 1.8, (i % 2 ? 14 : 26) + 2 * sin(i + t));
  }
  oval(p, 0, 0, 58, 58, gold);
  oval(p, 0, 0, 53, 53, "#0b4030");
  p.beginPath();
  p.arc(0, 0, 47, 0, turn);
  p.stroke();
  for (const i of [-2, 2, -1, 1, 0]) {
    p.save();
    p.translate(0, 25);
    p.rotate(i * (0.12 + 0.49 * ease((t - 0.4) / 1.12)));
    p.beginPath();
    p.moveTo(0, 0);
    p.bezierCurveTo(-23, -22, -7, -41, 0, -55);
    p.bezierCurveTo(8, -41, 23, -22, 0, 0);
    p.fillStyle = i % 2 ? "#d47a59" : "#f5b577";
    p.fill();
    p.stroke();
    p.restore();
  }
  p.restore();
  // Fireflies above the leaves and short ripples in the pond.
  for (let i = 0; i < 32; i++) {
    const y = 950 - ((i * 151 + t * (15 + (i % 7))) % 822);
    const x = 38 + ((i * 187) % 647) + 19 * sin(i + t * 0.72);
    const light = (1 + sin(i * 5 + t * 2)) * 0.45;
    p.globalAlpha = light * (x > 100 && x < 620 && y < 814 ? 0.38 : 1);

    if (i % 3 === 0) oval(p, x, y, 2, 2, "#ffe595");
    p.globalAlpha = light * 0.68;
    oval(
      p,
      280 + ((i * 53) % 158) + 12 * cos(t * 0.7 + i),
      1088 + ((i * 43) % 170),
      7 + 6 * light,
      1.2,
      "#ffe6a0",
    );
  }
  p.globalAlpha = 1;
  p.lineWidth = 3;
  p.strokeRect(13, 13, 694, 1254);
  p.lineWidth = 1;
  p.strokeRect(21, 21, 678, 1238);
}

// Patterned swallowtails. The wings turn independently about the body so
// they can open flat on a flower and fold to a narrow shape during flight.
function swallowtail(
  p: Pen,
  x: number,
  y: number,
  t: number,
  size: number,
  angle: number,
  landing: number,
) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  p.rotate(angle);
  const ink = "#24372e";
  for (const dir of [-1, 1]) {
    p.save();
    const flap = cos(t * 12 + 0.21 * dir);
    const wing = 0.53 + 0.42 * flap;
    p.scale(dir * (wing + (0.94 - wing) * landing), 1);
    detail(
      p,
      "M1 3C14 -37 61 -51 62 -36Q61 -14 36 4Q46 14 22 24L19 36L15 37L15 25Q2 24 1 3",
      ink,
      "#a27932",
    );
    detail(p, "M4 2Q21 -30 52 -35Q49 -13 26 -1Z", "#ec8940");
    detail(p, "M4 5Q23 -1 32 6Q20 26 8 13Z", "#b85224");
    detail(p, "M2 4L53 -26M5 4L43 -8M6 4L35 -29M4 6L20 18", null, ink, 1.6);
    for (let i = 0; i < 6; i++) {
      oval(p, 34 + 4 * i, -2 - i * 5.9, 1.7, 2.5, "#fff6c6", 0.6);
    }
    oval(p, 26, 11, 4, 4, "#f9dc80");
    oval(p, 26, 11, 2.5, 2.5, "#144946");
    p.restore();
  }
  oval(p, 0, 4, 3.6, 19, ink);
  detail(p, "M-13 -27Q-1 -27 0 -8Q3 -25 13 -27", null, ink);
  p.restore();
}

function garden(p: Pen, art: Art, t: number) {
  const cream = "#fff5dc";
  p.fillStyle = cream;
  p.fillRect(0, 0, 720, 1280);
  // Asymmetric painted branches cross the deckled field from opposite margins.
  for (const end of [false, true]) {
    p.save();
    if (end) {
      p.translate(720, 1280);
      p.rotate(Math.PI);
    }
    p.translate(720, 0);
    p.rotate((end ? 0.12 : 0.06) + 0.016 * sin(0.9 * t + (end ? 0 : 2)));
    const w = end ? 874 : 794;
    p.drawImage(art, -w + 22, end ? -422 : -395, w, w * 1.5);
    p.restore();
  }
  p.fillStyle = wash(p, 0, 282, 0, 134, cream + "00", cream);
  p.fillRect(0, 282, 720, 134);
  p.fillStyle = cream;
  p.fillRect(0, 416, 720, 474);
  p.fillStyle = wash(p, 0, 890, 0, 141, cream, cream + "00");
  p.fillRect(0, 890, 720, 141);
  const red = "#a52a22";
  p.strokeStyle = red;
  p.lineWidth = 31;
  p.strokeRect(0, 0, 720, 1280);
  p.lineWidth = 2;
  p.strokeRect(23, 23, 674, 1234);
  // Paired scallops in the ink of the print.
  for (const edge of [0, 1]) {
    p.save();
    if (edge) {
      p.translate(720, 1280);
      p.rotate(Math.PI);
    }
    for (const inset of [0, 7]) {
      p.strokeStyle = inset ? "#bb773f" : "#a33522";
      p.lineWidth = inset ? 1.5 : 3;
      p.beginPath();
      p.moveTo(36 + inset, 252);
      p.bezierCurveTo(38 + inset, 321, 62 + inset, 404, 103 + inset, 404);
      p.bezierCurveTo(47 + inset, 414, 47 + inset, 555, 47 + inset, 638);
      p.bezierCurveTo(47 + inset, 739, 47 + inset, 860, 103 + inset, 879);
      p.bezierCurveTo(49 + inset, 879, 36 + inset, 982, 36 + inset, 1028);
      p.stroke();
    }
    p.restore();
  }
  // Lift a detached petal from the painting and let it drift behind the names.
  p.save();
  p.globalCompositeOperation = "multiply";
  for (let i = 0; i < 11; i++) {
    const y = ((t * (49 + ((i * 31) % 53)) + i * 193) % 1460) - 90;
    const x =
      (i % 2 ? 620 : 100) + 52 * sin(y * 0.011 + i) + (i % 3 === 0 ? (i % 2 ? -154 : 154) : 0);
    const clearance = Math.max(Math.abs(x - 360) - 250, Math.abs(y - 644) - 282);
    p.globalAlpha = 0.12 + 0.6 * Math.min(1, Math.max(0, clearance / 48));
    p.save();
    p.translate(x, y);
    p.rotate(t * (0.58 + (i % 3) * 0.21) + i);
    p.scale(0.31 + (i % 3) * 0.07, 0.38 + 0.17 * cos(t * 2 + i));
    p.drawImage(art, 266, 935, 150, 99, -75, -50, 150, 99);
    p.restore();
  }
  p.restore();
  const pass = (t % 10) / 10;
  const drift = ease((pass - 0.1) / 0.53) - ease((pass - 0.74) / 0.26);
  const landing = Math.max(0, 1 - 7 * Math.min(drift, 1 - drift));
  const x = 147 + 419 * drift + 22 * sin(3 * t) * (1 - landing);
  const y = 222 + 86 * sin(Math.PI * drift) + 12 * cos(4 * t) * (1 - landing);
  swallowtail(p, x, y, t, 0.87, 0.37 + 0.34 * cos(t), landing);
  swallowtail(p, 720 - x, 1280 - y, t + 1.1, 0.65, -0.64 + sin(t) * 0.36, landing);
}

function seal(p: Pen, t: number) {
  p.save();
  p.translate(360, 1090);
  const press = ease((t - 0.94) / 0.54);
  const size = press * (1 + 0.22 * Math.sin(press * Math.PI));
  p.scale(size, size);
  const wax = "#a13a5a";
  oval(p, 0, 9, 82, 77, "#39091c62");
  p.beginPath();
  for (let i = 0; i < 96; i++) {
    const a = (i * turn) / 96;
    const radius = 79 + 2 * sin(5 * a) + 2 * cos(9 * a);
    p.lineTo(radius * cos(a), radius * sin(a));
  }
  p.closePath();
  p.fillStyle = wax;
  p.fill();
  p.strokeStyle = "#e48c91";
  p.lineWidth = 2;
  p.stroke();
  oval(p, 0, 0, 65, 65, "#62142c");
  oval(p, 1, 3, 61, 60, wax);
  p.strokeStyle = "#e09091";
  p.stroke();
  p.save();
  p.rotate(-0.38);
  for (const n of [0, 1]) {
    p.translate(n, -2 * n);
    const ink = n ? "#ffc3a4" : "#691d32";
    p.strokeStyle = ink;
    p.lineWidth = 2;
    p.beginPath();
    p.moveTo(0, -32);
    p.lineTo(0, 42);
    p.stroke();
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i++) oval(p, dir * 12, i * 16 - 17, 5, 14, ink, -dir * 0.92);
    }
    oval(p, 0, -32, 5, 12, ink);
  }
  p.restore();

  p.restore();
}

function satin(p: Pen, t: number, side: number) {
  const shadow = "#451a32";
  const edge = "#efbe8d";
  p.save();
  p.translate(360, 1089);
  p.scale(side * ease((t - 0.5) / 0.96), 1);
  const b = 9 * sin(t + side) + (side > 0 ? -17 : 9);
  // The loops pivot around the seal above the longer ribbon tails.
  const over = "#ad3f5e";
  const under = "#731d3e";
  detail(
    p,
    "M0 4Q48 68 164 53C196 45 251 73 304 83L274 105L279 141Q200 103 161 112Q25 129 0 25",
    under,
    shadow,
    3,
  );
  detail(
    p,
    "M4 4Q47 69 167 54Q197 47 305 83L260 95L287 131Q206 86 165 103Q21 115 4 12",
    over,
    edge,
  );
  p.save();
  p.rotate(b * 0.003);
  detail(p, "M0 -26C84 -93 246 -115 218 -43Q213 8 175 7L10 27Z", under, edge);
  detail(p, "M11 0C96 -64 184 -60 216 -71Q203 -94 178 -91Q75 -85 11 0", "#ef938f");
  detail(
    p,
    "M10 0C69 -31 109 21 185 -9Q220 -22 218 -58C227 -21 215 35 182 42Q111 64 9 20Z",
    over,
    edge,
  );
  detail(p, "M57 5Q159 38 195 5M52 14Q136 38 159 30", null, "#fea78c", 1.7);
  p.restore();
  p.restore();
}

function letter(p: Pen, art: Art, t: number) {
  p.fillStyle = wash(p, 0, 0, 720, 1100, "#704358", "#c497a6", "#733751");
  p.fillRect(0, 0, 720, 1280);
  // A loose insert settles into the lined envelope.
  p.save();
  const slide = 1 - ease(t / 1.35);
  p.translate(360, 72 * slide + 3 * sin(t * 0.65));
  p.rotate(0.055 * slide);
  p.translate(-360, 0);
  p.fillStyle = "#33102642";
  p.fillRect(44, 101, 652, 1110);
  p.fillStyle = wash(p, 0, 0, 730, 960, "#f7e7ce", "#fffaf0", "#f8e4da");
  p.fillRect(34, 91, 652, 1110);
  p.strokeStyle = "#bd9566";
  p.lineWidth = 2;
  p.strokeRect(54, 112, 612, 1048);
  p.lineWidth = 1;
  p.strokeRect(61, 119, 598, 1034);
  // Tiny gilt fern prints are pressed into the top of the laid paper.
  for (const side of [-1, 1]) {
    p.save();
    p.translate(360 + 266 * side, 149);
    p.scale(-side, 1);
    detail(p, "M0 78Q-16 29 0 0Q32 -6 93 3", null, "#ac714d", 1.8);
    for (let i = 0; i < 5; i++) {
      oval(p, 12 + i * 15, 4 + 5 * (i % 2), 4, 10, i % 2 ? "#bb8756" : "#d4a874", 0.84);
      oval(p, -3 + 5 * (i % 2), 16 + i * 13, 8, 3.5, "#bc905e", -0.82);
    }
    p.restore();
  }
  p.save();
  p.globalCompositeOperation = "multiply";
  p.translate(360, 221 - 12 * slide);
  p.rotate(0.74 + 0.018 * sin(t * 0.92));
  p.drawImage(art, -165, -155, 338, 338);
  p.restore();
  p.restore();

  p.fillStyle = "#d59aa9";
  p.beginPath();
  p.moveTo(0, 871);
  p.lineTo(495, 1280);
  p.lineTo(0, 1280);
  p.fill();
  p.fillStyle = "#c7899e";
  p.beginPath();
  p.moveTo(720, 871);
  p.lineTo(225, 1280);
  p.lineTo(720, 1280);
  p.fill();
  p.fillStyle = "#7a334f";
  p.beginPath();
  p.moveTo(0, 1274);
  p.lineTo(360, 1032);
  p.lineTo(720, 1274);
  p.lineTo(720, 1280);
  p.lineTo(0, 1280);
  p.fill();
  p.strokeStyle = "#e8c8a2";
  p.lineWidth = 2;
  p.stroke();
  p.save();
  p.globalCompositeOperation = "multiply";
  p.translate(360, 1090);
  p.rotate(0.84 + 0.02 * cos(t * 0.65));
  p.drawImage(art, -50, -289, 354, 354);
  p.restore();
  for (const side of [-1, 1]) satin(p, t, side);
  seal(p, t);
}

export function botanical(p: Pen, art: Art, id: string, t: number) {
  p.save();
  if (id === "lotus") lotus(p, art, t);
  if (id === "garden") garden(p, art, t);
  if (id === "letter") letter(p, art, t);
  if (id === "party") party(p, art, t);
  p.restore();
}

function balloon(p: Pen, x: number, y: number, size: number, a: number, mid: string, dark: string) {
  p.save();
  p.translate(x, y);
  p.rotate(a);
  p.scale(size, size);
  p.strokeStyle = "#ac765c";
  p.lineWidth = 1.7;
  p.beginPath();
  p.moveTo(0, 107);
  p.bezierCurveTo(-18, 135, 23, 143, 0, 164);
  p.stroke();
  p.fillStyle = mid;
  p.beginPath();
  p.moveTo(0, 108);
  p.bezierCurveTo(-55, 75, -84, 31, -84, -15);
  p.bezierCurveTo(-84, -123, 84, -123, 84, -15);
  p.bezierCurveTo(84, 31, 55, 75, 0, 108);
  p.lineTo(10, 120);
  p.lineTo(-10, 120);
  p.closePath();
  p.fill();
  p.strokeStyle = dark;
  p.lineWidth = 2.5;
  p.stroke();
  // A little flower printed in the same ink as the cord.
  for (let j = 0; j < 6; j++)
    oval(p, 15 * cos((j * turn) / 6), 15 * sin((j * turn) / 6) - 16, 15, 5.5, dark, (j * turn) / 6);
  oval(p, 0, -16, 8, 8, "#fff3cd");
  p.restore();
}

function parcel(p: Pen, x: number, y: number, t: number, side: number) {
  p.save();
  const age = Math.max(0, t - (side === 1 ? 0.35 : 0.66));
  const drop = ease(age / 0.64);
  const bounce = Math.max(0, sin((age - 0.64) * 11)) * Math.exp(-Math.max(0, age - 0.64) * 3.7);
  p.translate(x, y - (1 - drop) * 295 - 36 * bounce);
  p.globalAlpha = drop;
  p.rotate(side * (0.072 + 0.43 * (1 - drop) + 0.11 * bounce));
  p.scale(0.87, side === 1 ? 1.02 : 0.88);
  const paper = side === 1 ? "#1c948f" : "#e4465f";
  const satin = "#ffc046";
  oval(p, 0, 4, 80, 12, "#a94e373d");
  p.fillStyle = paper;
  p.fillRect(-70, -117, 140, 117);
  for (let i = -2; i <= 2; i++) {
    for (let j = 0; j < 3; j++) oval(p, 27 * i, -17 - j * 27, 4, 4, "#fff0b8");
  }
  p.fillStyle = "#76214165";
  p.fillRect(-70, -112, 140, 27);
  p.fillStyle = paper;
  p.fillRect(-79, -126, 158, 30);
  p.fillStyle = "#fff1d2";
  p.fillRect(-79, -105, 158, 4);
  p.fillStyle = satin;
  p.fillRect(-13, -126, 26, 126);
  for (const k of [-1, 1]) {
    p.save();
    p.translate(0, -126);
    p.scale(k, 1);
    p.rotate(0.06 * cos(t * 2 + side));
    detail(p, "M0 0C3 -56 51 -77 59 -47Q72 -8 0 0Z", satin, "#c36730", 2);
    detail(p, "M10 -8Q49 -64 51 -37Q48 -16 10 -8", "#cc682c");
    p.restore();
  }
  oval(p, 0, -134, 16, 13, satin);
  p.restore();
}

function sparkler(p: Pen, x: number, t: number, side: number) {
  p.save();
  p.translate(x, 1102);
  p.rotate(0.21 * side);
  p.fillStyle = "#974435";
  p.fillRect(-2, -173, 4, 185);
  p.translate(0, -171);

  for (let i = 0; i < 12; i++) {
    const v = (i * 0.137 + t * (1.36 + (i % 4) * 0.27)) % 1;
    const a = i * 11.7 + side;
    const d = (42 + (i % 7) * 11) * v;
    p.save();
    p.globalAlpha = (1 - v) ** 0.6;
    p.translate(cos(a) * d, sin(a) * d + v * v * 37);
    p.rotate(a - Math.PI / 2);
    p.fillStyle = i % 3 === 0 ? "#d35a33" : "#ef922b";
    p.fillRect(-1.8, -10, 3.6, i % 2 ? 15 : 25);
    p.restore();
  }
  oval(p, 0, 0, 9, 10, "#fffef2");
  p.restore();
}

function party(p: Pen, art: Art, t: number) {
  p.fillStyle = wash(p, 0, 0, 0, 1280, "#ffcbba", "#fff7de", "#fff4d9", "#ffcdbe");
  p.fillRect(0, 0, 720, 1280);
  for (let i = 0; i < 15; i++) {
    p.fillStyle = i % 2 ? "#ffdcd0" : "#ffeabc";
    p.fillRect(i * 48, 1130, 48, 150);
  }
  p.fillStyle = "#ae424b";
  p.fillRect(0, 1130, 720, 3);
  for (let i = 0; i < 9; i++) {
    p.save();
    p.translate(i * 80, 0);
    const h = 88 + 76 * ((i - 4) / 4) ** 2 + 3 * sin(t + i);
    p.fillStyle = i % 2 ? "#ffebc4" : "#e85c6a";
    p.beginPath();
    p.moveTo(0, -1);
    p.lineTo(80, -1);
    p.lineTo(80, h);
    p.arc(40, h, 40, 0, Math.PI);
    p.fill();
    p.strokeStyle = "#bf7545";
    p.lineWidth = 3;
    p.beginPath();
    p.arc(40, h, 40, 0, Math.PI);
    p.stroke();
    oval(p, 40, h + 46, 5, 7, "#da9854");
    p.restore();
  }
  for (const d of [-1, 1]) {
    p.save();
    p.translate(360, 0);
    p.scale(d, 1);
    const bob = sin(1.35 * t + d);
    balloon(p, 313, 217 + 9 * bob, 0.97, -0.13 + bob * 0.09, "#fee0a5", "#d89239");
    balloon(p, 224, 134 + 6 * bob, 0.78, 0.43 + bob * 0.07, "#b4e3cf", "#3f938b");
    balloon(p, 341, 91 - 6 * bob, 1.23, -0.24 - bob * 0.08, "#ff999f", "#ce3348");
    p.restore();
  }
  for (let i = 0; i < 76; i++) {
    const x = ((i * 253) % 741) + 18 * sin(t * 1.2 + i);
    const y = 1250 - ((i * 137 - t * (43 + (i % 5) * 10) + 11900) % 1190);
    const clearance = Math.max(Math.abs(x - 360) - 260, Math.abs(y - 560) - 265);
    const opacity = Math.min(1, clearance / 38, (y - 80) / 50, (1130 - y) / 70);
    if (opacity <= 0) continue;
    p.save();
    p.translate(x, y);
    p.globalAlpha = opacity;
    p.rotate(t * 1.7 + i);
    p.fillStyle = ["#d5445f", "#4aa798", "#ffc448", "#ec9773"][i % 4];
    if (i % 3 === 0) {
      p.beginPath();
      for (let k = 0; k < 8; k++)
        p.lineTo((k % 2 ? 3 : 11) * cos((k * turn) / 8), (k % 2 ? 3 : 11) * sin((k * turn) / 8));
      p.fill();
    } else p.fillRect(-4, -8, 5 + 4 * cos(t + i), 16);
    p.restore();
  }
  for (const side of [-1, 1]) sparkler(p, 360 + 212 * side, t, side);
  p.save();
  p.translate(0, 479 * (1 - ease(t / 0.96)));
  p.drawImage(art, 101, 819, 518, 414.4);

  oval(p, 360 + sin(6 * t), 838, 8 + sin(7 * t), 14 + 2 * cos(5 * t), "#ed8120", 0.07 * sin(t * 6));
  oval(p, 360, 842, 5, 9, "#fff8ca");
  p.restore();
  for (const side of [-1, 1]) parcel(p, 360 + side * 277, 1216, t, side);
}
