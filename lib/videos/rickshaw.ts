// The local drawing is 620 by 435. The origin used by the street scene is
// midway between the wheels, on the road. Time and distance are in seconds
// and painting units, independent of the size of the preview canvas.
type Pen = CanvasRenderingContext2D;
type Pigment = string;
const outline = "#442923";
const leaf = "#07565c";
const gilt = "#f8bd54";
const cream = "#fff0c1";
const dark = "#2a2a2c";
const tau = 2 * Math.PI;
const paths = new Map<string, Path2D>();

// Only the fixed outlines are retained. Contours that move with the fabric
// and crank use the current canvas path.
function paint(p: Pen, d: string, fill: Pigment | null, stroke?: Pigment, weight = 1.3) {
  let path = paths.get(d);
  if (!path) {
    path = new Path2D(d);
    paths.set(d, path);
  }
  if (fill) {
    p.fillStyle = fill;
    p.fill(path);
  }
  if (stroke) {
    p.strokeStyle = stroke;
    p.lineWidth = weight;
    p.stroke(path);
  }
}
function bead(p: Pen, x: number, y: number, r: number, c: Pigment, h = r, angle = 0) {
  p.fillStyle = c;
  p.beginPath();
  p.ellipse(x, y, r, h, angle, 0, tau);
  p.fill();
}
function bloom(p: Pen, x: number, y: number, r: number) {
  p.save();
  p.translate(x, y);
  bead(p, 0, 0, r + 1.2, "#733432");
  for (let i = 0; i < 7; i++) {
    p.rotate(tau / 7);
    bead(p, 0, r * 0.61, r * 0.239, i % 2 ? cream : gilt, r * 0.43);
  }
  bead(p, 0, 0, r * 0.47, "#d04429");
  bead(p, 0, 0, r * 0.25, cream);
  p.restore();
}

function wheel(p: Pen, x: number, y: number, r: number, t: number) {
  p.save();
  p.translate(x, y);
  p.scale(r / 73, r / 73);
  const rim = "#bac0ad";
  p.save();
  p.rotate((t * 116) / r);
  p.beginPath();
  for (let i = 0; i < 32; i++) {
    p.rotate(tau / 32);
    p.moveTo(i % 2 ? 5 : -5, 0);
    p.lineTo(0, 66);
  }
  p.strokeStyle = "#473433b8";
  p.lineWidth = 1.15;
  p.stroke();
  p.translate(0.7, -0.45);
  p.strokeStyle = "#fff2ccd2";
  p.lineWidth = 0.8;
  p.stroke();
  bead(p, 2, 57, 2.1, "#f39d3b", 7);
  p.restore();
  p.beginPath();
  p.arc(0, 0, 68.5, 0, tau);
  p.lineWidth = 9;
  p.strokeStyle = dark;
  p.stroke();
  p.beginPath();
  p.arc(0, 0, 66, 0, tau);
  p.lineWidth = 3;
  p.strokeStyle = rim;
  p.stroke();
  p.beginPath();
  p.arc(0, 0, 71.4, 3.55, 5.96);
  p.lineWidth = 1.15;
  p.strokeStyle = "#947b5a";
  p.stroke();
  bead(p, 0, 0, 9, dark);
  bead(p, 0, 0, 6, gilt);
  bead(p, 0, 0, 3, "#73432b");
  p.restore();
}

