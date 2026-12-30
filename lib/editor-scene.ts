import { headingInk, templates } from "./templates";

import { PAGE_WIDTH, PAGE_HEIGHT, fontSettings } from "./page-metrics";
import { stationeryPages } from "./stationery";
import type { Frame } from "./templates";
export { PAGE_WIDTH, PAGE_HEIGHT, fontSettings };

export type SceneNode = {
  id: string;
  kind: "text" | "image" | "rect";
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  src?: string;
  fontFamily?: string;
  fontStyle?: string;
  fontSize?: number;
  letterSpacing?: number;
  frame?: Frame;
  printedText?: string;
  tintPaper?: boolean;
  fill?: string;
  stroke?: string;
  align?: "left" | "center" | "right";
  opacity?: number;
  strokeWidth?: number;
  order?: number;
  hidden?: boolean;
  locked?: boolean;
  fit?: "contain" | "cover" | "stretch";
  photoPosition?: number;
};
export type ScenePage = { id: string; nodes: SceneNode[] };
export type Scene = { pages: ScenePage[] };
export type NodeEdit = Partial<Omit<SceneNode, "id" | "kind" | "locked">> & {
  addition?: { pageId: string; node: SceneNode };
};
export type SceneEdits = Record<string, NodeEdit>;
export type Customization = {
  edition?: "stationery";
  originalLayouts?: string;
  photoPlacement?: "profile" | "separate";
  photoPosition?: string;
  emptyFields?: "include" | "omit";
  spacing?: "regular" | "auto";
  imageUrl: string;
  headerText?: string;
  footerText?: string;
  font?: string;
  headerSize?: string;
  sectionSize?: string;
  backgroundColor?: string;
  labelColor?: string;
  valueColor?: string;
  borderColor?: string;
  headerColor?: string;
};

export const defaultCustomization: Customization = {
  imageUrl: "",
  photoPlacement: "profile",
  emptyFields: "omit",
  spacing: "auto",
  headerText: "",
  footerText: "",
  edition: "stationery",
  font: "auto",
  headerSize: "18",
  sectionSize: "13",
  borderColor: "#ffffff",
};

// This is the document model for both the interactive canvas and PDF export.
// Coordinates use A4 points and never depend on the editor's display zoom.
export function buildScene(
  data: BiodataForm,
  custom: Customization,
  template: string,
  images: string[],
  edits: SceneEdits = {},
): Scene {
  const design = templates.find((t) => t.name === template);
  const fresh =
    custom.edition === "stationery" && !custom.originalLayouts?.split(",").includes(template);
  const render = (compact: boolean) => {
    const pages =
      fresh && design
        ? stationeryPages(data, custom, design, images, edits, compact)
        : originalPages(data, custom, template, images, edits, compact);
    return applyEdits(pages, edits);
  };
  const regular = render(false);
  // Try smaller gaps only when they could avoid a second page of details.
  // Keep dedicated photo pages and anything manually placed on page two.
  if (
    custom.spacing !== "auto" ||
    regular.pages[1]?.id !== "biodata:1" ||
    regular.pages[2]?.id === "biodata:2" ||
    Object.values(edits).some((edit) => edit.addition?.pageId === "biodata:1")
  )
    return regular;
  const compact = render(true);
  return compact.pages.length < regular.pages.length ? compact : regular;
}

