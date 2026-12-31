type Pen = CanvasRenderingContext2D;
type Art = HTMLImageElement;

function oval(p: Pen, x: number, y: number, w: number, h: number, color: string, angle = 0) {
  p.fillStyle = color;
  p.beginPath();
  p.ellipse(x, y, w, h, angle, 0, 2 * Math.PI);
  p.fill();
}

const brass = "#e6a648";
function enamel(
  p: Pen,
  d: string,
  fill: string | CanvasGradient | null,
  edge?: string,
  line = 1.4,
) {
  const shape = new Path2D(d);
  if (fill) {
    p.fillStyle = fill;
    p.fill(shape);
  }
  if (edge) {
    p.lineWidth = line;
    p.strokeStyle = edge;
    p.stroke(shape);
  }
}

function arrive(n: number) {
  const u = Math.max(0, Math.min(1, n));
  return u * u * (3 - 2 * u);
}

// A pair of miniature peacocks on the raised ledges beside the pool.
function peacock(p: Pen, x: number, side: number, t: number) {
  p.save();
  p.translate(x, 1201);
  p.scale(side * 0.88, 0.88);
  const navy = "#092c45";
  const ochre = "#f4c770";
  const phase = t * 1.4 + side;
  // Sandstone baluster and two fine brass anklets.
  enamel(p, "M-61 0H51L46 10H29L25 21Q36 31 24 43L18 69L37 89V103H-62Z", "#cb7542", "#894329", 2);
  enamel(p, "M-62 1H51M-62 10H45M-62 76H24", null, "#fff0b2", 3);
  enamel(p, "M-8 -36L-5 -3L6 0M9 -36L11 -3L22 -1", null, navy, 3);
  enamel(p, "M-10 -11H-1M6 -11H16", null, ochre, 3);
  // Long train of iridescent eye feathers dropped over the railing.
  p.save();
  p.translate(-28, -49);
  p.rotate(0.038 * Math.sin(phase));
  for (let i = 0; i < 5; i++) {
    p.save();
    p.rotate(-0.17 * i);
    const a = 158 - i * 12;
    enamel(p, `M0 0Q-45 32 -36 ${a}Q-3 ${a - 9} 4 15Z`, i % 2 ? "#296647" : "#0a5549", "#dbab53");
    for (const v of [0.88, 0.65, 0.44]) {
      const u = -3 - v * 30;
      oval(p, u, v * a, 9, 14, "#cb9a3e", 0.24);
      oval(p, u, v * a, 7, 10, "#41a08b", 0.24);
      oval(p, u, v * a + 2, 5.5, 6, navy);
      oval(p, u + 2, v * a, 1.6, 1.6, "#ffedb5");
    }
    p.restore();
  }
  p.restore();
  const silk = "#09647c";
  enamel(
    p,
    "M-46 -42Q-20 -74 18 -69C40 -77 5 -116 30 -146Q48 -151 51 -137Q26 -101 36 -76C48 -11 1 -14 -46 -42Z",
    silk,
    ochre,
    2,
  );
  enamel(p, "M-27 -46C14 -73 33 -60 25 -118M17 -70Q21 -52 31 -46", null, "#42a28d", 2);
  p.save();
  p.translate(35, -139);
  p.rotate(0.08 * Math.sin(phase * 1.2) + 0.48 * Math.max(0, Math.sin(phase * 0.58)) ** 9);
  for (let i = -2; i <= 2; i++) {
    p.save();
    p.rotate(i * 0.22 - 0.53);
    enamel(p, "M0 -9V-32", null, navy, 1.4);
    oval(p, 0, -33, 4, 6, navy);
    oval(p, 0, -34, 2, 3, ochre);
    p.restore();
  }
  oval(p, 3, -4, 18, 15, "#044061");
  enamel(p, "M16 -6Q32 -5 32 4L15 1", ochre, "#814023");
  enamel(p, "M-7 -1Q4 -16 16 -5Q12 -2 6 -1Q3 4 -7 -1", "#fff3d8");
  oval(p, 7, -5, 3.7, 3.7, navy);
  oval(p, 8, -6, 1, 1, "#fff9be");
  p.restore();
  p.save();
  p.translate(-6, -42);
  p.rotate(0.04 * Math.cos(phase));
  enamel(p, "M-55 11Q-33 -38 9 -24Q33 -14 19 3Q-3 17 -55 11Z", "#175745", ochre, 2);
  for (let i = 0; i < 6; i++)
    oval(p, -32 + i * 8, -5 - 4 * Math.sin(i * 0.67), 5.5, 13, i % 2 ? "#ca7839" : "#f0af41", 0.82);
  enamel(p, "M-40 9Q-28 -15 14 -20Q31 -9 14 0Q-16 0 -40 9", "#a5353b", ochre);
  oval(p, 2, -10, 7, 5, ochre, -0.3);
  p.restore();
  p.restore();
}

