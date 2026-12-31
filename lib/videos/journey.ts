import { procession } from "./procession";
import { rickshaw } from "./rickshaw";
import type { timeline, Template } from "./invitation";
type Pen = CanvasRenderingContext2D;
type Timing = ReturnType<typeof timeline>;
// Everything in the street, including the artwork inside the frames, shares one camera.
type Page = (index: number) => void;
const { sin, cos, PI } = Math;
const smooth = (n: number) => {
  const v = Math.max(0, Math.min(1, n));
  return v * v * (3 - 2 * v);
};

function dot(p: Pen, x: number, y: number, r: number, c: string) {
  p.fillStyle = c;
  p.beginPath();
  p.arc(x, y, r, 0, 2 * PI);
  p.fill();
}

const brass = "#e7a246";
function cord(p: Pen, x: number, y: number, x2: number, y2: number) {
  p.beginPath();
  p.moveTo(x, y);
  p.lineTo(x2, y2);
  p.lineWidth = 5;
  p.strokeStyle = "#643219";
  p.stroke();
  p.lineWidth = 2;
  p.strokeStyle = "#ffd584";
  p.stroke();
}

// A block-printed rosette at each corner of the ivory silk.
function sprig(p: Pen, x: number, y: number, blue: boolean) {
  p.save();
  p.translate(x, y);
  p.scale(x > 360 ? -1 : 1, y > 500 ? -1 : 1);
  for (let i = 0; i < 2; i++) {
    p.save();
    if (i) p.transform(0, 1, 1, 0, 0, 0);
    p.beginPath();
    p.moveTo(0, 1);
    p.quadraticCurveTo(33, 12, 73, -6);
    p.lineWidth = 1.5;
    p.strokeStyle = "#96622b";
    p.stroke();
    for (let j = 0; j < 5; j++) {
      p.fillStyle = j % 2 ? "#878a4e" : "#546d50";
      p.beginPath();
      p.ellipse(
        18 + 9 * j,
        (j % 2 ? 9 : -3) - j * j * 0.2,
        8 - j * 0.6,
        2.8,
        j % 2 ? 0.65 : -0.86,
        0,
        2 * PI,
      );
      p.fill();
    }
    dot(p, 71, -5, 4, "#c47e28");
    p.restore();
  }
  for (let j = 0; j < 9; j++) {
    const a = (j * 2 * PI) / 9;
    dot(p, 10 * cos(a), 10 * sin(a), 5.1, blue ? "#296776" : "#bc4250");
  }
  dot(p, 0, 0, 7, "#fcc158");
  dot(p, -1, -1, 4, "#9a501f");
  p.restore();
}

function fringe(p: Pen, y: number, t: number, blue: boolean) {
  for (let i = -10; i <= 10; i++) {
    p.save();
    p.translate(360 + i * 24, y);
    p.rotate(0.12 * sin(2 * t + i * 0.32) + 0.03 * cos(t * 5 + i));
    const red = i % 3 === 0;
    const len = (i % 2 === 0 ? 40 : 26) + 3 * cos(i * 2);
    p.fillStyle = red ? "#c63743" : blue ? "#fa851d" : "#efb431";
    p.beginPath();
    p.moveTo(-4, 9);
    p.lineTo(-10, len);
    p.quadraticCurveTo(0, len + 4, 10, len);
    p.lineTo(4, 9);
    p.fill();
    p.fillStyle = "#ffec994f";
    p.fillRect(-4, 14, 1.4, len - 15);
    p.fillRect(2, 14, 1.4, len - 14);
    dot(p, 0, 6, 6, "#963b1c");
    dot(p, 0, 5, 4.5, "#ffcf6d");
    p.fillStyle = brass;
    p.fillRect(-6, 9, 12, 5);
    p.restore();
  }
}

function paintShape(p: Pen, d: string, ink: string, line?: string) {
  const shape = new Path2D(d);
  p.fillStyle = ink;
  p.fill(shape);
  if (line) {
    p.lineWidth = 1.4;
    p.strokeStyle = line;
    p.stroke(shape);
  }
}

