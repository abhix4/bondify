import { svg, type Layer } from "./image-layers";
import type { Artwork, Scene } from "./render";
import { translate, type timeline } from "./invitation";
import { accentLayer, accents, sequences } from "./portrait-direction";

const props: Record<string, string[]> = {
  ...Object.fromEntries(Object.entries(sequences).map(([id, sequence]) => [id, accents(sequence)])),
  bengali: ["betel", "petals"],
  tamil: ["garden", "swing", "jasmine"],
  goan: ["branch", "petals"],
};
const asset = (name: string) => "/videos/portraits/" + name + ".webp";

export function portraitAssets(id: string) {
  if (!Object.hasOwn(props, id)) return [];
  return [0, 1, 2, 3].map((i) => asset(id + i)).concat(props[id].map(asset));
}

// Gallery cards need only the opening composition. Decode all ceremony
// assets before playback so the first frame of a new setting is ready.
export async function loadPortraitArtwork(id: string, posterOnly: boolean): Promise<Artwork> {
  const urls = portraitAssets(id);
  const selected = posterOnly
    ? urls.filter((url) => [asset(id + "0"), asset("betel"), asset("branch")].includes(url))
    : urls;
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

type ImageLayer = (url: string, x: number, y: number, w: number, h: number) => Layer;
type Timing = ReturnType<typeof timeline>;

export function portraitScenes(
  scene: Scene,
  timing: Timing,
  image: ImageLayer,
  ease: (n: number) => number,
) {
  const { template, details, photos = [] } = scene;
  const id = template.id;
  if (!Object.hasOwn(props, id)) return;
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
      sequence &&
      event.id === 0 &&
      details.occasion === "Wedding" &&
      event.event.trim().toLowerCase() === translate("Wedding", details.language).toLowerCase()
    ) {
      return programme.findIndex((item) => item.main) + 1;
    }
    return 0;
  }
  const layer = (name: string, x: number, y: number, w: number, h = w) =>
    image(asset(name), x, y, w, h);
  function paint(page: number, local: number) {
    const index = shot(page);
    const photo = photos[page - timing.photosStart];
    const duration = timing.secondsAt(page);
    const progress = ease(local / duration);
    const cover = index === 0;
    const swinging =
      id === "tamil" &&
      index === 1 &&
      !photo &&
      details.events[page - timing.eventsStart]?.setting !== "destination";
    const cut = sequence?.[index];
    if (cut && !photo) {
      const [, travel, cue] = cut;
      const closing = page === timing.closing;
      const scale =
        1 +
        (closing
          ? 0.065 * progress
          : (Math.abs(travel) * (travel > 0 ? progress : 1 - progress)) / 100);
      // Zoom about the subject, with lettering on a separate, steady plane.
      const painting = layer(id + index, 0, 0, 720, 1280);
      const foreground =
        cue && !closing && scene.art.portraits?.length !== 1 ? accentLayer(cue, local, layer) : [];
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
    if (photo) {
      // Use the actual uploaded portrait, with a narrow paper edge.
      art.push(
        svg("g", { transform: "rotate(-3 360 888)" }, [
          svg("rect", { x: 74, y: 546, width: 572, height: 686, fill: "#fffaf1" }),
          image(photo.src, 88, 560, 544, 658),
        ]),
      );
    } else if (swinging) {
      // A single damped pendulum. The seat and both occupants travel as one.
      const angle = 3.1 * Math.cos(local * 1.76) * Math.exp(-0.42 * local);
      art.push(
        svg("g", { transform: `rotate(${angle} 360 0)` }, [
          ...[109, 611].map((x) => layer("jasmine", x - 52, -8, 104, 269)),
          layer("swing", 22, 248, 676, 1014),
        ]),
      );
    } else if (id === "bengali" && page === 0) {
      const part = ease((local - 0.32) / 2.15);
      for (const side of [-1, 1]) {
        const x = 360 + side * (140 + 515 * part);
        art.push(
          svg(
            "g",
            {
              transform: `translate(${x} ${1310 + 165 * part}) rotate(${side * (39 * part - 10)})`,
            },
            [layer("betel", -425, -850, 850)],
          ),
        );
      }
    } else if (id === "goan" && (cover || index === 3)) {
      const move = ease(local / 2.6);
      art.push(
        svg("g", { transform: `translate(720 0) scale(-1 1) rotate(${-6 + 9 * move})` }, [
          layer("branch", -32, -32, 204),
        ]),
      );
    }
    if (!photo && ((id === "bengali" && index === 2) || (id === "goan" && index === 3))) {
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
  return (page: number, local: number) => {
    const index = shot(page);
    // Clear the topor on the Bengali cover, the chapel cross and the swing canopy.
    const cover = index === 0;
    const x = sequence?.[index][3] ?? (cover && id === "bengali" ? 351 : 360);
    let y = cover ? (id === "goan" ? -140 : id === "tamil" ? -44 : 6) : -68;
    let size = cover && id === "bengali" ? 0.72 : cover && id === "goan" ? 0.81 : 0.87;
    if (sequence) {
      const baseline = photos[page - timing.photosStart] ? 495 : sequence[index][0];
      // Reserve a little more room for the second line of long venues.
      size = Math.min(0.94, (baseline - 85) / (page === 0 ? 454 : 397));
      y = baseline - size * (page === 0 ? 666 : 638);
    }
    const lettering = `translate(${x} ${y}) scale(${size}) translate(-360 0)`;
    const current = paint(page, local);
    const blend = page ? ease(local / 0.84) : 1;
    const background =
      blend === 1
        ? current
        : [...paint(page - 1, timing.secondsAt(page - 1)), svg("g", { opacity: blend }, current)];
    return { background, lettering };
  };
}
