import { atom } from "jotai";
import { buildScene, type SceneEdits, type Customization } from "@/lib/editor-scene";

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

export const CustomAtom = atom<custom>({
  imageUrl: "",
  headerText: "",
  footerText: "",
  font: "Times-Italic",
  headerSize: "18",
  sectionSize: "12",
  backgroundColor: "#FEFEFF",
  labelColor: "#000000",
  valueColor: "#000000",
  borderColor: "#FEFEFF",
  headerColor: "#000000",
});

export const TemplateAtom = atom<Template>({
  name: "basic",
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
