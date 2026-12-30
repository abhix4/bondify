import { responseSchema } from "@/lib/weddings/model";
import { body, database, endpoint, Problem } from "@/lib/weddings/server";

export async function POST(request: Request) {
  return endpoint(async () => {
    const parsed = responseSchema.safeParse(await body(request, 8192));
    if (!parsed.success) throw new Problem("Check your name, party size and message.");
    const { slug, requestId, name, attending, guests, message } = parsed.data;
    const { data, error } = await database().rpc("wedding_reply", {
      site: slug,
      submission: requestId,
      guest_name: name,
      coming: attending,
      party: guests,
      note: message,
    });
    if (error) throw error;
    if (data === "closed") throw new Problem("This invitation is no longer taking replies.", 404);
    if (data === "limit") throw new Problem("Your party exceeds the limit for this invitation.");
    if (data !== "ok") throw new Problem("Please wait a minute before trying again.", 429);
    return { ok: true };
  });
}