function frame(p: Pen) {
  // Forged rear axle, down tube and front fork. The chain runs beneath the step.
  const tubes =
    "M101 362L394 353L493 240L343 236L394 353 M343 236L292 355 M485 209L509 304Q516 345 534 361 M492 235L511 232";
  paint(p, tubes, null, outline, 9);
  paint(p, tubes, null, "#117579", 6);
  p.save();
  p.translate(0, -1.7);
  paint(p, tubes, null, "#dae4c5", 1.4);
  p.restore();
  paint(p, "M492 234L506 293 M344 233L371 291 M497 258L518 257", null, "#c54b27", 5);
  paint(p, "M479 223L499 218 M501 282L513 279 M348 256L361 252", null, gilt, 3);
  paint(p, "M455 344C468 283 538 248 589 302L578 303C537 265 478 289 461 348Z", leaf, outline);
  paint(p, "M458 342C477 276 539 262 583 300", null, gilt, 2.4);
  paint(p, "M534 361L477 307M534 361L565 289", null, "#704534", 2);
  bead(p, 534, 361, 7, dark);
  bead(p, 534, 361, 4, "#d79951");
  // A brass headlamp on the fork and a leather-wrap handlebar.
  paint(p, "M506 241Q509 228 531 225L534 252Q507 255 506 241Z", "#e8a443", outline, 2);
  bead(p, 532, 239, 6.8, outline, 14);
  bead(p, 533, 239, 5, gilt, 12.3);
  bead(p, 534, 239, 4, "#fff6cc", 10.5);
  paint(p, "M510 237Q516 232 524 232", null, cream, 1.8);
  paint(p, "M493 207Q559 211 543 250Q538 264 509 278", null, "#502e24", 1.7);
  paint(p, "M487 225Q477 199 513 196L528 192 M500 200L488 209L461 208", null, outline, 7);
  paint(p, "M487 225Q477 199 513 196L528 192 M500 200L488 209L461 208", null, "#e7d9be", 3.4);
  paint(p, "M464 208L481 210M514 196L529 193", null, "#522d21", 8);
  bead(p, 500, 195, 8, outline, 6);
  bead(p, 499, 193, 7, gilt, 4);
  bead(p, 497, 192, 2.5, cream, 1.2);
  paint(p, "M312 242L348 246L367 229M312 231L326 234L312 237L326 240L313 243", null, dark, 2.7);
  paint(
    p,
    "M303 222Q337 217 354 224C362 226 382 221 382 228Q381 231 360 232L323 235Q302 238 303 222Z",
    "#432721",
    dark,
  );
  paint(p, "M306 229Q317 235 344 228", null, "#bc7351", 2.4);
  for (const x of [313, 322, 331]) bead(p, x, 231, 1.2, gilt);
}

function fender(p: Pen) {
  // Enamel wheel guard, painted by hand in cream, red, and lapis.
  paint(p, "M12 351C8 228 187 219 195 352L181 352C164 245 36 265 24 352Z", outline, outline);
  paint(p, "M13 349C17 233 182 222 194 350L185 350C167 242 35 251 22 350Z", "#eeba5b");
  paint(p, "M17 334C42 236 160 238 188 334", null, "#c6502c", 3);
  paint(p, "M101 362L38 300M101 362L178 307", null, leaf, 3);
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.286;
    bead(p, 103 + 90 * Math.sin(a), 354 - 90 * Math.cos(a), 2.5, i % 2 ? leaf : cream);
  }
}

