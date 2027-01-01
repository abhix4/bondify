import { svg, serialize, type Layer } from "./image-layers";
import { portraitAssets, portraitScenes } from "./portrait-scenes";
import { timeline } from "./invitation";
import type { Scene } from "./render";
import { stages, unit } from "./community-stage";

const fonts = {
  roman: ["Invitation Roman", "collection/instrument-serif"],
  italic: ["Invitation Roman", "collection/instrument-serif-italic"],
  fashion: ["Bodoni Moda", "collection/bodoni-moda"],
  script: ["Alex Brush", "alex-brush"],
  serif: ["Cormorant Garamond", "cormorant-garamond"],
  modern: ["DM Sans", "dm-sans/DMSans-400"],
};
const ease = (n: number) => {
  const x = Math.max(0, Math.min(n, 1));
  return x * x * (3 - 2 * x);
};
const scripts = [
  [/[ऀ-ॿ]/, "serif-devanagari"],
  [/[ঀ-৿]/, "serif-bengali"],
  [/[਀-੿]/, "serif-gurmukhi"],
  [/[઀-૿]/, "serif-gujarati"],
  [/[஀-௿]/, "serif-tamil"],
  [/[ఀ-౿]/, "serif-telugu"],
  [/[ഀ-ൿ]/, "serif-malayalam"],
  [/[؀-ۿ]/, "naskh-arabic"],
] as const;

