// Each vessel faces right. The origin is its centre at the waterline.
type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
type Kind = "shikara" | "barge" | "houseboat";

// Keep only fixed contours. All animation uses the pen's current transform.
let contours: Map<string, Path2D> | undefined;
let hullLayer: HTMLCanvasElement | undefined;

function path(p: Pen, d: string, fill: Paint, edge: Paint = "", width = 1.35) {
  if (typeof Path2D === "undefined") return;
  const library = (contours ??= new Map());
  let outline = library.get(d);
  if (!outline) {
    outline = new Path2D(d);
    library.set(d, outline);
  }
  if (fill) {
    p.fillStyle = fill;
    p.fill(outline);
  }
  if (edge) {
    p.strokeStyle = edge;
    p.lineWidth = width;
    p.stroke(outline);
  }
  return outline;
}

const brass = "#e9ab42";

function oval(p: Pen, x: number, y: number, w: number, h: number, color: Paint, angle = 0) {
  p.fillStyle = color;
  p.beginPath();
  p.ellipse(x, y, w, h, angle, 0, 2 * Math.PI);
  p.fill();
}

function bead(p: Pen, x: number, y: number, r: number, c: Paint) {
  oval(p, x, y, r, r, c);
}

function stroke(p: Pen, color: Paint, w: number) {
  p.lineWidth = w;
  p.strokeStyle = color;
  p.stroke();
}

function line(p: Pen, x: number, y: number, u: number, v: number, color: Paint, w = 1) {
  p.beginPath();
  p.moveTo(x, y);
  p.lineTo(u, v);
  stroke(p, color, w);
}

function beam(p: Pen, x: number, y: number, w: number, h: number, c: Paint) {
  p.fillStyle = c;
  p.fillRect(x, y, w, h);
}

function blossom(p: Pen, x: number, y: number, r: number, c: Paint) {
  bead(p, x, y + 1, r * 1.08, "#6b2519");
  for (let i = 0; i < 7; i++) {
    const a = (Math.PI * 2 * i) / 7;
    oval(p, x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.5, r * 0.3, c, a);
  }
  bead(p, x, y, r * 0.39, "#cc5523");
  bead(p, x - 0.4, y - 0.7, r * 0.23, "#fff4b0");
}

function garland(p: Pen, x: number, y: number, w: number, fall: number, t: number) {
  const n = Math.ceil(w / 8);
  const petals = ["#fff2bc", "#ffa622", "#d63755", "#ed5e25", "#ffca33"];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const u = x + w * f;
    const v = y + 4 * f * (1 - f) * (fall + 2.3 * Math.sin(t * 2.1 + x * 0.2));
    const d = i % 2 ? 1 : -1;
    oval(p, u + 1, v + d * 7, 9, 3.5, i % 3 ? "#28553a" : "#698136", d * 0.85);
    blossom(p, u, v + Math.sin(i * 4.7), 5 + (i % 3), petals[i % petals.length]);
  }
}

function cushion(p: Pen, x: number, y: number, c: Paint, angle: number) {
  p.save();
  p.translate(x, y);
  p.rotate(angle);
  path(p, "M-20-20 Q-4-17 20-20 Q17-1 21 19 Q2 16-20 20 Q-16 1-20-20Z", c, "#612b1b");
  path(p, "M-17-17 Q-1-14 17-17 Q14-1 18 16 Q0 13-17 17 Q-13 1-17-17Z", "", "#ffc056");
  path(p, "M-18-20 Q-11 7 18 15 L-18 18Z", "#49151238");
  blossom(p, 0, 0, 10, "#ffdf7f");
  for (const u of [-10, 10]) for (const v of [-10, 10]) bead(p, u, v, 1.3, "#fff3c1");
  p.restore();
}

