import { previewImage } from "@/lib/weddings/sharing";
import { publicInvitation } from "@/lib/weddings/server";
export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const data = await publicInvitation((await params).slug);
  const image = data && (await previewImage(data));
  return image
    ? new Response(new Uint8Array(image), {
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "private, no-store",
          "X-Robots-Tag": "noindex",
        },
      })
    : new Response(null, { status: 404 });
}
