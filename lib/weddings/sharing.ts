import path from "node:path";
import sharp from "sharp";
import { themes, type Invitation } from "./model";

// Only the selected theme and the two display names are used. No family data,
// private photos, dates, locations or signed storage URLs enter a link preview.
const scripts = [
  [/\p{Script=Devanagari}/u, "Noto Serif Devanagari"],
  [/\p{Script=Bengali}/u, "Noto Serif Bengali"],
  [/\p{Script=Tamil}/u, "Noto Serif Tamil"],
  [/\p{Script=Telugu}/u, "Noto Serif Telugu"],
  [/\p{Script=Malayalam}/u, "Noto Serif Malayalam"],
  [/\p{Script=Gujarati}/u, "Noto Serif Gujarati"],
  [/\p{Script=Gurmukhi}/u, "Noto Serif Gurmukhi"],
  [/\p{Script=Arabic}/u, "Noto Naskh Arabic"],
] as const;
const root = path.join(process.cwd(), "public");
async function inscription(text: string, size: number, ink: string, y: number) {
  const font = scripts.find(([script]) => script.test(text))?.[1] || "Instrument Serif";
  const fontfile = path.join(
    root,
    "fonts/collection",
    font.toLowerCase().replaceAll(" ", "-") + ".woff2",
  );
  const value =
    text
      .replace(/[\x00-\x1f]/g, " ")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .trim() || "·";
  const { data, info } = await sharp({
    text: {
      text: '<span foreground="' + ink + '">' + value + "</span>",
      font: font + " " + size,
      fontfile,
      rgba: true,
      align: "center",
      width: 610,
      wrap: "word-char",
    },
  })
    .resize({ width: 600, height: 142, fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer({ resolveWithObject: true });
  return {
    input: data,
    left: 846 - Math.round(info.width / 2),
    top: y - Math.round(info.height / 2),
  };
}
export async function previewImage(
  invitation: Pick<Invitation, "theme" | "first" | "second" | "sharePreview">,
) {
  if (!invitation.sharePreview) return null;
  const { ink, paper, art } = themes[invitation.theme];
  const picture = await sharp(path.join(root, art))
    .resize(492, 630, { fit: art.endsWith(".svg") ? "contain" : "cover", background: paper })
    .flatten({ background: paper })
    .png()
    .toBuffer();
  const canvas = sharp({ create: { width: 1200, height: 630, channels: 3, background: paper } });
  return canvas
    .composite([
      { input: picture, top: 0, left: 0 },
      await inscription("W E D D I N G    I N V I T A T I O N", 24, ink, 86),
      await inscription(invitation.first, 95, ink, 226),
      await inscription("&", 54, ink, 330),
      await inscription(invitation.second, 95, ink, 438),
      await inscription("B o n d i f y . a r t", 24, ink, 554),
    ])
    .jpeg({ quality: 84 })
    .toBuffer();
}
