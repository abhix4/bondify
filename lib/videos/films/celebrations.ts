import type { Story } from "../stories";
import { bell, bouquet, daisy, garland, oval, thread } from "../stationery";

type Pen = CanvasRenderingContext2D;
const { sin, cos } = Math;

// These ornaments sit inside the director's own viewport. A tiny map inset,
// a full-height reflection and the book's hinged panorama all use the same units.
export function dressLocation(
  p: Pen,
  h: number,
  t: number,
  event: "sangeet" | "haldi" | "mehndi",
  story: Story,
) {
  const { water, night, palette, cast } = story;
  const sides = [-1, 1];
  const hem = Math.min(h * 0.78, h - 94);
  if (event === "sangeet") {
    const twilight = p.createLinearGradient(0, 0, 0, h);
    twilight.addColorStop(0, night ? "#22073570" : "#24124fdb");
    twilight.addColorStop(0.6, night ? "#10194f54" : "#291b5b91");
    twilight.addColorStop(1, water ? "#002854c9" : "#3e0b349f");
    p.fillStyle = twilight;
    p.fillRect(0, 0, 720, h);
    if (cast === "car" || cast === "scooter" || cast === "horse") {
      // An avenue lit by pierced lanterns in the foreground.
      for (let j = 0; j < 6; j++) {
        const side = j % 2 ? -1 : 1;
        const depth = Math.floor(j / 2);
        const y = Math.min(h * 0.34, 150) * (1.25 - depth * 0.35);
        p.save();
        p.translate(360 + side * (294 - depth * 77), 0);
        p.rotate(0.06 * sin(j + t * 1.75));
        thread(p, 0, 0, 0, y, "#f7c075", 3);
        p.translate(0, y);
        p.scale(1 - depth * 0.153, 1 - depth * 0.153);
        const shade = "#ffb949";
        oval(p, 0, 0, 32, 48, shade);
        for (const x of [-16, 0, 16]) {
          p.beginPath();
          p.moveTo(0, -44);
          p.quadraticCurveTo(x * 2.75, 0, 0, 44);
          p.strokeStyle = "#8c421e91";
          p.lineWidth = 1.5;
          p.stroke();
        }
        for (const y of [-44, 44]) oval(p, 0, y, 16, 5, "#ffcf6f");
        bell(p, 0, 44, 0.04 * sin(t + j), 0.87);
        lamp(p, 0, 0, 15);
        p.restore();
      }
      return;
    }
    // Incandescent bulbs blink in sequence. The lower strand is mirrored on the water.
    const depth = Math.min(h * 0.33, 188);
    for (let row = 0; row < (water ? 1 : 2); row++) {
      const base = 7 + row * depth * 0.65;
      const sag = depth * (1 - row * 0.3);
      p.beginPath();
      p.moveTo(0, base);
      p.quadraticCurveTo(360, base + 2 * sag, 720, base);
      p.strokeStyle = "#e29c6b";
      p.lineWidth = 1.8;
      p.stroke();
      for (let i = 0; i < 23; i++) {
        const u = (i + 0.5) / 23;
        const x = u * 720;
        const y = base + sag * u * (1 - u) * 4;
        const r = 5 + 2.8 * sin(t * 3 - i * 0.57 + row);
        thread(p, x, y, x, y + 16, "#f7943d", 3);
        lamp(p, x, y + 18, r);
        if (water) {
          for (let k = 0; k < 5; k++)
            oval(
              p,
              x + 6 * sin(t * 2 + i + k),
              h - k * 9 - 12 + 4 * cos(t + k),
              r + 2 * k,
              1.7,
              "#ffcd7f96",
            );
        }
      }
    }
    if (water) {
      for (let i = 0; i < 14; i++) {
        const x = ((t * 22 + i * 47) % 810) - 45;
        const y = h * (0.66 + (i % 4) * 0.078) + 4 * cos(t * 1.8 + i);
        oval(p, x, y, 20, 6, "#731a33");
        oval(p, x, y - 4, 18, 4, "#ffb325");
        lamp(p, x, y - 12, 7);
      }
    } else if (night || cast === "camel" || cast === "auto") {
      // Small flames follow the line of the terrace.
      for (let i = 0; i < 8; i++) {
        const x = 45 + i * 90;
        oval(p, x, h - 18, 32, 9, "#d68825");
        oval(p, x, h - 20, 29, 6, "#ffca75");
        lamp(p, x + 2 * sin(t * 4 + i), h - 35, 9 + sin(t * 5 + i));
      }
    }
    return;
  }
  const turmeric = event === "haldi";
  const flowers = turmeric ? ["#ffc51b", "#ff8518", "#fff193"] : ["#fff3e7", "#b2274e", "#fda1a9"];
  p.fillStyle = turmeric ? "#ffbb2430" : "#463d1826";
  p.fillRect(0, 0, 720, h);
  if (turmeric && !water) {
    // Flower strings stretch across the canopy and drop along the pillars.
    const spaces = cast === "auto" || cast === "elephant" ? 3 : 2;
    for (let i = 0; i < spaces; i++) garland(p, (i * 720) / spaces, 25, 720 / spaces, 68, t + i);
    for (const side of sides) {
      for (let j = 0; j < 3; j++) {
        const left = 360 + side * (334 - 36 * j);
        const length = Math.min(hem, 394) * (1 - 0.24 * j);
        const sway = 0.028 * sin(t * 1.8 + side + j);
        for (let y = 4; y < length; y += 19)
          daisy(p, left + y * sway, y, 12, flowers[Math.floor(y / 57) % 3]);
        bell(p, left + length * sway, length, sway, 1.1);
      }
    }
  } else if (water) {
    // Marigolds float around the jetty, or pink flowers for a lakeside mehndi.
    for (let i = 0; i < 25; i++) {
      const x = ((i * 133 + t * (10 + 3 * (i % 4))) % 820) - 50;
      const y = h * (0.7 + 0.044 * (i % 7)) + 6 * sin(i + t * 2);
      const r = 12 + 2 * (i % 6);
      oval(p, x, y + 7, r * 1.4, 6, "#66203270");
      p.save();
      p.translate(x, y);
      p.scale(1, 0.55);
      p.rotate(i + t * 0.17);
      daisy(p, 0, 0, r, flowers[i % 3]);
      p.restore();
    }
  } else {
    // An arbour of roses and jasmine encircles the Mehndi.
    for (const side of sides) {
      for (let k = 0; k < 4; k++) {
        const x = 360 + side * (338 - 16 * k * k);
        const y = hem * 0.54 * (1 - k / 3) + 9 * sin(t + k);
        bouquet(p, x, y, side * (1.3 - k * 0.34), palette.accent);
      }
    }
  }
  for (let i = 0; i < 11; i++) {
    const y = ((i * 139 + t * (36 + 12 * (i % 5))) % (h + 33)) - 15;
    const x = 360 + 341 * sin(i * 7.27) + 33 * cos(t + i + y * 0.02);
    oval(p, x, y, 4 + sin(t + i) * 2, 9, flowers[i % 3], i + t * 1.6);
  }
}

function lamp(p: Pen, x: number, y: number, r: number) {
  oval(p, x, y, r * 1.21, r * 1.56, "#ef8c24");
  oval(p, x, y, r, r * 1.35, "#fff6c9");
}