function jali(p: Pen, t: number) {
  const width = 361 * (1 - arrive(t / 1.34));
  if (width <= 0) return;
  const pattern = new Path2D(
    "M-30 0Q-31 -16 -19 -16Q-17 -30 0 -36Q17 -30 19 -16Q31 -16 30 0Q31 16 19 16Q17 30 0 36Q-17 30 -19 16Q-31 16 -30 0Z",
  );
  for (const side of [-1, 1]) {
    p.save();
    p.translate(side === 1 ? 720 : 0, 0);
    p.scale((-side * width) / 361, 1);
    p.fillStyle = "#4c1728";
    p.fillRect(0, 0, 361, 1280);
    p.strokeStyle = "#ce8953";
    p.lineWidth = 2;
    p.strokeRect(15, 15, 331, 1250);
    p.strokeRect(25, 25, 311, 1230);
    for (let j = 0; j < 15; j++) {
      for (let i = 0; i < 4; i++) {
        p.save();
        p.translate(68 + 75 * i, 76 + 81 * j);
        p.fillStyle = "#862840";
        p.fill(pattern);
        p.stroke(pattern);
        oval(p, 0, 0, 4, 10, "#f4c171");
        oval(p, 0, 0, 10, 4, "#f4c171");
        p.restore();
      }
    }
    oval(p, 300, 657, 34, 42, "#57182c");
    oval(p, 300, 649, 31, 36, "#d8883d");
    oval(p, 300, 649, 22, 27, "#57182c");
    oval(p, 300, 615, 13, 15, "#ffe19c");
    p.restore();
  }
}

// A sprig of enamel set into the painted jharokha, with five open petals.
function inlay(p: Pen, x: number, y: number, a: number, scale: number) {
  p.save();
  p.translate(x, y);
  p.rotate(a);
  p.scale(scale, scale);
  p.strokeStyle = "#f8c181";
  p.lineWidth = 1.6;
  for (const s of [1, -1]) {
    p.save();
    p.scale(s, 1);
    p.beginPath();
    p.moveTo(0, 12);
    p.quadraticCurveTo(22, 0, 46, 9);
    p.stroke();
    oval(p, 28, 4, 10, 4, "#a7bca1", 0.12);
    oval(p, 19, 11, 9, 3, "#688b81", -0.33);
    oval(p, 46, 9, 3, 3, "#ffd38a");
    p.restore();
  }
  for (const a of [-1.08, 1.08, -0.56, 0.56, 0]) {
    p.save();
    p.rotate(a);
    p.beginPath();
    p.moveTo(0, 4);
    p.quadraticCurveTo(-12, -6, 0, -24);
    p.quadraticCurveTo(11, -6, 0, 4);
    p.fillStyle = Math.abs(a) > 0.7 ? "#be5863" : a ? "#f09d8c" : "#ffdcc0";
    p.fill();
    p.stroke();
    p.restore();
  }
  oval(p, 0, 3, 6, 4, "#f8bd67");
  p.restore();
}