function cabin(p: Pen, t: number) {
  // The contrasting inner lining of the curved hood, visible through its mouth.
  const teal = "#0c6c68";
  paint(p, "M23 66Q98 21 235 43Q192 141 185 195L52 219Z", "#153949", outline, 2.4);
  paint(p, "M197 58L152 190M209 60L164 189M222 56L176 185", null, "#508383", 3);
  paint(p, "M226 38Q196 111 180 204", null, "#342727", 6);
  paint(p, "M226 38Q196 111 180 204", null, gilt, 2);
  // Footboard, inlaid riser and velvet seat.
  paint(
    p,
    "M23 205L181 222Q192 267 226 279L291 305L287 324L276 323L272 340L170 300L66 295Z",
    "#13595b",
    outline,
    2,
  );
  paint(p, "M185 233Q192 265 221 278L288 304L267 312L204 287Q182 277 168 248Z", "#a75032", outline);
  paint(p, "M182 244Q189 272 218 283L276 306 M195 275L266 309", null, "#ffbf79", 2);
  paint(
    p,
    "M179 260Q186 284 215 296L267 316L286 311 M178 289L270 329L273 317",
    null,
    "#ecbf65",
    2.3,
  );
  for (let k = 0; k < 6; k++) bead(p, 219 + k * 8, 303 + k * 3.7, 2.25, cream);
  paint(p, "M137 141Q166 152 163 197L136 227Z", "#a02229", outline);
  for (const y of [160, 181]) bead(p, 156, y, 2.3, gilt);
  paint(
    p,
    "M29 195L173 188C197 188 205 204 200 221Q198 235 181 236L37 248Z",
    "#b52935",
    outline,
    2,
  );
  paint(p, "M41 209L185 203Q194 203 197 211M41 239L184 231", null, "#fa975b", 2);
  bead(p, 158, 199, 21, outline, 22);
  bead(p, 157, 197, 19, "#c84636", 21);
  bead(p, 158, 197, 16, "#ffbe57", 18);
  bead(p, 158, 197, 13, "#9a2531", 16);
  bloom(p, 158, 197, 7);
  // The outer shell has a velvet ground, scalloped piping and central lotus.
  paint(p, "M18 56Q95 0 213 44Q164 104 148 162L108 238L49 232Q49 142 18 56Z", teal, outline, 2);
  paint(p, "M26 57L56 181Q109 184 147 159Q178 79 203 46", null, "#e59846", 7);
  paint(p, "M28 57L58 178Q107 187 146 156Q173 84 205 44", null, cream, 1.7);
  paint(p, "M39 77Q117 52 184 70L146 149Q99 167 57 151Z", "#167369", "#fbc15d", 2.5);
  p.save();
  p.setLineDash([0.5, 4.7]);
  paint(p, "M42 84L60 149Q104 160 144 146L178 75", null, "#e2b460", 1.35);
  p.restore();
  p.save();
  p.translate(107, 119);
  for (const sign of [-1, 1]) {
    p.save();
    p.scale(sign, 1);
    paint(p, "M0 5Q19 6 38 -10Q32 13 0 6M0 5Q15 -12 18 -24Q31 0 0 5", "#ee6b40", gilt, 2);
    paint(p, "M0 10Q31 39 46 1Q32 18 10 10", "#64a990", cream, 1.4);
    paint(p, "M7 29Q17 21 29 22M14 28Q32 32 32 14", null, gilt, 1.6);
    paint(
      p,
      "M15 -29Q24 -47 38 -33M37 -25Q49 -21 44 -12 M37 -27Q28 -20 31 -14",
      null,
      "#79a982",
      1.5,
    );
    bead(p, 24, -39, 5.2, "#6eaa87", 2.4, -0.34);
    bead(p, 30, -21, 5.1, "#6eaa87", 2.3, -0.93);
    bead(p, 47, -15, 3.6, "#8ec59d", 2.3, -1.1);
    bloom(p, sign < 0 ? 44 : 41, -30, 9);
    p.restore();
  }
  paint(p, "M0 7Q-24 -4 0 -35Q23 -4 0 7Z", "#ae2535", gilt, 2.5);
  paint(p, "M0 2Q-9 -6 0 -24Q9 -6 0 2", cream);
  bead(p, 0, -43, 4, gilt);
  p.restore();
  // Bent supporting struts converge behind the axle.
  paint(p, "M56 174L70 247L113 251L145 158Q91 190 56 174Z", "#174251", outline);
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 20;
    const cx = 74 + i * 9;
    p.beginPath();
    p.moveTo(x, 179 - i * i * 0.93);
    p.lineTo(cx, 246);
    p.strokeStyle = i % 2 ? gilt : "#db5e34";
    p.lineWidth = 6;
    p.stroke();
    p.strokeStyle = "#ffdda1";
    p.lineWidth = 1.3;
    p.stroke();
    bead(p, x, 179 - i * i * 0.93, 4.5, gilt);
  }
  paint(p, "M48 228Q111 235 158 215L169 264L60 275Z", leaf, outline, 1.8);
  paint(p, "M49 236Q105 244 160 221", null, "#f6ba4a", 4);
  for (let j = 0; j < 6; j++) bloom(p, 62 + j * 17, 251 - j * j * 0.55, 6);
  // The curved cornice and velvet scalloped valance.
  paint(p, "M12 58Q76 -22 225 26Q243 31 242 50L228 54Q110 19 21 73Z", teal, outline, 2.5);
  paint(p, "M15 58Q80 -15 225 31M18 68Q104 5 240 46", null, gilt, 4);
  paint(p, "M15 56Q80 -17 225 29", null, cream, 1.4);
  for (let i = 0; i < 10; i++) {
    const u = (i + 0.55) / 10;
    const x = 14 + 231 * u - 6 * u * u;
    const y = 59 - 130 * u + 109 * u * u;
    bloom(p, x, y, 7.8);
  }
  for (let i = 0; i < 10; i++) {
    const u = (i + 0.5) / 10;
    const x = 15 + 224 * u;
    const y = 68 - 109 * u + 87 * u * u;
    p.save();
    p.translate(x, y);
    p.rotate(Math.atan((-109 + 174 * u) / 224));
    paint(p, "M-12 -3Q-10 12 0 13Q12 9 12 -3Z", i % 2 ? "#a6302a" : "#d65532", gilt, 2);
    bead(p, 0, 5, 2.4, cream);
    p.translate(0, 13);
    p.rotate(0.21 + 0.16 * Math.cos(i * 0.6 + t * 5));
    bead(p, 0, 3, 1.8, gilt, 4);
    bead(p, 0, 8, 2.6, "#fdc76d", 3.8);
    p.restore();
  }
}

