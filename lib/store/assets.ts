import type { SupabaseClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { originals } from "./catalog";

export async function source(path: string) {
  if (!originals.has(path)) throw new Error("Unknown artwork");
  return readFile(join(process.cwd(), "vault", path));
}
export async function privateImage(db: SupabaseClient, id: string) {
  const { data, error } = await db.storage.from("template-editions").download(id + ".webp");
  if (error || !data) throw error || new Error("Missing private image");
  return Buffer.from(await data.arrayBuffer());
}
export function mime(path: string) {
  return path.endsWith(".svg") ? "image/svg+xml" : "image/webp";
}
export async function delivery(paths: string[]) {
  return Object.fromEntries(
    await Promise.all(
      paths.map(async (path) => [
        path,
        "data:" + mime(path) + ";base64," + (await source(path)).toString("base64"),
      ]),
    ),
  );
}
export async function proof(bytes: Buffer) {
  const { data, info } = await sharp(bytes)
    .resize({ width: 420, height: 620, fit: "inside", withoutEnlargement: true })
    .ensureAlpha()
    .png()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const mark =
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
 <defs><pattern id="p" width="150" height="85" patternUnits="userSpaceOnUse" patternTransform="rotate(-27)">
 <text x="4" y="48" font-family="sans-serif" font-size="17" font-weight="bold" fill="white" fill-opacity=".76" stroke="#442330" stroke-width=".65">BONDIFY</text>
 </pattern></defs><rect width="100%" height="100%" fill="url(#p)"/></svg>`);
  // Keep the transparent parts of cutouts transparent.
  return sharp(data)
    .composite([{ input: mark, blend: "atop" }])
    .webp({ quality: 75 })
    .toBuffer();
}
