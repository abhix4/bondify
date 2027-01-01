import type { Film, Stage } from "./stage";
import { bead, oval, thread } from "../stationery";

type Pen = CanvasRenderingContext2D;
const { PI, sin, cos } = Math;
const blue = "#15386b",
  azure = "#306699",
  teal = "#247b78";
const paper = "#fff4dc",
  red = "#ca4028",
  saffron = "#ec9d31";

const blocks = new Map<string, Path2D>();
function print(p: Pen, d: string, fill: string, outline = "", weight = 2) {
  let block = blocks.get(d);
  if (!block) {
    block = new Path2D(d);
    blocks.set(d, block);
  }
  if (fill) {
    p.fillStyle = fill;
    p.fill(block);
  }
  if (outline) {
    p.strokeStyle = outline;
    p.lineWidth = weight;
    p.stroke(block);
  }
}

function progress(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

// Each strike lands separately. The small second impression settles into register.
function strike(p: Pen, x: number, y: number, age: number, draw: () => void) {
  if (age <= 0) return;
  p.save();
  const lift = 1 - progress(age / 0.28);
  p.globalAlpha *= progress(age / 0.16);
  p.translate(x + 4 * lift, y - 7 * lift);
  p.scale(1 + 0.14 * lift, 1 + 0.14 * lift);
  p.rotate(-0.04 * lift);
  draw();
  p.restore();
}

function leaf(p: Pen, x: number, y: number, angle: number, length: number, color = teal) {
  p.save();
  p.translate(x, y);
  p.rotate(angle);
  p.scale(length / 64, length / 64);
  print(p, "M0 0Q-31-22 3-64Q2-53 11-39Q24-16 0 0Z", color);
  print(p, "M0-6Q-6-24 1-52M-2-17L8-31M-2-29L-9-39", "", paper, 2.5);
  p.restore();
}

function flower(p: Pen, x: number, y: number, r: number, color = red) {
  p.save();
  p.translate(x, y);
  p.scale(r / 40, r / 40);
  for (let j = 0; j < 8; j++) {
    p.rotate(PI / 4);
    print(p, "M0-7Q-22-35-7-39L0-37Q13-45 12-30Q12-19 0-7Z", color);
    print(p, "M0-14Q4-22 1-31Q-4-22 0-14", paper);
  }
  bead(p, 0, 0, 13, paper);
  bead(p, 1, -1, 10, saffron);
  bead(p, 0, 0, 5, blue);
  p.restore();
}

// The negative cuts in the wing and tail let the paper show through the indigo.
function peacock(p: Pen, age: number) {
  print(
    p,
    "M193 228L185 297L203 301M185 297L177 302M223 230L215 296L236 301M215 296L207 302",
    "",
    red,
    5,
  );
  print(p, "M184 154C48 159 15 401 263 422Q298 424 328 395C292 329 117 361 171 202Z", blue);
  print(p, "M112 196Q38 318 198 397M134 191Q51 308 252 388M149 200Q107 298 257 364", "", azure, 5);
  const train = [
    [273, 392, 1.53],
    [211, 382, 1.87],
    [154, 352, 2.2],
    [114, 306, 2.74],
    [105, 251, 3.27],
    [139, 274, 2.8],
    [174, 319, 2.21],
    [230, 349, 1.97],
  ];
  for (const [i, [x, y, a]] of train.entries()) {
    p.save();
    p.translate(x, y);
    p.rotate(a);
    print(p, "M0 36C-27 6-22-22 0-33C26-15 19 11 0 36Z", teal, paper, 2.5);
    print(p, "M0 23L0-3M0 15L9 5M0 9L-10 2", "", paper);
    oval(p, 0, -10, 12, 15, paper);
    oval(p, 0, -10, 8, 11, blue);
    if (age > 0.48 + i * 0.13) bead(p, 1, -6, 5, i % 2 ? red : saffron);
    p.restore();
  }
  // Long S-neck, eye patches, crest and pearl collar.
  print(p, "M256 57L226 20M260 55L246 12M253 63L211 37", "", blue, 3);
  for (const [x, y] of [
    [226, 20],
    [246, 12],
    [211, 37],
  ]) {
    bead(p, x, y, 9, blue);
    bead(p, x, y, 4, saffron);
  }
  print(p, "M278 64Q296 60 307 81L274 78Z", red);
  print(
    p,
    "M119 185C158 131 199 163 224 136C244 114 201 67 245 48C266 39 283 53 285 75Q280 89 266 88C228 91 296 159 271 210C244 265 170 254 117 199Z",
    blue,
  );
  print(
    p,
    "M232 67C246 55 264 52 282 67Q266 64 251 75L239 76L248 68ZM245 81Q256 73 274 73Q257 89 245 81Z",
    paper,
  );
  bead(p, 263, 64, 5, blue);
  bead(p, 264, 63, 1.6, paper);
  print(p, "M249 95Q243 116 267 149Q277 176 266 197Q267 169 252 147Q234 115 249 95", azure);
  print(p, "M225 140Q251 163 266 136M219 144Q253 175 268 142", "", saffron, 3);
  for (let i = 0; i <= 6; i++) bead(p, 222 + 7.5 * i, 151 + 14 * sin((i * PI) / 6), 2.8, paper);
  print(
    p,
    "M215 183L224 192L233 183M240 183L249 192L258 183M229 201L237 210L245 201M209 215L217 224L225 215",
    "",
    azure,
    4,
  );
  print(p, "M217 170Q176 133 121 184L83 213Q116 209 148 218Q199 235 217 170Z", teal, paper, 3);
  print(p, "M103 207Q144 180 161 182M119 207L154 197M141 214L164 209", "", paper, 3);
  print(p, "M185 154Q150 179 170 218Q202 205 215 169Z", azure, paper);
  flower(p, 185, 182, 20, paper);
}

function pair(p: Pen, age: number) {
  for (let i = 0; i < 2; i++) {
    p.save();
    if (i) {
      p.translate(720, 0);
      p.scale(-1, 1);
    }
    print(
      p,
      "M360 378C313 276 203 328 157 295M359 281Q317 264 304 201M360 199Q314 161 321 134M92 212Q70 90 155 85",
      "",
      teal,
      5,
    );
    leaf(p, 338, 340, -1.48, 76);
    leaf(p, 349, 286, -0.2, 54);
    leaf(p, 307, 223, -0.84, 48);
    leaf(p, 306, 211, 0.51, 46);
    leaf(p, 339, 174, -1.36, 49);
    leaf(p, 321, 144, 0.45, 33, azure);
    leaf(p, 92, 166, 0.78, 79);
    leaf(p, 101, 119, -0.32, 53);
    leaf(p, 123, 94, 0.41, 48);
    leaf(p, 138, 90, 2.22, 48, azure);
    strike(p, 166, 76, age - 1.12 - 0.18 * i, () => flower(p, 0, 0, 31));
    strike(p, 309, 186, age - 1.52 - 0.21 * i, () => flower(p, 0, 0, 21));
    strike(p, 275, 289, age - 1.9 - 0.24 * i, () => flower(p, 0, 0, 35));
    strike(p, 190, 210, age - 0.16 - 0.32 * i, () => {
      p.translate(-190, -210);
      peacock(p, age - 0.32 * i);
    });
    p.restore();
  }
  thread(p, 360, 73, 360, 373, teal, 5);
  strike(p, 360, 68, age - 0.8, () => flower(p, 0, 0, 43));
  strike(p, 360, 381, age - 2.35, () => flower(p, 0, 0, 41));
  flower(p, 360, 210, 25, blue);
}

function bouquet(p: Pen, age: number) {
  for (const dir of [-1, 1]) {
    p.save();
    p.translate(360, 130);
    p.scale(dir, 1);
    print(p, "M0 0C99 54 180-103 268 43M149-18Q202-3 216 58", "", teal, 5);
    leaf(p, 48, 10, 0.02, 60);
    leaf(p, 58, 7, 2.3, 69);
    leaf(p, 135, -18, 2.6, 47, azure);
    leaf(p, 192, -10, 1, 62);
    leaf(p, 205, 22, -1.12, 64);
    leaf(p, 258, 23, 0.45, 74, azure);
    leaf(p, 252, 13, 2.81, 63);
    strike(p, 106, -14, age - 1.55 + 0.15 * dir, () => flower(p, 0, 0, 33, azure));
    strike(p, 218, 66, age - 2.25 + 0.18 * dir, () => flower(p, 0, 0, 34));
    p.restore();
  }
  strike(p, 360, 127, age - 0.4, () => flower(p, 0, 0, 50));
}

function border(p: Pen) {
  for (const [margin, w, c] of [
    [16, 3, blue],
    [35, 28, blue],
    [56, 3, red],
    [62, 1.5, red],
  ] as const) {
    p.strokeStyle = c;
    p.lineWidth = w;
    p.strokeRect(margin, margin, 720 - margin * 2, 1280 - margin * 2);
  }
  p.save();
  p.translate(35, 35);
  for (const count of [16, 30, 16, 30]) {
    const step = (count === 16 ? 650 : 1210) / count;
    for (let i = 0; i < count; i++) {
      if (i === 0) flower(p, 0, 0, 14, paper);
      else bead(p, 0, 0, 3.4, saffron);
      print(p, "M6 0Q16-18 33 0Q21 16 6 0Z", paper);
      oval(p, 20, 0, 7, 2.8, azure, -0.25);
      p.translate(step, 0);
    }
    p.rotate(PI / 2);
  }
  p.restore();
}

// A brass haldi bowl below scalloped marigold strings.
function haldi(p: Pen, age: number) {
  for (let i = -3; i <= 3; i++) {
    const x = 360 + i * 86,
      n = 3 + Math.abs(i) * 2;
    thread(p, x, 65, x, 65 + n * 24, red, 3);
    for (let j = 0; j < n; j++) {
      strike(p, x, 83 + j * 24, age - 0.12 - j * 0.1 - Math.abs(i) * 0.22, () => {
        flower(p, 0, 0, 17, j % 3 === 2 ? red : saffron);
      });
    }
    strike(p, x, 61 + n * 24, age - 0.3 - n * 0.1 - Math.abs(i) * 0.22, () => {
      for (const a of [-0.48, 0, 0.48]) leaf(p, 0, 0, PI + a, a ? 41 : 56);
    });
  }
  strike(p, 360, 339, age - 0.55, () => {
    for (const dir of [-1, 1]) {
      leaf(p, dir * 52, 0, dir * 1.12, 139);
      leaf(p, dir * 50, -3, dir * 0.68, 111, azure);
    }
    print(p, "M-102-23Q-60-41 0-105Q39-53 102-23Z", saffron, red, 4);
    print(p, "M-56-38L-3-92L-22-51L20-61Q4-40-56-38", paper);
    print(p, "M-84 76H84L49 42H-49Z", red);
    print(p, "M-123-25C-91 89 91 89 123-25Z", saffron, blue, 5);
    print(p, "M-99 0H99Q0 115-99 0Z", red);
    for (let j = -3; j <= 3; j++) oval(p, j * 22, 23 - j * j * 1.5, 6, 16 - j * j, paper, j * 0.23);
    thread(p, -128, -21, 128, -21, blue, 19);
    for (let j = -10; j <= 10; j++) bead(p, j * 12, -21, 3, paper);
    thread(p, -87, 76, 87, 76, blue, 9);
  });
  for (const dir of [-1, 1]) {
    strike(p, 360 + dir * 171, 375, age - 2.16 + dir * 0.18, () => flower(p, 0, 0, 51, saffron));
    strike(p, 360 + dir * 248, 411, age - 2.52 + dir * 0.18, () => flower(p, 0, 0, 35));
  }
}

// The alternating rosettes echo two hands playing a barrel drum.
function sangeet(p: Pen, age: number) {
  print(p, "M235 165Q338 42 499 223", "", saffron, 5);
  for (let i = -3; i <= 3; i++) {
    const x = 360 + i * 79;
    strike(p, x, 1125 + 41 * cos(i), age - 0.9 - (i + 3) * 0.38, () => {
      for (const a of [-0.6, 0, 0.6]) leaf(p, 0, 0, a, a === 0 ? 110 : 77, a === 0 ? teal : azure);
      flower(p, 0, 0, 39, i % 2 ? saffron : paper);
    });
  }
  strike(p, 360, 265, age - 0.43, () => {
    p.rotate(0.18);
    print(p, "M-147-81Q0-116 136-68L136 61Q0 118-147 81Z", red, paper, 5);
    for (let i = 0; i < 7; i++) {
      const x = i * 36 - 124;
      thread(p, x, -68, x + 18, 63, paper, 4);
      thread(p, x + 18, 63, x + 36, -68, paper, 4);
      bead(p, x + 18, 63, 8, saffron);
      bead(p, x, -68, 8, saffron);
    }
    for (const [x, h] of [
      [-139, 83],
      [131, 72],
    ]) {
      oval(p, x, 0, 26, h, saffron);
      oval(p, x - 4, 0, 23, h - 4, paper);
      oval(p, x - 6, -1, 14, h - 24, blue);
    }
    thread(p, -145, -60, -169, 85, red, 4);
    for (let i = -2; i <= 2; i++) thread(p, -169, 80, -169 + i * 10, 134, saffron, 7);
    flower(p, -169, 79, 23, red);
  });
  for (const d of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const beat = age - 0.8 - 0.62 * j - d * 0.14;
      strike(p, 360 + d * (232 + (j % 2) * 13), 157 + j * 119, beat, () => {
        flower(p, 0, 0, 34 + 4 * sin(beat * 5), j === 1 ? saffron : paper);
      });
    }
  }
}

