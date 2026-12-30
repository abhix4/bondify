import { notFound } from "next/navigation";
import InvitationPage from "@/components/weddings/invitation";
import PreviewFrame, { PhoneInvitation } from "@/components/weddings/preview";
import { example, themeList } from "@/lib/weddings/model";
export const metadata = { title: "Wedding invitation preview | Bondify", robots: { index: false } };
export default async function Preview({
  params,
  searchParams,
}: {
  params: Promise<{ theme: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { theme } = await params;
  const key = themeList.find((item) => item === theme);
  if (!key) notFound();
  const data = example(key);
  const { view } = await searchParams;
  if (view === "personal") return <PhoneInvitation data={data} />;
  if (view === "invitation")
    return (
      <main>
        <InvitationPage data={data} open={false} />
      </main>
    );
  return <PreviewFrame data={data} compact={view === "phone"} />;
}
