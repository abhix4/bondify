import { svg, type Layer } from "./image-layers";

// Match artwork to the programme ID. A change in the gallery order or the
// translation of a label must never change the costumes or the setting.
type View =
  | "city"
  | "valley"
  | "forest"
  | "coast"
  | "grove"
  | "sarovar"
  | "lake"
  | "Night"
  | "Garden";
type Framing = "bells" | "roses" | "leaves" | "Arch" | "Toran" | "Lantern" | "sprays";
type Flower = "Pink" | "Gold" | "Lotus" | "hibiscus" | "jasmine" | "orchid" | "apricot";
type Type = "roman" | "fashion" | "script" | "serif";
function set(
  view: View,
  frame: Framing,
  left: Flower,
  right: Flower,
  ink: string,
  type: Type,
  travel: number,
) {
  return { view, frame, left, right, ink, type, travel };
}
const garnet = "#891733",
  indigo = "#19365e",
  teal = "#064d45",
  grape = "#62244a",
  rust = "#8b301c";
export const stages: Record<string, ReturnType<typeof set>> = {
  bengali: set("city", "leaves", "hibiscus", "Lotus", garnet, "roman", 18),
  sikh: set("sarovar", "roses", "Pink", "apricot", garnet, "script", -16),
  tamil: set("grove", "bells", "jasmine", "Pink", teal, "roman", 20),
  awadhi: set("Night", "Lantern", "Pink", "apricot", grape, "fashion", -17),
  goan: set("coast", "sprays", "hibiscus", "jasmine", indigo, "fashion", 19),
  telugu: set("Garden", "Toran", "Gold", "Pink", garnet, "roman", -12),
  marathi: set("Garden", "bells", "Gold", "jasmine", garnet, "script", 15),
  meitei: set("valley", "sprays", "Lotus", "orchid", grape, "serif", -18),
  gujarati: set("Night", "Toran", "Gold", "Pink", garnet, "roman", 18),
  malayali: set("grove", "sprays", "jasmine", "hibiscus", teal, "serif", -12),
  kashmiri: set("valley", "Lantern", "apricot", "Pink", rust, "fashion", 17),
  maithil: set("forest", "leaves", "Lotus", "hibiscus", garnet, "roman", -13),
  khasi: set("valley", "roses", "orchid", "jasmine", grape, "script", 17),
  rajasthani: set("lake", "Arch", "Pink", "Lotus", garnet, "roman", -20),
  assamese: set("city", "sprays", "orchid", "hibiscus", garnet, "fashion", 14),
  parsi: set("city", "roses", "jasmine", "apricot", teal, "fashion", -17),
  mappila: set("grove", "Lantern", "Pink", "jasmine", grape, "script", 12),
  delhi: set("Garden", "Arch", "Pink", "Gold", garnet, "roman", -16),
  santal: set("forest", "sprays", "hibiscus", "jasmine", rust, "serif", 21),
  kannada: set("grove", "Toran", "Gold", "Lotus", teal, "serif", -14),
  jain: set("lake", "roses", "apricot", "Lotus", grape, "fashion", 19),
  ladakhi: set("valley", "sprays", "orchid", "apricot", indigo, "roman", -12),
  syrian: set("coast", "roses", "jasmine", "Pink", teal, "script", 20),
  gond: set("forest", "leaves", "hibiscus", "Gold", rust, "roman", -17),
  odia: set("city", "bells", "hibiscus", "Gold", garnet, "serif", 14),
  bene: set("city", "roses", "Pink", "jasmine", indigo, "fashion", -12),
  kumaoni: set("valley", "Toran", "Gold", "hibiscus", rust, "roman", 17),
  kodava: set("forest", "bells", "jasmine", "hibiscus", teal, "serif", -20),
  sindhi: set("Night", "Arch", "Gold", "apricot", garnet, "fashion", 18),
  buddhist: set("Garden", "sprays", "orchid", "jasmine", indigo, "roman", -15),
  pandit: set("valley", "roses", "Pink", "apricot", garnet, "script", 16),
  kangra: set("valley", "leaves", "hibiscus", "Pink", indigo, "serif", -18),
};
export const usesDoors = (frame: Framing) =>
  frame === "Arch" || frame === "Lantern" || frame === "Toran";
export type ImageLayer = (url: string, x: number, y: number, w: number, h: number) => Layer;
export const portrait = (name: string) => "/videos/portraits/" + name + ".webp";
export function piece(name: string) {
  if (name === "lake") return "/videos/illustrated/videos/stories/popup-lake.webp";
  if (/^[A-Z]/.test(name)) return "/videos/illustrated/videos/layers/pop" + name + ".webp";
  return portrait("stage/" + name);
}
export function petal(id: string) {
  const { view, left } = stages[id];
  if (view === "forest") return "leaf";
  if (left === "Gold") return "marigold";
  if (left === "jasmine" || left === "orchid") return "blossom";
  return "rose";
}
export function coverAssets(id: string) {
  const { view, frame, left, right } = stages[id];
  const names = [view, "pair-" + id, left, right];
  if (frame !== "sprays") names.push(frame);
  if (view === "lake" || view === "Night") names.push("Terrace");
  if (id === "rajasthani") names.push("Mor");
  return [...names.map(piece), portrait(petal(id))];
}
export const group = (transform: string, children: Layer[], attrs: Layer["attrs"] = {}) =>
  svg("g", { transform, ...attrs }, children);