// Rose-ringed parakeets perched on the scroll. Their toes stay fixed as
// they lean forward, blink and tuck their heads under the folded wing.
function parakeet(p: Pen, t: number, side: number) {
  p.save();
  p.translate(360 + side * 222, 171);
  const size = side === 1 ? 0.82 : 0.94;
  p.scale(-side * size, size);
  const phase = t * 1.8 + side * 1.7;
  const preen = Math.max(0, cos(phase * 0.43)) ** 8;
  const chirp = Math.max(0, sin(phase)) ** 8;
  const forest = "#173c32";
  paintShape(
    p,
    "M-13 -23L-13 -4L-19 1L-8 -3L-5 2L-7 -21 M4 -21L4 -3L-2 1L9 -3L15 2L9 -24",
    "#b88a4d",
    forest,
  );
  p.translate(-4, -14);
  p.rotate(0.07 * sin(phase) + 0.12 * preen);
  p.save();
  p.translate(-23, -9);
  p.rotate(0.08 * cos(phase * 0.6));
  paintShape(p, "M0 -8Q-40 13 -83 73Q-41 53 6 2", "#017568", forest);
  paintShape(p, "M0 -4Q-46 43 -81 59L-47 27Z", "#b7bf45", forest);
  paintShape(p, "M0 -3Q-27 33 -74 88Q-56 79 7 0", "#174a47", forest);
  p.restore();
  const breast = "#9eb541";
  paintShape(
    p,
    "M-40 1Q-33 -36 5 -54Q26 -67 28 -40C29 -27 23 -10 11 -4Q-12 4 -40 1Z",
    breast,
    forest,
  );
  paintShape(p, "M-51 8Q-31 -35 -12 -39Q10 -43 7 -25Q-7 -3 -51 8Z", "#497630", forest);
  paintShape(p, "M-53 9L-24 -18L-5 -21Q-19 -2 -53 9", "#17553d", forest);
  for (let i = 0; i < 3; i++) {
    p.save();
    p.translate(-9 - i * 6, -32 + i * 6);
    paintShape(p, "M0 0Q8 -2 8 4Q-2 12 -16 14Z", i === 0 ? "#ad3b29" : "#799334", "#e7b860");
    p.restore();
  }
  p.translate(12, -43);
  p.rotate(-0.2 + 0.25 * chirp - 0.5 * preen);
  paintShape(p, "M-15 -3Q-14 -30 9 -26C25 -25 22 0 11 6Q-9 8 -15 -3Z", "#98b438", forest);
  paintShape(p, "M-17 -6Q-4 10 14 0Q6 15 -17 -1", "#e88a70", forest);
  paintShape(p, "M19 -13Q36 -14 28 4L15 -6Z", "#d34626", "#681823");
  paintShape(p, "M18 -11L26 -9L30 -5L23 -8Z", "#ffa444");
  p.save();
  p.translate(8, -14);
  p.scale(1, 1 - 0.88 * Math.max(0, sin(phase * 1.4)) ** 85);
  dot(p, 0, 0, 4.4, "#ffedb5");
  dot(p, 0, 0, 2.9, forest);
  dot(p, 1, -1, 1, "white");
  p.restore();
  p.restore();
}

function lamp(p: Pen, x: number, y: number, t: number, hanging: boolean) {
  p.save();
  p.translate(x, y);
  if (hanging) {
    p.rotate(0.06 * sin(1.5 * t + x));
    p.strokeStyle = "#fac276";
    p.lineWidth = 2;
    p.beginPath();
    p.moveTo(0, -182);
    p.lineTo(0, 78);
    p.stroke();
    for (let i = -17; i < 7; i++) dot(p, 0, 9 * i, 3, "#efbf69");
    p.translate(0, 127);
    paintShape(
      p,
      "M-26 -29Q-26 -42 -9 -50L0 -67L9 -50Q26 -42 26 -29L20 8L0 23L-20 8Z",
      brass,
      "#783307",
    );
    paintShape(p, "M-19 -26H19L15 8H-15Z", "#fc9031", "#7d3d20");
    for (const v of [-10, 0, 10]) {
      p.fillStyle = "#753416";
      p.fillRect(v - 1, -26, 2, 34);
      dot(p, v, -39, 3, "#135756");
    }
    dot(p, 0, 26, 4, "#ffcf67");
  } else {
    for (let i = 0; i < 6; i++) {
      const flicker = 2 * Math.sin(x + t * 3.1 + i);
      p.fillStyle = i % 2 ? "#ffa14145" : "#ffca6454";
      p.fillRect(-14 + i + flicker, 17 + i * 5, 25 - i * 3, 2.4);
    }
    p.fillStyle = "#140b25ab";
    p.beginPath();
    p.ellipse(0, 13, 37, 6, 0, 0, PI * 2);
    p.fill();
    paintShape(p, "M-32 0Q-8 6 29 -4Q17 20 -15 11Z", brass, "#672b1b");
  }
  p.rotate(0.17 * sin(x + 7 * t));
  paintShape(p, "M0 0Q-12 -4 2 -24C-1 -17 14 0 0 0", "#fffad1");
  p.restore();
}