// The SVG is only a layout container for raster images and editable lettering.
// All positions are a function of the playhead, including reverse seeks.
export function imageLayers(scene: Scene, assets = new Map<string, string>(), css = "") {
  const { template, details: d, photos = [] } = scene;
  const timing = timeline(d, photos.length, template);
  const design = stages[template.id];
  const night = design.view === "Night";
  const gold = night ? "#ffdb99" : "#985016";
  const color = scene.ink;
  const defaultInk = template.ink;
  const light = (hex: string) =>
    parseInt(hex.slice(1, 3), 16) * 0.3 +
      parseInt(hex.slice(3, 5), 16) * 0.59 +
      parseInt(hex.slice(5), 16) * 0.11 >
    150;
  const ink =
    color && /^#[a-fA-F0-9]{6}$/.test(color) && light(color) === light(defaultInk)
      ? color
      : defaultInk;
  const font =
    scene.font === "Modern"
      ? "modern"
      : scene.font === "Classic"
        ? "serif"
        : scene.font === "Script"
          ? "script"
          : design.type;
  const main = d.events.find((e) => e.id === 0) ?? d.events[0];
  const src = (url: string) => assets.get(url) ?? url;
  const image = (url: string, x: number, y: number, w: number, h: number) =>
    svg("image", {
      href: src(url),
      x,
      y,
      width: w,
      height: h,
      preserveAspectRatio: "xMidYMid slice",
    });
  const directed = portraitScenes(scene, timing, image, ease);

  const defs = svg("defs", {}, [
    svg("style", {}, css),
    svg(
      "filter",
      {
        id: "paper",
        x: "-25%",
        y: "-25%",
        width: "150%",
        height: "150%",
        "color-interpolation-filters": "sRGB",
      },
      [
        svg("feDropShadow", {
          dx: 5,
          dy: 10,
          stdDeviation: 6,
          "flood-color": "#37120b",
          "flood-opacity": 0.43,
        }),
      ],
    ),
    svg("radialGradient", { id: "ground" }, [
      svg("stop", { offset: 0, "stop-color": "#451108", "stop-opacity": 0.55 }),
      svg("stop", { offset: 1, "stop-color": "#441206", "stop-opacity": 0 }),
    ]),
  ]);
  return (t: number) => {
    const page = timing.indexAt(t);
    const local = t - timing.startAt(page);
    const ending = page === timing.closing;
    const event = d.events[page - timing.eventsStart];

    const leave = ending ? 1 : ease((timing.secondsAt(page) - local) / 0.75);

    const letter: Layer[] = [];
    function line(
      value: string,
      y: number,
      size: number,
      delay: number,
      face: keyof typeof fonts = "serif",
      width = 490,
      spacing = 0,
      x = 360,
      fill = ink,
    ) {
      if (!value?.trim()) return;
      const text = value.trim();
      const a = ease((local - delay) / 0.57);
      const native = /[\u0600-\u0dff]/.test(text);
      const family = native ? "Wedding Scripts" : fonts[face][0];
      const cap = Array.from(text).reduce(
        (n, c) =>
          n + (/[il .,']/i.test(c) ? 0.29 : /[MW]/.test(c) ? 0.94 : /[A-Z]/.test(c) ? 0.72 : 0.5),
        0,
      );

      const tracking = native ? 0 : Math.min(spacing, width / (2.6 * text.length));
      const fit = Math.min(
        size,
        (width - tracking * text.length) /
          (native ? Math.max(1, Array.from(text).length * 0.68) : Math.max(1, cap)),
      );

      letter.push(
        svg(
          "text",
          {
            x,
            y: y + 31 * (1 - a),
            opacity: a,
            fill,
            "font-family": family + ",serif",
            "font-style": face === "italic" && !native ? "italic" : "normal",
            "font-size": Math.max(8, fit),
            "letter-spacing": tracking,
            "text-anchor": "middle",
          },
          text,
        ),
      );
    }

    function block(text: string, y: number, size: number, delay: number) {
      const words = text.trim().split(/\s+/);
      if (text.length < 30 || words.length < 2) return line(text, y, size, delay, "serif", 565);
      let cut = 1;
      while (cut < words.length - 1 && words.slice(0, cut).join(" ").length < text.length / 2 - 3)
        cut++;
      line(words.slice(0, cut).join(" "), y - size * 0.5, size, delay, "serif", 565);
      line(words.slice(cut).join(" "), y + size * 0.52, size, delay + 0.08, "serif", 565);
    }
    function rules(y: number, gap: number, width: number, delay: number) {
      const w = width * ease((local - delay) / 0.48);
      for (const side of [-1, 1]) {
        const x = 360 + side * gap;
        const tip = x + side * w;
        letter.push(
          svg("path", {
            d: "M" + x + " " + y + "H" + tip + " m0 -4 l4 4 -4 4 -4 -4Z",
            stroke: gold,
            fill: gold,
            "stroke-width": 1.5,
            opacity: unit(w / 6),
          }),
        );
      }
    }
    const narrow = design.frame === "Lantern" || design.frame === "Arch";
    const column = narrow ? 414 : 515;
    if (page === 0) {
      line(d.greeting.toUpperCase(), 187, 23, 0.16, "modern", 388, 3);
      line(d.first, 314, 148, 0.31, font, narrow ? 401 : 482, 0, narrow ? 351 : 329);
      line("&", 422, 95, 0.51, "script", 99, 0, d.second.length < 5 ? 180 : 133, gold);
      line(
        d.second,
        452,
        143,
        0.65,
        font === "roman" ? "italic" : font,
        d.second.length < 5 ? 348 : 437,
        0,
        d.second.length < 5 ? 409 : 424,
      );
      if (main?.date) {
        line(main.date.toUpperCase(), 539, 26, 0.92, "modern", 350, 2.5);
        rules(530, 182, 65, 1.04);
      }
    } else if (event) {
      line(
        event.event,
        268,
        108,
        0.22,
        scene.font === "Original" || !scene.font ? "script" : font,
        column,
      );
      line(event.date, 351, 51, 0.41, "roman", 523);
      if (event.time) {
        line(event.time, 408, 29, 0.58, "modern", 190, 1.4);
        rules(398, 110, 74, 0.76);
      }
      block(event.venue, 466, 35, 0.71);
    } else if (page < timing.eventsStart) {
      line(d.first, 247, 88, 0.21, font, column);
      block(d.firstFamily, 309, 35, 0.38);
      line(d.second, 435, 88, 0.56, font, 495);
      block(d.secondFamily, 506, 35, 0.74);
    } else {
      line([d.first, d.second].filter(Boolean).join(" & "), 278, 89, 0.22, font, column);
      if (ending) {
        block(d.message, 365, 41, 0.43);
        block(d.rsvp || main?.date || "", 461, 34, 0.67);
      }
    }
    const { background, transition } = directed(page, local);
    return [defs, ...background, svg("g", { opacity: leave }, letter), ...transition];
  };
}

// Only downloads need a stand-alone SVG document. Playback consumes the layers directly.
export function imageFilm(scene: Scene, assets?: Map<string, string>, css?: string) {
  const frame = imageLayers(scene, assets, css);
  return (t: number) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">${frame(t).map(serialize).join("")}</svg>`;
}

export async function embeddedFilm(scene: Scene, signal: AbortSignal) {
  const cache = new Map<string, string>();
  async function embed(url: string) {
    if (scene.originals?.[url]) {
      cache.set(url, scene.originals[url]);
      return scene.originals[url];
    }
    if (url.startsWith("data:")) return url;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error("Unable to load invitation artwork.");
    const blob = await res.blob();
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(blob);
    });
    cache.set(url, data);
    return data;
  }
  const urls = new Set(portraitAssets(scene.template.id));
  for (const photo of scene.photos ?? []) urls.add(photo.src);
  const faces = Object.values(fonts);
  for (const [range, file] of scripts)
    if (range.test(JSON.stringify(scene.details)))
      faces.push(["Wedding Scripts", "collection/noto-" + file]);
  const css = await Promise.all(
    faces.map(
      async ([face, file]) =>
        `@font-face{font-family:"${face}";font-style:${file.endsWith("-italic") ? "italic" : "normal"};src:url("${await embed("/fonts/" + file + ".woff2")}")}`,
    ),
  );
  await Promise.all([...urls].map((url) => url && embed(url)));
  return imageFilm(scene, cache, css.join(""));
}
