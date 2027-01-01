"use client";
import { Price } from "@/components/store/shop";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import {
  SelectedLayerAtom,
  TemplateAtom,
  CustomAtom,
  UserAtom,
  UserImagesAtom,
  EditorLayoutsAtom,
} from "@/atoms/user";
import { useSavedDesigns } from "@/hooks/use-saved-designs";
import { Check, Heart } from "lucide-react";
import type { CSSProperties } from "react";
import TemplatePreview from "./template-preview";
import { buildScene } from "@/lib/editor-scene";
import { exampleFor } from "@/lib/example-biodata";
import { templates, templateNames, headingInk } from "@/lib/templates";
import styles from "./editor-workspace.module.css";
import { useLocale } from "./locale-provider";

export default function Templates({
  showSample,
  withSamplePhoto,
}: {
  showSample: boolean;
  withSamplePhoto: boolean;
}) {
  const { t } = useLocale();
  const [template, setTemplate] = useAtom(TemplateAtom);
  const selectLayer = useSetAtom(SelectedLayerAtom);
  const data = useAtomValue(UserAtom);
  const settings = useAtomValue(CustomAtom);
  const photos = useAtomValue(UserImagesAtom).url;
  const layouts = useAtomValue(EditorLayoutsAtom);
  const { saved } = useSavedDesigns();
  const ordered = [...templates].sort(
    (a, b) => Number(saved.includes(b.name)) - Number(saved.includes(a.name)),
  );
  return (
    <div className={`ui-grid ${styles.templateGrid}`}>
      {ordered.map((temp) => {
        const sample = exampleFor(temp.name, withSamplePhoto);
        return (
          <div key={temp.name} className="relative min-w-0 text-left">
            <div
              className={styles.templateCard}
              style={
                { "--design-ink": headingInk(temp.name, settings.headerColor) } as CSSProperties
              }
            >
              <TemplatePreview
                page={
                  buildScene(
                    showSample ? sample.data : data,
                    settings,
                    temp.name,
                    showSample ? sample.photos : photos,
                    layouts[temp.name]?.present,
                  ).pages[0]
                }
              />
              {temp.name === template.name && (
                <span
                  className={`${styles.templateCheck} absolute top-2 right-2 flex size-6 items-center justify-center`}
                >
                  <Check size={15} />
                </span>
              )}
            </div>
            <div className="mt-1.5 flex items-center justify-center gap-1.5">
              {saved.includes(temp.name) && (
                <Heart size={13} aria-hidden="true" className="fill-primary text-primary" />
              )}
              <span className={styles.templateTitle}>
                {templateNames[temp.name]} <Price sku={"biodata:" + temp.name} />
              </span>
            </div>
            <button
              type="button"
              aria-label={t("template.use", { name: templateNames[temp.name] })}
              aria-pressed={temp.name === template.name}
              aria-description={saved.includes(temp.name) ? t("template.savedDesign") : undefined}
              onClick={() => {
                if (temp.name === template.name) return;
                setTemplate({ name: temp.name });
                selectLayer(null);
              }}
              className="absolute inset-0 h-full w-full"
            />
          </div>
        );
      })}
    </div>
  );
}
