import { photoPaths } from "@/lib/weddings/model";
import { endpoint, editable, owner, owned, Problem, removeImages } from "@/lib/weddings/server";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  return endpoint(async () => {
    const context = await owner(request);
    const site = await owned(context, (await params).id);
    if (!new URL(request.url).searchParams.has("responses")) return editable(context.db, site);
    const responses = [];
    for (;;) {
      const result = await context.db
        .from("wedding_responses")
        .select("name,attending,guests,message")
        .eq("wedding_id", site.id)
        .order("created_at", { ascending: false })
        .order("request_id")
        .range(responses.length, responses.length + 499);
      if (result.error) throw result.error;
      responses.push(...result.data);
      if (result.data.length < 500) return responses;
    }
  });
}

async function change(request: Request, { params }: Context) {
  return endpoint(async () => {
    const context = await owner(request);
    const { db, user } = context;
    const site = await owned(context, (await params).id);
    const deleting = request.method === "DELETE";
    const table = db.from("weddings");
    const mutation = deleting ? table.delete() : table.update({ published: false });
    const result = await mutation
      .eq("owner_id", user)
      .eq("id", site.id)
      .eq("revision", site.revision)
      .select("id")
      .maybeSingle();
    if (result.error) throw result.error;
    if (!result.data) throw new Problem("Invitation has changed. Please reload.", 409);
    if (deleting) await removeImages(db, photoPaths(site.invitation));
    return { ok: true };
  });
}
export { change as PATCH, change as DELETE };
