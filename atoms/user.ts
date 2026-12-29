import { atom } from "jotai";
import {
  buildScene,
  defaultCustomization,
  type SceneEdits,
  type Customization,
} from "@/lib/editor-scene";

type EditorHistory = { present: SceneEdits; past: SceneEdits[]; future: SceneEdits[] };
export const LayoutEditingAtom = atom(false);
export const SelectedLayerAtom = atom<string | null>(null);
export const EditorLayoutsAtom = atom<Record<string, EditorHistory>>({});

type custom = Customization;

type Template = {
  name: string;
};

type UserImages = {
  url: string[];
};

export const UserAtom = atom<BiodataForm>({
  personalDetails: [],
  familyDetails: [],
  contactDetails: [],
});

export const CustomAtom = atom<custom>(defaultCustomization);

export const TemplateAtom = atom<Template>({
  name: "heirloom",
});

export const UserImagesAtom = atom<UserImages>({
  url: [],
});

export const EditorSceneAtom = atom((get) => {
  const template = get(TemplateAtom).name;
  return buildScene(
    get(UserAtom),
    get(CustomAtom),
    template,
    get(UserImagesAtom).url,
    get(EditorLayoutsAtom)[template]?.present,
  );
});

export const EditLayoutAtom = atom(
  null,
  (
    get,
    set,
    action: { type: "change"; edits: SceneEdits } | { type: "undo" | "redo" | "reset" },
  ) => {
    const name = get(TemplateAtom).name;
    const layouts = get(EditorLayoutsAtom);
    const current = layouts[name] || { present: {}, past: [], future: [] };
    let next: EditorHistory;
    if (action.type === "undo") {
      if (!current.past.length) return;
      next = {
        present: current.past[current.past.length - 1],
        past: current.past.slice(0, -1),
        future: [current.present, ...current.future],
      };
    } else if (action.type === "redo") {
      if (!current.future.length) return;
      next = {
        present: current.future[0],
        past: [...current.past, current.present],
        future: current.future.slice(1),
      };
    } else {
      const present = action.type === "change" ? { ...current.present, ...action.edits } : {};
      if (JSON.stringify(present) === JSON.stringify(current.present)) return;
      next = { present, past: [...current.past.slice(-49), current.present], future: [] };
    }
    set(EditorLayoutsAtom, { ...layouts, [name]: next });
  },
);

// A layout can override content as well as position. Capture primitive values,
// since react-hook-form can mutate the previous row objects in place.
export function contentSnapshot(data: BiodataForm, photos: string[], settings: Customization) {
  const values = new Map<string, string>();
  for (const group of ["personalDetails", "familyDetails", "contactDetails"] as const) {
    data[group].forEach((field, index) => {
      const prefix = `${group}:${field.editorId ?? index}`;
      values.set(prefix + ":value", field.value);
      values.set(prefix + ":label", field.label);
    });
  }
  photos.forEach((src, index) => {
    values.set(`photograph:${index}`, src);
    values.set(index ? `additional-photo:${index - 1}` : "profile-photo", src);
  });
  values.set("top-image", settings.imageUrl);
  values.set("header", settings.headerText ?? "");
  values.set("footer", settings.footerText ?? "");
  return values;
}

export function reconcileLayouts(
  layouts: Record<string, EditorHistory>,
  previous: Map<string, string>,
  next: Map<string, string>,
) {
  const changed = new Set<string>();
  for (const [key, value] of previous) if (value !== next.get(key)) changed.add(key);
  for (const key of next.keys()) if (!previous.has(key)) changed.add(key);
  if (!changed.size) return layouts;

  // Clearing or replacing a field must apply to every template, including undo/redo.
  // Keep styling, geometry, unrelated fields and custom layers intact.
  const clearContent = (edits: SceneEdits) => {
    let result = edits;
    for (const [key, edit] of Object.entries(edits)) {
      if (!changed.has(key.endsWith(":footer") ? "footer" : key)) continue;
      if (edit.text === undefined && edit.src === undefined) continue;
      if (result === edits) result = { ...edits };
      const updated = { ...edit };
      delete updated.text;
      delete updated.src;
      if (Object.keys(updated).length) result[key] = updated;
      else delete result[key];
    }
    return result;
  };
  let updated = layouts;
  for (const [name, history] of Object.entries(layouts)) {
    const present = clearContent(history.present);
    const past = history.past.map(clearContent);
    const future = history.future.map(clearContent);
    if (
      present === history.present &&
      past.every((v, i) => v === history.past[i]) &&
      future.every((v, i) => v === history.future[i])
    )
      continue;
    if (updated === layouts) updated = { ...layouts };
    updated[name] = { present, past, future };
  }
  return updated;
}
