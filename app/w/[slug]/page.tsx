import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { publicInvitation } from "@/lib/weddings/server";
import InvitationPage from "@/components/weddings/invitation";

export const dynamic = "force-dynamic";
const load = cache(publicInvitation);
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  const title = data?.sharePreview
    ? data.first + " & " + data.second + " · Wedding invitation"
    : "Wedding invitation";
  const description = "You’re invited to celebrate our wedding.";
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://bondify.art";
  return {
    title,
    description,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
    openGraph: {
      title,
      description,
      type: "website",
      images: data?.sharePreview
        ? [{ url: new URL("/w/" + slug + "/card", origin), width: 1200, height: 630, alt: title }]
        : [],
    },
  };
}
export default async function Page({ params }: Props) {
  const invitation = await load((await params).slug);
  if (!invitation) notFound();
  return (
    <main>
      <InvitationPage data={invitation} slug={(await params).slug} open={false} />
    </main>
  );
}
