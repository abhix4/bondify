"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { DialogPanel } from "@/components/ui/dialog-panel";
import { editorPath, gallerySample, type Occasion, type Template } from "@/lib/videos/invitation";
import { useArtwork } from "./thumbnail";
import Player from "./player";
import playerCss from "./maker.module.css";

function PreviewPlayer({ template, occasion }: { template: Template; occasion: Occasion }) {
  const { art, failed, retry } = useArtwork(template);
  const scene = useMemo(
    () => art && { art, template, details: gallerySample(template, occasion) },
    [template, occasion, art],
  );
  return scene ? (
    <Player scene={scene} autoPlay />
  ) : failed ? (
    <button className="app-button is-secondary" onClick={retry}>
      Retry preview
    </button>
  ) : (
    <LoaderCircle className="animate-spin" aria-label="Loading preview" />
  );
}
export default function Preview({
  template,
  occasion,
}: {
  template: Template;
  occasion: Occasion;
}) {
  return (
    <DialogPanel
      blurBackdrop={false}
      className={playerCss.preview}
      title={template.name}
      description={
        template.tradition ? (
          <>
            <strong>{template.tradition.label}</strong> · {template.tradition.note}
          </>
        ) : (
          occasion + " · " + (template.story?.concept ?? template.style)
        )
      }
      footer={
        <Link className="app-button" href={editorPath(template, occasion)}>
          Use this template <ArrowUpRight size={18} />
        </Link>
      }
    >
      <PreviewPlayer template={template} occasion={occasion} />
    </DialogPanel>
  );
}