function silk(p: Pen, x: number, side: number, accent: string, t: number) {
  p.save();
  p.translate(x, -203);
  p.scale(side, 1);
  path(p, "M-3 0H67Q66 52 10 78Q28 96 36 142H-5Z", accent, "#502121");
  path(p, "M1 1H64Q59 42 8 78L3 141H-5Z", "#390b2333");
  path(p, "M11 0Q19 29 7 76M28 0Q32 28 9 76M48 0Q46 36 10 75M9 82L20 140", "", "#ffffca58", 5);
  path(p, "M64 2Q62 49 10 78Q26 94 34 141", "", "#ffd97c", 3);
  for (let i = 0; i < 6; i++) bead(p, 18 + (i % 2) * 15, i * 8 + 6, 1.8, "#ffe4a0");
  p.translate(8, 77);
  blossom(p, 0, 0, 9, "#fac754");
  p.rotate(0.14 * Math.sin(t * 2.7 + x));
  line(p, 0, 7, 0, 24, "#f2be56", 2);
  bead(p, 0, 23, 3.7, "#ffd068");
  oval(p, 0, 31, 3.5, 8, "#d67c1e");
  p.restore();
}

function pennant(p: Pen, x: number, y: number, t: number, accent: string) {
  p.save();
  p.translate(x, y);
  line(p, 0, 3, 0, -54, "#532a1a", 3);
  line(p, 1, 3, 1, -54, "#f8c169");
  bead(p, 0, -54, 4, "#ffe188");
  const wave = 5 * Math.sin(5 * t);
  p.beginPath();
  p.moveTo(0, -48);
  p.bezierCurveTo(-27, -58 + wave, -34, -30 - wave, -73, -45 + wave);
  p.bezierCurveTo(-29, -12 + wave, -41, -26 - wave, 0, -20);
  p.closePath();
  p.fillStyle = accent;
  p.fill();
  stroke(p, "#ffc95a", 1.7);
  blossom(p, -15, -35, 6, "#fff0b0");
  p.restore();
}

// Two linked arm segments keep both palms on the same paddle as it turns.
function sleeve(p: Pen, x: number, y: number, handX: number, handY: number, far: boolean) {
  const dx = handX - x,
    dy = handY - y;
  const span = Math.max(1, Math.hypot(dx, dy));
  const bend = Math.sqrt(Math.max(0, 43 * 43 - span ** 2 / 4)) / span;
  const elbowX = x + dx * 0.5 - dy * bend;
  const elbowY = y + dy * 0.5 + dx * bend;
  const cuffX = handX * 0.76 + elbowX * 0.24;
  const cuffY = handY * 0.76 + elbowY * 0.24;
  line(p, cuffX, cuffY, handX, handY, "#99472b", 10);
  p.beginPath();
  p.moveTo(x, y);
  p.lineTo(elbowX, elbowY);
  p.lineTo(cuffX, cuffY);
  stroke(p, "#4d3026", 23);
  stroke(p, far ? "#926045" : "#c88b58", 20);
  stroke(p, far ? "#b67648" : "#eebd7d", 12);
  line(p, x - 2, y, elbowX, elbowY - 3, "#ffeace80", 4);
  line(
    p,
    cuffX,
    cuffY,
    cuffX + (handX - cuffX) * 0.35,
    cuffY + (handY - cuffY) * 0.35,
    "#6e382b",
    16,
  );
}

