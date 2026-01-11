import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { useAtom, useSetAtom } from "jotai";
import { UserImagesAtom } from "@/atoms/user";

import ImageSection from "./image-selector";
import InfoIcon from "./svg/info";

export default function ImageLayout() {
  const [userImage] = useAtom(UserImagesAtom);
  const setUserImage = useSetAtom(UserImagesAtom);

  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="item-1">
        <AccordionTrigger>
          <div> Images </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="">
            <ImageSection
              images={userImage.url}
              onChange={(newImages) => setUserImage({ ...userImage, url: newImages })}
              maxImages={4}
            />
            <p className="mt-2 inline-flex items-center justify-center gap-1 text-xs text-neutral-400">
              <InfoIcon /> aspect ratio is fixed
            </p>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
