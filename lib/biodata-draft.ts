import { defaultCustomization, type Customization, type SceneEdits } from "@/lib/editor-scene";
import { templates } from "@/lib/templates";

export const DRAFT_KEY = "bondify:biodata-draft";
const sections = ["personalDetails", "familyDetails", "contactDetails"] as const;

export type Draft = {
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

export function parseDraft(raw: string): Draft | null {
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
  // Early layouts addressed fields by index. Give them stable IDs before
  // any moves so old manual edits stay attached to the same field.
  const parsed = draft as Draft;
  for (const key of sections) {
    parsed.data[key].forEach((row, index) => {
      if (!row.editorId) row.editorId = String(index);
    });
  }
  return parsed;
}

// Older drafts may have layout edits anchored to unfilled rows.
export function draftSettings(draft: Draft): Customization {
  return {
    ...defaultCustomization,
    // Keep hand-placed layers in the coordinate system in which they were made.
    originalLayouts: draft.customization.edition
      ? undefined
      : Object.keys(draft.layouts)
          .filter((name) => Object.keys(draft.layouts[name]).length)
          .join(","),

    emptyFields: "include",
    spacing: "regular",
    photoPlacement: undefined,
    ...draft.customization,
  };
}

export function hasDraftContent(draft: Draft) {
  const { photos, data, customization: settings, layouts } = draft;
  return Boolean(
    photos.length ||
    sections.some((key) => data[key].some((row) => row.value.trim())) ||
    settings.imageUrl ||
    settings.headerText ||
    settings.footerText ||
    Object.values(layouts).some((layout) => Object.keys(layout).length),
  );
}