function boatman(p: Pen, t: number, drive: number, accent: string) {
  const lean = 0.14 * Math.cos(drive) + 0.09;
  const reach = 0.44 * Math.cos(drive);
  const lift = Math.max(0, -Math.sin(drive));
  const handX = -163 + 8 * Math.cos(drive);
  const handY = -143 - 24 * lift;
  const gripX = handX + 44 * Math.sin(reach),
    gripY = handY + 44 * Math.cos(reach);
  sleeve(p, -204 + lean * 64, -152, handX, handY, true);
  // Tucked legs and the lower folds of the woollen pheran.
  path(p, "M-237-57L-173-95Q-152-101-148-80L-130-41H-230Z", "#183e57", "#3f2821");
  path(p, "M-192-75L-167-86L-152-53", "", "#478399", 6);
  p.save();
  p.translate(-217, -81);
  p.rotate(lean);
  path(
    p,
    "M-27 23Q-31 9-17-18L-14-65Q-16-85 4-87Q27-85 26-53L37 4L56 16L44 32Z",
    "#cb8955",
    "#542c23",
  );
  path(p, "M-20-61Q-21-85 2-86L15-65L7-12L-8-22Z", "#8b452f5c");
  path(p, "M-15-23L-3-63M-9 11L3-25M23-9L17-57", "", "#7a412a", 2);
  path(p, "M-21-19Q4-10 30-30L32-19Q9-5-21-9Z", accent, "#6e3120");
  path(p, "M2-77L-3-99L14-102L18-79Z", "#c67141");
  path(p, "M-9-117Q-9-133 11-131Q26-128 26-115Q28-91 20-87Q8-87-6-99Z", "#c67141");
  path(p, "M-10-122L18-127L24-119L9-116Q2-105-7-96Q-15-101-10-122Z", "#2f2826");
  oval(p, 4, -104, 4, 6, "#c67141");
  path(p, "M-13-114L-16-127Q-8-141 20-133L24-119Z", "#712d22", "#391d19");
  path(p, "M-14-121L22-125M-13-117L24-122", "", "#ffc874", 1.8);
  path(p, "M-9-87Q3-79 18-86L25-72Q12-68-14-77Z", accent, "#612121");
  path(p, "M-5-78Q-25-54-25-29L-39-34Q-39-65-11-82Z", accent, "#6b3826");
  path(p, "M-32-34Q-30-54-14-76", "", "#ffc050", 2);
  p.restore();

  // The broad heart-shaped blade stays submerged during the power stroke.
  p.save();
  p.translate(handX, handY);
  p.rotate(-reach);
  line(p, 0, -6, 0, 148, "#462416", 7);
  line(p, -1, -6, -1, 148, "#e2a158", 2.5);
  line(p, -7, -5, 7, -5, "#6c311b", 6);
  path(p, "M0 131C-13 122-19 134-14 145L0 171L14 145C20 134 12 122 0 131Z", "#e58d36", "#572720");
  path(p, "M0 131V166M-11 139L0 155L11 139", "", "#ffce75", 1.6);
  p.restore();
  sleeve(p, -220 + lean * 65, -150, gripX, gripY, false);
  for (const [x, y] of [
    [handX, handY],
    [gripX, gripY],
  ]) {
    oval(p, x, y, 6.5, 7.7, "#8c4125", reach);
    oval(p, x + 1, y - 2, 5, 5.3, "#d58147");
    line(p, x + 1, y, x + 5, y + 1, "#884424");
  }
  const contact = handX + 148 * Math.sin(reach);
  p.save();
  p.globalAlpha *= 1 - lift;
  for (let i = 0; i < 4; i++) {
    const f = (t * 1.4 + i * 0.25) % 1;
    oval(p, contact - 27 * f, 4 + f * 9, 6 + 17 * f, 1.25, "#fff6cbb5");
  }
  p.restore();
}