function vase(p: Pen, age: number) {
  p.save();
  p.translate(360, 1090);
  for (const dir of [-1, 1]) {
    p.save();
    p.scale(dir, 1);
    print(
      p,
      "M0-56C48-279 223-77 220-294M0-82Q0-187 93-253M84-164Q148-146 161-80M144-176Q220-151 251-71",
      "",
      teal,
      6,
    );
    leaf(p, 17, -109, -0.45, 86);
    leaf(p, 49, -159, 1.54, 84);
    leaf(p, 46, -197, -0.15, 65);
    leaf(p, 65, -232, 1.12, 76, azure);
    leaf(p, 145, -177, -0.16, 70);
    leaf(p, 185, -199, 1.25, 98);
    leaf(p, 220, -252, 0.75, 76, azure);
    leaf(p, 162, -83, 0.84, 58);
    leaf(p, 235, -106, 2.78, 109, teal);
    leaf(p, 130, 62, -1.13, 92, azure);
    leaf(p, 155, 69, 0.92, 115);
    strike(p, 95, -258, age - 0.85 + dir * 0.15, () => flower(p, 0, 0, 47));
    strike(p, 218, -289, age - 1.22 + dir * 0.15, () => flower(p, 0, 0, 38, azure));
    strike(p, 163, -81, age - 1.72 + dir * 0.15, () => flower(p, 0, 0, 46));
    strike(p, 249, 34, age - 2.1 + dir * 0.15, () => flower(p, 0, 0, 31, saffron));
    p.restore();
  }
  thread(p, 0, -46, 0, -231, teal, 5);
  strike(p, 0, -231, age - 0.55, () => flower(p, 0, 0, 45, saffron));
  strike(p, 0, 0, age - 0.22, () => {
    print(p, "M-74-82H74C20-60 153-39 59 66L83 92H-83L-59 66C-153-39-20-60-74-82", blue);
    for (const y of [-82, -65, 66, 87]) thread(p, -71, y, 71, y, saffron, 6);
    for (const dir of [-1, 1]) {
      leaf(p, 40 * dir, 40, dir * 0.46, 81, teal);
      bead(p, 69 * dir, 29, 7, red);
    }
    flower(p, 0, 0, 48, paper);
    flower(p, 0, 0, 27, red);
  });
  p.restore();
}