export const unit = (x: number) => Math.min(1, Math.max(0, x));
export function spring(age: number) {
  const t = Math.max(0, age);
  return 1 - Math.exp(-6.6 * t) * (Math.cos(11 * t) + 0.6 * Math.sin(11 * t));
}
export function hinge(age: number, x: number, y: number, direction: number, lean = 0) {
  const rest = 1 - spring(age);
  const tilt = 1.535 * rest;
  const w = 1 - 0.19 * rest;
  return `translate(${x} ${y}) rotate(${lean + direction * 5 * rest}) matrix(${w} 0 ${direction * 0.14 * Math.sin(tilt)} ${w * Math.cos(tilt)} 0 0) translate(${-x} ${-y})`;
}

// Mount all planes in a fixed order for the live SVG reconciler.
export function theatre(id: string, image: ImageLayer) {
  const design = stages[id];
  const { view, frame, travel, left, right } = design;
  const art = (name: string, x: number, y: number, w: number, h = w) =>
    image(piece(name), x - w / 2, y - h / 2, w, h);
  function backdrop(local: number, u: number) {
    const drift = travel * (2 * u - 1);
    const w = (view === "Night" ? 945 : 769) + 38 * u;
    const x = view === "Night" ? 276 + drift : 360 + drift;
    const y = view === "Night" ? 506 : 640;
    const sky = group(`translate(${x} ${y}) scale(${w / 720}) translate(-360 -640)`, [
      art(view, 360, 640, 720, 1280),
    ]);
    const set = [sky];
    if (view === "Night" || view === "lake") {
      set.push(art("Terrace", 360, 1162 + (1 - unit(local * 2.3)) ** 3 * 328, 927, 309));
    }
    return set;
  }
  function flower(
    name: Flower,
    x: number,
    y: number,
    w: number,
    angle: number,
    age: number,
    mirror = false,
  ) {
    const k = spring(age);
    const sway = 2.4 * Math.sin(age * 1.82 + x);
    return group(
      `translate(${x} ${y + 0.32 * w}) rotate(${angle + sway + 19 * (1 - k)}) scale(${mirror ? -k : k} ${k})`,
      [art(name, 0, -0.32 * w, w)],
      { opacity: unit(age * 12) },
    );
  }
  function border(local: number, cover: boolean) {
    const layers: Layer[] = [];
    const t = local;
    if (frame === "Arch") {
      // Let the narrow columns run past the edge of the stage.
      layers.push(
        group(`translate(360 ${-13 - 320 * (1 - unit(t * 2.2)) ** 3}) scale(1 1.21)`, [
          art("Arch", 0, 430, 860),
        ]),
      );
    } else if (frame === "Lantern") {
      for (const side of [-1, 1])
        for (const i of [0, 1]) {
          const age = t - 0.12 * i - (side === 1 ? 0.09 : 0);
          const w = i ? 54 : 103;
          const x = 360 + side * (i ? 209 : 307);
          const y = (i ? 17 : 148) - 340 * (1 - spring(age * 0.79));
          layers.push(
            group(`translate(${x} 0) rotate(${4 * Math.sin(2.3 * t + side * 2 + i)})`, [
              svg("path", { d: `M0 0V${y}`, stroke: "#af793a", "stroke-width": 2 }),
              art(frame, 0, y, w, w * 3.13),
            ]),
          );
        }
    } else if (frame === "sprays") {
      layers.push(
        flower(right, 29, -45, 196, 129, t),
        flower(left, 701, -49, 204, -140, t - 0.12, true),
      );
    } else {
      const h = frame === "Toran" ? 255 : 221;
      const y =
        (frame === "bells" ? 39 : frame === "roses" ? 55 : frame === "leaves" ? 65 : 90) -
        286 * (1 - spring(t * 0.85));
      layers.push(group(`rotate(${0.75 * Math.sin(2 * t)} 360 0)`, [art(frame, 360, y, 765, h)]));
    }
    if (cover && id === "rajasthani")
      layers.push(group(hinge(local - 0.82, 48, 1189, -1), [art("Mor", 39, 1050, 267, 298)]));
    const x = cover ? 41 : 15;
    layers.push(
      flower(left, x, 1203, cover ? 298 : 230, 8, t - 0.72),
      flower(right, 720 - x, 1206, cover ? 300 : 235, -12, t - 0.86, true),
      flower(right, 153, 1320, 226, 4, t - 1.12),
      flower(left, 579, 1324, 218, -12, t - 1.27, true),
    );
    if (cover) {
      // The cut-paper petals tumble in the margins, away from the names.
      for (let i = 0; i < 7; i++) {
        const a = (t * 0.237 + i / 7) % 1;
        const side = i % 2 ? 1 : -1;
        const x = 360 + side * (298 + 35 * Math.sin(a * 11 + i) - 64 * a * a);
        const y = 1340 * a - 45;
        const size = i % 2 ? 23 : 31;
        layers.push(
          group(
            `translate(${x} ${y}) rotate(${400 * a + 93 * i}) scale(1 ${0.73 + 0.26 * Math.sin(20 * a + i)})`,
            [image(portrait(petal(id)), -size / 2, -size / 2, size, size)],
          ),
        );
      }
    }
    return layers;
  }
  function pair(t: number, u: number) {
    const age = t - 0.48;
    const k = spring(age);
    const foot = id === "sikh" ? 1220 : 1193;
    const direction = Math.sign(travel);
    const x = 360 + direction * 9 * Math.sin(2.21 * age);
    const size = 598 + 19 * u;
    const angle = (id === "gujarati" || id === "santal" ? 2.3 : 0.94) * Math.sin(2.26 * age);
    const figure = art("pair-" + id, x, foot - size / 2, size);
    return [
      svg("ellipse", {
        cx: x,
        cy: foot - 16,
        rx: 184,
        ry: 17,
        fill: "url(#ground)",
        opacity: unit(k),
      }),
      group(hinge(age, x, foot, direction, angle), [figure], {
        filter: "url(#paper)",
        opacity: unit(age * 12),
      }),
    ];
  }
  // The card carries the original ceremony art on a gilded, scalloped edge.
  // All the local cues (rice, candle flames, steam) travel with the painting.
  function card(children: Layer[], t: number, y: number, direction: number) {
    const d = `M-20 1310 V${y + 119} Q43 ${y + 57} 111 ${y + 73} Q147 ${y + 19} 222 ${y + 36} Q300 ${y + 40} 360 ${y - 16} Q420 ${y + 40} 498 ${y + 36} Q573 ${y + 19} 609 ${y + 73} Q677 ${y + 57} 740 ${y + 119} V1310 Z`;
    const edge = svg("path", { d, fill: "none", stroke: "#fff4ce", "stroke-width": 19 });
    const foil = svg("path", { d, fill: "none", stroke: "#b97f36", "stroke-width": 24 });
    const age = t - 0.27;
    return group(
      hinge(age, 360, 1295, direction),
      [
        svg("defs", {}, [svg("clipPath", { id: "scallop" }, [svg("path", { d })])]),
        svg("path", {
          d,
          fill: "#a25a32",
          stroke: "#632e19",
          "stroke-width": 33,
          opacity: 0.22,
          transform: "translate(1 4)",
        }),
        foil,
        edge,
        svg("g", { "clip-path": "url(#scallop)" }, children),
        svg("path", { d, fill: "none", stroke: "#b67c30", "stroke-width": 3 }),
      ],
      { opacity: unit(age * 10) },
    );
  }
  function change(page: number, phase: number) {
    if (Math.abs(phase) >= 1) return [];
    if (usesDoors(frame)) {
      const f = unit(Math.abs(phase));
      const spread = 1 - f * f * (3 - 2 * f);
      const doors = [];
      for (const side of [-1, 1]) {
        const x = side === 1 ? 720 : 0;
        const panel = svg(
          "svg",
          {
            x: side === 1 ? -361 : 0,
            y: -640,
            width: 361,
            height: 1280,
            overflow: "hidden",
            viewBox: `${side === 1 ? 360 : 0} 0 360 1280`,
            preserveAspectRatio: "none",
          },
          [art("Doors", 360, 640, 722, 1284)],
        );
        doors.push(group(`translate(${x} 640) scale(${spread} ${1 + f * 0.33})`, [panel]));
      }
      return doors;
    }
    const pieces: Layer[] = [
      svg("rect", { x: -570, y: -773, width: 1140, height: 1546, fill: design.ink }),
    ];
    const name = page % 2 ? left : right;
    // A single embedded bitmap, across the entire floral wipe.
    pieces.push(svg("defs", {}, [svg("g", { id: "bloom" }, [art(name, 0, 0, 743)])]));
    const y = 640 - 2000 * phase;
    for (let j = -2; j <= 2; j++) {
      const dy = 385 * j;
      if (y + dy < -580 || y + dy > 1860) continue;
      for (const i of [-1, 0, 1])
        pieces.push(
          svg("use", {
            href: "#bloom",
            transform: `translate(${i * 405 + (j % 2) * 83} ${dy}) rotate(${(i + j) * 102 + 24 * phase})`,
          }),
        );
    }
    return [group(`translate(360 ${y}) rotate(${travel * 0.4})`, pieces)];
  }
  return { backdrop, pair, border, change, card };
}