function shikara(p: Pen, t: number, distance: number, accent: string) {
  const edge = "#592b21";
  path(p, "M-296-82Q-225-41 51-53Q228-57 293-115L236-34L-230-21Z", "#523424", edge, 3);
  // Painted timber frame with a silk bolster beneath the open canopy.
  beam(p, -129, -91, 298, 36, accent);
  line(p, -129, -90, 169, -90, "#ffc051", 4);
  for (let i = 0; i < 4; i++)
    cushion(p, -59 + 57 * i, -103, i % 2 ? accent : "#116275", Math.sin(i + 2) * 0.33);
  for (const [x, s] of [
    [-114, 1],
    [165, -1],
  ]) {
    beam(p, x - 6, -219, 12, 160, brass);
    silk(p, x, s, accent, t);
    for (let y = -186; y < -76; y += 20) blossom(p, x - s * 7, y, 5, "#fddd93");
  }
  pennant(p, 21, -288, t, accent);
  path(p, "M-152-209Q-32-251 21-294Q76-251 201-210L187-198H-137Z", "#f9a623", edge, 3);
  for (let i = -8; i <= 8; i++) {
    const end = 23 + i * 20;
    const top = -290 + Math.abs(i) * 9;
    line(p, 23 + i * 17, top, end, -214, "#94381c", 2);
    line(p, 26 + i * 17, top + 3, end + 3, -214, "#ffd366");
  }
  path(p, "M-149-210Q-32-252 21-295Q76-252 198-210", "", edge, 8);
  path(p, "M-149-210Q-32-252 21-295Q76-252 198-210", "", "#ffcd45", 4);
  beam(p, -144, -218, 339, 21, accent);
  for (let i = 0; i < 15; i++) {
    const x = -133 + i * 22.4;
    bead(p, x, -197, 11.3, accent);
    blossom(p, x, -207, 6.9, i % 2 ? "#fff3b2" : "#ffaf19");
    line(p, x, -191, x, -180, "#ffdc70", 1.7);
    bead(p, x, -179, 3.2, "#ed8324");
  }
  for (let i = 0; i < 3; i++) garland(p, -137 + i * 109, -207, 109, 27, t);
  for (const x of [-124, 175]) {
    for (let i = 0; i < 10; i++) {
      const u = x + 4 * Math.sin(i * 0.67 + t * 0.82);
      oval(p, u - 6, -201 + i * 9, 10, 4, "#287251", 0.57);
      blossom(p, u, -201 + i * 9, 6 + (i % 3), i % 2 ? "#fff1af" : "#df3647");
    }
  }
  path(
    p,
    "M-299-87Q-190-42 78-60Q244-65 300-118Q258-10 207-5Q10 7-203-4Q-273-21-299-87Z",
    "#ffb81c",
    edge,
    3,
  );
  path(p, "M-289-68Q-112-11 211-54Q264-62 286-81Q247-22 184-20Q-87 1-229-21Z", accent, edge, 1.6);
  path(p, "M-296-85Q-194-41 78-59Q244-63 298-115", "", "#fef2b2", 4);
  path(p, "M-265-47Q-115-8 195-43Q253-53 272-68", "", "#ffce54", 1.7);
  for (let i = -10; i <= 10; i++) {
    const x = i * 22,
      y = -26 - i * i * 0.16 - i * 0.55;
    oval(p, x - 6, y - 2, 5, 2.3, "#c1d58a", 0.52);
    blossom(p, x, y, 5, "#ffdf87");
  }
  garland(p, 154, -72, 109, 27, t);
  boatman(p, t, distance * ((Math.PI * 2) / 189), accent);
}

function lamp(p: Pen, x: number, y: number, scale: number, t: number) {
  p.save();
  p.translate(x, y);
  p.rotate(0.08 * Math.sin(2 * t + x));
  p.scale(scale, scale);
  line(p, 0, 0, 0, 34, "#683619", 2);
  for (let i = 0; i < 5; i++) bead(p, 0, 4 + i * 6, 2, "#ffcf68");
  path(p, "M-14 41L0 30L14 41L10 71L0 80L-10 71Z", brass, "#623018");
  path(p, "M-12 43H12L8 68H-8Z", "#fffeb3", "#9e4c14");
  for (const s of [-1, 1]) line(p, s * 5, 43, s * 4, 68, "#a85820", 1.6);
  bead(p, 0, 82, 3, "#ffc149");
  p.restore();
}

function cupola(p: Pen, x: number, y: number, scale: number, accent: string) {
  p.save();
  p.translate(x, y);
  p.scale(scale, scale);
  path(p, "M-81 0C-106-54-23-51 0-86C22-52 106-56 81 0Z", brass, "#673517", 2.5);
  for (let i = -4; i <= 4; i++) {
    p.beginPath();
    p.moveTo(0, -83);
    p.bezierCurveTo(5 * i, -47, 26 * i, -58, 19 * i, -2);
    stroke(p, "#8b481d", 3);
    stroke(p, "#fff1a5", 1.2);
    oval(p, 17 * i, -11, 4, 8, accent, 0.11 * i);
  }
  beam(p, -87, -5, 174, 9, "#ffef9d");
  line(p, 0, -72, 0, -114, "#7f411d", 3);
  for (let i = 0; i < 3; i++) bead(p, 0, -79 - i * 10, 8 - i * 2, brass);
  oval(p, 0, -109, 3, 7, "#ffd36b");
  p.restore();
}

