type Pen = CanvasRenderingContext2D;
type Colour = string | CanvasGradient;
type Vehicle = "car" | "auto" | "scooter";

// All measurements are in the illustrated vehicle's 590 × 380 coordinate space.
// Only fixed outlines are cached. Wind, suspension and spokes use local transforms.
const ink = "#452921";
const tyre = "#29242a";
const saffron = "#f5a928";
const ivory = "#fff1ca";
const gold = "#f6c367";
const jade = "#15605b";
const tau = Math.PI * 2;
let paths: Map<string, Path2D> | undefined;

function draw(p: Pen, d: string, fill: Colour | null, stroke?: Colour, weight = 1.35) {
  paths ??= new Map();
  let shape = paths.get(d);
  if (!shape) {
    shape = new Path2D(d);
    paths.set(d, shape);
  }
  if (fill) {
    p.fillStyle = fill;
    p.fill(shape);
  }
  if (stroke) {
    p.strokeStyle = stroke;
    p.lineWidth = weight;
    p.stroke(shape);
  }
}

function dot(p: Pen, x: number, y: number, r: number, colour: Colour, h = r, angle = 0) {
  p.fillStyle = colour;
  p.beginPath();
  p.ellipse(x, y, r, h, angle, 0, tau);
  p.fill();
}

function ground(p: Pen, back: number, front: number) {
  dot(p, (back + front) / 2, 369, 268, "#5e2f251f", 10);
  for (const x of [back, front]) {
    dot(p, x, 375, 67, "#5d271934", 5);
    dot(p, x, 378, 35, "#431f195e", 2);
  }
}

function wheel(p: Pen, x: number, r: number, distance: number, style: Vehicle, accent: string) {
  p.save();
  p.translate(x, 380 - r);
  const wire = style === "car";
  const radius = r * (wire ? 0.76 : 0.62);
  const rim = "#fffbe0";
  dot(p, 0, 0, r, tyre);
  dot(p, 0, 0, r - 3, "#514445");
  dot(p, 0, 2, r - 5, "#24232a");
  if (wire) {
    dot(p, 0, 0, r - 9, "#f5dba8");
    dot(p, 0, 0, r - 13, ink);
  }
  dot(p, 0, 0, radius, rim);
  dot(p, 0, 0, radius - 4, wire ? "#453b3a" : accent);
  p.save();
  p.rotate(distance / r);
  const count = wire ? 32 : 8;
  for (let i = 0; i < count; i++) {
    p.rotate(tau / count);
    if (wire) {
      p.beginPath();
      p.moveTo(i % 2 ? -8 : 8, 4);
      p.lineTo(0, radius - 3);
      p.strokeStyle = i % 2 ? "#f4d59b" : "#bb936c";
      p.lineWidth = 1.45;
      p.stroke();
    } else {
      dot(p, 0, radius * 0.69, 5.7, ink, 3.6);
      dot(p, 0, radius * 0.69 + 1.2, 4.3, "#281f29", 2.3);
      dot(p, 0, radius * 0.45, 2.2, gold);
    }
  }
  dot(p, radius - 6, 0, 2, ivory, 3.3);
  p.restore();
  dot(p, 0, 0, 15, ink);
  dot(p, 0, 0, 13.5, rim);
  dot(p, -1, -2, 8.5, wire ? accent : "#9c643b");
  dot(p, -3, -5, 3.2, "#fff1cb");
  p.restore();
}

// Rings of tiny lobes keep the genda distinct from the broader ivory roses.
function flower(p: Pen, x: number, y: number, r: number, petal: string) {
  dot(p, x, y + r * 0.2, r, "#823229");
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7 + x * 0.11;
    dot(p, x + Math.cos(a) * r * 0.65, y + Math.sin(a) * r * 0.65, r * 0.45, petal);
  }
  dot(p, x, y, r * 0.67, petal);
  dot(p, x, y + r * 0.09, r * 0.43, petal === ivory ? "#d8873b" : "#a03922");
  dot(p, x - r * 0.1, y - r * 0.12, r * 0.27, "#ffe190");
}

