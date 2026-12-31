import { svg, type Layer } from "./image-layers";
import type { Artwork, Scene } from "./render";
import { translate, type timeline } from "./invitation";
import { accentLayer, accents, sequences } from "./portrait-direction";
import {
  coverAssets,
  group,
  hinge,
  piece,
  portrait,
  stages,
  theatre,
  unit,
  usesDoors,
  type ImageLayer,
} from "./community-stage";

const sikhArt = [
  "/videos/illustrated/videos/traditions/sikh.webp",
  "/videos/illustrated/videos/traditions/sikh-detail.webp",
];
const props: Record<string, string[]> = {
  ...Object.fromEntries(Object.entries(sequences).map(([id, sequence]) => [id, accents(sequence)])),
  bengali: ["petals"],
  tamil: ["garden", "swing", "jasmine"],
  goan: ["branch", "petals"],
  sikh: [],
};

export function portraitAssets(id: string, posterOnly = false) {
  if (!Object.hasOwn(stages, id)) return [];
  const urls = coverAssets(id);
  if (id === "bengali") urls.push(portrait("betel"));
  if (posterOnly) return urls;
  if (usesDoors(stages[id].frame)) urls.push(piece("Doors"));
  if (id === "sikh") urls.push(...[1, 2, 3].map((n) => piece("milni" + n)), ...sikhArt);
  else urls.push(...[0, 1, 2, 3].map((n) => portrait(id + n)));
  return [...new Set([...urls, ...props[id].map(portrait)])];
}

// Only decode the opening layers while a poster is visible in the gallery.
export async function loadPortraitArtwork(id: string, posterOnly: boolean): Promise<Artwork> {
  const selected = portraitAssets(id, posterOnly);
  const images = await Promise.all(
    selected.map(async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    }),
  );
  return { cover: images[0], lake: images[0], detail: images[1], portraits: images };
}

type Timing = ReturnType<typeof timeline>;

