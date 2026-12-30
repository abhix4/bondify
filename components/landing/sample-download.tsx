"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { exampleScene } from "@/lib/example-biodata";
import { useLocale } from "../locale-provider";

export default function SampleDownload({
  template = "heirloom",
  withPhoto,
}: {
  template?: string;
  withPhoto?: boolean;
}) {
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className="app-button is-secondary"
      onClick={async () => {
        setBusy(true);
        try {
          const { downloadBiodata } = await import("@/lib/export-biodata");
          await downloadBiodata(
            exampleScene(template, withPhoto),
            `bondify-${template}-sample.pdf`,
          );
        } catch {
          toast.error(t("home.downloadSampleFailed"));
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Download size={16} />}
      {busy ? t("home.preparingPdf") : t("home.downloadSample")}
    </button>
  );
}