function garland(
  p: Pen,
  x: number,
  y: number,
  span: number,
  drop: number,
  r: number,
  t: number,
  accent: string,
) {
  const n = Math.ceil((span + drop * 0.9) / (r * 1.51));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const dx = x + u * span;
    const dy = y + 4 * u * (1 - u) * (drop + 1.9 * Math.sin(t * 4 + 2 * u));
    if (i % 3 === 1) dot(p, dx, dy + r * 0.76, r * 0.46, jade, r * 1.1, i % 2 ? 0.6 : -0.6);
    flower(p, dx, dy, r, i % 4 === 0 ? accent : i % 2 ? ivory : saffron);
  }
}

function spray(p: Pen, x: number, y: number, scale: number, t: number, accent: string) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  p.rotate(0.038 * Math.sin(t * 5.3 + x));
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4;
    dot(p, Math.sin(a) * 22, Math.cos(a) * 14, 6, i % 2 ? "#316e52" : "#72935b", 16, -a);
  }
  flower(p, -17, -8, 10, ivory);
  flower(p, 6, -12, 10, saffron);
  flower(p, 18, 4, 8.5, ivory);
  flower(p, -13, 10, 8, "#f48462");
  flower(p, 0, 0, 12, accent);
  p.restore();
}

function tassel(p: Pen, x: number, y: number, t: number, colour: string) {
  p.save();
  p.translate(x, y);
  p.rotate(0.19 + 0.17 * Math.sin(4.1 * t + x));
  draw(p, "M0 0V21", null, gold, 2.2);
  dot(p, 0, 8, 3.8, ivory);
  dot(p, 0, 15, 3.1, saffron);
  draw(p, "M0 20Q5 19 8 37L3 36L0 39L-3 36L-8 37Q-5 20 0 20", colour, "#853e21");
  draw(p, "M-4 34L-1 22M2 35L1 24", null, "#ffd280", 1.3);
  dot(p, 0, 21, 4.5, gold, 2);
  p.restore();
}

// The head tips about the collar. The earrings swing independently.
function profile(
  p: Pen,
  x: number,
  y: number,
  scale: number,
  bride: boolean,
  accent: string,
  t: number,
) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  const skin = bride ? "#e69b69" : "#c17648";
  draw(p, "M-18 3L-23 31L-12 46L7 34L7 11Z", skin);
  p.translate(0, 15);
  p.rotate((bride ? -0.09 : 0.02) + 0.023 * Math.sin(2 * t));
  p.translate(0, -15);
  draw(p, "M-24 -7Q-16 -37 11 -30Q28 -27 25 -9Q26 24 13 25Q-5 24 -17 5Z", skin);
  draw(
    p,
    "M-24 14Q-39 -14 -23 -27Q-7 -45 14 -32Q28 -27 24 -19Q11 -23 6 -13L-3 0L-5 11Q-17 19 -24 14Z",
    "#332025",
  );
  dot(p, -8, 4, 5, skin, 7);
  if (bride) {
    draw(
      p,
      "M-16 -9Q-5 -31 15 -24L22 -19Q15 -40 -13 -34Q-44 -31 -38 2L-27 29L-17 21Q-22 9 -16 -9Z",
      accent,
      gold,
      2.4,
    );
    for (let i = 0; i < 8; i++) {
      const a = i * 0.32;
      dot(p, 3 - 20 * Math.cos(a), -8 - 17 * Math.sin(a), 2.3, ivory);
    }
    dot(p, 13, -20, 5, gold);
    dot(p, 13, -20, 2.8, "#bd3020");
    dot(p, 13, -14, 1.9, ivory);
    p.translate(-7, 10);
    p.rotate(0.11 * Math.cos(4.7 * t));
    dot(p, 0, 0, 4.4, gold);
    dot(p, 0, 0, 2.4, "#b72430");
    draw(p, "M-7 13Q0 -4 7 13Z", gold, "#a46527");
    for (const sx of [-5, 0, 5]) dot(p, sx, 14, 2.1, ivory);
  } else {
    draw(
      p,
      "M-32 -13Q-42 -22 -29 -32Q-20 -47 1 -42Q25 -42 28 -29Q35 -23 27 -14Q7 -18 -19 -7Z",
      accent,
      ink,
      1.5,
    );
    draw(
      p,
      "M-31 -15Q-10 -36 22 -30Q6 -29 -8 -17L-22 -10M-23 -35Q-6 -40 19 -37Q-15 -32 -24 -21",
      "#ffbd6e72",
    );
    draw(p, "M-33 -20Q-8 -40 15 -35M-22 -11Q6 -24 25 -20", null, gold, 1.9);
    for (let i = 0; i < 7; i++) dot(p, -20 + 6.5 * i, -17 - 2.3 * i + 0.18 * i * i, 1.3, ivory);
    dot(p, 21, -26, 6, gold);
    dot(p, 21, -26, 3.3, jade);
    dot(p, -7, 10, 2.4, gold);
  }
  p.restore();
}

