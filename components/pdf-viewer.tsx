"use client";

import { Document, Page, pdfjs } from "react-pdf";
import { useEffect, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { useAtom, useSetAtom } from "jotai";
import MyDocument from "./document";
import { CustomAtom, PdfBlobAtom, UserAtom } from "@/atoms/user";

if (typeof window !== "undefined" && !pdfjs.GlobalWorkerOptions.workerSrc) {
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
}

const PDF_VIEWER_PADDING = 18;

export default function PdfPreview() {
  const [url, setUrl] = useState<string | null>(null);
  // const [pdfBlob, setPdfBlob] = useState<Blob | null>(null)
  const [userData] = useAtom(UserAtom);
  const setPdfBlob = useSetAtom(PdfBlobAtom)
  const [customData] = useAtom(CustomAtom)
  useEffect(() => {
    let objectUrl: string

  const run = async () => {
    const blob = await pdf(<MyDocument userData={userData} customData={customData} />).toBlob()
    setPdfBlob(blob)

    objectUrl = URL.createObjectURL(blob)
    setUrl(objectUrl)
  }

  run()

  return () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl)
  }
  }, [userData]);




  if (!url) return null;

  return (
    <div className="flex justify-center items-center p-2">
   

      <Document file={url}>
        <Page
          pageNumber={1}
          width={700}
          renderTextLayer={false}
          renderAnnotationLayer={false}
        />
      </Document>
    </div>
  );
}