// Thin pink rose petals turn as they fall. The hanging garlands shed smaller
// slivers of saffron, keeping the movement near the sides of the inscription.
function petals(p: Pen, t: number, saffron = false) {
  const colors = saffron ? ["#ffca37", "#ff9c16", "#ffdf66"] : ["#cf5d63", "#eb9290", "#cf4752"];
  for (let i = 0; i < 23; i++) {
    const start = saffron ? 105 : 0;
    const y = start + ((i * 367 + t * (58 + (i % 7) * 9)) % (1320 - start));
    const x = ((i * 207) % 730) + 41 * Math.sin(i + y / 119);
    const edge = x < 93 || x > 627;
    const phase = t * (1.7 + (i % 5) * 0.27) + i;
    p.save();
    p.translate(x, y);
    p.rotate(phase * 0.78);
    p.scale(0.48 + Math.abs(Math.sin(i * 4.5)) * 0.7, 0.14 + 0.86 * Math.abs(Math.cos(phase)));
    p.globalAlpha = !edge && y < 920 ? 0.18 : 0.86;
    p.fillStyle = colors[i % 3];
    if (saffron) {
      p.beginPath();
      p.moveTo(0, 7);
      p.quadraticCurveTo(-10, -11, 1, -9);
      p.quadraticCurveTo(6, -8, 0, 7);
    } else {
      p.beginPath();
      p.moveTo(8, 5);
      p.bezierCurveTo(-1, 10, -12, 2, -8, -5);
      p.quadraticCurveTo(-6, -8, 1, -4);
      p.quadraticCurveTo(7, -3, 8, 5);
    }
    p.fill();
    p.restore();
  }
}

function palace(p: Pen, art: Art, t: number) {
  // A slow push towards the sunlit pavilion below the arch.
  const w = 771 + 27 * Math.sin(t * 0.25);
  const y = 1280 - (w * 2) / 3;
  p.drawImage(art, 360 - w / 2, y, w, (w * 2) / 3);
  const paper = p.createLinearGradient(0, 95, 0, y + 109);
  paper.addColorStop(0, "#f8cead");
  paper.addColorStop(0.34, "#fff0d9");
  paper.addColorStop(0.64, "#fff2dc");
  paper.addColorStop(0.87, "#fbe0bf");
  paper.addColorStop(1, "#fbe0bf00");
  p.fillStyle = paper;
  p.fillRect(0, 0, 720, y + 112);

  // Short strokes follow the moving water in the palace pool.
  for (let i = 0; i < 17; i++) {
    const sy = y + w * (0.447 + (i % 8) * 0.011);
    const sx = 355 + Math.sin(i * 7.2 + t * 0.72) * (38 + (i % 8) * 4);
    oval(p, sx, sy, 1 + (1 + Math.cos(i + t * 3)) * 6, 1.1, "#fff2ba9f");
  }
  for (const side of [-1, 1]) peacock(p, 360 - side * 280, side, t);
  petals(p, t);
  for (const s of [-1, 1]) {
    p.save();
    p.translate(360, 0);
    p.scale(s, 1);
    p.fillStyle = "#691937";
    p.beginPath();
    p.moveTo(-1, -2);
    p.lineTo(361, -2);
    p.lineTo(361, 1280);
    p.lineTo(332, 1280);
    p.lineTo(332, 330);
    p.bezierCurveTo(332, 272, 311, 250, 281, 243);
    p.bezierCurveTo(293, 199, 258, 167, 215, 173);
    p.bezierCurveTo(211, 139, 183, 124, 139, 134);
    p.bezierCurveTo(119, 102, 48, 120, -1, 62);
    p.fill();
    p.lineJoin = "round";
    for (const [line, color] of [
      [22, "#8d5729"],
      [19, "#f6c577"],
      [14, "#ab5d34"],
      [10, "#fce3ad"],
      [6, "#d99857"],
    ] as const) {
      p.lineWidth = line;
      p.strokeStyle = color;
      p.stroke();
    }
    p.strokeStyle = "#deaa69";
    p.lineWidth = 2;
    p.beginPath();
    p.moveTo(0, 16);
    p.lineTo(347, 16);
    p.lineTo(347, 1276);
    p.stroke();
    for (let j = 0; j < 4; j++) inlay(p, 71 + j * 75, 52 + j * j * 10, 0.1 + j * 0.24, 0.72);
    inlay(p, 317, 220, 1.23, 0.72);
    // Semi-precious stone drops continue down the jambs.
    for (let j = 0; j < 25; j++) {
      const cy = 323 + 37 * j;
      oval(p, 347, cy, 5.6, 10, "#ffcf89");
      oval(p, 347, cy, 3.3, 7, "#397871");
      oval(p, 347, cy + 19, 2.8, 2.8, "#ffdc99");
    }
    p.restore();
  }
  inlay(p, 360, 43, 0, 0.86);
  // A small rising sun, embossed above the opening line.
  p.save();
  p.translate(360, 194);
  p.strokeStyle = "#ac6938";
  for (let i = 0; i < 29; i++) {
    const a = (Math.PI * i) / 28;
    const outer = i % 2 ? 47 : 58;
    p.lineWidth = i % 2 ? 1 : 2;
    p.beginPath();
    p.moveTo(34 * Math.cos(a), -34 * Math.sin(a));
    p.lineTo(outer * Math.cos(a), -outer * Math.sin(a));
    p.stroke();
  }
  p.fillStyle = brass;
  p.beginPath();
  p.arc(0, 0, 28, Math.PI, 2 * Math.PI);
  p.fill();
  p.fillRect(-70, 2, 140, 2);
  p.fillRect(-39, 9, 78, 2);
  p.restore();
  jali(p, t);
}