function seatedCouple(p: Pen, t: number, accent: string) {
  // Slightly offset the motion of the two bench seats.
  p.save();
  p.translate(0, 1.3 * Math.sin(3.9 * t));
  draw(
    p,
    "M72 190Q90 158 84 115Q80 77 102 68Q132 55 148 88L135 114Q170 123 184 189Z",
    accent,
    ink,
    2,
  );
  draw(p, "M80 178Q111 146 101 97L116 89Q137 119 121 183", "#611c306b");
  draw(p, "M81 180Q103 138 93 93M111 127Q132 144 157 125", null, gold, 4);
  profile(p, 122, 87, 0.97, true, accent, t);
  for (let i = 0; i < 7; i++) dot(p, 115 + i * 5.6, 126 + Math.sin(i * 0.51) * 11, 2.7, ivory);
  spray(p, 163, 164, 0.83, t, accent);
  p.restore();
  p.save();
  p.translate(0, 1.2 * Math.cos(3.9 * t));
  draw(p, "M225 197Q242 161 245 129Q255 102 277 106Q305 108 309 152L318 194Z", "#e8b76f", ink);
  draw(p, "M253 134C235 184 286 182 315 169L310 155L277 149L277 135", "#f5cf92", "#6c4128");
  draw(p, "M307 156L326 158L324 170L308 167", "#ad5a36", ink);
  draw(p, "M322 162L339 199M311 171L333 147", null, "#553526", 5);
  draw(p, "M249 121L288 152L296 181L307 183L301 137L258 109Z", accent, gold, 1.6);
  profile(p, 277, 83, 1.04, false, accent, t);
  p.restore();
}