function swan(p: Pen, accent: string) {
  const edge = "#78411d";
  path(
    p,
    "M137-43Q189-71 218-71C256-85 183-146 207-192Q216-211 249-205Q275-201 277-184L261-175Q246-178 240-182C213-168 302-116 260-50Q232-15 174-18Z",
    "#ffdd93",
    edge,
    2.6,
  );
  path(p, "M225-192C196-157 287-99 244-63Q234-39 176-35", "", "#bc844e", 2);
  path(p, "M221-195C191-152 279-103 238-66", "", "#fff8cf", 3);
  path(p, "M269-192Q282-190 299-177Q281-173 261-177Z", "#f69123", edge, 1.8);
  path(p, "M265-181Q276-178 297-178", "", edge);
  path(p, "M246-188Q259-194 270-191L265-183Q258-188 246-186Z", "#5a291d");
  bead(p, 252, -189, 4.2, "#281c1b");
  bead(p, 253, -190, 1.5, "#fffaf1");
  path(p, "M224-201L210-229L229-218L234-242L241-215L256-228L251-201Z", brass, edge);
  for (const [x, y] of [
    [210, -229],
    [234, -242],
    [256, -228],
  ])
    bead(p, x, y, 3.5, "#ffe9a3");
  blossom(p, 235, -209, 9, accent);
  path(p, "M219-131L247-143L254-132L225-118Z", accent, edge, 2);
  for (let i = 0; i < 6; i++) bead(p, 225 + 5 * i, -123 - i * 2, 2, "#fff6ae");
  for (let i = 0; i < 3; i++) {
    const x = 240 + 9 * i,
      y = -123 - i * 5;
    line(p, x, y, x + 1, y + 17, "#96501e");
    oval(p, x + 1, y + 17, 3, 6, "#ffba30");
  }
  // Carved feather tips are layered from the far wing forward.
  for (let i = 0; i < 5; i++) {
    p.save();
    p.translate(228 - i * 3, -46 + i * 4);
    p.rotate(0.29 - i * 0.118);
    p.scale(1 - i * 0.072, 1);
    path(p, "M0 0Q-91 13-126-35Q-86-26-45-28Q-5-29 0 0Z", "#ffdb79", edge);
    path(p, "M-8-6Q-68-10-108-27", "", "#955423", 1.5);
    for (let j = 0; j < 5; j++)
      oval(p, -23 - j * 12, -16 - j, 8, 2.6, j % 2 ? "#fff3a1" : accent, 0.33);
    p.restore();
  }
  blossom(p, 216, -47, 15, accent);
}

