// A 4 × 6 inch print at 300 pixels per inch. Keep the print independent of
// screen size, viewport, storage credentials and the guest's scroll position.
import { formatTime, themes, type Invitation, type Theme } from "./model";

const treatments = {
  phulkari: "palace",
  chandni: "night",
  palmgrove: "postcard",
  rajwada: "palace",
  gulmohar: "botanical",
  editorial: "editorial",
  shubh: "pavilion",
  kerala: "lagoon",
  kolkata: "alpana",
  mehfil: "inlay",
  bollywood: "poster",
  letter: "pressed",
  haldi: "marigold",
  himalayan: "window",
  mandap: "pavilion",
  lotus: "pond",
  storybook: "proof",
  saanjh: "sunset",
  gulab: "inlay",
  shikara: "postcard",
  filmy: "poster",
  noor: "editorial",
  mayil: "inlay",
  goa: "postcard",
  sangeet: "sketch",
  muhurtham: "palace",
  jaipur: "night",
  baraat: "sketch",
  pichwai: "inlay",
  pheras: "pavilion",
  udaipur: "lagoon",
  genda: "inlay",
  romance: "window",
} as const satisfies Record<Theme, string>;
const artOverrides: Partial<Record<Theme, string>> = {
  noor: "/weddings/photographs/sunlight.webp",
  romance: "/weddings/rings.webp",
  storybook: "/weddings/collection/story.webp",
};
function printArt(theme: Theme) {
  return artOverrides[theme] ?? themes[theme].art;
}

