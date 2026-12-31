import VideoMaker from "@/components/videos/maker";
import { templates } from "@/lib/videos/invitation";

export const metadata = {
  title: "Invitation video maker | Bondify.art",
  robots: { index: false },
};

export default async function CreateVideo({
  searchParams,
}: {
  searchParams: Promise<{ template?: string; occasion?: string }>;
}) {
  const query = await searchParams;
  const template = templates.find((t) => t.id === query.template) ?? templates[0];
  const occasion = template.occasions.find((o) => o === query.occasion) ?? template.occasions[0];
  return <VideoMaker key={occasion + template.id} initialId={template.id} occasion={occasion} />;
}