function barge(p: Pen, t: number, accent: string) {
  const edge = "#653219";
  // A gilded plinth and open pavilion in front of the shaded brocade lining.
  path(p, "M-241-84H231L214-46H-256Z", "#553029", edge, 3);
  p.save();
  p.translate(-31, 0);
  beam(p, -131, -203, 262, 128, accent);
  beam(p, -131, -203, 262, 128, "#24091918");
  for (let i = -7; i <= 7; i++) {
    for (let j = 0; j < 5; j++) {
      const x = i * 16 + (j % 2) * 7,
        y = -188 + j * 19;
      oval(p, x, y, 1.8, 4, "#ffcd704f");
      bead(p, x, y + 4, 1.5, "#fcdd8399");
    }
  }
  path(
    p,
    "M-64-85V-136Q-64-157-43-155Q-32-170-19-162Q-2-183 19-162Q32-170 43-155Q64-157 64-136V-85Z",
    "#762024",
    "#fdd87a",
    5,
  );
  for (let i = -3; i <= 3; i++) {
    for (let j = 0; j < 3; j++) bead(p, i * 15, -142 + j * 16, 1.8, "#ffd981");
  }
  beam(p, -139, -99, 278, 22, "#e4a848");
  for (const s of [-1, 1]) {
    cushion(p, s * 90, -113, accent, s * 0.2);
    cushion(p, s * 58, -111, "#1c6661", s * 0.51);
    silk(p, s * 139, -s, accent, t);
    for (const x of [s * 149, s * 97]) {
      beam(p, x - 6, -212, 12, 143, brass);
      for (const y of [-188, -182, -104, -96, -88]) {
        oval(p, x, y, 9, 4, brass);
      }
      beam(p, x - 10, -89, 20, 20, brass);
    }
    lamp(p, s * 165, -206, 0.94, t);
  }
  path(
    p,
    "M-155-212H155V-155H145Q143-193 98-166Q78-168 68-184Q47-170 29-190Q10-183 0-199Q-10-183-29-190Q-47-170-68-184Q-78-168-98-166Q-143-193-145-155H-155Z",
    "#feca56",
    "#fff1a2",
    2,
  );
  for (const s of [-1, 1]) cupola(p, s * 118, -229, 0.53, accent);
  cupola(p, 0, -230, 1.08, accent);
  path(p, "M-175-242Q-143-229-88-235H88Q143-229 175-242L163-210H-163Z", accent, edge, 3);
  path(p, "M-175-242Q-143-229-88-235H88Q143-229 175-242M-164-210H164", "", "#efb648", 5);
  for (let i = -9; i <= 9; i++) {
    blossom(p, i * 17, -222, 7, "#ffda73");
    if (Math.abs(i) !== 6) {
      const d = 12 + 7 * Math.cos(i * 0.9);
      line(p, i * 17, -209, i * 17, -209 + d, "#cc8433");
      bead(p, i * 17, -209 + d, 2.6, "#fff3ad");
    }
  }
  p.restore();
  path(
    p,
    "M-292-125Q-180-65 31-73Q189-72 237-98Q254-37 221-8Q57 9-202-5Q-282-26-292-125Z",
    "#ce792b",
    edge,
    3,
  );
  path(p, "M-264-94Q-175-55 14-63L210-67L191-29Q-43-13-211-31Z", accent, edge, 2);
  path(p, "M-276-105Q-172-59 61-70M-232-39Q-189-7 186-21", "", "#fff4ae", 3);
  for (let i = -7; i < 7; i++) {
    const x = i * 27 - 8,
      y = -42 - (x - 30) ** 2 * 0.00018;
    oval(p, x, y, 11, 11, "#a76228");
    blossom(p, x, y, 9, "#ffda7c");
    bead(p, x + 13, y, 2.8, "#fffacd");
  }
  // The scroll at the stern echoes the carved feather shapes at the bow.
  path(
    p,
    "M-180-28Q-268-24-287-109C-311-175-239-181-237-137C-235-105-272-113-262-132Q-248-123-255-144C-297-156-234-59-183-54Z",
    brass,
    edge,
    2.5,
  );
  path(p, "M-257-119Q-232-131-257-153Q-290-168-285-121Q-279-76-201-42", "", "#fff0a0", 2);
  garland(p, -241, -95, 88, 33, t);
  swan(p, accent);
}

function palm(p: Pen, x: number, y: number, t: number) {
  p.save();
  p.translate(x, y);
  for (let i = 0; i < 7; i++) {
    p.save();
    p.rotate(-1.05 + i * 0.34 + 0.04 * Math.sin(2 * t + i + x));
    p.scale(0.82 + 0.2 * Math.sin(i * 4.6), 1);
    path(p, "M0 0Q-8-46 17-79Q28-33 0 0Z", "#28593a", "#213f2c");
    path(p, "M0 0Q7-45 17-79", "", "#c6bf62", 1);
    for (let j = 0; j < 5; j++) {
      const v = -20 - j * 9;
      line(p, j * 1.8 + 4, v, j * 1.8 + 12, v - 9, "#dfe09692");
    }
    p.restore();
  }
  path(p, "M-21-13H21L14 12H-15Z", "#e17f40", "#562e20");
  beam(p, -22, -15, 44, 5, "#ffb967");
  p.restore();
}