function originalPages(
  data: BiodataForm,
  custom: Customization,
  template: string,
  images: string[],
  edits: SceneEdits,
  compact: boolean,
): ScenePage[] {
  const pages: ScenePage[] = [];
  const font = fontSettings(custom.font);
  const fontSize = Number(custom.sectionSize) || 12;
  const headingSize = Number(custom.headerSize) || 18;
  const design = templates.find((t) => t.name === template);
  const ink = headingInk(template, custom.headerColor);
  const top = design?.top ?? 85;
  const bottom = 740;
  let page: ScenePage;
  let y = top;
  const text = (
    id: string,
    value: string,
    x: number,
    width: number,
    size: number,
    fill: string,
    height = size * 1.3,
  ): SceneNode => ({
    id,
    kind: "text",
    text: value,
    x,
    y,
    width,
    height,
    fontSize: size,
    fill,
    ...font,
  });
  const newPage = (id: string) => {
    const nodes: SceneNode[] = [
      {
        id: `${id}:background`,
        kind: "rect",
        x: 0,
        y: 0,
        width: PAGE_WIDTH,
        height: PAGE_HEIGHT,
        fill: custom.backgroundColor || "#ffffff",
        locked: true,
      },
    ];
    if (design?.border)
      nodes.push({
        id: `${id}:border`,
        kind: "image",
        src: design?.border,
        x: 20,
        y: 20,
        width: PAGE_WIDTH - 40,
        height: PAGE_HEIGHT - 40,
        fit: "stretch",
        locked: true,
      });
    else
      nodes.push({
        id: `${id}:border`,
        kind: "rect",
        x: 20,
        y: 20,
        width: PAGE_WIDTH - 40,
        height: PAGE_HEIGHT - 40,
        stroke: custom.borderColor || "#ffffff",
        locked: true,
      });
    if (custom.footerText)
      nodes.push({
        ...text(`${id}:footer`, custom.footerText, 85, PAGE_WIDTH - 170, 11, ink, 44),
        y: 755,
        align: "center",
      });
    page = { id, nodes };
    pages.push(page);
    y = top;
  };
  newPage("biodata:0");
  const topImage = custom.imageUrl || (template === "basic" ? "/ganesha.png" : "");
  if (topImage) {
    page!.nodes.push({
      id: "top-image",
      kind: "image",
      src: topImage,
      x: (PAGE_WIDTH - 60) / 2,
      y,
      width: 60,
      height: 60,
      fit: "contain",
    });
    y += 72;
  }
  if (design?.scriptTitle && !custom.headerText) {
    page!.nodes.push({
      ...text("header", "Marriage Biodata", 75, PAGE_WIDTH - 150, 38, ink),
      fontFamily: "Alex Brush",
      fontStyle: "normal",
      align: "center",
    });
    y += 64;
  } else if (custom.headerText) {
    page!.nodes.push({
      ...text("header", custom.headerText, 85, PAGE_WIDTH - 170, 12, ink, 42),
      align: "center",
    });
    y += 48;
  }
  const profile = custom.photoPlacement === "profile" && images.length > 0;
  const profileBottom = profile ? y + 132 : 0;
  if (profile) {
    page!.nodes.push({
      id: "profile-photo",
      kind: "image",
      src: images[0],
      x: 393,
      y: y + 2,
      width: 104,
      height: 130,
      fit: "cover",
      photoPosition: Math.min(100, Math.max(0, Number(custom.photoPosition ?? 50))),
    });
  }
  const sections = [
    ["personalDetails", "Personal Details"],
    ["familyDetails", "Family Details"],
    ["contactDetails", "Contact Details"],
  ] as const;
  // Keep the blank form visible until the first value is entered. Filtering here
  // keeps the canvas and export identical without removing rows from the form.
  const groups = sections.map(([key, title]) => ({
    key,
    title,
    rows: data[key].map((row, index) => {
      const rowId = row.editorId || String(index);
      const value = edits[`${key}:${rowId}:value`]?.text ?? row.value;
      return { row, rowId, filled: Boolean(value.trim()) };
    }),
  }));
  const omitEmpty =
    custom.emptyFields === "omit" && groups.some((group) => group.rows.some((row) => row.filled));
  // Share the same tab stops across all sections, even below the portrait.
  const labelWidth = profile ? 134 : 180;
  const valueX = profile ? 249 : 305;
  for (const { key, title, rows } of groups) {
    const visible = omitEmpty ? rows.filter((row) => row.filled) : rows;
    if (omitEmpty && !visible.length) continue;
    if (y + headingSize * 1.3 + 36 > bottom) newPage(`biodata:${pages.length}`);
    page!.nodes.push(
      text(
        `${key}:heading`,
        title,
        95,
        pages.length === 1 && y < profileBottom ? 286 : 405,
        headingSize,
        ink,
      ),
    );
    y += headingSize * 1.3 + (compact ? 8 : 12);
    visible.forEach(({ row, rowId }) => {
      const valueWidth = pages.length === 1 && y < profileBottom ? 132 : 495 - valueX;
      const lines = Math.max(
        1,
        ...[row.label, row.value].map((value, index) => {
          const width = index === 0 ? labelWidth : valueWidth;
          // A conservative line count reserves space for wrapping and explicit newlines.
          return value
            .split("\n")
            .reduce(
              (sum, line) => sum + Math.max(1, Math.ceil((line.length * fontSize * 0.6) / width)),
              0,
            );
        }),
      );
      const height = Math.min(lines * fontSize * 1.3, bottom - top - headingSize * 1.3 - 30);
      if (y + height > bottom) {
        newPage(`biodata:${pages.length}`);
        page!.nodes.push(
          text(
            `${key}:continued:${pages.length}`,
            `${title} (continued)`,
            95,
            405,
            headingSize,
            ink,
          ),
        );
        y += headingSize * 1.3 + (compact ? 8 : 12);
      }
      page!.nodes.push(
        text(
          `${key}:${rowId}:label`,
          row.label,
          95,
          labelWidth,
          fontSize,
          custom.labelColor || "#000000",
          height,
        ),
        text(
          `${key}:${rowId}:separator`,
          ":",
          valueX - 20,
          10,
          fontSize,
          custom.labelColor || "#000000",
          height,
        ),
        text(
          `${key}:${rowId}:value`,
          row.value,
          valueX,
          valueWidth,
          fontSize,
          custom.valueColor || "#000000",
          height,
        ),
      );
      y += height + (compact ? 4 : 7);
    });
    if (pages.length === 1) y = Math.max(y, profileBottom);
    y += compact ? 12 : 20;
  }
  const remaining = profile ? images.slice(1) : images;
  if (remaining.length) {
    newPage("photographs");
    y = design?.scriptTitle && design.top ? design.top : 60;
    page!.nodes.push({
      ...text("photographs:heading", "Photographs", 70, PAGE_WIDTH - 140, 18, ink),
      align: "center",
    });
    // Drafts created before photoPlacement keep their original image coordinates.
    const modern = !!custom.photoPlacement;
    const centered = modern || template === "heirloom";
    const single = centered && remaining.length === 1;
    const photoWidth = single ? 390 : modern ? 207 : 235;
    const photoHeight = single ? 480 : modern ? 258 : 290;
    const startY =
      centered && remaining.length <= 2 ? (PAGE_HEIGHT - photoHeight) / 2 : modern ? 145 : 110;
    const margin = modern ? (PAGE_WIDTH - (photoWidth * 2 + 20)) / 2 : 55;
    remaining.forEach((src, index) => {
      const centre = centered && remaining.length % 2 === 1 && index === remaining.length - 1;
      page!.nodes.push({
        id: profile ? `additional-photo:${index}` : `photograph:${index}`,
        kind: "image",
        src,
        x: centre
          ? (PAGE_WIDTH - photoWidth) / 2
          : margin + (index % 2) * (modern ? photoWidth + 20 : 250),
        y: startY + Math.floor(index / 2) * (photoHeight + 20),
        width: photoWidth,
        height: photoHeight,
        fit: "cover",
      });
    });
  }
  return pages;
}

