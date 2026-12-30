export const PAGE_WIDTH = 595.28;
export const PAGE_HEIGHT = 841.89;

export function fontSettings(font = "Times-Italic") {
  if (font === "Eczar" || font === "DM Sans" || font === "auto")
    return { fontFamily: font === "auto" ? "DM Sans" : font, fontStyle: "normal" };
  return {
    fontFamily: font.startsWith("Courier")
      ? "Courier New"
      : font.startsWith("Helvetica")
        ? "Arial"
        : "Times New Roman",
    fontStyle: /Italic|Oblique/.test(font) ? "italic" : "normal",
  };
}
