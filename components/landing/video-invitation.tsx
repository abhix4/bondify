"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { editorPath } from "@/lib/videos/invitation";
import { traditions } from "@/lib/videos/traditions";
import { useLocale } from "../locale-provider";
import Preview from "../videos/preview";
import Thumbnail from "../videos/thumbnail";
import fonts from "../weddings/scripts.module.css";
import Showcase from "./showcase";
import css from "./showcase.module.css";

const designs = traditions.map((template) => ({
  name: template.id,
  title: template.name,
  template,
}));

export default function VideoInvitation() {
  const { t } = useLocale();
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <div className={fonts.scripts}>
      <Showcase
        designs={designs}
        previewOpen={previewOpen}
        renderCard={({ title, template }) => (
          <div className={css.card}>
            <Dialog.Root onOpenChange={setPreviewOpen}>
              <Dialog.Trigger
                className={`${css.preview} ${css.film}`}
                aria-label={`${t("template.preview")} ${title}`}
              >
                <Thumbnail template={template} occasion="Wedding" />
                <span className={css.play}>
                  <Play size={19} fill="currentColor" />
                </span>
              </Dialog.Trigger>
              <Preview template={template} occasion="Wedding" />
            </Dialog.Root>
            <div className={css.caption}>
              <Link
                draggable={false}
                href={editorPath(template, "Wedding")}
                aria-label={`${t("home.createVideo")} ${title}`}
              >
                {title} <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
        )}
      />
      <Link href="/videos" className="app-button is-secondary">
        {t("home.browseAllDesigns")} <ArrowRight size={18} />
      </Link>
    </div>
  );
}
