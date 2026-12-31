type Pen = CanvasRenderingContext2D;
export type Ornament = "vine" | "lotus" | "jewel" | "sun" | "stars" | "bow";

const circle = Math.PI * 2;

function pearl(p: Pen, x: number, y: number, r: number) {
  p.beginPath();
  p.arc(x, y, r, 0, circle);
  p.fill();
}

// A light glancing across a foil edge.
function glint(p: Pen, x: number, y: number, r: number) {
  p.save();
  p.translate(x, y);
  p.beginPath();
  p.moveTo(0, -r);
  for (let i = 0; i < 4; i++) {
    p.quadraticCurveTo(0, 0, r, 0);
    p.rotate(Math.PI / 2);
  }
  p.fill();
  p.restore();
}

function sprig(p: Pen, length: number) {
  p.beginPath();
  p.moveTo(0, 0);
  p.bezierCurveTo(length * 0.32, 8, length * 0.7, -13, length, 0);
  p.stroke();
  for (let i = 0; i < 5; i++) {
    p.save();
    p.translate(length * (0.36 + i * 0.12), -1 - i * 0.45);
    p.rotate((i % 2 === 0 ? -1 : 1) * (0.65 - i * 0.08));
    const size = 22 - i * 2;
    p.beginPath();
    p.moveTo(0, 0);
    p.quadraticCurveTo(size * 0.39, -7, size, -2);
    p.quadraticCurveTo(size * 0.51, 5, 0, 0);
    p.fill();
    p.restore();
  }
  pearl(p, length + 6, 0, 2.8);
}

// The two halves grow out from an ampersand or a central motif.
export function divider(
  p: Pen,
  style: Ornament,
  gold: string,
  ampersand: boolean,
  t: number,
  show: number,
) {
  p.save();
  p.strokeStyle = gold;
  p.fillStyle = gold;
  p.lineWidth = 1.8;
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side * show, 1);
    p.translate(ampersand ? 50 : 38, 0);
    if (style === "vine" || style === "lotus") {
      sprig(p, 99);
    } else if (style === "bow") {
      p.beginPath();
      p.moveTo(0, 0);
      p.bezierCurveTo(25, -31, 65, 15, 104, -9);
      p.bezierCurveTo(68, 17, 48, -13, 64, -14);
      p.bezierCurveTo(87, -16, 88, 14, 51, 15);
      p.stroke();
      glint(p, 116, -12, 7);
    } else if (style === "stars") {
      for (let i = 0; i < 3; i++)
        glint(p, 12 + 35 * i, 0, 6 + (i === 1 ? 6 : 0) + Math.cos(t * 2.2 + i) * 2);
    } else {
      p.beginPath();
      p.moveTo(0, 0);
      p.lineTo(90, 0);
      p.stroke();
      if (style === "jewel") {
        p.beginPath();
        p.moveTo(14, 0);
        p.quadraticCurveTo(25, -12, 54, 0);
        p.quadraticCurveTo(25, 12, 14, 0);
        p.stroke();
      }
      pearl(p, 96, 0, 3.3);
      pearl(p, 108, 0, 1.9);
    }
    p.restore();
  }
  if (!ampersand) {
    p.scale(show, show);
    if (style === "lotus" || style === "vine") {
      p.translate(0, 15);
      for (let i = -2; i <= 2; i++) {
        p.save();
        p.rotate(0.52 * i);
        const r = 38 - 6 * Math.abs(i);
        p.beginPath();
        p.moveTo(0, 0);
        p.bezierCurveTo(-11, -9, -7, -24, 0, -r);
        p.bezierCurveTo(7, -24, 11, -9, 0, 0);
        p.stroke();
        p.restore();
      }
    } else if (style === "sun") {
      pearl(p, 0, 0, 9);
      for (let i = 0; i < 16; i++) {
        p.rotate(circle / 16);
        p.fillRect(-0.95, 14, 1.9, i % 2 === 0 ? 10 : 5);
      }
    } else {
      glint(p, 0, 0, 20);
      pearl(p, -18, 0, 2.7);
      pearl(p, 18, 0, 2.7);
    }
  }
  p.restore();
}

export type Frame = "medallion" | "arch" | "print";
function outline(p: Pen, frame: Frame, w: number, h: number) {
  p.beginPath();
  if (frame === "medallion") p.ellipse(0, 0, w, h, 0, 0, circle);
  else if (frame === "arch") {
    p.moveTo(-w, h);
    p.lineTo(-w, -h * 0.18);
    p.bezierCurveTo(-w, -h * 0.75, -w * 0.34, -h * 0.79, 0, -h);
    p.bezierCurveTo(w * 0.34, -h * 0.79, w, -h * 0.75, w, -h * 0.18);
    p.lineTo(w, h);
    p.closePath();
  } else p.roundRect(-w, -h, 2 * w, 2 * h, 5);
}