function houseboat(p: Pen, t: number, accent: string) {
  const edge = "#39231b";
  const teak = "#b66a2f";
  path(p, "M-294-128Q-267-65-145-71L250-74L283-101L206-40H-247Z", teak, edge, 3);
  beam(p, -215, -174, 405, 104, "#412b20");
  // A bank of shuttered windows, with a warm light in the cabin.
  for (let i = 0; i < 3; i++) {
    const x = -202 + i * 72;
    beam(p, x, -164, 68, 95, brass);
    beam(p, x + 3, -161, 62, 90, "#663a20");
    beam(p, x + 8, -152, 52, 53, "#ffdb7a");
    for (let j = 0; j < 4; j++) beam(p, x + 6, -151 + j * 5, 55, 3, "#753815");
    for (let j = 1; j < 4; j++) beam(p, x + 8 + 13 * j, -152, 2.5, 54, "#583222");
    beam(p, x + 6, -119, 55, 3, edge);
    beam(p, x + 5, -96, 57, 3, "#ce8a40");
    for (let j = 0; j < 8; j++) beam(p, x + 8 + j * 7, -91, 3, 19, "#8a5230");
  }
  // Open lounge at the prow, drawn through the tied cotton curtains.
  beam(p, 13, -174, 179, 106, "#503c2b");
  beam(p, 24, -110, 153, 41, accent);
  beam(p, 26, -99, 150, 16, "#ffedbc");
  for (const s of [-1, 1]) {
    cushion(p, 100 + s * 35, -113, accent, 0.28 * s);
    p.save();
    p.translate(100 + s * 82, -166);
    p.scale(-s, 1);
    path(p, "M0 0H45Q41 28 9 54L25 95H-2Z", "#fff5cc", "#633820");
    path(p, "M25 0Q21 33 7 54L14 95M6 0L5 55", "", "#a96b376e", 2);
    line(p, 0, 53, 13, 57, accent, 6);
    p.restore();
  }
  // The curved bamboo roof is a single sheaf with overlapping palm courses.
  p.save();
  const roof = path(
    p,
    "M-246-154Q-223-227-170-249Q-101-280-1-270Q123-262 180-217Q210-193 240-161Q170-149 20-153L-246-141Z",
    "#e6b359",
    edge,
    3,
  );
  if (roof) p.clip(roof);
  for (let j = 0; j < 16; j++) {
    const y = -275 + j * 9;
    line(p, -245, y, 237, y, "#6338168c", 1.5);
    line(p, -245, y + 1.7, 237, y + 1.7, "#fff3b553", 1.3);
    for (let i = 0; i < 51; i++) {
      const x = -252 + i * 10 + 5 * (j % 2);
      line(p, x, y + 1, x + (j % 2 ? 7 : -7), y + 8, (i + j) % 3 ? "#80461a67" : "#fff4bac4", 2.2);
    }
  }
  for (let j = -5; j <= 5; j++) {
    const x = -9 + j * 45;
    p.beginPath();
    p.moveTo(0.68 * x, -282);
    p.quadraticCurveTo(x, -217, x, -141);
    stroke(p, "#4c281a", 6);
    stroke(p, "#eac072", 2);
  }
  p.restore();
  path(p, "M-245-150Q-156-157 13-159Q158-159 239-166", "", edge, 9);
  path(p, "M-245-150Q-156-157 13-159Q158-159 239-166", "", "#ffb45c", 3);
  for (let j = 0; j < 4; j++) {
    const x = -221 + j * 112;
    p.beginPath();
    p.moveTo(x, -159);
    p.quadraticCurveTo(x + 56, -116, x + 112, -160);
    stroke(p, "#523323", 1.8);
    for (let i = 0; i <= 7; i++) {
      const f = i / 7;
      const u = x + 112 * f,
        v = -157 + 84 * f * (1 - f);
      bead(p, u, v, 6, "#ffc96335");
      bead(p, u, v, 2.5 + 0.5 * Math.sin(3 * t + j + i), "#fff9c6");
    }
  }
  for (const x of [-221, 6, 193]) {
    beam(p, x - 4, -160, 8, 96, brass);
  }
  lamp(p, 99, -157, 0.47, t);
  palm(p, 213, -85, t);
  palm(p, -221, -85, t + 0.6);
  for (let i = 0; i <= 24; i++) {
    const x = -236 + i * 20;
    beam(p, x - 2.5, -91, 5, 31, brass);
  }
  line(p, -238, -94, 242, -94, "#533422", 8);
  line(p, -238, -96, 242, -96, "#ffbe64", 2);
  path(
    p,
    "M-302-141Q-266-73-224-75L210-74Q266-78 299-119Q273-25 202-7Q4 5-213-6Q-283-21-302-141Z",
    "#583827",
    edge,
    3,
  );
  path(p, "M-290-110Q-248-54-207-60H205Q259-60 291-101", "", "#c8893c", 4);
  path(p, "M-275-82Q-216-49-161-50L211-51Q256-58 279-79", "", accent, 6);
  path(
    p,
    "M-261-52Q-239-31-191-26H191Q249-30 270-60M-248-34Q-188-10-94-14L185-15",
    "",
    "#d7974a65",
    2,
  );
  for (let i = -11; i <= 11; i++) {
    const x = i * 20;
    line(p, x - 3, -65, x + 1, -33, "#cf8c53", 1.3);
    line(p, x, -65, x + 4, -33, "#edbe7b", 1.2);
    line(p, x + 3, -65, x + 7, -33, "#eeb97d");
    line(p, x - 4, -56, x + 5, -57, "#603d1b", 2);
  }
  for (const x of [-172, 159]) {
    line(p, x, -94, x, -58, "#d9934d", 3);
    p.beginPath();
    p.arc(x, -46, 17, 0, Math.PI * 2);
    stroke(p, "#12161c", 12);
    stroke(p, "#52413a", 2);
    line(p, x - 5, -68, x + 2, -58, "#ffce75", 2);
    line(p, x, -69, x + 6, -60, "#ffce75", 2);
  }
  for (let i = 0; i < 3; i++) garland(p, -114 + i * 76, -91, 76, 24, t);
}

