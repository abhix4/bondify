import type { Stage } from "./stage";

type Pen = CanvasRenderingContext2D;
const { sin, cos, PI } = Math;

// Points are relative to the artwork (420 square), so light, water and grains
// stay registered as the painting moves behind its mount.
function radiance(p: Pen, t: number, x: number, y: number, radius: number) {
  const r = radius * (1 + 0.18 * sin(t * 6 + x) + 0.08 * sin(t * 13 + y));
  const light = p.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, "#fff9c1ed");
  light.addColorStop(0.2, "#ffdb7699");
  light.addColorStop(1, "#ff880000");
  p.fillStyle = light;
  p.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function flames(p: Pen, t: number, y: number, xs: number[], h: number) {
  for (const x of xs) {
    radiance(p, t, x, y - h / 2, h * 1.7);
    const lean = h * (0.09 * sin(t * 5 + x) + 0.06 * cos(t * 9 + x));
    p.fillStyle = "#fffec8";
    p.beginPath();
    p.moveTo(x, y);
    p.bezierCurveTo(x - h * 0.23, y - h * 0.31, x + lean, y - h * 0.62, x + lean, y - h);
    p.quadraticCurveTo(x + h * 0.21, y - h * 0.32, x, y);
    p.fill();
  }
}

function shimmer(p: Pen, t: number, x: number, y: number, w: number, h: number) {
  const opacity = p.globalAlpha;
  for (let i = 0; i < 32; i++) {
    const phase = t * 1.2 + i * 5.38;
    const dx = x + ((i * 73) % w) + 3 * sin(phase);
    const dy = y + ((i * 29) % h) + 0.6 * sin(t * 2.1 + i);
    p.fillStyle = "#fff8c6";
    p.globalAlpha = opacity * (0.26 + 0.24 * cos(phase));
    p.beginPath();
    p.ellipse(dx, dy, 4 + 3 * sin(phase), 0.64, 0, 0, 2 * PI);
    p.fill();
  }
}

// Short arcs of turmeric rice leave the bride's hands. In the Parsi portrait
// the grains pass both ways, with independent release times.
function rice(p: Pen, t: number, turmeric: boolean) {
  p.fillStyle = turmeric ? "#ffce32" : "#fffce1";
  const opacity = p.globalAlpha;
  for (let i = 1; i < 42; i++) {
    const u = (i * 0.075 + t * 0.73) % 1;
    const side = i % 2 ? 1 : -1;
    const x = turmeric
      ? 175 - u * (23 + 30 * sin(7 * i))
      : 210 + side * (51 - 115 * u) + 12 * sin(i);
    const y = turmeric
      ? 97 + u * u * (36 + sin(i * 3.8) * 14)
      : 194 + 17 * cos(i) - 370 * u * (1 - u);
    p.globalAlpha = opacity * Math.min(1, 3 * sin(PI * u));
    p.beginPath();
    p.ellipse(x, y, 2.7, 1.1, i + u * 4, 0, 2 * PI);
    p.fill();
  }
}

function scatter(p: Pen, t: number, shawl: boolean) {
  const opacity = p.globalAlpha;
  for (let i = 0; i < 12; i++) {
    const u = (i * 0.381 + t * (0.26 + 0.15 * sin(i))) % 1;
    const x =
      (shawl ? (i % 2 ? 246 : 165) + u * 65 * sin(i) : (i * 59) % 420) + 10 * sin(5 * u + i);
    const y = shawl ? 72 + u * u * (44 + 17 * sin(i)) : 420 * u;
    p.globalAlpha = opacity * 0.86 * sin(PI * u);
    p.fillStyle = ["#f92c66", "#fff3c8", "#faa114", "#ff7b59"][i % 4];
    p.beginPath();
    p.ellipse(x, y, 4.1, 1.65 + 1.4 * sin(i + u * 12), i + u * 5, 0, PI * 2);
    p.fill();
  }
}

export function accents(s: Stage, id: string, x: number, y: number, size: number) {
  if (s.timing.paintingAt(s.index)) return;
  const { p, t } = s;
  p.save();
  p.translate(x, y);
  p.scale(size / 420, size / 420);
  if (s.timing.venueAt(s.index) === "destination") {
    switch (id) {
      case "sikh":
        shimmer(p, t, 127, 198, 272, 56);
        break;
      case "meitei":
        shimmer(p, t, 69, 195, 312, 59);
        break;
      case "buddhist":
        flames(p, t, 237, [76], 31);
        flames(p, t, 269, [118], 31);
        break;
      case "malayali":
        flames(p, t, 172, [116, 136, 178, 198], 14);
        shimmer(p, t, 191, 208, 176, 68);
        break;
      case "tamil":
        flames(p, t, 215, [47, 55, 79, 88, 326, 335, 358, 368], 8);
        break;
      case "syrian":
        flames(p, t, 270, [7, 103], 18);
        flames(p, t, 196, [348], 16);
        break;
      case "awadhi":
        flames(p, t, 302, [87], 17);
        flames(p, t, 279, [117], 17);
        flames(p, t, 285, [297], 16);
        flames(p, t, 316, [277], 16);
        shimmer(p, t, 140, 208, 145, 15);
        break;
      case "gujarati":
        radiance(p, t, 209, 273, 93);
        break;
      case "rajasthani":
        p.globalAlpha *= 0.56;
        flames(p, t, 354, [209, 218, 227], 24);
        break;
      case "mappila":
        for (const [px, py] of [
          [171, 259],
          [251, 242],
          [315, 236],
        ])
          radiance(p, t, px, py, 32);
        break;
      case "kannada":
        for (let i = 0; i < 9; i++) {
          const u = (i * 0.11 + t * 1.6) % 1;
          p.fillStyle = "#fffcef";
          p.beginPath();
          p.ellipse(211 + sin(i + u * 9), 183 + u * u * 98, 1, 3, 0, 0, 2 * PI);
          p.fill();
        }
        break;
      case "ladakhi":
        for (const cx of [146, 158, 264, 278]) {
          p.beginPath();
          p.moveTo(cx, 268);
          p.bezierCurveTo(
            cx + 18 * sin(t + cx),
            245,
            cx - 13 * cos(2 * t),
            231,
            cx + 16 * sin(t * 0.8),
            205,
          );
          p.strokeStyle = "rgba(255,255,255," + (0.19 + 0.12 * sin(cx + 2 * t)) + ")";
          p.lineWidth = 3;
          p.stroke();
        }
        break;
    }
  } else {
    switch (id) {
      case "telugu":
      case "parsi":
        rice(p, t, id === "telugu");
        break;
      case "marathi":
      case "buddhist":
      case "delhi":
      case "pandit":
        scatter(p, t, id === "pandit");
        break;
    }
  }
  p.restore();
}