// A repeat of the same block travels across the cut. At both ends of the
// cut its origin is exactly zero, irrespective of chapter length or order.
function textile(s: Stage) {
  const { p, local, index, exit } = s;
  // Hold the venue above the leading edge until the last half-second.
  const shift = exit ? 1 - exit * exit : index ? -progress(local / 0.82) : 1;
  if (Math.abs(shift) >= 1) return;
  p.save();
  p.translate(0, 1240 * shift);
  p.fillStyle = blue;
  p.fillRect(0, 20, 720, 1240);
  for (let j = 0; j < 12; j++) {
    const y = 116 + j * 95;
    if (y + 1240 * shift < 10 || y + 1240 * shift > 1270) continue;
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 109 + (j % 2) * 52;
      leaf(p, x, y + 28, 0.94, 52);
      leaf(p, x, y + 28, -0.94, 52);
      flower(p, x, y - 18, 28, i % 2 ? paper : saffron);
    }
  }
  for (const y of [53, 1227]) {
    thread(p, 0, y, 720, y, red, 31);
    for (let x = 20; x < 720; x += 32) oval(p, x, y, 6, 11, paper, 0.43);
  }
  p.restore();
}

let grain: HTMLCanvasElement | undefined;
function inkWear(p: Pen) {
  if (typeof document === "undefined" || !document.createElement) return;
  if (!grain) {
    grain = document.createElement("canvas");
    grain.width = 720;
    grain.height = 1280;
    const g = grain.getContext("2d")!;
    const sheet = g.createImageData(720, 1280);
    // Fixed paper fibres and pinholes stay put when seeking or exporting.
    let seed = 41;
    for (let i = 0; i < sheet.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const fleck = seed >>> 24;
      const light = fleck > 100;
      sheet.data[i] = light ? 255 : 114;
      sheet.data[i + 1] = light ? 246 : 63;
      sheet.data[i + 2] = light ? 224 : 33;
      sheet.data[i + 3] = fleck > 251 ? 112 : (seed >>> 16) % 22;
    }
    g.putImageData(sheet, 0, 0);
  }
  p.drawImage(grain, 0, 0);
}

