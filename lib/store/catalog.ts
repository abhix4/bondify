import { templates as biodata } from "../templates";
import { templates as videos, isStreet, artworkPath } from "../videos/invitation";
import { themes, themeList } from "../weddings/model";
import type { Product } from "./model";

// Only designs with their own protected artwork can be sold independently.
// Shared background paintings stay available to every film using them.
function product(key: string, name: string, group: string, assets: string[] = []) {
  return {
    key,
    name,
    group,
    price: 0,
    eligible: key.startsWith("website:") || (assets.length > 0 && key !== "biodata:pichwai"),
    assets,
  } satisfies Product & { assets: string[] };
}
const cardArt: Partial<Record<string, string>> = {
  "post-delivered": "letterbox",
  pranam: "pranamCouple",
  varmala: "varmalaCouple",
  "mangal-kalash": "kalashPot",
};
const exclusiveCovers = new Set([
  "tulsi-aangan",
  "kankotri",
  "haldi-noon",
  "agni-pheras",
  "gulabi-talab",
  "goa-scooter",
]);
export const catalog = [
  ...themeList.map((id) => product("website:" + id, themes[id].name, "Websites")),
  ...biodata.map((t) =>
    product("biodata:" + t.name, t.title, "Biodata", [(t.artwork || t.border)!]),
  ),
  ...videos.map((t) => {
    const assets: string[] = [];
    if (t.tradition) {
      const dir = "/videos/portraits/";
      assets.push(dir + "stage/pair-" + t.id + ".webp");
      if (t.id === "sikh")
        for (const i of [1, 2, 3]) assets.push(dir + "stage/milni" + i + ".webp");
      else for (const i of [0, 1, 2, 3]) assets.push(dir + t.id + i + ".webp");
    } else if (cardArt[t.id]) {
      assets.push("/videos/illustrated/videos/layers/" + cardArt[t.id] + ".webp");
    } else if (
      exclusiveCovers.has(t.id) ||
      t.style === "Illustrated" ||
      isStreet(t) ||
      t.art === "cake"
    ) {
      assets.push("/videos/illustrated/videos/" + (t.story ? "stories/" : "") + t.art + ".webp");
    }
    return product("video:" + t.id, t.name, t.tradition ? "Community videos" : "Videos", assets);
  }),
];
export function slot(item: (typeof catalog)[number]) {
  if (item.assets.length) return item.assets[0];
  const t = videos.find((t) => "video:" + t.id === item.key);
  if (!t) throw new Error("No artwork slot");
  return artworkPath(t);
}
export const products = new Map(catalog.map((t) => [t.key, t]));
export const originals = new Map(
  catalog.flatMap((t) => t.assets.map((path) => [path, t] as const)),
);
