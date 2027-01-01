import { enabled, price, siteAccess } from "../store/access";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";
import {
  idSchema,
  slugSchema,
  guestView,
  photoLimit,
  photoPaths,
  replacePhotos,
  type Invitation,
  type Website,
  type Draft,
} from "./model";

const bucket = "wedding-photos";
export class Problem extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}
export function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key)
    throw new Problem("Publishing is unavailable. Your draft is still on this device.", 503);
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export async function endpoint(handler: () => Promise<unknown>) {
  try {
    return Response.json(await handler(), { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof Problem)
      return Response.json({ error: error.message }, { status: error.status });
    return Response.json(
      { error: "Unable to complete that request. Please try again." },
      { status: 503 },
    );
  }
}
export async function body(request: Request, limit = 4096000) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    throw new Problem("JSON required.", 415);
  if (Number(request.headers.get("content-length")) > limit)
    throw new Problem("Upload too large.", 413);
  return request.json().catch(() => {
    throw new Problem("Invalid request.");
  });
}

type Owner = { db: SupabaseClient; user: string; email?: string };
export async function owner(request: Request): Promise<Owner> {
  const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) throw new Problem("Please sign in.", 401);
  const db = database();
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user?.email_confirmed_at)
    throw new Problem("Verify your email to continue.", 401);
  return { db, user: data.user.id, email: data.user.email };
}

export const summary = enabled()
  ? "id,slug,title,published,revision,access_until"
  : "id,slug,title,published,revision";
export async function owned({ db, user }: Owner, id: string) {
  if (!idSchema.safeParse(id).success) throw new Problem("Invalid invitation.");
  const result = await db
    .from("weddings")
    .select("*")
    .eq("owner_id", user)
    .eq("id", id)
    .maybeSingle();
  if (result.error) throw result.error;
  if (!result.data) throw new Problem("Invitation not found for this account.", 404);
  return result.data as Website & { invitation: Invitation; free_theme?: string };
}

export async function publicInvitation(slug: string) {
  if (!slugSchema.safeParse(slug).success || !process.env.SUPABASE_SECRET_KEY) return null;
  const db = database();
  const { data, error } = await db
    .from("weddings")
    .select(enabled() ? "invitation,access_until" : "invitation")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle<{ invitation: Invitation; access_until?: string }>();
  if (error) throw error;
  if (!data || (data.access_until && Date.parse(data.access_until) <= Date.now())) return null;
  const invitation = guestView(data.invitation);
  const paths = photoPaths(invitation);
  if (!paths.length) return invitation;
  const signed = await db.storage.from(bucket).createSignedUrls(paths, 3600);
  if (signed.error || signed.data.some((file) => !file.signedUrl))
    throw new Error("Unavailable photos");
  return replacePhotos(
    invitation,
    signed.data.map((file) => file.signedUrl!),
  );
}

export async function editable(
  db: SupabaseClient,
  site: Website & { invitation: Invitation },
): Promise<Draft> {
  const { id, revision, slug, invitation } = site;
  const images = await Promise.all(
    photoPaths(invitation).map(async (path) => {
      const { data, error } = await db.storage.from(bucket).download(path);
      if (error) throw error;
      return "data:image/webp;base64," + Buffer.from(await data.arrayBuffer()).toString("base64");
    }),
  );
  return { id, revision, slug, invitation: replacePhotos(invitation, images) };
}

async function cleanPhoto(encoded: string) {
  const bytes = Buffer.from(encoded.split(",")[1], "base64");
  try {
    const image = sharp(bytes, { limitInputPixels: 4_000_000 });
    const { format } = await image.metadata();
    if (bytes.length > photoLimit || (format !== "webp" && format !== "jpeg")) throw new Error();
    const safe = await image
      .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    if (safe.length > photoLimit) throw new Error();
    return safe;
  } catch {
    throw new Problem("One of the photos is invalid or too large. Choose a smaller photo.");
  }
}

export async function removeImages(db: SupabaseClient, paths: string[]) {
  if (paths.length) {
    const result = await db.storage
      .from(bucket)
      .remove(paths)
      .catch(() => null);
    if (!result || result.error) console.error("Wedding photo cleanup failed", paths);
  }
}

export async function publish(context: Owner, draft: Draft) {
  const { db, user } = context;
  const { id, slug, invitation } = draft;
  const previous = draft.revision ? await owned(context, id) : null;
  const conflict = new Problem(
    "This invitation changed elsewhere. Reopen the latest version from My invitations.",
    409,
  );
  if (previous && (previous.revision !== draft.revision || previous.slug !== slug)) throw conflict;
  if (enabled() && previous?.free_theme !== invitation.theme) {
    const sku = "website:" + invitation.theme;
    if ((await price(db, sku)) > 0 && !(await siteAccess(db, user, id, sku)))
      throw new Problem("Please purchase this theme for this website.", 402);
  }
  const revision = crypto.randomUUID();
  const paths: string[] = [];
  try {
    for (const encoded of photoPaths(invitation)) {
      const path = user + "/" + id + "/" + revision + "/" + paths.length + ".webp";
      const upload = await db.storage
        .from(bucket)
        .upload(path, await cleanPhoto(encoded), { contentType: "image/webp" });
      if (upload.error) throw upload.error;
      paths.push(path);
    }
  } catch (error) {
    await removeImages(db, paths);
    throw error;
  }
  const payload = {
    revision,
    invitation: replacePhotos(invitation, paths),
    published: true,
    title: invitation.first + " & " + invitation.second,
  };
  const table = db.from("weddings");
  const change = previous
    ? table.update(payload).eq("id", id).eq("owner_id", user).eq("revision", previous.revision)
    : table.insert({ ...payload, id, slug, owner_id: user });
  const result = await change.select(summary).maybeSingle();
  if (result.error || !result.data) {
    // A network failure can hide a successful write. Never remove images from an uncertain commit.
    if (result.status > 0 && result.status < 500) await removeImages(db, paths);
    if (result.error?.code === "23505")
      throw new Problem(
        "This address or invitation already exists. Choose another address or check My invitations.",
        409,
      );
    throw result.error || conflict;
  }
  if (previous) await removeImages(db, photoPaths(previous.invitation));
  return result.data;
}