function phaeton(p: Pen, distance: number, t: number, accent: string) {
  ground(p, 123, 457);
  const pearl = "#fffadd";
  const brass = "#ffe597";
  // Leather bench and folded hood, behind the passengers.
  draw(
    p,
    "M46 197L65 127Q68 111 82 117L121 170L201 173L210 139Q214 128 229 131L264 175L317 181L335 212Z",
    "#813227",
    ink,
    2,
  );
  draw(p, "M70 124L94 178M219 139L248 178", null, "#dd7958", 5);
  draw(p, "M17 176L37 137L104 160L101 188L38 207Z", "#40242a", ink);
  draw(p, "M25 165L86 174M33 151L85 164M25 178L90 185", null, "#986647", 4);
  seatedCouple(p, t, accent);
  // Chamfered screen, side lamp and the long fluted bonnet.
  draw(p, "M357 183L323 81L343 77L384 177Z", "#bfe9e381", ink, 3);
  draw(p, "M323 80L357 181M344 80L383 175", null, "#fac275", 4.6);
  draw(p, "M331 87L357 156M345 94L355 118", null, "#fffbdcbd", 2.6);
  draw(
    p,
    "M29 207Q44 176 81 179L337 179Q348 179 349 162Q413 157 497 163Q522 164 526 181L556 282L533 306L54 306L30 282Z",
    pearl,
    ink,
    2.8,
  );
  draw(p, "M351 174Q424 169 510 175M50 193L351 192L515 182", null, "#fff8d4", 5);
  draw(
    p,
    "M42 199L350 199L516 186M351 169L360 281M181 187L192 274Q193 285 208 285H325L321 186",
    null,
    "#9c623b",
    2,
  );
  draw(p, "M203 280L312 280M48 202H340", null, ivory, 2);
  draw(p, "M347 161L362 154L371 168L347 174Z", brass, ink);
  draw(p, "M205 208H226", null, ink, 5);
  draw(p, "M205 207H225", null, gold, 2.1);
  for (let i = 0; i < 13; i++) {
    const x = 372 + i * 8.3;
    dot(p, x, 211 - i * 0.32, 2.3, "#865837", 14, -0.12);
    dot(p, x - 2, 211 - i * 0.32, 1, ivory, 14, -0.12);
  }
  // Radiator cap, fluted slats and lamps.
  draw(p, "M507 165Q522 151 538 164L559 280L522 287Z", brass, ink, 2);
  draw(p, "M516 171L531 169L550 274L533 276Z", "#463331", ink);
  draw(p, "M520 174L536 273M525 173L541 272M530 172L546 272", null, "#ddb46b", 2.3);
  draw(p, "M520 158L518 145L530 141", null, "#975e31", 4);
  dot(p, 519, 145, 6, gold, 4);
  draw(p, "M525 238L557 223", null, ink, 6);
  dot(p, 549, 211, 20, ink, 21);
  dot(p, 550, 211, 18, brass, 19);
  dot(p, 560, 211, 11, ink, 18);
  dot(p, 562, 211, 9, "#ffe3a2", 16);
  dot(p, 564, 207, 5.5, "#fffbe2", 10);
  draw(p, "M17 284L66 290L541 286L577 278L578 290L538 302L32 303L17 296Z", brass, ink, 2);
  draw(p, "M31 289L538 293L573 284", null, "#fff3bd", 2);
  wheel(p, 123, 74, distance, "car", accent);
  wheel(p, 457, 74, distance, "car", accent);
  // The sideboard joins two swept running wings.
  const wing =
    "M22 297C20 182 184 175 212 263Q219 289 246 289H328Q350 289 365 250C409 168 548 200 545 288L537 304C525 204 391 207 376 296L363 310L199 311Q178 225 119 228Q62 228 34 300Z";
  draw(p, wing, "#dbaf72", ink, 2.6);
  draw(
    p,
    "M28 290C44 203 160 192 198 260Q207 277 218 299H351Q363 246 400 227Q488 184 539 277",
    null,
    "#96532d",
    3,
  );
  draw(p, "M215 299H362L349 308H220Z", "#3b2b29", "#92582d");
  draw(p, "M223 302H352", null, "#e3bb78", 2);
  garland(p, 167, 187, 179, 67, 7.4, t, accent);
  garland(p, 348, 179, 155, 26, 6.5, t + 0.3, accent);
  spray(p, 98, 180, 0.82, t, accent);
  spray(p, 169, 188, 0.89, t, accent);
  spray(p, 345, 180, 0.88, t, accent);
  spray(p, 505, 167, 0.72, t, accent);
  // Satin tails trail the rear bouquet.
  p.save();
  p.translate(89, 185);
  p.rotate(0.06 * Math.sin(t * 4));
  draw(p, "M0 -6Q-32 -4 -46 15Q-57 26 -84 19L-73 31L-82 37Q-54 40 -29 16L1 3Z", accent, "#95432f");
  draw(p, "M0 0Q-19 0 -34 26Q-44 49 -70 48L-60 55L-62 62Q-37 60 -22 31L3 2Z", "#e47156", gold);
  draw(p, "M-4 0Q-35 7 -42 23L-68 30", null, "#fed995", 1.7);
  p.restore();
}

// Painted lotus on the back of the auto, in the tradition of truck panels.
function lotus(p: Pen, x: number, y: number, size: number) {
  p.save();
  p.translate(x, y);
  p.scale(size, size);
  for (const side of [-1, 1]) {
    p.save();
    p.scale(side, 1);
    draw(p, "M0 9Q14 -1 26 -15Q36 -9 23 8Q37 4 48 -5Q42 18 2 14Z", "#ea6341", gold, 2);
    draw(p, "M0 13Q24 19 42 14Q19 37 0 17M14 23Q18 38 34 28", "#73b59e", ivory, 1.7);
    draw(p, "M28 -21Q50 -29 47 -9M23 3Q44 -15 39 -23", null, gold, 1.8);
    dot(p, 36, -18, 3.4, "#8fc783", 8, 0.5);
    flower(p, 41, -28, 6, ivory);
    p.restore();
  }
  draw(p, "M0 13Q-24 -7 0 -36Q24 -7 0 13", "#c02c38", gold, 2.6);
  draw(p, "M0 5Q-10 -7 0 -24Q10 -7 0 5", ivory);
  dot(p, 0, -44, 3.8, gold);
  p.restore();
}