function pendant(
  p: Pen,
  x: number,
  y: number,
  pivot: number,
  t: number,
  lantern: boolean,
  scale: number,
) {
  p.save();
  p.translate(x, pivot);
  p.rotate(0.032 * Math.sin(t * 1.5 + x));
  const length = y - pivot;
  p.strokeStyle = "#e9be7e";
  p.lineWidth = 1.8 * scale;
  p.beginPath();
  p.moveTo(0, 0);
  p.lineTo(0, length);
  p.stroke();
  for (let j = length; j > 0; j -= 13 * scale) oval(p, 0, j, 3 * scale, 3 * scale, "#f9dc98");
  p.translate(0, length);
  p.scale(scale, scale);
  const metal = brass;
  if (lantern) {
    const light = 1 + 0.09 * Math.sin(4.4 * t + x) + 0.035 * Math.sin(t * 9.1);

    p.fillStyle = metal;
    p.beginPath();
    p.moveTo(0, 1);
    p.quadraticCurveTo(3, 13, 17, 19);
    p.quadraticCurveTo(26, 23, 23, 35);
    p.lineTo(17, 79);
    p.lineTo(0, 96);
    p.lineTo(-17, 79);
    p.lineTo(-23, 35);
    p.quadraticCurveTo(-26, 23, -17, 19);
    p.quadraticCurveTo(-3, 13, 0, 1);
    p.fill();
    p.fillStyle = "#ffdc8a";
    p.fillRect(-26, 32, 52, 4);
    p.fillRect(-21, 77, 42, 3);
    p.strokeStyle = "#7d451b";
    p.lineWidth = 2;
    for (const dx of [-13, 0, 13]) {
      p.beginPath();
      p.moveTo(dx * 0.82 - 5, 75);
      p.quadraticCurveTo(dx - 9, 44, dx, 39);
      p.quadraticCurveTo(dx + 9, 44, dx * 0.82 + 5, 75);
      p.fillStyle = "#ffb535";
      p.fill();
      p.stroke();
    }

    oval(p, 0, 61, 4, 10 * light, "#fffacb");
    oval(p, 0, 101, 3, 6, "#e9ad55");
  } else {
    oval(p, 0, 8, 7, 7, "#ffd15c");
    p.fillStyle = metal;
    p.beginPath();
    p.moveTo(-28, 50);
    p.bezierCurveTo(-12, 43, -23, 15, 0, 13);
    p.bezierCurveTo(23, 15, 12, 43, 28, 50);
    p.fill();
    oval(p, 0, 51, 29, 6, "#ffda75");
    oval(p, 0, 52, 25, 3.5, "#8e4110");
    oval(p, 2 * Math.sin(t * 3 + x), 55, 5, 7, "#e7a541");
    p.fillStyle = "#ffdd7a";
    p.fillRect(-21, 41, 42, 2);
    p.fillRect(-12, 17, 24, 2);
  }
  p.restore();
}

