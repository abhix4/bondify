import sharp from "sharp";
import { endpoint, owner, Problem } from "@/lib/weddings/server";
import { products, slot } from "@/lib/store/catalog";
import { admin, enabled, listing } from "@/lib/store/access";

export function POST(request: Request) {
  return endpoint(async () => {
    if (!enabled() || request.headers.get("x-bondify") !== "1")
      throw new Problem("Store unavailable.", 403);
    const { db, user } = await owner(request);
    if (!admin(user)) throw new Problem("Administrator access required.", 403);
    const key = new URL(request.url).searchParams.get("sku") || "";
    const product = products.get(key);
    if (!product || key.startsWith("website:"))
      throw new Problem("Select a video or biodata design.");
    const current = await listing(db, key);
    if (current.amount || current.edition)
      throw new Problem("Use a free design without a private edition.", 409);
    if (Number(request.headers.get("content-length")) > 2000000)
      throw new Problem("Select an image under 2 MB.");
    const bytes = Buffer.from(await request.arrayBuffer());
    if (bytes.length > 2000000) throw new Problem("Select an image under 2 MB.");
    const image = sharp(bytes, { limitInputPixels: 16000000, failOn: "error" });
    const meta = await image.metadata().catch(() => null);
    if (!meta || !["png", "webp", "jpeg"].includes(meta.format) || !meta.width || !meta.height)
      throw new Problem("Choose a valid WebP, PNG or JPEG.");
    const safe = await image.rotate().webp({ quality: 90 }).toBuffer();
    // Leave room in the serverless response for base64 and the other illustration layers.
    if (safe.length > 1200000) throw new Problem("Reduce the image size before uploading.");
    const edition = crypto.randomUUID();
    const bucket = db.storage.from("template-editions");
    const path = edition + ".webp";
    const { error } = await bucket.upload(path, safe, { contentType: "image/webp", upsert: false });
    if (error) throw new Problem("Private upload failed. Check Supabase Storage.", 503);
    const result = await db
      .from("store_prices")
      .update({ edition, changed_by: user })
      .eq("sku", key)
      .eq("amount", 0)
      .is("edition", null)
      .select("sku")
      .maybeSingle();
    if (result.error) throw result.error;
    if (!result.data) {
      await bucket.remove([path]);
      throw new Problem("Another admin changed this design. Reload before retrying.", 409);
    }
    return { ok: true, slot: slot(product) };
  });
}