function auto(p: Pen, distance: number, t: number, accent: string) {
  ground(p, 112, 470);
  const yellow = "#f0a52b";
  const metal = "#dda454";
  // Deep teal lining, rear seat and the shaded driver's bench.
  draw(
    p,
    "M27 237L34 56Q32 16 122 18L361 16Q421 13 449 82L487 201L435 304L38 301Z",
    "#1a333a",
    ink,
    3,
  );
  draw(p, "M194 81L257 66L296 76V218L193 222Z", "#a64536", "#693627");
  draw(p, "M195 92L269 87L208 147L260 190L195 217Z", "#722631");
  draw(p, "M286 77Q358 48 409 89L443 183L298 210Z", "#a7d0c7");
  draw(p, "M303 83Q347 65 368 70L314 188H289Z", "#dff2d593");
  draw(
    p,
    "M166 207L215 198Q228 198 229 218L225 233L167 232M277 223L262 140L283 134Q294 138 296 152L304 201H340L351 223Z",
    "#8c3329",
    ink,
    2,
  );
  draw(p, "M174 206H222M270 145L282 194M306 209H343", null, "#ee9c4e", 3);
  draw(
    p,
    "M289 222L293 157L301 128L329 134Q339 145 338 176L361 202L395 217L408 278L367 281L347 228Z",
    "#d8aa72",
    ink,
    2,
  );
  profile(p, 321, 112, 0.87, false, accent, t);
  draw(
    p,
    "M299 154Q310 143 321 151L351 173L387 170L390 184Q347 198 335 190L310 184",
    "#ebca8a",
    ink,
  );
  draw(p, "M320 165L337 184M349 175L354 188", null, ivory, 3);
  draw(p, "M381 183L405 175L428 234", null, ink, 6);
  dot(p, 387, 177, 10.5, "#b46838", 8.5);
  draw(p, "M405 63Q420 58 433 65L480 184L451 191Z", "#63898a", ink, 2.4);
  draw(p, "M417 75L453 176L460 175L431 88", "#e2f7ed94");
  // Hinged door, rear apron and deep step-through cutout.
  draw(
    p,
    "M21 203L231 202L253 208L287 269L408 271L407 205Q415 173 471 171L523 248L478 308L47 316Q16 304 21 203Z",
    yellow,
    ink,
    2.4,
  );
  draw(p, "M27 213L223 211L253 282H409L427 248L441 297L37 309Z", accent, ink, 1.8);
  draw(
    p,
    "M225 214L253 279H404L410 256M250 287L418 286M418 207Q437 180 469 180",
    null,
    "#ffdc85",
    4,
  );
  draw(p, "M231 299H398L386 308H228Z", metal, ink);
  for (let i = 0; i < 7; i++) dot(p, 266 + 20 * i, 295, 2.8, gold);
  draw(p, "M24 238L20 83L156 58L196 67L215 246Z", accent, ink, 2.5);
  draw(p, "M34 208L31 91Q106 55 177 76L196 210Z", "#123f43", gold, 4);
  draw(p, "M40 201L39 95Q111 63 171 81L186 201Z", null, "#c57c37", 1.8);
  lotus(p, 109, 145, 1.24);
  draw(p, "M56 226H183M266 63L267 226M188 76L204 224", null, "#623325", 7);
  draw(p, "M56 226H183M266 63L267 226M188 76L204 224", null, gold, 3.6);
  draw(p, "M17 224L29 222L32 269L16 269Z", "#9c3029", ink, 2);
  dot(p, 22, 235, 5, "#f56446", 8);
  // Hand-sewn scalloped canopy and fringe.
  draw(p, "M12 78Q9 17 61 11Q215 0 380 12Q418 14 438 66L343 57Q119 54 12 78Z", accent, ink, 3.3);
  draw(p, "M22 53Q102 32 420 46L429 61Q127 52 16 75Z", "#0b464f", gold, 3);
  draw(p, "M36 35Q48 21 88 22L391 22M61 27L240 28", null, "#ffcf7f99", 2.3);
  for (let i = 0; i < 12; i++) {
    const x = 32 + i * 34.7;
    const y = 63 - (32 * i) / 11 + 19 * (i / 11) ** 2;
    p.save();
    p.translate(x, y);
    draw(p, "M-18 2Q0 38 18 2Z", i % 2 ? accent : "#bd342a", gold, 1.9);
    flower(p, 0, 7, 6.4, i % 2 ? ivory : saffron);
    p.restore();
    if (i < 6 || i === 11) tassel(p, x, y + 18, t, accent);
  }
  garland(p, 27, 53, 164, 34, 6.2, t, accent);
  garland(p, 193, 47, 96, 25, 6, t, accent);
  garland(p, 292, 42, 126, 20, 5.8, t, accent);
  spray(p, 194, 56, 0.61, t, accent);
  spray(p, 415, 55, 0.55, t, accent);
  // Wing mirror, brass headlamp and painted front shield.
  draw(p, "M472 179L480 122L493 119M459 223L471 319", null, "#332824", 7);
  draw(p, "M471 179L480 122L493 119M459 223L471 319", null, metal, 3.4);
  dot(p, 492, 115, 12, ink, 17, 0.17);
  dot(p, 493, 114, 10, "#849998", 15, 0.17);
  dot(p, 495, 111, 6, "#e0e9d5", 9, 0.33);
  draw(p, "M424 206Q455 182 478 194L523 249L445 272Z", accent, gold, 2.4);
  for (let j = 0; j < 4; j++) dot(p, 439 + j * 9, 232, 1.9, ink, 12, -0.4);
  dot(p, 495, 219, 23, ink, 21);
  dot(p, 498, 218, 21, metal, 19);
  dot(p, 508, 218, 12, ivory, 15);
  dot(p, 511, 214, 5.4, "#fffbe4", 8);
  wheel(p, 112, 60, distance, "auto", accent);
  wheel(p, 470, 60, distance, "auto", accent);
  draw(
    p,
    "M35 314C31 216 181 200 191 316L174 314C166 240 50 240 47 314Z M389 316Q414 196 555 273L569 292Q451 221 407 316Z",
    yellow,
    ink,
    2.6,
  );
  draw(p, "M41 306C56 213 171 233 184 304 M400 301Q427 212 557 282", null, ivory, 3);
  draw(p, "M448 268L470 320L533 273", null, ink, 5.8);
  draw(p, "M449 268L470 320L533 273", null, gold, 2.8);
  dot(p, 470, 320, 6, ink);
  dot(p, 470, 320, 3, gold);
}