// Fine wire and pearls hung in arcs below the tiled arch. The moving gold
// points trace the two constellations inward towards the painted crescent.
function moonChain(p: Pen, t: number) {
  const gold = "#e7b467";
  const grow = arrive(t / 1.74);
  for (const side of [1, -1]) {
    p.save();
    p.translate(372, 164);
    p.scale(side, 1);
    const at = (u: number) => ({
      x: 43 + (185 - side * 12) * u,
      y: -89 + 118 * u + 68 * Math.sin(Math.PI * u) + Math.sin(1.35 * t + side) * 3 * u,
    });
    p.beginPath();
    for (let j = 0; j <= 32; j++) {
      const pt = at(1 - (j / 32) * grow);
      p.lineTo(pt.x, pt.y);
    }
    p.strokeStyle = "#efc479ac";
    p.lineWidth = 1.4;
    p.stroke();
    for (let i = 1; i < 17; i++) {
      if (i / 17 > grow) break;
      const { x, y } = at(1 - i / 17);
      oval(p, x, y, 2.9, 2.9, gold);
      if (i % 4 !== 0) continue;
      p.save();
      p.translate(x, y);
      p.rotate(0.07 * Math.sin(t * 1.35 + side + x));
      const drop = 11 + 12 * Math.sin(i * 1.2) ** 2;
      p.fillStyle = gold;
      p.fillRect(-0.7, 0, 1.4, drop);
      p.translate(0, drop + 9);
      enamel(p, "M0 -10L4 -4L10 0L4 4L0 10L-4 4L-10 0L-4 -4Z", "#d29248", "#ffc975");
      oval(p, 0, 0, 3, 5, "#fff6cb");
      p.restore();
    }
    p.restore();
  }
  p.save();
  p.translate(372, 162);
  p.rotate(-0.65 + 0.24 * Math.sin(t * 0.56));
  for (let i = 0; i < 2; i++) {
    p.beginPath();
    p.ellipse(0, 0, 62 + 7 * i, 45 - i * 8, i * 0.46, 0, 2 * Math.PI * grow);
    p.strokeStyle = "#f1c168aa";
    p.lineWidth = 1.4;
    p.stroke();
  }
  const a = t * 0.72;
  p.translate(62 * Math.cos(a), 45 * Math.sin(a));

  oval(p, 0, 0, 4, 4, "#fff1b7");
  p.restore();
}

function frangipani(p: Pen, t: number, x: number, y: number, size: number) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  p.rotate(0.24 * Math.sin(t * 0.75 + x));
  const ivory = "#fff1d2";
  for (let i = 0; i < 5; i++) {
    p.rotate(Math.PI * 0.4);
    enamel(p, "M0 0Q-17 -20 -7 -31C11 -49 32 -17 0 0Z", ivory, "#bd8a55", 1);
    enamel(p, "M0 0Q10 -13 6 -31Q18 -11 0 0", "#f3ce88");
  }
  oval(p, 0, 0, 5, 5, "#dda339");
  p.restore();
}