function vessel(p: Pen, kind: Kind, distance: number, t: number, accent: string) {
  p.save();
  p.lineJoin = "round";
  p.lineCap = "round";
  p.translate(0, 1.75 * Math.sin(2.22 * t));
  p.rotate(0.006 * Math.sin(t * 1.79));
  if (kind === "shikara") shikara(p, t, distance, accent);
  else if (kind === "barge") barge(p, t, accent);
  else houseboat(p, t, accent);
  p.restore();
}

// Reuse one transparent surface for every boat. Sampling narrow slices from
// the same painting keeps ripples aligned with the oar, lights and rigging.
function reflected(p: Pen, layer: HTMLCanvasElement, distance: number, t: number) {
  p.save();
  const alpha = p.globalAlpha;
  for (let i = 0; i < 38; i++) {
    const h = 1.2 + (i % 3) * 0.74;
    const y = i * 2.84;
    const x =
      (3 + i * 0.35) * Math.sin(i * 1.37 + t * 2.3) + 5 * Math.sin(i * 0.37 + distance * 0.023);
    p.globalAlpha = alpha * 0.37 * (1 - i / 38);
    p.drawImage(layer, 22, 370 - (i + 1) * 9, 568, 9, x - 284, y, 568, h);
  }
  p.restore();
}

function wake(p: Pen, distance: number, t: number) {
  oval(p, -8, 4, 263, 7, "#141e2247");
  for (let i = 0; i < 62; i++) {
    const f = ((((distance + i * 71.3) % 534) + 534) % 534) / 534;
    const x = 268 - 534 * f;
    const y = 3 + (i % 7) * 2 + f * f * (i % 6) * 5 + 2 * Math.sin(t * 3 + i);
    const w = 3 + (i % 5) * 2.6 + 4 * f;
    oval(p, x, y, w, 0.55 + (i % 3) * 0.22, i % 3 ? "#fff6dc93" : "#e2fcff63");
  }
  for (let i = 0; i < 10; i++) {
    const f = (t * 1.38 + i * 0.21) % 1;
    bead(
      p,
      244 - 35 * f + 4 * Math.sin(i),
      -15 * Math.sin(f * Math.PI) + 5,
      1.8 * (1 - f),
      "#fff8cfba",
    );
  }
}

export function flotilla(
  p: CanvasRenderingContext2D,
  kind: "shikara" | "barge" | "houseboat",
  distance: number,
  t: number,
  accent: string,
): void {
  p.save();
  if (!hullLayer && typeof document !== "undefined") {
    hullLayer = document.createElement("canvas");
    hullLayer.width = 612;
    hullLayer.height = 404;
  }
  const pen = hullLayer?.getContext("2d");
  if (hullLayer && pen) {
    pen.clearRect(0, 0, 612, 404);
    pen.save();
    pen.translate(306, 370);
    vessel(pen, kind, distance, t, accent);
    pen.restore();
    reflected(p, hullLayer, distance, t);
    p.drawImage(hullLayer, -306, -370);
  } else {
    vessel(p, kind, distance, t, accent);
  }
  wake(p, distance, t);
  p.restore();
}