type Point = { x: number; y: number };
const hip: Point = { x: 344, y: 206 };
const crank: Point = { x: 394, y: 353 };

// Exact two-bone solution in the image plane. The same hinge works for the
// bent elbow, which points the opposite way from the knees.
function joint(a: Point, b: Point, upper: number, lower: number, side: number): Point {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const along = (d * d + upper * upper - lower * lower) / (2 * d);
  const across = side * Math.sqrt(Math.max(0, upper * upper - along * along));
  return { x: a.x + (dx * along + dy * across) / d, y: a.y + (dy * along - dx * across) / d };
}
function align(p: Pen, a: Point, b: Point, length: number) {
  p.save();
  p.translate(a.x, a.y);
  p.rotate(Math.atan2(b.y - a.y, b.x - a.x));
  p.scale(Math.hypot(b.x - a.x, b.y - a.y) / length, 1);
}

function driverLeg(p: Pen, phase: number, near: boolean) {
  const pedal = { x: crank.x + 33 * Math.cos(phase), y: crank.y + 33 * Math.sin(phase) };
  const pitch = 0.15 + 0.24 * Math.cos(phase - 0.44);
  const ankle = {
    x: pedal.x - 18 * Math.cos(pitch) + 17 * Math.sin(pitch),
    y: pedal.y - 18 * Math.sin(pitch) - 17 * Math.cos(pitch),
  };
  const knee = joint(hip, ankle, 90, 86, 1);
  const gold = near ? "#d7b669" : "#b37b41";
  align(p, crank, pedal, 33);
  paint(p, "M0 0L33 0", null, dark, 6);
  paint(p, "M0 -1L33 -1", null, "#ddb883", 2);
  p.restore();

  align(p, knee, ankle, 86);
  const skin = near ? "#bf7247" : "#834020";
  paint(p, "M3 -13Q38 -12 81 -8L92 -8L91 7Q79 5 68 9Q39 19 18 13L7 13Z", skin, outline);
  // A pleated cotton dhoti with a narrow zari edge and a rolled cuff.
  paint(
    p,
    "M-14 -19Q-5 -28 5 -23L15 -24Q27 -19 44 -20L55 -15L55 18Q41 29 33 21Q22 24 8 20L-9 20Z",
    near ? "#658955" : "#204b41",
    outline,
  );
  paint(p, "M5 12Q22 -5 39 -9Q22 6 5 12", near ? "#43684c" : "#183d34");
  paint(p, "M49 -16L50 21 M54 -14L55 18", null, gold, 2);
  p.restore();

  align(p, hip, knee, 90);
  paint(
    p,
    "M-29 -12Q-21 -36 11 -26C37 -23 55 -25 72 -20L90 -22Q112 -16 108 1Q96 11 82 14Q79 19 63 15L57 20C34 29 20 22 -8 25Q-35 23 -29 -12Z",
    near ? "#70965c" : "#285343",
    outline,
  );
  paint(p, "M-10 12Q22 20 76 6Q38 28 -10 12", near ? "#41644d" : "#17382c");
  p.restore();

  p.save();
  p.translate(pedal.x, pedal.y);
  paint(p, "M-13 2L15 2", null, dark, 8);
  paint(p, "M-12 1L13 1", null, "#ac7542", 2.5);
  p.rotate(pitch);
  paint(
    p,
    "M-26 -18L-10 -21Q-4 -13 10 -11Q20 -12 21 -6Q19 -1 -6 -2L-26 -4Q-32 -7 -26 -18Z",
    near ? "#bf7247" : "#874527",
    outline,
  );
  paint(p, "M-31 -9Q-4 -2 22 -7Q25 -6 21 -3Q12 1 -26 -2Q-31 -2 -31 -9Z", "#623019", outline, 1.4);
  paint(p, "M-12 -4L-5 -15L6 -5M-8 -13L2 -11L9 -6", null, "#442c20", 3);
  paint(p, "M-27 -4L18 -4M-11 -5L-5 -13", null, "#efac64", 1.3);
  p.restore();
}