function moon(p: Pen, art: Art, t: number) {
  // Only extend the dark strip between two rows of the tiled colonnade.
  p.drawImage(art, 0, 0, 1000, 700, 0, 0, 720, 504);
  p.save();
  p.translate(0, 604);
  p.scale(1, -1);
  p.drawImage(art, 0, 561, 1000, 139, 0, 0, 720, 100);
  p.restore();
  p.drawImage(art, 0, 561, 1000, 939, 0, 604, 720, 676);

  moonChain(p, t);
  const comet = (t + 6.9) % 8;
  if (comet < 1.3) {
    p.save();
    p.translate(225 + comet * 226, 143 + comet * 82);
    p.rotate(0.36);
    p.globalAlpha = Math.sin((comet * Math.PI) / 1.3) * 0.7;
    enamel(p, "M-80 1L-2 -1.5Q5 0 -2 1.5Z", "#ffe2a6");
    p.restore();
  }
  // Small distant stars hold their positions inside the arch.
  for (let i = 0; i < 21; i++) {
    const x = 65 + ((i * 97) % 590);
    const y = 202 + ((i * 143) % 536);
    oval(p, x, y, 1.6, 1.6, "#f7dfa771");
  }
  for (const side of [-1, 1]) {
    pendant(p, 360 + side * 228, 142 + 56 * arrive((t - 0.16) / 1.34), 139, t, true, 0.62);
    pendant(p, 360 + side * 292, 215 + 147 * arrive(t / 1.25), 214, t, true, 0.86);
  }
  p.save();
  for (const [x, y] of [
    [96, 1182],
    [594, 1225],
    [191, 1088],
    [605, 1087],
    [249, 1058],
    [500, 1061],
    [143, 1198],
  ]) {
    oval(p, x, y, 3, 8 + 3 * Math.sin(t * 8 + x), "#ffcd7c");
  }
  // Bright drops follow the two parabolic jets painted into the fountain.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const u = (i / 14 + t * 1.37) % 1;
      oval(p, 362 + s * 35 * u, 1070 - 177 * u * (1 - u), 0.86, 1.5, "#fff5ce88");
      oval(p, 362 + s * (45 + 10 * u), 1071 + 48 * u * u, 1, 2, "#fee2ae72");
    }
  }
  for (let i = 0; i < 24; i++) {
    const x = 365 + (i % 2 ? 1 : -1) * ((i * 37) % 140);
    const y = 1121 + Math.sin(i * 11 + t * 0.94) * 13;
    p.globalAlpha = 0.23 + 0.22 * Math.sin(i + t * 3.1);
    oval(p, x, y, 5 + (i % 10), 1.1, "#f8df97");
  }
  p.restore();
  // A flower releases from the overhanging tree and comes to rest on the pool.
  for (let i = 0; i < 4; i++) {
    const v = (t * 0.12 + i * 0.25) % 1;
    const land = arrive(v / 0.62);
    const x = 81 + i * 17 + 183 * land + 39 * Math.sin(v * 12 + i) + 46 * v;
    const y = 844 + 20 * Math.cos(i) + land * (264 - 20 * Math.cos(i)) + 7 * Math.cos(i * 5 + t);
    p.save();
    p.globalAlpha = arrive(v * 15) * arrive((1 - v) * 8);
    if (v > 0.62) {
      const ring = (v - 0.62) / 0.38;
      p.beginPath();
      p.ellipse(x, y, 19 + 49 * ring, 4 + 9 * ring, 0, 0, 2 * Math.PI);
      p.lineWidth = 1.4;
      p.strokeStyle = "#ffe082ba";
      p.stroke();
    }
    p.translate(x, y);
    p.scale(1, 1 - 0.56 * arrive((v - 0.58) / 0.1));
    frangipani(p, t + i, 0, 0, 0.38);
    p.restore();
  }
}

function flame(p: Pen, x: number, y: number, t: number, size: number) {
  p.save();
  p.translate(x, y);
  const height = 1 + 0.093 * Math.sin(t * 6 + x) + 0.049 * Math.cos(t * 9.1 + y);
  p.scale(size, size * height);
  p.rotate(0.11 * Math.sin(t * 5.6 + x));

  enamel(p, "M0 0C-35 -8 -2 -36 -3 -65C2 -45 21 -25 16 -13Q11 -1 0 0", "#dc4216", "#f7b539");
  enamel(p, "M0 -2C-23 -11 1 -25 -1 -49Q25 -10 0 -2", "#ffbf28");
  enamel(p, "M0 -2Q-14 -13 1 -32Q16 -9 0 -2", "#fffbd2");
  p.restore();
}

