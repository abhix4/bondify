import { notFound } from "next/navigation";
import { publicInvitation } from "@/lib/weddings/server";
import InvitationPage from "@/components/weddings/invitation";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Wedding invitation",
  description: "You’re invited to celebrate our wedding.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const invitation = await publicInvitation(slug);
  if (!invitation) notFound();
  return (
    <main>
      <InvitationPage data={invitation} slug={slug} open={false} />
    </main>
  );
}
