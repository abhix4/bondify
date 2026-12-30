import { useEffect, useState } from "react";
import { useStore } from "jotai";
import type { UseFormGetValues, UseFormReset, UseFormWatch } from "react-hook-form";
import {
  CustomAtom,
  contentSnapshot,
  reconcileLayouts,
  EditorLayoutsAtom,
  TemplateAtom,
  UserAtom,
  UserImagesAtom,
} from "@/atoms/user";
import { DRAFT_KEY, type Draft, draftSettings, parseDraft } from "@/lib/biodata-draft";

export function useBiodataDraft(
  reset: UseFormReset<BiodataForm>,
  getValues: UseFormGetValues<BiodataForm>,
  watch: UseFormWatch<BiodataForm>,
) {
  const store = useStore();
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "conflict" | "error">("idle");

  useEffect(() => {
    let storage: Storage | undefined;
    let lastSaved: string | null = null;
    try {
      storage = window.localStorage;
      const raw = storage.getItem(DRAFT_KEY);
      lastSaved = raw;
      const draft = raw ? parseDraft(raw) : null;
      if (draft) {
        reset(draft.data);
        store.set(CustomAtom, draftSettings(draft));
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
        // A second tab may have replaced or cleared this draft.
        if (storage.getItem(DRAFT_KEY) !== lastSaved) {
          if (report) setStatus("conflict");
          return;
        }
        const json = JSON.stringify(draft);
        storage.setItem(DRAFT_KEY, json);
        lastSaved = json;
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

    const snapshot = () =>
      contentSnapshot(getValues(), store.get(UserImagesAtom).url, store.get(CustomAtom));
    let previous = snapshot();
    const contentChanged = () => {
      const current = snapshot();
      const layouts = store.get(EditorLayoutsAtom);
      const updated = reconcileLayouts(layouts, previous, current);
      previous = current;
      if (layouts !== updated) store.set(EditorLayoutsAtom, updated);
      schedule();
    };
    const formSubscription = watch(() => {
      store.set(UserAtom, getValues());
      contentChanged();
    });
    const subscriptions = [
      store.sub(CustomAtom, contentChanged),
      store.sub(TemplateAtom, schedule),
      store.sub(UserImagesAtom, contentChanged),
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