export function portrait(
  p: Pen,
  image: HTMLImageElement,
  shape: Frame,
  accent: string,
  large: boolean,
  h: number,
  local: number,
) {
  // Preserve a wider crop when both people share a landscape photograph.
  const ratio = image.naturalWidth / image.naturalHeight;
  const w = h * Math.min(large ? 1.26 : 1.48, Math.max(shape === "print" ? 1.16 : 0.96, ratio));
  const s =
    Math.max((w * 2) / image.naturalWidth, (h * 2) / image.naturalHeight) * (1 + local * 0.013);
  const iw = image.naturalWidth * s;
  const ih = image.naturalHeight * s;
  p.save();
  p.scale(0.955 + 0.045 * Math.min(1, local), 0.955 + 0.045 * Math.min(1, local));
  if (shape === "print") p.rotate(-0.035);
  p.save();
  outline(p, shape, w, h);
  p.clip();
  p.drawImage(image, -iw / 2, -ih / 2, iw, ih);
  p.restore();
  p.strokeStyle = accent;
  p.fillStyle = accent;
  for (const inset of [0, 8]) {
    outline(p, shape, w + inset, h + inset);
    p.lineWidth = inset ? 1.5 : 4;
    p.stroke();
  }
  if (shape === "medallion") {
    for (let i = 0; i < 80; i++)
      pearl(p, (w + 14) * Math.cos((i * circle) / 80), (h + 14) * Math.sin((i * circle) / 80), 1.6);
  }
  glint(
    p,
    w * 0.85,
    shape === "arch" ? h + 8 : shape === "print" ? -h - 8 : -h * 0.6,
    11 + 6 * Math.cos(local * 2.4),
  );
  p.restore();
}

// Initials are painted separately so non-Latin names retain their original script.
export function seal(p: Pen, style: Ornament, gold: string, t: number) {
  p.save();
  p.strokeStyle = gold;
  p.fillStyle = gold;
  p.lineWidth = 1.7;
  if (style === "vine" || style === "lotus" || style === "bow") {
    for (const side of [1, -1]) {
      p.save();
      p.scale(side, 1);
      p.beginPath();
      p.arc(0, 0, 77, -0.9, 1.72);
      p.stroke();
      for (let i = 0; i < 15; i++) {
        const a = 1.46 - i * 0.17;
        p.save();
        p.translate(77 * Math.cos(a), 77 * Math.sin(a));
        p.rotate(a - 1.54 + (i % 2 ? -0.63 : 0.62));
        p.beginPath();
        p.moveTo(0, 0);
        p.quadraticCurveTo(10, -7, 21, 0);
        p.quadraticCurveTo(12, 6, 0, 0);
        p.fill();
        p.restore();
      }
      p.restore();
    }
  } else {
    p.beginPath();
    p.arc(0, 0, 73, 0, circle);
    p.stroke();
    p.save();
    p.rotate(t * 0.052);
    for (let i = 0; i < 64; i++) {
      p.rotate(circle / 64);
      if (style === "sun") p.fillRect(-0.9, 78, 1.8, i % 2 ? 7 : 16);
      else pearl(p, 0, 80, i % 8 === 0 ? 3.7 : 1.55);
    }
    p.restore();
  }
  glint(p, 0, -79, 12 + 4 * Math.sin(t * 2.2));
  p.restore();
}