// A footed brass lamp with lotus petals chased into the rim. Each wick
// lights in turn, beginning at the middle of the flower.
function lotusLamp(p: Pen, x: number, y: number, t: number, size: number) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  const metal = brass;
  const dark = "#742815";
  const gold = "#ffe49e";
  oval(p, 0, 5, 99, 13, "#74101188");
  enamel(
    p,
    "M-79 0Q-72 -14 -54 -17Q-8 -21 -15 -45L-15 -77H15V-45Q8 -21 54 -17Q72 -14 79 0Z",
    metal,
    dark,
    3,
  );
  oval(p, 0, 0, 83, 6, "#f7b750");
  oval(p, 0, -40, 30, 8, "#993f18");
  for (let i = 0; i < 3; i++) {
    oval(p, 0, -44 - i * 9, 31 - i * 4, 7, "#eeb253");
    oval(p, 0, -46 - i * 9, 30 - i * 4, 5, "#ffdf7e");
  }
  enamel(p, "M-113 -121Q-93 -85 -59 -71Q-7 -53 58 -71Q95 -88 113 -121Z", metal, dark, 3);
  for (let i = -4; i <= 4; i++) {
    p.save();
    p.translate(i * 19, -70 - i * i * 1.42);
    p.rotate(0.13 * i);
    enamel(p, "M0 0Q-21 -20 0 -40Q21 -20 0 0", i % 2 ? "#b42d26" : "#22604c", gold, 1.8);
    oval(p, 0, -20, 4, 6, "#ffca68");
    p.restore();
  }
  oval(p, 0, -119, 116, 20, "#f6b959");
  oval(p, 0, -121, 110, 15, "#963a14");
  oval(p, 0, -117, 102, 9, "#df8020");
  for (let i = -3; i <= 3; i++) {
    const x = i * 32;
    const y = -118 - i * i * 0.52;
    const lit = arrive((t - 0.4 - Math.abs(i) * 0.24) / 0.49);
    enamel(p, `M${x} ${y + 4}l3 -13`, null, dark, 4);
    flame(p, x + 2, y - 4, t, lit * (1.12 - Math.abs(i) * 0.115));
  }
  enamel(p, "M-114 -117Q0 -79 114 -117", null, gold, 4);
  p.restore();
}

function marigold(p: Pen, art: Art, t: number) {
  p.drawImage(art, 0, 0, 720, 1280);
  // A saffron frame printed into the damask beneath the strands of genda.
  p.strokeStyle = "#ffd55ea6";
  p.lineWidth = 2;
  p.beginPath();
  p.roundRect(60, 219, 600, 774, 150);
  p.stroke();
  p.setLineDash([1, 9]);
  p.lineCap = "round";
  p.lineWidth = 3;
  p.beginPath();
  p.roundRect(69, 228, 582, 756, 141);
  p.stroke();
  p.setLineDash([]);
  for (const s of [1, -1]) {
    pendant(p, 360 + s * 255, 129 + 64 * arrive(t / 1.1), 128, t, false, 0.8);
    pendant(p, 360 + s * 202, 141 + 98 * arrive((t - 0.15) / 1.18), 140, t, false, 1.14);
    pendant(p, 360 + s * 147, 160 + 24 * arrive((t - 0.28) / 1.18), 159, t, false, 0.65);
    lotusLamp(p, 360 + s * 201, 1205, t - 0.29, 0.62);
  }
  lotusLamp(p, 360, 1199, t, 1.1);
  petals(p, t, true);
}

function havan(p: Pen, t: number, w: number) {
  p.save();
  // Align the altar with the step in the printed canopy as the camera moves.
  p.translate(360, 1232 - w * 0.165);
  p.scale(w / 619, w / 619);
  const tile = "#b22d1b";
  const edge = "#ed9920";
  const lit = arrive((t - 0.55) / 1.01);
  for (let i = 0; i < 3; i++) {
    const span = 56 + i * 6;
    const y = -i * 10;
    p.fillStyle = tile;
    p.fillRect(-span, y - 10, 2 * span, 10);
    p.fillStyle = edge;
    p.fillRect(-span, y - 10, 2 * span, 2);
    for (let j = -4; j <= 4; j++) oval(p, j * 12, y - 4, 2, 2, "#ffdc79");
  }
  // Flames and cinders rise from the wood. No flame extends into the text.
  enamel(p, "M-61 -39L50 -27M-51 -26L43 -39", null, "#843514", 9);
  enamel(p, "M-61 -41L50 -29M-51 -28L43 -41", null, "#e38026", 2);
  for (let j = -2; j <= 2; j++) {
    const dx = j * 15 + 5 * Math.sin(t * 3 + j);
    flame(p, dx, -32 + 3 * Math.cos(t + j), t + j, lit * (1.26 - Math.abs(j) * 0.33));
  }
  for (let i = 0; i < 17; i++) {
    const v = (i * 0.786 + t * (0.54 + (i % 3) * 0.09)) % 1;
    const sx = 14 * Math.sin(t * 2 + i) + 27 * Math.sin(i * 34) + v * 19;
    const sy = -69 - 104 * v;
    p.globalAlpha = lit * (1 - v);
    oval(p, sx, sy, 1.7, 4, "#ed7119", Math.cos(t + i) * 0.69);
  }
  p.restore();
}