function applyEdits(pages: ScenePage[], edits: SceneEdits): Scene {
  // Keep a hand-drawn note or added layer even after the details have reflowed.
  for (const { addition } of Object.values(edits)) {
    if (!addition || pages.some((p) => p.id === addition.pageId)) continue;
    const id = addition.pageId;
    if (!/^biodata:\d+$/.test(id) && id !== "photographs") continue;
    const frame = pages[0].nodes
      .filter((n) => n.id === "biodata:0:background" || n.id === "biodata:0:border")
      .map((n) => ({ ...n, id: n.id.replace("biodata:0", id) }));
    const index = pages.findIndex(
      (p) => p.id === "photographs" || Number(p.id.split(":")[1]) > Number(id.split(":")[1]),
    );
    pages.splice(index === -1 ? pages.length : index, 0, { id, nodes: frame });
  }
  return {
    pages: pages.map((page) => {
      const added = Object.values(edits).flatMap(({ addition }) =>
        addition?.pageId === page.id ? [addition.node] : [],
      );
      return {
        ...page,
        nodes: [...page.nodes, ...added]
          .map((node) => {
            if (node.locked) return node;
            const properties = { ...edits[node.id] };
            delete properties.addition;
            if (node.printedText !== undefined && !edits[node.id]?.addition) {
              // These properties have already been measured and applied in the
              // stationery layout, including any split across multiple pages.
              return { ...node, x: properties.x ?? node.x, y: properties.y ?? node.y };
            }
            return { ...node, ...properties };
          })
          .sort(
            (a, b) =>
              Number(Boolean(b.locked)) - Number(Boolean(a.locked)) ||
              (a.order ?? 0) - (b.order ?? 0),
          ),
      };
    }),
  };
}

export function clampNode(node: SceneNode, edit: NodeEdit): NodeEdit {
  const next = { ...node, ...edit };
  const width = Math.min(PAGE_WIDTH, Math.max(8, next.width));
  const height = Math.min(PAGE_HEIGHT, Math.max(8, next.height));
  return {
    ...edit,
    width,
    height,
    x: Math.max(0, Math.min(PAGE_WIDTH - width, next.x)),
    y: Math.max(0, Math.min(PAGE_HEIGHT - height, next.y)),
  };
}
