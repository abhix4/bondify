"use client";

import { Document, Page, pdfjs } from "react-pdf";
import { useEffect, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { useAtom, useSetAtom } from "jotai";
import { CustomAtom, PdfBlobAtom, TemplateAtom, UserAtom } from "@/atoms/user";
import BasicTemplate from "./templates/basic";
import GothTemplate from "./templates/goth-border";
import FloralTemplate from "./templates/floral/floral-border";
import FloralLilyTemplate from "./templates/floral/floral-lily";
import FloralLily2Template from "./templates/floral/floral-lily-2";
import BottomFlowerTemplate from "./templates/floral/bottom-flower";

if (typeof window !== "undefined" && !pdfjs.GlobalWorkerOptions.workerSrc) {
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
}

const PDF_VIEWER_PADDING = 18;

export default function PdfPreview() {
  const [url, setUrl] = useState<string | null>(null);
  const [userData] = useAtom(UserAtom);
  const setPdfBlob = useSetAtom(PdfBlobAtom);
  const [customData] = useAtom(CustomAtom);
  const [template] = useAtom(TemplateAtom);

  const getTemplate = (name: string) => {
    switch (name) {
      case "basic":
        return <BasicTemplate userData={userData} customData={customData} />;

      case "goth-border":
        return <GothTemplate userData={userData} customData={customData} />;

      case "floral-border":
        return <FloralTemplate userData={userData} customData={customData} />;

      case "floral-lily":
        return <FloralLilyTemplate userData={userData} customData={customData} />;

      case "floral-lily-2":
        return <FloralLily2Template userData={userData} customData={customData} />;

      case "bottom-flower":
        return <BottomFlowerTemplate userData={userData} customData={customData} />;

      default:
        return <BasicTemplate userData={userData} customData={customData} />;
    }
  };

  useEffect(() => {
    let objectUrl: string;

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
  }, [userData, template]);

  if (!url) return null;

  return (
    <div className="flex items-center justify-center p-2">
      <Document file={url}>
        <Page pageNumber={1} width={600} renderTextLayer={false} renderAnnotationLayer={false} />
      </Document>
    </div>
  );
}