function pennant(p: Pen, x: number, y: number, t: number, dir: number) {
  p.save();
  p.translate(x, y);
  p.scale(dir, 1);
  enamel(p, "M0 1V-195", null, "#b56415", 3);
  oval(p, 0, -199, 5, 10, "#df821d");
  oval(p, 0, -209, 3, 4, "#b83121");
  const rise = (u: number) => 6 * Math.sin(t * 2.2 - u * 7 + dir) * u;
  for (const [j, c] of ["#f8af22", "#b82f17", "#f19910"].entries()) {
    p.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      p.lineTo(76 * u, -191 + (j * 5 + 28 * u - j * 5 * u) + rise(u));
    }
    for (let i = 24; i >= 0; i--) {
      const u = i / 24;
      p.lineTo(76 * u, -135 - (j * 5 + 28 * u - j * 5 * u) + rise(u));
    }
    p.fillStyle = c;
    p.fill();
  }
  oval(p, 15, -163 + rise(0.2), 6, 6, "#ba2d14");
  oval(p, 15, -163 + rise(0.2), 3, 3, "#ffe288");
  p.restore();
}

function mandap(p: Pen, art: Art, t: number) {
  const paper = p.createLinearGradient(0, 0, 360, 1280);
  paper.addColorStop(0, "#ffdd9c");
  paper.addColorStop(0.36, "#fff1ce");
  paper.addColorStop(0.68, "#fff4d5");
  paper.addColorStop(1, "#f9d599");
  p.fillStyle = paper;
  p.fillRect(0, 0, 720, 1280);
  p.save();
  p.globalCompositeOperation = "multiply";
  // A repeat of the same printed toran across the top. The canopy and the
  // elephant procession move as a single plate, keeping the symmetry intact.
  const w = 619 + 15 * Math.sin(t * 0.34);
  p.drawImage(art, 360 - w / 2, 1232 - (w * 2) / 3, w, (w * 2) / 3);
  for (let i = 0; i < 3; i++) p.drawImage(art, 411, 202, 260, 249, 33 + i * 218, -12, 218, 209);
  p.restore();
  havan(p, t, w);
  for (const side of [1, -1]) {
    pendant(p, 360 + side * 218, 158, 102, t, false, 0.88);
    pennant(p, 360 + side * 298, 1044, t, -side);
  }
  pendant(p, 360, 172, 102, t, false, 1.15);
  p.strokeStyle = "#b73122";
  p.lineWidth = 3;
  p.strokeRect(13, 13, 694, 1254);
  p.strokeStyle = "#ce7c25";
  p.lineWidth = 1.8;
  p.strokeRect(33, 33, 654, 1214);
  for (let i = 0; i < 2; i++) {
    const x = i === 0 ? 23 : 697;
    for (let j = 0; j < 54; j++) {
      const y = 27 + 23 * j;
      oval(p, x, y, 4.5, 8, "#c94a25", j % 2 ? 0.55 : -0.55);
      oval(p, x, y + 11, 2.4, 2.4, "#d08723");
    }
  }
}

export function heritage(p: Pen, art: Art, id: string, t: number): void {
  p.save();
  if (id === "palace") palace(p, art, t);
  else if (id === "moon") moon(p, art, t);
  else if (id === "bloom") marigold(p, art, t);
  else mandap(p, art, t);
  p.restore();
}
