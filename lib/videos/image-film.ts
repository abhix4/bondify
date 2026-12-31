import { svg, serialize, type Layer } from "./image-layers";
import { portraitAssets, portraitScenes } from "./portrait-scenes";
import { timeline } from "./invitation";
import type { Scene } from "./render";

const root = "/videos/illustrated/videos/layers/";
const palace = root + "pavilion.webp";
const cast = root + "pavilion-cast.webp";
const fonts = {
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
  const { template, details: d, art, photos = [] } = scene;
  const timing = timeline(d, photos.length, template);
  const sikh = template.id === "sikh";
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
  const font = scene.font === "Modern" ? "modern" : scene.font === "Classic" ? "serif" : "script";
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
  const style = svg("style", {}, css);
  const base = directed
    ? []
    : [
        svg("defs", {}, [
          style,
          svg("radialGradient", { id: "edge" }, [
            svg("stop", { offset: 0.55, "stop-color": "white" }),
            svg("stop", { offset: 0.78, "stop-color": "white", "stop-opacity": 0.65 }),
            svg("stop", { offset: 1, "stop-color": "white", "stop-opacity": 0 }),
          ]),
          svg(
            "mask",
            { id: "portrait", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 720, height: 1280 },
            [svg("ellipse", { cx: 360, cy: 947, rx: 292, ry: 266, fill: "url(#edge)" })],
          ),
        ]),
        image(palace, 0, 0, 720, 1280),
      ];
  return (t: number) => {
    const page = timing.indexAt(t);
    const local = t - timing.startAt(page);
    const ending = page === timing.closing;
    const event = d.events[page - timing.eventsStart];
    const photo = photos[page - timing.photosStart];
    const leave = ending ? 1 : ease((timing.secondsAt(page) - local) / 0.75);
    const arrive = ease((local - 0.22) / 2.24);
    const letter: Layer[] = [];
    function line(
      value: string,
      y: number,
      size: number,
      delay: number,
      face: keyof typeof fonts = "serif",
      width = 490,
      spacing = 0,
    ) {
      if (!value?.trim()) return;
      const text = value.trim();
      const a = ease((local - delay) / 0.73);
      const native = /[\u0600-\u0dff]/.test(text);
      const family = native ? "Wedding Scripts" : fonts[face][0];
      const cap = Array.from(text).reduce(
        (n, c) =>
          n + (/[il .,']/i.test(c) ? 0.29 : /[MW]/.test(c) ? 0.94 : /[A-Z]/.test(c) ? 0.72 : 0.5),
        0,
      );
      const fit = Math.min(size, (width - spacing * text.length) / Math.max(1, cap));

      letter.push(
        svg(
          "text",
          {
            x: 360,
            y: y + 13 * (1 - a),
            opacity: a,
            fill: ink,
            "font-family": family + ",serif",
            "font-size": Math.max(8, fit),
            "letter-spacing": native ? 0 : spacing,
            "text-anchor": "middle",
          },
          text,
        ),
      );
    }
    function block(text: string, y: number, size: number, delay: number) {
      const words = text.trim().split(/\s+/);
      if (text.length < 27 || words.length < 2) return line(text, y, size, delay);
      let cut = 1;
      while (cut < words.length - 1 && words.slice(0, cut).join(" ").length < text.length / 2 - 3)
        cut++;
      line(words.slice(0, cut).join(" "), y - size * 0.49, size, delay);
      line(words.slice(cut).join(" "), y + size * 0.61, size, delay + 0.12);
    }
    if (page === 0) {
      line(d.greeting.toUpperCase(), 255, 29, 0.33, "serif", 420, 3);
      line(d.first, 384, 117, 0.55, font, 458);
      line("&", 461, 57, 0.81);
      line(d.second, 578, 117, 1.03, font, 476);
      line(main?.date.toUpperCase(), 666, 33, 1.35, "serif", 462, 2.8);
    } else if (event) {
      block(event.event, 346, 76, 0.28);
      line(event.date, 437, 54, 0.56);
      line(event.time, 507, 36, 0.79, "serif", 438, 2);
      block(event.venue, 598, 41, 1);
    } else if (page < timing.eventsStart) {
      line(d.first, 312, 91, 0.24, font);
      block(d.firstFamily, 391, 36, 0.48);
      line(d.second, 530, 91, 0.76, font);
      block(d.secondFamily, 612, 36, 0.98);
    } else {
      line([d.first, d.second].filter(Boolean).join(" & "), 355, 82, 0.34, font);
      if (ending) {
        block(d.message, 466, 42, 0.63);
        block(d.rsvp || main?.date || "", 583, 35, 0.94);
      }
    }
    if (directed) {
      const { background, lettering } = directed(page, local);
      return [style, ...background, svg("g", { transform: lettering, opacity: leave }, letter)];
    }
    const actors: Layer[] = [];
    // Sprite cells retain the native aspect ratio of the supplied artwork.
    function sprite(col: number, row: number, x: number, y: number, w: number, flip = false) {
      actors.push(
        svg("g", { transform: `translate(${x} ${y}) scale(${flip ? -1 : 1} 1)` }, [
          svg(
            "svg",
            {
              x: -w / 2,
              y: -w,
              width: w,
              height: w,
              overflow: "hidden",
              viewBox: `${627 * col} ${627 * row} 627 627`,
            },
            [svg("image", { href: src(cast), width: 1254, height: 1254 })],
          ),
        ]),
      );
    }
    const manual = event?.setting === "destination" || event?.setting === "original";
    const scenery: Layer[] = [];
    if (photo || !sikh || manual) {
      const painting = (index: number) => {
        const portrait = photos[index - timing.photosStart];
        if (portrait) return portrait.src;
        const key = timing.paintingAt(index);
        return (
          (key && art.inserts?.[key]) ||
          (timing.venueAt(index) === "destination" && art.detail) ||
          art.cover
        ).src;
      };
      // Keep the artwork inside the columns, clear of the date and carpet.
      const size = 596 + 12 * Math.sin(t * 0.42);
      const layer = (url: string) => image(url, 360 - size / 2, 947 - size / 2, size, size);
      const current = painting(page);
      const previous = page ? painting(page - 1) : current;
      const transition = previous !== current && local < 0.75;
      const reveal = page === 0 ? ease(local / 1.6) : 1;
      scenery.push(
        svg("g", { opacity: reveal, mask: "url(#portrait)" }, [
          ...(transition ? [layer(previous)] : []),
          svg("g", { opacity: transition ? ease(local / 0.75) : 1 }, [layer(current)]),
        ]),
      );
    }
    if (sikh && !manual && !photo) {
      if (event?.event.trim().toLowerCase() === "langar") {
        sprite(1, 1, 360, 1660 - 446 * arrive, 545);
      } else if (
        timing.venueAt(page) === "destination" ||
        (page > 0 && page < timing.eventsStart)
      ) {
        for (const side of [-1, 1])
          sprite(0, 1, 360 + side * (566 - 398 * arrive), 1190, 332, side === 1);
      } else {
        const scale = ending ? 1 + 0.1 * ease((local - 2.2) / 4) : 1;
        sprite(0, 0, 239 - 390 * (1 - arrive), 1154, 446 * scale);
        sprite(1, 0, 454 + 466 * (1 - ease((local - 0.51) / 2.23)), 1154, 443 * scale);
      }
    }
    return [
      ...base,
      ...scenery,
      svg("g", { opacity: leave * ease(local / 0.74) }, actors),
      svg("g", { opacity: leave }, letter),
    ];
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
  const { art, template } = scene;
  const urls = new Set(portraitAssets(template.id));
  if (!urls.size) {
    urls.add(palace);
    if (template.id === "sikh") urls.add(cast);
    if (
      template.id !== "sikh" ||
      scene.details.events.some(
        (event) => event.setting === "original" || event.setting === "destination",
      )
    ) {
      urls.add(art.cover.src);
      if (art.detail) urls.add(art.detail.src);
      for (const entry of Object.values(art.inserts ?? {})) urls.add(entry.src);
    }
  }
  for (const photo of scene.photos ?? []) urls.add(photo.src);
  const faces = Object.values(fonts);
  for (const [range, file] of scripts)
    if (range.test(JSON.stringify(scene.details)))
      faces.push(["Wedding Scripts", "collection/noto-" + file]);
  const css = await Promise.all(
    faces.map(
      async ([face, file]) =>
        `@font-face{font-family:"${face}";src:url("${await embed("/fonts/" + file + ".woff2")}")}`,
    ),
  );
  await Promise.all([...urls].map((url) => url && embed(url)));
  return imageFilm(scene, cache, css.join(""));
}
