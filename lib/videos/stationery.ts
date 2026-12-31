type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const { PI, sin, cos } = Math;
const tau = 2 * PI;
const brass = "#d49638",
  gold = "#fac766",
  white = "#fff2c4",
  bronze = "#79401f";

export function oval(p: Pen, x: number, y: number, w: number, h: number, fill: Paint, angle = 0) {
  p.beginPath();
  p.ellipse(x, y, w, h, angle, 0, tau);
  p.fillStyle = fill;
  p.fill();
}
export function bead(p: Pen, x: number, y: number, r: number, fill: Paint) {
  oval(p, x, y, r, r, fill);
}
export function thread(p: Pen, x: number, y: number, u: number, v: number, c: Paint, w = 2) {
  p.beginPath();
  p.moveTo(x, y);
  p.lineTo(u, v);
  p.strokeStyle = c;
  p.lineWidth = w;
  p.stroke();
}

export function foil(p: Pen, x: number, y: number, w: number, h: number) {
  const g = p.createLinearGradient(x, y, x + w, y + h);
  [bronze, brass, white, gold, "#ae6024", white, brass].forEach((c, i) => g.addColorStop(i / 6, c));
  return g;
}
export function jewel(p: Pen, x: number, y: number, r: number, c: string) {
  bead(p, x, y, r + 2, bronze);
  bead(p, x, y, r + 1, gold);
  bead(p, x, y, r - 1, c);
  bead(p, x - r * 0.28, y - r * 0.42, r * 0.25, white);
}
export function daisy(p: Pen, x: number, y: number, r: number, c: string) {
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4;
    oval(p, x + r * 0.64 * cos(a), y + r * 0.64 * sin(a), r * 0.54, r * 0.286, c, a);
  }
  bead(p, x, y, r * 0.43, brass);
  bead(p, x - r * 0.1, y - r * 0.1, r * 0.22, white);
}

export function petals(p: Pen, x: number, y: number, size: number, color: string) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  for (let i = 0; i < 9; i++) {
    p.rotate(2.4);
    const r = 1 - i * 0.076;
    oval(p, 0, -9 * r, 12 * r, 10 * r, i % 3 === 0 ? "#ffb8a5" : i % 3 === 1 ? color : "#df5566");
    p.beginPath();
    p.arc(0, -8 * r, r * 10, PI * 1.12, PI * 1.93);
    p.lineWidth = 1.4;
    p.strokeStyle = "#ffdbc3";
    p.stroke();
  }
  bead(p, 0, 0, 2.3, gold);
  p.restore();
}

// Sprays of open roses, leaves and buds grow out over the paper edge.
export function bouquet(p: Pen, x: number, y: number, a: number, c: string) {
  p.save();
  p.translate(x, y);
  p.rotate(a);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const d = j * 14;
      const h = sin(j * 1.8) * 8;
      oval(
        p,
        d * side,
        h,
        20 - j,
        6,
        j % 2 ? "#657745" : "#325342",
        0.68 * side * (j % 2 === 0 ? -1 : 1),
      );
      if (j % 2) daisy(p, (d + 6) * side, h + 8, 8, white);
    }
  }
  petals(p, -36, -5, 0.84, c);
  petals(p, 29, -2, 0.91, c);
  petals(p, 2, 1, 1.34, c);
  daisy(p, -20, 14, 10, white);
  daisy(p, 52, 9, 9, white);
  p.restore();
}

export function bell(p: Pen, x: number, y: number, a: number, scale: number) {
  p.save();
  p.translate(x, y);
  p.rotate(a);
  p.scale(scale, scale);
  thread(p, 0, 0, 0, 18, bronze, 3);
  bead(p, 0, 4, 4, white);
  bead(p, 0, 10, 4, brass);
  bead(p, 0, 36, 6, bronze);
  p.beginPath();
  p.moveTo(-17, 33);
  p.bezierCurveTo(-8, 32, -15, 13, 0, 13);
  p.bezierCurveTo(15, 13, 8, 32, 17, 33);
  p.closePath();
  p.fillStyle = foil(p, -16, 0, 32, 0);
  p.fill();
  p.lineWidth = 1.4;
  p.strokeStyle = bronze;
  p.stroke();
  oval(p, 0, 33, 18, 2.7, brass);
  thread(p, -13, 32, 7, 32, white, 1.2);
  p.restore();
}

export function garland(p: Pen, x: number, y: number, span: number, dip: number, t: number) {
  const steps = Math.ceil(span / 11);
  for (let i = 0; i <= steps; i++) {
    const a = i / steps;
    const px = x + span * a;
    const py = y + (dip + 2 * sin(t * 1.6)) * sin(a * PI);
    if (i % 2 === 0)
      oval(p, px, py + 12, 16, 5, i % 4 === 0 ? "#7b8a36" : "#42643a", 1 + 0.24 * sin(i + t));
    const color = i % 10 < 3 ? "#b8223e" : i % 10 < 5 ? "#fff3bf" : i % 2 ? "#ff8f08" : "#ffb419";
    daisy(p, px, py, 9, color);
    if (i % 8 === 4) bell(p, px, py + 4, 0.12 * sin(i + t * 2), 0.76);
  }
}