// The moving edge is a physical feature of each set. The same path cuts out the
// next scene and catches the light, even when playback jumps into the overlap.
export function transition(p: Pen, id: string, gold: string, phase: number, next: () => void) {
  const u = phase * phase * (3 - 2 * phase);
  const flower = ["lotus", "garden", "bloom"].includes(id);
  const iris = ["mirror", "moon", "party"].includes(id);
  const ridge = id === "mountain" || id === "road";
  const gate = id === "palace" || id === "mandap";
  const fold = id === "letter";
  let x = 360,
    y = 0;
  p.save();
  p.beginPath();
  if (flower || iris) {
    const petals = id === "lotus" ? 8 : id === "garden" ? 5 : 12;
    const radius = u * (flower ? 998 : 854);
    const sides = id === "mirror" ? 12 : 150;
    const rot = u * (id === "moon" ? 0.7 : 1.2);
    for (let i = 0; i <= sides; i++) {
      const theta = (circle * i) / sides;
      const r = radius * (flower ? 0.9 + 0.1 * Math.cos(theta * petals) : 1);
      const px = 360 + Math.sin(theta + rot) * r;
      const py = 640 - Math.cos(theta + rot) * r;
      if (i === 0) {
        x = px;
        y = py;
        p.moveTo(px, py);
      } else p.lineTo(px, py);
    }
    p.closePath();
  } else if (gate) {
    y = 1340 - 1840 * u;
    const w = 230 + 420 * u;
    p.moveTo(360 - w, 1580);
    p.lineTo(360 - w, y + 0.92 * w);
    p.bezierCurveTo(360 - w, y + 0.25 * w, 360 - w * 0.32, y + 0.39 * w, 360, y);
    p.bezierCurveTo(360 + w * 0.32, y + 0.39 * w, 360 + w, y + 0.25 * w, 360 + w, y + 0.92 * w);
    p.lineTo(360 + w, 1580);
    p.closePath();
  } else if (fold) {
    y = 1480 - 2210 * u;
    p.moveTo(-120, y - 84);
    p.lineTo(840, y + 588);
    p.lineTo(840, 1950);
    p.lineTo(-120, 1950);
    p.closePath();

    y += 252;
  } else {
    y = 1510 - 1780 * u;
    p.moveTo(-80, 1560);
    if (ridge) {
      for (let i = 0; i <= 16; i++) {
        const peak =
          Math.abs(i - 8) < 0.1 ? -110 : 92 * Math.sin(i * 2.2) + 25 * Math.sin(i * 0.69);
        p.lineTo(-80 + i * 55, y + peak);
      }
      y -= 110;
    } else {
      const tilt = id === "sunset" ? -1 : 1;
      p.lineTo(-80, y + 62 * tilt);
      p.bezierCurveTo(130, y - 223 * tilt, 590, y + 223 * tilt, 800, y - 62 * tilt);
    }
    p.lineTo(800, 1560);
    p.closePath();
  }
  // Canvas paths are not part of the save stack. Stroke before the next set
  // paints over the inside half of the gilt edge.
  p.lineJoin = "round";
  p.globalAlpha = Math.min(1, Math.sin(phase * Math.PI) * 5);
  for (const [c, w] of [
    ["#340d2124", 42],
    [gold, 24],
    ["#fff5d4", 20],
    [gold, 10],
    ["#fffde7", 4],
  ] as const) {
    p.strokeStyle = c;
    p.lineWidth = w;
    p.stroke();
  }
  p.globalAlpha = 1;
  p.save();
  p.clip();
  next();
  p.restore();
  if (fold) {
    const g = p.createLinearGradient(x, y, x - 86, y + 124);
    g.addColorStop(0, "#fff9df");
    g.addColorStop(0.63, "#ecbf93");
    g.addColorStop(0.68, "#6937134d");
    g.addColorStop(1, "#69371300");
    p.fillStyle = g;
    p.beginPath();
    p.moveTo(-120, y - 336);
    p.lineTo(840, y + 336);
    p.lineTo(840, y + 536);
    p.lineTo(-120, y - 136);
    p.fill();
  }
  p.fillStyle = "#fff5ce";
  glint(p, x, y, 25 * Math.sin(phase * Math.PI));
  p.restore();
}

// Tip coordinates follow the measured line, including the direction and tilt of the ink.
export function quill(p: Pen, x: number, y: number, opacity: number, t: number) {
  p.save();
  p.translate(x, y);
  p.rotate(0.59 + 0.039 * Math.cos(t * 15));
  p.globalAlpha = opacity;
  const metal = "#ca883a";
  p.beginPath();
  p.moveTo(0, 0);
  p.lineTo(-14, -41);
  p.lineTo(0, -68);
  p.lineTo(14, -41);
  p.closePath();
  p.fillStyle = metal;
  p.fill();
  p.fillStyle = "#531827";
  pearl(p, 0, -33, 4);
  p.fillRect(-0.78, -33, 1.56, 31);
  p.fillStyle = metal;
  p.fillRect(-5, -113, 10, 67);
  for (let i = 0; i < 4; i++) p.fillRect(-8, -60 - i * 6, 16, 3.7);
  for (const d of [-1, 1]) {
    p.save();
    p.scale(d, 1);
    p.beginPath();
    p.moveTo(0, -80);
    p.bezierCurveTo(76, -121, 41 + d * 41, -289, 22 * d, -345);
    p.quadraticCurveTo(40 * d, -182, 0, -80);
    p.fillStyle = d === 1 ? "#14534c" : "#092e37";
    p.fill();
    for (let j = 0; j < 7; j++) {
      const u = j / 7;
      const bend = d * 22 * u * (2 - u);
      const width = 43 * Math.sin(Math.PI * (u + 0.016)) ** 0.76;
      p.beginPath();
      p.moveTo(bend, -87 - u * 235);
      p.quadraticCurveTo(bend + width * 0.69, -106 - u * 235, bend + width, -133 - u * 211);
      p.strokeStyle = j % 3 === 0 ? "#ecc183" : "#6cabab";
      p.lineWidth = 2.5;
      p.stroke();
    }
    p.restore();
  }
  p.beginPath();
  p.moveTo(0, -75);
  p.quadraticCurveTo(29, -194, 22, -344);
  p.strokeStyle = "#ecc687";
  p.lineWidth = 3;
  p.stroke();
  p.restore();
}