// The torso rocks above a fixed saddle. Both arms are pinned to the
// grips, with the cloth and thread tied to their respective limbs.
const sienna = "#bf7247";
const cotton = "#fff2cf";
function rider(p: Pen, t: number, sway: number, bob: number) {
  const shoulder = { x: 405 + sway, y: 118 + bob };
  const grip = { x: 518, y: 192 };
  const elbow = joint(shoulder, grip, 68, 72, -1);
  align(p, elbow, grip, 72);
  paint(p, "M-7 -11Q23 -15 65 -8H75V8Q23 15 -7 10Z", "#9f583b");
  p.restore();
  align(p, shoulder, elbow, 68);
  paint(p, "M-15 -13Q20 -24 71 -16L73 16Q16 23 -15 17Z", "#e6c594", "#935e3e");
  paint(p, "M59 -18H74V18H59Z", "#f2dcb1", "#935e3e");
  p.restore();
  paint(p, "M508 188Q520 177 531 189L535 198Q532 202 528 199L526 197Q519 201 510 198Z", "#a25d3d");
  p.save();
  p.translate(sway, bob);
  paint(p, "M392 86L404 52L435 67L421 108Z", "#a9613f");
  paint(
    p,
    "M395 81Q367 85 343 131L293 222Q301 233 317 234L333 213L339 228Q367 220 393 192L406 154Q425 124 423 101Z",
    cotton,
    "#704332",
    1.8,
  );
  paint(
    p,
    "M320 192Q350 158 382 151Q353 164 320 192 M336 205Q373 184 393 161L393 192Q369 213 342 222Z",
    "#eed1a0",
  );
  paint(p, "M299 218L316 227L332 205L342 221Q369 207 391 186", null, "#db9f54", 2);
  paint(p, "M392 80L399 75Q415 79 428 101L423 116Q404 92 387 91Z", "#efce92", "#835238");
  paint(p, "M395 81Q413 86 423 107", null, "#d58234", 2);
  head(p, t);
  p.restore();
}