export function portraitScenes(
  scene: Scene,
  timing: Timing,
  image: ImageLayer,
  ease: (n: number) => number,
) {
  const { template, details, photos = [] } = scene;
  const id = template.id;
  const stage = theatre(id, image);
  const sequence = sequences[id];
  const programme = template.tradition!.programme;
  // Follow the named ceremony when users reorder or delete events.
  function shot(page: number) {
    const event = details.events[page - timing.eventsStart];
    if (!event || event.setting === "original") return 0;
    if (event.setting === "destination") return 1;
    const index = programme.findIndex(
      (item) => item.event.toLowerCase() === event.event.trim().toLowerCase(),
    );
    if (index >= 0) return index + 1;
    // The blank editor starts with a generic Wedding slot, before the couple
    // adds their community programme or names a specific ceremony.
    if (
      event.id === 0 &&
      details.occasion === "Wedding" &&
      event.event.trim().toLowerCase() === translate("Wedding", details.language).toLowerCase()
    ) {
      return programme.findIndex((item) => item.main) + 1;
    }
    return 0;
  }
  const layer = (name: string, x: number, y: number, w: number, h = w) =>
    image(portrait(name), x, y, w, h);
  function paint(page: number, index: number, local: number, progress: number) {
    const cover = index === 0;
    const swinging =
      id === "tamil" &&
      index === 1 &&
      details.events[page - timing.eventsStart]?.setting !== "destination";
    const cut = sequence?.[index];
    if (cut) {
      const [, travel, cue] = cut;

      const scale = 1 + (Math.abs(travel) * (travel > 0 ? progress : 1 - progress)) / 100;
      // Zoom about the subject, with lettering on a separate, steady plane.
      const painting = layer(id + index, 0, 0, 720, 1280);
      const foreground = cue ? accentLayer(cue, local, layer) : [];
      // Keep the painting mounted as petals enter and leave the frame.
      return [
        svg("g", { transform: `translate(360 860) scale(${scale}) translate(-360 -860)` }, [
          painting,
          svg("g", {}, foreground),
        ]),
      ];
    }
    const scale = cover || swinging ? 1 : 1 + 0.034 * (index === 2 ? progress : 1 - progress);
    const art = [
      layer(
        swinging ? "garden" : id + index,
        360 * (1 - scale),
        755 * (1 - scale),
        720 * scale,
        1280 * scale,
      ),
    ];
    if (swinging) {
      // A single damped pendulum. The seat and both occupants travel as one.
      const angle = 3.1 * Math.cos(local * 1.76) * Math.exp(-0.42 * local);
      art.push(
        svg("g", { transform: `rotate(${angle} 360 0)` }, [
          ...[109, 611].map((x) => layer("jasmine", x - 52, -8, 104, 269)),
          layer("swing", 22, 248, 676, 1014),
        ]),
      );
    } else if (id === "goan" && (cover || index === 3)) {
      const move = ease(local / 2.6);
      art.push(
        svg("g", { transform: `translate(720 548) scale(-1 1) rotate(${-6 + 9 * move})` }, [
          layer("branch", -32, -32, 204),
        ]),
      );
    }
    if ((id === "bengali" && index === 2) || (id === "goan" && index === 3)) {
      for (const [x, delay] of [
        [83, 0],
        [596, 1.25],
        [32, 2.6],
      ]) {
        const fall = ease((local - delay) / 4.1);
        const drift = 42 * Math.sin(fall * 6);
        art.push(
          svg(
            "g",
            { transform: `translate(${x + drift} ${-105 + 1500 * fall}) rotate(${fall * 245})` },
            [layer("petals", -49, -49, 98)],
          ),
        );
      }
    }
    return art;
  }

  function print(url: string, local: number, landscape: boolean, direction: number) {
    const w = landscape ? 664 : 518;
    const h = landscape ? 395 : 615;
    const y = landscape ? 688 : 552;
    const x = (720 - w) / 2;
    return group(
      hinge(local - 0.3, 360, y + h, direction, 2.8 * direction),
      [
        svg("rect", {
          x: x - 14,
          y: y - 14,
          width: w + 28,
          height: h + 43,
          fill: "#fff6dc",
          stroke: "#b67c30",
          "stroke-width": 3,
        }),
        image(url, x, y, w, h),
      ],
      { filter: "url(#paper)", opacity: unit((local - 0.3) * 9) },
    );
  }

  return (page: number, local: number) => {
    const duration = timing.secondsAt(page);
    const progress = ease(local / duration);
    const background = stage.backdrop(local, progress);
    const photo = photos[page - timing.photosStart];
    const direction = page % 2 ? 1 : -1;
    const index = shot(page);
    const opening = page < timing.eventsStart;
    const event = details.events[page - timing.eventsStart];
    if (photo) {
      background.push(print(photo.src, local, false, direction));
    } else if (opening || (id === "sikh" && !event)) {
      background.push(...stage.pair(local, progress));
    } else if (id === "sikh") {
      const manual = event.setting === "original" || event.setting === "destination";
      if (manual || index === 0) background.push(print(sikhArt[index], local, false, direction));
      else background.push(print(piece("milni" + index), local, true, direction));
    } else {
      // Keep the painting's aspect ratio, and clear the inset edge with the
      // original safe area recorded for each individual illustration.
      const safe = sequence?.[index][0] ?? (index === 0 ? 408 : 530);
      const offset = Math.max(0, 531 - safe);
      background.push(
        stage.card(
          [group("translate(0 " + offset + ")", paint(page, index, local, progress))],
          local,
          521,
          direction,
        ),
      );
    }
    background.push(...stage.border(local, opening));
    if (id === "bengali" && page === 0) {
      const part = ease((local - 0.32) / 2.15);
      for (const side of [-1, 1]) {
        const x = 360 + side * (140 + 515 * part);
        background.push(
          svg(
            "g",
            {
              transform: `translate(${x} ${1310 + 165 * part}) rotate(${side * (39 * part - 10)})`,
            },
            [layer("betel", -425, -850, 850)],
          ),
        );
      }
    }
    const out = page !== timing.closing && duration - local < 0.52;
    const initial = page === 0 && usesDoors(stages[id].frame);
    const transition = out
      ? stage.change(page + 1, (local - duration) / 0.52)
      : page > 0 || initial
        ? stage.change(page, local / (initial ? 0.79 : 0.52))
        : [];
    return { background, transition };
  };
}