export async function makePrint(data: Invitation, face: string) {
  const { theme } = data,
    kind = treatments[theme];
  const { paper, ink } = themes[theme];
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1800;
  const pen = canvas.getContext("2d")!;
  const art = new Image();
  art.src = printArt(theme);
  const display = face || '"Wedding Scripts", "Instrument Serif", Georgia, serif';
  const roman = '"Wedding Scripts","Instrument Serif", Georgia, serif';
  const sans = '"Wedding Scripts","DM Sans",sans-serif';
  const date = data.looks?.date?.hidden ? "" : formatTime(data.ceremony.time, false, data.language);
  const place = data.looks?.city?.hidden ? "" : data.city;
  const sample = data.first + data.second;
  const indic = /[\u0600-\u0dff]/.test(sample);
  await Promise.all([
    art.decode(),
    document.fonts.load("90px " + display, sample),
    document.fonts.load("48px " + roman, date + place + "&"),
    document.fonts.load("30px " + sans, date + place),
  ]);
  function ground(color: string, x = 0, y = 0, w = 1200, h = 1800) {
    pen.fillStyle = color;
    pen.fillRect(x, y, w, h);
  }
  function rule(x: number, y: number, w: number, h: number, color = ink, size = 2) {
    pen.strokeStyle = color;
    pen.lineWidth = size;
    pen.strokeRect(x, y, w, h);
  }
  function line(x: number, y: number, r: number, color = ink, width = 2) {
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(r, y);
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.stroke();
  }
  function photograph(x: number, y: number, w: number, h: number, align = 0.5, fit = false) {
    const scale = (fit ? Math.min : Math.max)(w / art.naturalWidth, h / art.naturalHeight);
    const width = scale * art.naturalWidth,
      height = scale * art.naturalHeight;
    pen.save();
    pen.beginPath();
    pen.rect(x, y, w, h);
    pen.clip();
    pen.drawImage(art, x + (w - width) * 0.5, y + (h - height) * align, width, height);
    pen.restore();
  }
  function flower(x: number, y: number, r: number, color = ink) {
    pen.save();
    pen.strokeStyle = color;
    pen.lineWidth = 1.8;
    pen.translate(x, y);
    pen.scale(r / 47, r / 47);
    for (let i = 0; i < 12; i++) {
      pen.rotate(Math.PI / 6);
      pen.beginPath();
      pen.moveTo(0, 7);
      pen.bezierCurveTo(-30, 58, 30, 58, 0, 7);
      pen.stroke();
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(0, 46, 1.8, 0, Math.PI * 2);
      pen.fill();
    }
    pen.beginPath();
    pen.arc(0, 0, 5, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }
  function cord(y: number, w: number, color = ink) {
    line(600 - w, y, 542, color);
    line(658, y, 600 + w, color);
    flower(600, y, 36, color);
  }
  function setType(font: string, size: number) {
    pen.font = size + "px " + font;
  }
  function word(
    value: string,
    y: number,
    size: number,
    max: number,
    color = ink,
    font = roman,
    spacing = 0,
    x = 600,
  ) {
    pen.save();
    pen.textBaseline = "middle";
    pen.textAlign = "center";
    pen.direction = /[\u0600-\u08ff]/.test(value) ? "rtl" : "ltr";
    pen.letterSpacing = spacing + "px";
    pen.fillStyle = color;
    setType(font, size);
    const scale = Math.min(1, max / Math.max(1, pen.measureText(value).width));
    setType(font, Math.max(8, size * scale));
    pen.fillText(value, x, y, max);
    pen.restore();
  }
  // Split only at spaces where possible. On very long unspaced names
  // segment by grapheme, so vowel marks stay attached to their consonant.
  function name(text: string, cy: number, limit: number, pt: number, colour: string) {
    setType(display, pt);
    const width = pen.measureText(text).width;
    if (width < limit * 2 || pt < 68) {
      word(text, cy, pt, limit, colour, display);
      return;
    }
    const glyphs =
      typeof Intl.Segmenter === "function"
        ? [...new Intl.Segmenter().segment(text)].map((g) => g.segment)
        : Array.from(text);
    const spaces = glyphs.map((g, i) => (g === " " ? i : -1)).filter((i) => i > 0);
    const mid = glyphs.length / 2;
    const split = spaces.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0] || Math.ceil(mid);
    const height = pt * 0.54;
    word(glyphs.slice(0, split).join(""), cy - height * 0.62, height, limit, colour, display);
    word(glyphs.slice(split).join("").trim(), cy + height * 0.62, height, limit, colour, display);
  }
  function couple(cy: number, size: number, w = 920, colour = ink) {
    const pt = indic ? size * 0.77 : size;
    name(data.first, cy - size * 0.93, w, pt, colour);
    word("&", cy + 1, size * 0.52, 130, colour, roman);
    line(480, cy, 536, colour, 1.6);
    line(664, cy, 720, colour, 1.6);
    name(data.second, cy + size * 0.93, w, pt, colour);
  }
  function when(y: number, colour = ink, w = 880) {
    if (date) word(date, y, 66, w, colour);
    if (place) word(place.toLocaleUpperCase(), y + (date ? 82 : 0), 32, w, colour, sans, 3);
  }
  function arch(x: number, y: number, w: number, h: number) {
    pen.beginPath();
    pen.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    pen.lineTo(x + w, y + h);
    pen.lineTo(x, y + h);
    pen.closePath();
  }
  ground(paper);
  switch (kind) {
    case "inlay": {
      photograph(0, 0, 1200, 1800);
      if (theme === "mehfil") {
        couple(675, 138, 770);
        when(950, ink, 690);
        break;
      }
      if (theme === "pichwai") {
        const bud = new Image();
        bud.src = "/weddings/print/padma.svg";
        await bud.decode();
        pen.drawImage(bud, 425, 231, 350, 150);
      }
      const top = theme === "mayil" ? 680 : theme === "genda" ? 820 : 800;
      couple(top, 158, theme === "gulab" ? 804 : 902);
      cord(top + 310, 158);
      when(top + 444, ink, 800);
      break;
    }
    case "marigold": {
      photograph(0, 0, 1200, 1800);
      pen.fillStyle = paper;
      pen.beginPath();
      for (let i = 0; i < 480; i++) {
        const theta = (Math.PI * 2 * i) / 480,
          r = 1 + 0.033 * Math.cos(theta * 24);
        pen.lineTo(600 + 510 * r * Math.cos(theta), 862 + 566 * r * Math.sin(theta));
      }
      pen.closePath();
      pen.fill();
      pen.strokeStyle = "#e39e36";
      pen.lineWidth = 9;
      pen.stroke();
      flower(600, 488, 56, "#b64820");
      couple(804, 166, 835);
      when(1185, ink, 835);
      break;
    }
    case "editorial": {
      photograph(62, 72, 1076, 963, 0.49);
      line(62, 1091, 1138);
      line(62, 1740, 1138);
      word(data.first, 1230, 165, 936, ink, display, 0, 539);
      word("&", 1326, 102, 140, theme === "editorial" ? "#963825" : "#d8bf99", roman, 0, 152);
      word(data.second, 1428, 165, 936, ink, display, 0, 664);
      when(1575);
      break;
    }
    case "poster": {
      rule(29, 29, 1142, 1742, ink, 20);
      for (let i = 0; i < 27; i++) {
        ground(ink, 65, 78 + i * 62, 22, 30);
        ground(ink, 1113, 78 + i * 62, 22, 30);
      }
      pen.save();
      pen.translate(600, 378);
      pen.rotate(-0.065);
      pen.translate(-600, -378);
      couple(360, 144, 905);
      pen.restore();
      photograph(131, 645, 938, 808, theme === "bollywood" ? 0.92 : 0.5);
      rule(131, 645, 938, 808, ink, 5);
      when(1562);
      break;
    }
    case "palace":
    case "lagoon":
    case "night":
    case "pond": {
      const night = kind === "night";
      if (kind === "palace") {
        ground(ink);
        pen.fillStyle = paper;
        pen.beginPath();
        pen.moveTo(55, 1800);
        pen.lineTo(55, 342);
        pen.quadraticCurveTo(55, 216, 190, 207);
        pen.quadraticCurveTo(179, 110, 344, 124);
        pen.quadraticCurveTo(538, 129, 600, 46);
        pen.quadraticCurveTo(662, 129, 856, 124);
        pen.quadraticCurveTo(1021, 110, 1010, 207);
        pen.quadraticCurveTo(1145, 216, 1145, 342);
        pen.lineTo(1145, 1800);
        pen.closePath();
        pen.fill();
        pen.strokeStyle = "#dca977";
        pen.lineWidth = 10;
        pen.stroke();
      }
      const offset = kind === "palace" ? 55 : 0;
      photograph(offset, 972, 1200 - 2 * offset, 828, 0.83);
      const wash = pen.createLinearGradient(0, 970, 0, night ? 1250 : 1110);
      wash.addColorStop(0, paper);
      wash.addColorStop(1, paper + "00");
      pen.fillStyle = wash;
      pen.fillRect(offset, 960, 1200 - offset * 2, 312);
      if (kind !== "palace") rule(36, 36, 1128, 1728, night ? "#dfbf80" : ink, 3);
      if (night) {
        for (let i = 0; i < 34; i++) {
          const x = 68 + ((i * 173) % 1050);
          if (x < 220 || x > 980) flower(x, 99 + ((i * 317) % 925), i % 4 === 1 ? 19 : 9);
        }
      }
      cord(222, 208);
      couple(537, 150);
      when(828);
      break;
    }
    case "botanical":
    case "pressed": {
      photograph(0, 0, 1200, 665, kind === "pressed" ? 0.39 : 0.08);
      if (kind === "botanical") {
        const fade = pen.createLinearGradient(0, 416, 0, 666);
        fade.addColorStop(0, paper + "00");
        fade.addColorStop(1, paper);
        pen.fillStyle = fade;
        pen.fillRect(0, 416, 1200, 255);
      } else {
        ground(paper, 0, 642, 1200, 1160);
        pen.setLineDash([7, 10]);
        line(64, 696, 1136, ink, 2);
        pen.setLineDash([]);
      }
      rule(43, 43, 1114, 1714, "#b08a52", 2);
      couple(1018, 172);
      cord(1352, 228);
      when(1480);
      break;
    }
    case "window":
    case "sunset": {
      if (kind === "sunset") ground("#401f29");
      const colour = kind === "sunset" ? "#ffe4bf" : ink;
      pen.save();
      if (kind === "sunset") {
        pen.beginPath();
        pen.arc(600, 514, 422, 0, Math.PI * 2);
      } else arch(169, 75, 862, 894);
      pen.clip();
      photograph(158, 64, 884, 922, kind === "sunset" ? 0.56 : 0.44);
      pen.restore();
      if (kind === "sunset") {
        pen.save();
        pen.translate(600, 514);
        for (let i = 0; i < 120; i++) {
          pen.rotate(Math.PI / 60);
          line(436, 0, i % 10 ? 448 : 475, colour, i % 10 ? 1.6 : 4);
        }
        pen.restore();
      } else {
        arch(148, 54, 904, 934);
        pen.strokeStyle = ink;
        pen.lineWidth = 2;
        pen.stroke();
      }
      if (theme === "romance") {
        const sprig = new Image();
        sprig.src = "/weddings/heirloom/sweetpea.svg";
        await sprig.decode();
        pen.save();
        pen.translate(730, 790);
        pen.rotate(-0.24);
        pen.drawImage(sprig, 0, 0, 308, 385);
        pen.restore();
      }
      couple(1267, 141, 1000, colour);
      when(1565, colour);
      break;
    }
    case "postcard":
    case "proof": {
      rule(36, 36, 1128, 1728);
      for (let i = 0; i < 24; i++) {
        const x = 46 + 46 * i;
        ground(i % 2 ? ink : "#cd6a46", x, 57, 31, 12);
        ground(i % 2 ? ink : "#cd6a46", x, 1730, 31, 12);
      }
      couple(429, 171, 975);
      photograph(95, 776, 1010, 650);
      rule(95, 776, 1010, 650);
      when(1524);
      break;
    }
    case "pavilion":
    case "sketch":
    case "alpana": {
      const sketch = kind === "sketch";
      const saffron = theme === "pheras" ? "#be622d" : ink;
      rule(56, 56, 1088, 1688, ink, sketch ? 4 : 2);
      if (!sketch) rule(72, 72, 1056, 1656);
      if (kind === "alpana") {
        const rosette = new Image();
        rosette.src = "/weddings/collection/alpana.svg";
        await rosette.decode();
        pen.drawImage(rosette, 130, 173, 940, 174);
        for (let i = 0; i < 9; i++) flower(177 + 106 * i, 1516, i % 2 ? 32 : 45);
        couple(747, 183);
        when(1192);
      } else {
        pen.save();
        pen.globalCompositeOperation = "multiply";
        photograph(113, 114, 974, 642, 0.5, true);
        if (theme === "pheras") {
          for (const side of [-1, 1]) {
            for (let n = 0; n < 9; n++) {
              const t = n / 8;
              flower(
                600 + side * (410 - 372 * t),
                244 + 64 * Math.sin(Math.PI * t),
                n % 2 === 0 ? 23 : 15,
                saffron,
              );
            }
          }
        }
        if (theme === "mandap") {
          for (const left of [287, 874]) {
            for (let n = 0; n < 3; n++) {
              const x = left + n * 20,
                y = n === 1 ? 544 : 478;
              pen.strokeStyle = "#b5722c";
              pen.beginPath();
              pen.moveTo(x, 324);
              pen.lineTo(x, y);
              pen.stroke();
              flower(x, y, 13, "#b5722c");
            }
          }
        }
        pen.restore();
        couple(1070, 158, 916);
        cord(1371, 237);
        when(1497);
      }
      break;
    }
  }
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Print unavailable"))),
      "image/jpeg",
      0.95,
    ),
  );
}