function silk(p: Pen, t: number, blue: boolean, open: number, paint: () => void) {
  const top = 181,
    bottom = top + 10 + 598 * open;
  for (const side of [-1, 1]) {
    cord(p, 360 + side * 142, 40, 360 + side * 246, top);
    dot(p, 360 + side * 142, 40, 9, "#813f16");
    dot(p, 360 + side * 142, 39, 6, "#ffc65d");
  }
  p.save();
  p.fillStyle = "#fff4d5";
  p.fillRect(106, top, 508, bottom - top);
  p.restore();
  p.save();
  p.beginPath();
  p.rect(106, top, 508, bottom - top);
  p.clip();
  for (let j = 0; j < 2; j++) {
    p.strokeStyle = j ? "#c98f44" : blue ? "#255971" : "#a8353c";
    p.lineWidth = j ? 2.3 : 4;
    const pad = 8 + j * 8;
    p.strokeRect(106 + pad, top + pad, 508 - pad * 2, 608 - pad * 2);
  }
  p.strokeStyle = "#c28431";
  p.lineWidth = 2.8;
  p.setLineDash([2, 6]);
  p.strokeRect(128, top + 22, 464, 564);
  p.setLineDash([]);
  for (const x of [153, 567]) for (const y of [top + 47, top + 561]) sprig(p, x, y, blue);
  paint();
  p.restore();
  fringe(p, bottom, t, blue);
  for (const y of [top, bottom]) {
    const span = y === top ? 275 : 254;
    p.fillStyle = brass;
    p.fillRect(360 - span, y - 8, 2 * span, 16);
    for (const s of [-1, 1]) {
      const x = 360 + span * s;
      dot(p, x, y, 12, "#7c3113");
      dot(p, x, y - 1, 9, "#e9a734");
      dot(p, x - 3, y - 4, 4, "#fff8ba");
      dot(p, x + s * 13, y, 5, "#eeaa3f");
    }
  }
  for (const side of [-1, 1]) {
    if (blue) lamp(p, 360 + side * 298, 158, t, true);
    else parakeet(p, t, side);
  }
}

const printScale = 0.405;
const printY = 555;
function poster(p: Pen, paint: () => void) {
  for (const s of [-1, 1]) cord(p, 360, 164, 360 + s * 151, printY - 272);
  dot(p, 360, 164, 10, "#ffc755");
  p.save();
  p.translate(360, printY);
  p.scale(printScale, printScale);
  p.translate(-360, -640);
  p.fillStyle = "#622827";
  p.fillRect(-44, -44, 808, 1368);
  for (const [i, color] of [
    "#e4a245",
    "#fff4a9",
    "#b57427",
    "#642830",
    "#f9d690",
    "#fff3d1",
  ].entries()) {
    const w = 41 - 6 * i;
    p.fillStyle = color;
    p.fillRect(-w, -w, 720 + 2 * w, 1280 + 2 * w);
  }
  p.beginPath();
  p.rect(0, 0, 720, 1280);
  p.clip();
  paint();
  p.restore();
}

