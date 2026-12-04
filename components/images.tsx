import { useAtom } from "jotai";
import { UserImagesAtom } from "@/atoms/user";
import ImageSection from "./image-selector";

export default function ImageLayout() {
  const [userImage, setUserImage] = useAtom(UserImagesAtom);

  return (
    <div className="space-y-3 p-4">
      <p className="text-xs leading-5 text-neutral-600">
        Add up to four photos. They appear on a separate page in your biodata.
      </p>
      <ImageSection
        images={userImage.url}
        onChange={(update) => setUserImage(({ url }) => ({ url: update(url) }))}
        maxImages={4}
      />
    </div>
  );
}
