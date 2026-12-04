export const PAGE_WIDTH = 595.28;
export const PAGE_HEIGHT = 841.89;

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
  fill?: string;
  stroke?: string;
  align?: "left" | "center" | "right";
  opacity?: number;
  strokeWidth?: number;
  order?: number;
  hidden?: boolean;
  locked?: boolean;
  fit?: "contain" | "cover" | "stretch";
};
export type ScenePage = { id: string; nodes: SceneNode[] };
export type Scene = { pages: ScenePage[] };
export type NodeEdit = Partial<Omit<SceneNode, "id" | "kind" | "locked">> & {
  addition?: { pageId: string; node: SceneNode };
};
export type SceneEdits = Record<string, NodeEdit>;
export type Customization = {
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

const borders: Record<string, string> = {
  "goth-border": "/border.png",
  "floral-border": "/border2.png",
  border3: "/border3.png",
  "floral-lily": "/floral2.png",
  "floral-lily-2": "/floral3.png",
  "bottom-flower": "/bottomflower.png",
  petals: "/petals.png",
  "flowers-border": "/flowers-border.png",
  "flowers-border2": "/flowers-border2.png",
  christmas: "/christmas.png",
  "minimal-flower": "/minimal-flower.png",
};

export function fontSettings(font = "Times-Italic") {
  return {
    fontFamily: font.startsWith("Courier")
      ? "Courier New"
      : font.startsWith("Helvetica")
        ? "Arial"
        : "Times New Roman",
    fontStyle: /Italic|Oblique/.test(font) ? "italic" : "normal",
  };
}

// This is the document model for both the interactive canvas and PDF export.
// Coordinates use A4 points and never depend on the editor's display zoom.
export function buildScene(
  data: BiodataForm,
  custom: Customization,
  template: string,
  images: string[],
  edits: SceneEdits = {},
): Scene {
  const pages: ScenePage[] = [];
  const font = fontSettings(custom.font);
  const fontSize = Number(custom.sectionSize) || 12;
  const headingSize = Number(custom.headerSize) || 18;
  const top = ["floral-border", "border3", "petals"].includes(template) ? 145 : 85;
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
    if (borders[template])
      nodes.push({
        id: `${id}:border`,
        kind: "image",
        src: borders[template],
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
        ...text(
          `${id}:footer`,
          custom.footerText,
          85,
          PAGE_WIDTH - 170,
          11,
          custom.headerColor || "#000000",
          44,
        ),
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
  if (custom.headerText) {
    page!.nodes.push({
      ...text(
        "header",
        custom.headerText,
        85,
        PAGE_WIDTH - 170,
        12,
        custom.headerColor || "#000000",
        42,
      ),
      align: "center",
    });
    y += 48;
  }
  const sections = [
    ["personalDetails", "Personal Details"],
    ["familyDetails", "Family Details"],
    ["contactDetails", "Contact Details"],
  ] as const;
  for (const [key, title] of sections) {
    if (y + headingSize * 1.3 + 36 > bottom) newPage(`biodata:${pages.length}`);
    page!.nodes.push(
      text(`${key}:heading`, title, 95, 405, headingSize, custom.headerColor || "#000000"),
    );
    y += headingSize * 1.3 + 12;
    data[key].forEach((row, index) => {
      const rowId = row.editorId || String(index);
      const lines = Math.max(
        1,
        ...[row.label, row.value].map((value) => {
          // A conservative line count reserves space for wrapping and explicit newlines.
          return value
            .split("\n")
            .reduce(
              (sum, line) => sum + Math.max(1, Math.ceil((line.length * fontSize * 0.6) / 180)),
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
            custom.headerColor || "#000000",
          ),
        );
        y += headingSize * 1.3 + 12;
      }
      page!.nodes.push(
        text(
          `${key}:${rowId}:label`,
          row.label,
          95,
          180,
          fontSize,
          custom.labelColor || "#000000",
          height,
        ),
        text(
          `${key}:${rowId}:separator`,
          ":",
          285,
          10,
          fontSize,
          custom.labelColor || "#000000",
          height,
        ),
        text(
          `${key}:${rowId}:value`,
          row.value,
          305,
          190,
          fontSize,
          custom.valueColor || "#000000",
          height,
        ),
      );
      y += height + 7;
    });
    y += 20;
  }
  if (images.length) {
    newPage("photographs");
    y = 60;
    page!.nodes.push({
      ...text(
        "photographs:heading",
        "Photographs",
        70,
        PAGE_WIDTH - 140,
        18,
        custom.headerColor || "#000000",
      ),
      align: "center",
    });
    images.forEach((src, index) =>
      page!.nodes.push({
        id: `photograph:${index}`,
        kind: "image",
        src,
        x: 55 + (index % 2) * 250,
        y: 110 + Math.floor(index / 2) * 310,
        width: 235,
        height: 290,
        fit: "cover",
      }),
    );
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
            const { addition, ...properties } = edits[node.id] ?? {};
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
