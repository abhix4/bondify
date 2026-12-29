import { publishSchema } from "@/lib/weddings/model";
import { endpoint, owner, Problem, publish, body, summary } from "@/lib/weddings/server";

export async function GET(request: Request) {
  return endpoint(async () => {
    const { db, user } = await owner(request);
    const result = await db
      .from("weddings")
      .select(summary)
      .eq("owner_id", user)
      .order("created_at", { ascending: false });
    if (result.error) throw result.error;
    return result.data;
  });
}

export async function POST(request: Request) {
  return endpoint(async () => {
    const context = await owner(request);
    const draft = publishSchema.safeParse(await body(request));
    if (!draft.success) throw new Problem("Check your invitation details and address.");
    return publish(context, draft.data);
  });
}
