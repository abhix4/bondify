import VideoInvitation from "@/components/landing/video-invitation";
import { Ribbon } from "@/components/landing/sunshine";
import Site from "@/components/landing/site";
import Collection from "@/components/landing/collection";
import Bento from "@/components/landing/bento";
import Start from "@/components/landing/start";
import Questions from "@/components/landing/questions";
import { themes, themeList } from "@/lib/weddings/model";

export const metadata = {
  alternates: { canonical: "https://bondify.art/" },
};

export default function Home() {
  return (
    <Site home>
      <Start />
      <Collection
        weddingDesigns={themeList.map((name) => ({
          name,
          title: themes[name].name,
        }))}
      />
      <VideoInvitation />
      <Ribbon />
      <Bento />
      <Questions />
    </Site>
  );
}
