import Site from "@/components/landing/site";
import Gallery from "@/components/videos/gallery";

export const metadata = {
  title: "Wedding video invitation templates | Bondify.art",
  description:
    "Create a save-the-date video or an invitation for your engagement, wedding, reception or wedding anniversary. Add events, photos and music, then download your video.",
  alternates: { canonical: "https://bondify.art/videos" },
};

export default function Videos() {
  return (
    <Site>
      <Gallery />
    </Site>
  );
}