function scarf(p: Pen, accent: string, t: number) {
  // The hem follows the leading fold a fraction of a beat later.
  p.save();
  p.translate(177, 88);
  p.rotate(0.065 * Math.sin(3.2 * t));
  const wave = Math.sin(3.2 * t - 0.71);
  const lift = 16 * wave;
  p.beginPath();
  p.moveTo(14, -21);
  p.bezierCurveTo(-31, -36, -46, 43, -95, 23 + lift);
  p.bezierCurveTo(-118, 11 + lift, -144, -5 + lift, -171, 11 + lift);
  p.quadraticCurveTo(-139, 22 + lift, -141, 64 + lift);
  p.bezierCurveTo(-89, 96 + lift, -80, 43, -34, 52);
  p.lineTo(10, 74);
  p.closePath();
  p.fillStyle = accent;
  p.fill();
  p.lineWidth = 3;
  p.strokeStyle = gold;
  p.stroke();
  p.clip();
  draw(p, "M-160 12Q-121 4 -78 43Q-33 46 -6 8C-34 58 -72 70 -106 54Z", "#62203647");
  draw(p, "M-158 19Q-128 8 -92 41M-49 37Q-30 25 -6 -5", null, "#ffdb9491", 4.1);
  for (let i = 0; i < 9; i++) {
    const x = -136 + i * 15;
    const y = 39 + lift * (1 - i / 8) + 8 * Math.sin(i * 0.76);
    dot(p, x, y, 2, gold);
    dot(p, x - 4, y + 4, 1.15, ivory);
  }
  p.restore();
}

