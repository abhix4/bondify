import { database } from "@/lib/weddings/server";
import { originals, products } from "@/lib/store/catalog";
import { enabled, listing } from "@/lib/store/access";
import { mime, proof, source, privateImage } from "@/lib/store/assets";

export async function GET(_request: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const parts = (await ctx.params).path;
  const path = "/" + parts.join("/");
  const edition = parts.length === 2 && parts[0] === "edition";
  const item = edition ? products.get(parts[1]) : originals.get(path);
  if (!item) return new Response(null, { status: 404 });
  const db = enabled() ? database() : null;
  const entry = db ? await listing(db, item.key) : null;
  const marked = edition || !!entry?.amount;
  const custom = db && entry?.edition && (edition || (marked && path === item.assets[0]));
  if (edition && !custom) return new Response(null, { status: 404 });
  const bytes = custom ? await privateImage(db!, entry!.edition!) : await source(path);
  return new Response(new Uint8Array(marked ? await proof(bytes) : bytes), {
    headers: {
      "Content-Type": marked ? "image/webp" : mime(path),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
