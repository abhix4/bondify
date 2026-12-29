"use client";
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
import TemplatePreview from "./template-preview";
import { buildScene } from "@/lib/editor-scene";
import { exampleFor } from "@/lib/example-biodata";
import { templates, templateNames } from "@/lib/templates";
import styles from "./editor-workspace.module.css";

export default function Templates({
  showSample,
  withSamplePhoto,
}: {
  showSample: boolean;
  withSamplePhoto: boolean;
}) {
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
    <div className={styles.templateGrid}>
      {ordered.map((temp) => {
        const sample = exampleFor(temp.name, withSamplePhoto);
        return (
          <div key={temp.name} className="relative min-w-0 text-left">
            <div
              className={`${styles.templateCard} relative flex aspect-[0.76] items-center justify-center overflow-hidden p-2 transition`}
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
                  className={`${styles.templateCheck} absolute top-2 right-2 flex size-5 items-center justify-center`}
                >
                  <Check size={11} />
                </span>
              )}
            </div>
            <div className="mt-1.5 flex items-center justify-center gap-1.5">
              {saved.includes(temp.name) && (
                <Heart size={13} aria-hidden="true" className="fill-primary text-primary" />
              )}
              <span
                className={`truncate text-sm ${temp.name === template.name ? "font-semibold text-neutral-900" : "text-neutral-700"}`}
              >
                {templateNames[temp.name]}
              </span>
            </div>
            <button
              type="button"
              aria-label={`Use ${templateNames[temp.name]} template`}
              aria-pressed={temp.name === template.name}
              aria-description={saved.includes(temp.name) ? "Saved design" : undefined}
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