export const indigoPress: Film = (s) => {
  const { p, local, kind, celebration } = s;
  const night = celebration === "sangeet";
  const event = kind === "event";
  const manual = s.manualArtwork && s.timing.venueAt(s.index);
  const footer = kind === "family" || kind === "photo" || kind === "closing";
  p.lineCap = "round";
  p.lineJoin = "round";
  p.fillStyle = paper;
  p.fillRect(0, 0, 720, 1280);
  p.save();
  p.beginPath();
  p.rect(61, 61, 598, 1158);
  p.clip();
  let y = 478;
  if (night) {
    p.fillStyle = blue;
    p.fillRect(61, 61, 598, 1158);
    sangeet(p, local);
    y = 714;
  } else if (celebration === "haldi") {
    haldi(p, local);
    y = 731;
  } else if (footer) {
    p.save();
    p.translate(50, 83);
    p.scale(0.86, 0.86);
    pair(p, local);
    p.restore();
    y = 741;
  } else {
    bouquet(p, local);
    if (manual) {
      p.save();
      p.beginPath();
      p.ellipse(360, 975, 269, 216, 0, 0, PI * 2);
      p.strokeStyle = red;
      p.lineWidth = 13;
      p.stroke();
      p.clip();
      s.venue(91, 759, 538, 432, 0.5, 0.72);
      p.restore();
    } else if (event && !s.manualArtwork) vase(p, local);
    else {
      p.save();
      p.translate(0, 775);
      pair(p, local);
      p.restore();
    }
  }
  if (footer || celebration === "haldi") {
    p.save();
    p.translate(720, 1280);
    p.rotate(PI);
    bouquet(p, local);
    p.restore();
  }
  // A final run of small butis progresses along the selvedges while the
  // typesetting holds. Keep the entire 498px measure free for long names.
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      strike(p, 360 + dir * 273, y + (i - 2) * 89, local - 2.56 - i * 0.42 - dir * 0.1, () => {
        flower(p, 0, 0, 14, night ? saffron : i % 2 ? red : azure);
        oval(p, 0, 21, 3, 5, night ? paper : teal);
        oval(p, 0, -21, 3, 5, night ? paper : teal);
      });
    }
  }
  s.text(360, y, 1, {
    layout: "press",
    largeTime: true,
    ink: night ? paper : blue,
    gold: night ? saffron : red,
  });
  textile(s);
  p.restore();
  border(p);
  inkWear(p);
};