function head(p: Pen, t: number) {
  // The loose bandhani end bends gently in the breeze.
  const lift = 6 * Math.sin(t * 3.8);
  p.save();
  p.translate(400, 45);
  p.rotate(-0.05 + lift * 0.011);
  p.beginPath();
  p.moveTo(0, -13);
  p.bezierCurveTo(-17, -9, -43, 19 + lift, -70, 14 + lift);
  p.lineTo(-63, 23 + lift);
  p.lineTo(-70, 30 + lift);
  p.bezierCurveTo(-29, 30 + lift, -22, 3, 3, 3);
  p.fillStyle = "#bc2639";
  p.fill();
  p.clip();
  paint(p, "M-52 -10L-47 42M-59 -10L-54 42", null, gilt, 2.5);
  p.restore();
  // A single uninterrupted plane for the face under the wrapped safa.
  paint(p, "M396 40Q427 20 453 35Q458 71 445 86Q437 92 421 83Q405 78 396 62Z", sienna);
  paint(p, "M395 39Q389 46 395 54Q391 65 401 68Q405 77 416 72L423 57Q446 53 452 31Z", "#302428");
  bead(p, 418, 63, 5.9, sienna, 7);
  bead(p, 418, 70, 2.9, gilt);
  paint(
    p,
    "M391 45Q379 42 383 31Q378 25 390 17Q396 4 414 7Q438 0 450 11Q462 12 460 28Q465 38 453 42Q430 40 413 48Q398 54 391 45Z",
    "#d33531",
    "#932534",
    1.8,
  );
  paint(
    p,
    "M384 29Q406 6 439 11Q411 14 386 38Z M395 47Q416 28 460 23L459 30Q428 30 395 47Z",
    "#f26338",
  );
  paint(p, "M386 41Q410 22 452 19 M404 48Q435 34 454 39", null, "#a12034", 2.8);
  for (let j = 0; j < 10; j++) bead(p, 394 + j * 6.5, 38 - j * 3.1 + j * j * 0.17, 1.45, "#ffd17e");
}
function nearArm(p: Pen, shoulder: Point) {
  const hand = { x: 462, y: 200 };
  const elbow = joint(shoulder, hand, 62, 68, -1);
  align(p, elbow, hand, 68);
  paint(p, "M-7 -12Q17 -16 46 -10L70 -8L70 8L47 9Q16 15 -6 12Z", sienna);
  paint(p, "M56 -9Q54 0 57 9 M60 -9L62 8", null, "#bb2831", 2.3);
  p.restore();
  align(p, shoulder, elbow, 62);
  paint(
    p,
    "M-14 12Q-24 -8 -5 -15Q6 -21 32 -18L59 -17L68 -10L66 16Q45 21 31 18Q6 24 -14 12Z",
    cotton,
    "#926445",
    1.4,
  );
  paint(p, "M-7 15Q19 16 41 2Q23 23 -7 15Z", "#e6c18a");
  paint(p, "M54 -18H71L73 18H55Z", "#f5dcaa", "#976343", 1.5);
  paint(p, "M63 -17L64 17", null, "#d99742", 2.3);
  p.restore();
  paint(
    p,
    "M456 194Q468 190 480 199Q485 203 485 211Q484 215 479 212Q476 215 472 213Q470 214 466 211L455 205Z",
    sienna,
  );
  paint(p, "M472 205L473 212M477 204L479 211", null, "#995032", 1.3);
}
export function rickshaw(p: Pen, t: number): void {
  p.save();
  p.translate(-310, -435);
  p.lineCap = "round";
  p.lineJoin = "round";
  // Soft umbra under the canopy and narrow tyre contact shadows.
  bead(p, 267, 423, 264, "#64281619", 11);
  bead(p, 149, 419, 141, "#46261c23", 12);
  for (const x of [101, 534]) {
    bead(p, x, 430, 70, "#55271421", 5);
    bead(p, x, 433, 27, "#30232168", 2);
  }
  const wheelAngle = (t * 116) / 73;
  const phase = (wheelAngle * 18) / 21;
  p.save();
  p.globalAlpha = 0.86;
  wheel(p, 157, 350, 69, t);
  p.restore();
  wheel(p, 534, 362, 73, t);
  driverLeg(p, phase + Math.PI, false);
  frame(p);
  cabin(p, t);
  wheel(p, 101, 362, 73, t);
  fender(p);
  // The two spans run at the pitch speed of the rear sprocket.
  p.save();
  p.setLineDash([3, 1.2]);
  p.lineDashOffset = -18 * wheelAngle;
  paint(
    p,
    "M101 344L394 332A21 21 0 0 1 394 374L101 380A18 18 0 0 1 101 344Z",
    null,
    "#382c26",
    2.7,
  );
  p.restore();
  for (const x of [101, 394]) {
    const r = x === 101 ? 18 : 21;
    const y = x === 101 ? 362 : 353;
    bead(p, x, y, r, dark);
    bead(p, x, y, r - 2, "#ad682e");
    bead(p, x, y, r - 4, x === 101 ? "#8e241f" : leaf);
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6 + (x === 101 ? wheelAngle : phase);
      bead(p, x + 0.54 * r * Math.cos(a), y + 0.54 * r * Math.sin(a), 2, gilt);
    }
    bead(p, x, y, 6, "#391f1d");
    bead(p, x, y, 3, "#f5c782");
  }
  driverLeg(p, phase, true);
  const bob = 1.45 * Math.sin(phase * 2);
  const sway = 2 * Math.cos(phase);
  rider(p, t, sway, bob);
  nearArm(p, { x: 390 + sway, y: 112 + bob });
  p.restore();
}
