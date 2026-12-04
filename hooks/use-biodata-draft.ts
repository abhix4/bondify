import { useEffect, useState } from "react";
import { useStore } from "jotai";
import type { UseFormGetValues, UseFormReset, UseFormWatch } from "react-hook-form";
import {
  CustomAtom,
  EditorLayoutsAtom,
  TemplateAtom,
  UserAtom,
  UserImagesAtom,
} from "@/atoms/user";
import type { Customization, SceneEdits } from "@/lib/editor-scene";
import { templates } from "@/lib/templates";

const DRAFT_KEY = "bondify:biodata-draft";
const sections = ["personalDetails", "familyDetails", "contactDetails"] as const;

type Draft = {
  version: 1;
  data: BiodataForm;
  customization: Customization;
  template: string;
  photos: string[];
  layouts: Record<string, SceneEdits>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function parseDraft(raw: string): Draft | null {
  const draft: unknown = JSON.parse(raw);
  if (!isRecord(draft) || draft.version !== 1) return null;
  const { data, customization, template, photos, layouts } = draft;
  if (
    !isRecord(data) ||
    !sections.every((section) => {
      const rows = data[section];
      return (
        Array.isArray(rows) &&
        rows.every(
          (row) =>
            isRecord(row) &&
            typeof row.label === "string" &&
            typeof row.value === "string" &&
            (row.editorId === undefined || typeof row.editorId === "string"),
        )
      );
    }) ||
    !isRecord(customization) ||
    typeof customization.imageUrl !== "string" ||
    !Object.values(customization).every((value) => typeof value === "string") ||
    typeof template !== "string" ||
    !templates.some((item) => item.name === template) ||
    !Array.isArray(photos) ||
    !photos.every((photo) => typeof photo === "string") ||
    !isRecord(layouts) ||
    !Object.values(layouts).every(
      (layout) => isRecord(layout) && Object.values(layout).every(isRecord),
    )
  )
    return null;
  return draft as Draft;
}

export function useBiodataDraft(
  reset: UseFormReset<BiodataForm>,
  getValues: UseFormGetValues<BiodataForm>,
  watch: UseFormWatch<BiodataForm>,
) {
  const store = useStore();
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    let storage: Storage | undefined;
    try {
      storage = window.localStorage;
      const raw = storage.getItem(DRAFT_KEY);
      const draft = raw ? parseDraft(raw) : null;
      if (draft) {
        reset(draft.data);
        store.set(CustomAtom, { ...store.get(CustomAtom), ...draft.customization });
        store.set(TemplateAtom, { name: draft.template });
        store.set(UserImagesAtom, { url: draft.photos });
        store.set(
          EditorLayoutsAtom,
          Object.fromEntries(
            Object.entries(draft.layouts).map(([name, present]) => [
              name,
              { present, past: [], future: [] },
            ]),
          ),
        );
        setStatus("saved");
      } else if (raw) {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }

    store.set(UserAtom, getValues());
    let timer: number | undefined;
    let pending = false;

    const save = (report = true) => {
      window.clearTimeout(timer);
      if (!pending) return;
      try {
        if (!storage) throw new Error("Storage unavailable");
        const draft: Draft = {
          version: 1,
          data: getValues(),
          customization: store.get(CustomAtom),
          template: store.get(TemplateAtom).name,
          photos: store.get(UserImagesAtom).url,
          layouts: Object.fromEntries(
            Object.entries(store.get(EditorLayoutsAtom)).map(([name, history]) => [
              name,
              history.present,
            ]),
          ),
        };
        storage.setItem(DRAFT_KEY, JSON.stringify(draft));
        pending = false;
        if (report) setStatus("saved");
      } catch {
        if (report) setStatus("error");
      }
    };

    const schedule = () => {
      pending = true;
      setStatus("saving");
      window.clearTimeout(timer);
      timer = window.setTimeout(save, 300);
    };

    const formSubscription = watch(() => {
      store.set(UserAtom, getValues());
      schedule();
    });
    const subscriptions = [
      store.sub(CustomAtom, schedule),
      store.sub(TemplateAtom, schedule),
      store.sub(UserImagesAtom, schedule),
      store.sub(EditorLayoutsAtom, schedule),
    ];
    const onPageHide = () => save();
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      formSubscription.unsubscribe();
      subscriptions.forEach((unsubscribe) => unsubscribe());
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      save(false);
    };
  }, [getValues, reset, store, watch]);

  return status;
}
