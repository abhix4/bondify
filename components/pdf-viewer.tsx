"use client";

import { Document, Page, pdfjs } from "react-pdf";
import { useEffect, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { useAtom, useSetAtom } from "jotai";
import { CustomAtom, PdfBlobAtom, TemplateAtom, UserAtom, UserImagesAtom } from "@/atoms/user";

import BasicTemplate from "./templates/basic";
import GothTemplate from "./templates/goth-border";
import FloralTemplate from "./templates/floral/floral-border";
import FloralLilyTemplate from "./templates/floral/floral-lily";
import FloralLily2Template from "./templates/floral/floral-lily-2";
import BottomFlowerTemplate from "./templates/floral/bottom-flower";
import PetalsTemplate from "./templates/floral/petals";
import FlowersBorderTemplate from "./templates/floral/flowers-border";
import FlowersBorder2Template from "./templates/floral/flowers-border2";
import ChristmasTemplate from "./templates/floral/christmas";
import MinimalFlowerTemplate from "./templates/floral/minimal-flower";
import Border3Template from "./templates/floral/border3";

import { useIsMobile } from "@/hooks/use-mobile";

if (typeof window !== "undefined" && !pdfjs.GlobalWorkerOptions.workerSrc) {
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
}

export default function PdfPreview() {
  const [url, setUrl] = useState<string | null>(null);
  const [numPages, setNumPages] = useState(0);

  const [userData] = useAtom(UserAtom);
  const [customData] = useAtom(CustomAtom);
  const [template] = useAtom(TemplateAtom);
  const [userImage] = useAtom(UserImagesAtom);

  const setPdfBlob = useSetAtom(PdfBlobAtom);
  const isMobile = useIsMobile();

  const getTemplate = (name: string) => {
    switch (name) {
      case "basic":
        return <BasicTemplate userData={userData} customData={customData} userImages={userImage} />;

      case "goth-border":
        return <GothTemplate userData={userData} customData={customData} />;

      case "floral-border":
        return <FloralTemplate userData={userData} customData={customData} />;

      case "border3":
        return <Border3Template userData={userData} customData={customData} />;

      case "floral-lily":
        return <FloralLilyTemplate userData={userData} customData={customData} />;

      case "floral-lily-2":
        return <FloralLily2Template userData={userData} customData={customData} />;

      case "bottom-flower":
        return <BottomFlowerTemplate userData={userData} customData={customData} />;

      case "petals":
        return <PetalsTemplate userData={userData} customData={customData} />;

      case "flowers-border":
        return <FlowersBorderTemplate userData={userData} customData={customData} />;

      case "flowers-border2":
        return <FlowersBorder2Template userData={userData} customData={customData} />;

      case "christmas":
        return <ChristmasTemplate userData={userData} customData={customData} />;

      case "minimal-flower":
        return <MinimalFlowerTemplate userData={userData} customData={customData} />;

      default:
        return <BasicTemplate userData={userData} customData={customData} userImages={userImage} />;
    }
  };

  useEffect(() => {
    let objectUrl: string | undefined;

    const run = async () => {
      const blob = await pdf(getTemplate(template.name)).toBlob();
      setPdfBlob(blob);

      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    };

    run();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [userData, customData, template, userImage]);

  if (!url) return null;

  return (
    <div className="flex items-center justify-center p-2">
      <Document file={url} loading={null} onLoadSuccess={({ numPages }) => setNumPages(numPages)}>
        {Array.from({ length: numPages }, (_, index) => (
          <Page
            key={index}
            pageNumber={index + 1}
            width={isMobile ? 400 : 600}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            loading="please wait"
          />
        ))}
      </Document>
    </div>
  );
}