// A strand of lights across the foreground of the night procession.
// Its nearer position gives it slightly more travel than the building behind.
function lights(p: Pen, offset: number, t: number) {
  const shift = (offset * 1.12) % 360;
  for (let j = -2; j < 4; j++) {
    const start = j * 360 - shift;
    if (start > 760 || start < -400) continue;
    p.beginPath();
    p.moveTo(start, -6);
    p.quadraticCurveTo(start + 180, 146, start + 360, -6);
    p.strokeStyle = "#583826";
    p.lineWidth = 3;
    p.stroke();
    for (let i = 1; i <= 11; i++) {
      const a = i / 12;
      const x = start + a * 360;
      const y = 304 * a * (1 - a) - 6;
      dot(p, x, y, 3.5, "#d99038");
      dot(p, x + 1.6 * sin(t * 2.3 + i * 0.7), y + 5.5, 4.3, "#ffe9ac");
    }
  }
}

// Repeat the elevations in reflection so that even the longest itinerary can scroll continuously.
function street(p: Pen, art: HTMLImageElement, offset: number, t: number, blue: boolean) {
  const w = (1280 * art.naturalWidth) / art.naturalHeight;
  const left = (w - 720) * 0.5 + offset;
  for (let tile = Math.floor(left / w); tile * w < left + 720; tile++) {
    p.save();
    p.translate(tile * w - left, 0);
    if (tile % 2) {
      p.translate(w, 0);
      p.scale(-1, 1);
    }
    p.drawImage(art, -0.5, 0, w + 1, 1280);
    p.restore();
  }
  for (let i = 0; i < 32; i++) {
    const x = ((((i * 337 - offset) % 820) + 820) % 820) - 40 + 26 * sin(t + i);
    const y = (i * 197 + t * (32 + (i % 4) * 11)) % 1290;
    p.fillStyle = blue ? "#fff2a7a8" : i % 2 ? "#ffbc2d" : "#b8183e";
    p.beginPath();
    p.ellipse(x, y, 5, 2.1 + sin(t + i), t + 3 * i, 0, 2 * PI);
    p.fill();
  }
}

export function journey(
  p: Pen,
  art: HTMLImageElement,
  template: Template,
  t: number,
  timing: Timing,
  paint: Page,
) {
  const { closing, sceneSeconds, venueAt } = timing;
  const index = Math.min(closing, Math.floor(t / sceneSeconds));
  const local = t - index * sceneSeconds;
  const zoom = venueAt(index)
    ? smooth((local - 0.3) / 1.55) * (1 - smooth((local - 5.95) / 1.35))
    : 0;
  if (zoom === 1) {
    paint(index);
    return;
  }
  const blue = template.id === "jodhpur";
  const stride = 672;
  const pan = index === closing ? 0 : smooth((local - 7.35) / 1.65);
  const offset = (index + pan) * stride - 95 * (1 - smooth(t / 1.85));
  const scale = 1 + zoom * (1 / printScale - 1);
  p.save();
  p.translate(360, printY + zoom * (640 - printY));
  p.scale(scale, scale);
  p.translate(-360, -printY);
  street(p, art, offset, t, blue);
  if (blue) {
    for (let i = -1; i < 6; i++) {
      const x = i * 160 + 61 - (offset % 160);
      lamp(p, x, 1103, t, false);
    }
  }
  for (let i = index; i <= Math.min(index + 1, closing); i++) {
    const x = 360 + i * stride - offset;
    const framed = venueAt(i);
    if (Math.abs(x - 360) >= (framed ? 532 : 656)) continue;
    p.save();
    p.translate(x - 360, 0);
    if (framed) poster(p, () => paint(i));
    else {
      p.translate(360, 40);
      p.rotate(0.008 * sin(t * 1.28 + i) + 0.019 * sin(pan * 2 * PI));
      p.translate(-360, -40);
      silk(p, t, blue, i === 0 ? smooth((t - 0.48) / 1.6) : 1, () => paint(i));
    }
    p.restore();
  }
  if (blue) lights(p, offset, t);
  const distance = ((t - 3.6) * stride) / sceneSeconds;
  const size = blue ? 0.756 : 0.887;
  p.translate(360 + distance - offset, 1224);
  p.scale(size, size);
  const along = (distance + 360) / size;
  if (blue) procession(p, along / 82);
  else rickshaw(p, along / 116);
  p.restore();
}