function scooter(p: Pen, distance: number, t: number, accent: string) {
  ground(p, 133, 460);
  const mint = "#baecd6";
  const shell = "#cdefd3";
  const chrome = "#7e7770";
  wheel(p, 133, 64, distance, "scooter", jade);
  wheel(p, 460, 64, distance, "scooter", jade);
  // Pressed metal mudguard, rear engine cowl, apron and floor runner.
  draw(p, "M383 312C380 217 530 217 546 295Q466 320 383 312Z", mint, ink, 2.6);
  draw(p, "M396 290Q441 213 526 279M414 292L482 286", null, "#effdd4", 3.3);
  draw(p, "M442 228L460 317", null, ink, 13.4);
  draw(p, "M442 228L460 317", null, chrome, 8);
  dot(p, 460, 316, 11, ink);
  dot(p, 460, 316, 8.6, gold);
  dot(p, 461, 313, 5, ivory);
  draw(
    p,
    "M87 246L107 201L302 208Q316 222 299 249Q288 281 327 288L388 286Q417 273 400 227L383 168L422 147Q476 189 470 237C467 269 445 272 410 308H254Q247 328 204 315L87 305Z",
    mint,
    ink,
    2.7,
  );
  draw(p, "M425 152C507 193 483 273 423 287Q442 247 392 169Z", shell, ink, 2);
  draw(p, "M425 161Q482 200 455 245M410 169L428 217", null, "#fdffe5", 3.6);
  draw(
    p,
    "M27 303C19 219 124 191 206 219C255 231 267 283 240 315C175 323 70 317 27 303Z",
    mint,
    ink,
    2.4,
  );
  draw(p, "M36 289C50 220 148 203 212 234M51 301Q155 316 232 302", null, "#effbdd", 3.2);
  draw(p, "M53 276Q99 244 173 255L161 267L56 284Z", ivory, "#517364");
  for (let i = 0; i < 5; i++) {
    const x = 89 + i * 10;
    dot(p, x, 286, 2, "#286b61", 6.2, 0.42);
  }
  draw(p, "M273 295L406 295L394 306H263", "#273534", ink);
  draw(p, "M273 299H394", null, chrome, 2.4);
  draw(p, "M42 245H25V267H36Z", "#bd3430", ink);
  draw(p, "M52 213H116L106 225H49Z", chrome, ink);
  draw(
    p,
    "M106 218Q92 194 125 188Q180 184 225 197Q279 186 308 198Q317 208 306 216Q204 228 106 218Z",
    "#7c4027",
    ink,
    1.7,
  );
  draw(p, "M110 209L218 215L302 208", null, "#f2b578", 2.2);

  // The groom leans towards the handlebar. The folds of his churidar meet
  // the curled leather mojari just above the floor runner.
  const bob = 1.6 * Math.sin(4.1 * t);
  p.save();
  p.translate(0, bob);
  draw(
    p,
    "M238 173Q253 195 274 216L329 230L316 275L348 281Q382 223 366 209Q320 183 292 184Z",
    "#eac685",
    ink,
    2,
  );
  draw(
    p,
    "M286 195Q312 200 350 218Q340 210 320 210M318 259L344 241L331 261L353 253L326 269",
    "#a1654075",
  );
  draw(p, "M324 264L343 256M321 269L339 265M348 222L335 218M296 203L315 215", null, ivory, 2.7);
  draw(p, "M317 270L340 273L363 282Q375 285 377 274Q388 293 363 294L314 291Z", "#7b3528", ink, 1.8);
  draw(p, "M319 273Q345 287 377 285M320 288L367 291", null, gold, 2.3);
  draw(
    p,
    "M272 91Q246 118 234 147L220 185L236 201L253 194Q282 214 313 188L323 112L297 88Z",
    "#fff2ce",
    "#603522",
    2,
  );
  draw(p, "M245 145L260 133L238 170L261 157L245 182L253 189L235 196L227 183Z", "#a76c4666");
  draw(p, "M245 163L271 149M230 182L244 190L256 180M277 194L309 183", null, ivory, 3);
  draw(p, "M270 102Q302 107 308 199L326 195L315 128L293 94Z", accent, "#b9792b", 2);
  draw(p, "M282 103L303 132L317 195", null, gold, 2.5);
  profile(p, 303, 60, 1.17, false, accent, t);
  draw(p, "M280 96L290 83L313 97L314 113Z", "#e8b974", "#8f582d", 1.5);
  draw(p, "M283 96L290 88L312 102", null, ivory, 2);
  // Bent elbow and stacked cuffs.
  draw(
    p,
    "M275 110Q291 89 311 117L339 146L383 140L390 166L332 181Q317 185 278 139Q267 128 275 110Z",
    "#ffefbf",
    "#734126",
    1.7,
  );
  draw(
    p,
    "M286 136Q315 146 309 131L325 145L321 152L335 148L326 162L338 154L334 176L313 163Z",
    "#b4754966",
  );
  draw(
    p,
    "M281 115Q286 106 295 108M333 153L374 146M307 147L318 148M340 170L347 160",
    null,
    ivory,
    2.6,
  );
  draw(p, "M371 143L377 168M378 142L384 166", null, "#b37636", 2.8);
  p.restore();

  // Pillion passenger. The gold-bordered skirt falls over the side of the
  // engine cowl, with a separate veil that streams back in the slipstream.
  p.save();
  p.translate(0, -bob * 0.7);
  scarf(p, accent, t);
  draw(
    p,
    "M158 197L163 131Q165 110 194 111L219 119L230 190L266 209L282 295Q232 331 120 305L154 218Z",
    accent,
    ink,
    2.3,
  );
  draw(
    p,
    "M169 196Q183 213 145 299L169 299L191 211L194 306L219 310L207 206L252 299L270 294L225 191Z",
    "#66183374",
  );
  draw(
    p,
    "M128 290C165 307 228 316 279 280L286 304C245 338 148 326 117 308Z",
    "#9e352f",
    gold,
    3.7,
  );
  draw(
    p,
    "M131 286Q206 317 277 276M171 207L157 283M191 218L183 289M211 216L224 288M229 219L255 281",
    null,
    "#ffd685b0",
    2,
  );
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    flower(p, 135 + u * 139, 304 + 46 * u * (1 - u) - u * 8, 5.5, gold);
  }
  for (let i = 0; i < 5; i++) {
    const x = 158 + i * 23;
    dot(p, x, 267 + (i % 2) * 8, 2, ivory, 4.2);
    dot(p, x + 4, 261 + (i % 2) * 8, 2, gold);
  }
  profile(p, 196, 83, 1.1, true, accent, t);
  draw(p, "M179 113C193 126 212 137 234 124L233 136Q199 152 173 118Z", gold, "#9d532c");
  draw(p, "M177 120Q207 149 228 132", null, ivory, 3);
  draw(p, "M155 189L169 109L182 118L200 183L173 206L103 240Q124 219 135 184Z", accent, gold, 2.6);
  draw(p, "M136 190L177 128L171 168L144 216L165 186L162 204L125 224Z", "#7e16455c");
  draw(p, "M118 227Q155 195 167 143M161 191L177 182", null, "#ffbb829d", 2.3);
  draw(
    p,
    "M186 130Q199 119 214 137L240 161L278 156L282 169L236 183Q219 181 191 158Z",
    "#de834e",
    ink,
  );
  draw(p, "M184 150Q172 124 193 124Q208 125 226 147L214 165Z", accent, gold, 2.2);
  draw(p, "M250 160L254 177M256 160L260 175M262 158L266 173", null, gold, 3);
  draw(p, "M272 157L291 151L301 156L291 166L279 170Z", "#e99d6a", ink);
  draw(p, "M285 155L296 156M283 160L293 159", null, "#a65334", 1.4);
  p.restore();

  // Mirror stalk, chrome headlamp and a garland around the handlebar.
  draw(p, "M382 151H418L424 132L411 96", null, ink, 6);
  draw(p, "M382 151H418L424 132L411 96", null, chrome, 3);
  dot(p, 408, 91, 14, ink, 17, -0.5);
  dot(p, 409, 91, 12, "#76a193", 15, -0.5);
  dot(p, 411, 88, 7, "#e8f6eb", 10, -0.5);
  draw(p, "M392 142Q414 123 453 124L457 158Q424 171 393 157Z", shell, ink, 2);
  dot(p, 451, 142, 13, ink, 21);
  dot(p, 453, 142, 11, chrome, 19);
  dot(p, 455, 142, 8, ivory, 16);
  dot(p, 457, 138, 4, "#fffdef", 8);
  draw(p, "M378 146Q396 136 407 146L412 158L397 161L386 155L379 159Z", "#bc703c", ink);
  draw(p, "M401 145L405 157M396 148L399 158", null, "#753624");
  spray(p, 422, 164, 0.6, t, accent);
  tassel(p, 432, 178, t, accent);
  tassel(p, 415, 175, t + 0.3, saffron);
  spray(p, 81, 213, 0.76, t, accent);
}

export function motorcade(
  p: CanvasRenderingContext2D,
  kind: Vehicle,
  distance: number,
  t: number,
  accent: string,
): void {
  p.save();
  p.translate(-295, -380);
  p.lineCap = "round";
  p.lineJoin = "round";
  if (kind === "car") phaeton(p, distance, t, accent);
  else if (kind === "auto") auto(p, distance, t, accent);
  else scooter(p, distance, t, accent);
  p.restore();
}
