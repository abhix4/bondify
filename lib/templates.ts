export const styles = ["Traditional", "Floral", "Simple"] as const;
export type DesignStyle = (typeof styles)[number];
export type Frame = "arch" | "circle" | "oval" | "square";

export type Template = {
  name: string;
  title: string;
  style: DesignStyle;
  border?: string;
  ink?: string;
  // Original coordinates and assets are retained for saved, manually placed layers.
  top?: number;
  scriptTitle?: boolean;
  layout: "signature" | "medallion" | "cameo" | "classic" | "folio";
  frame: Frame;
  // A4 safe area in points, measured from the top of the sheet.
  bounds: [number, number, number]; // top, bottom, horizontal inset
  type?: "script" | "serif" | "sans";
  paper?: string;
  artwork?: string;
  model?: "rohan";
};

// A single catalogue for gallery links, the editor and PDF export.
export const templates: Template[] = [
  {
    name: "heirloom",
    title: "Heirloom",
    style: "Traditional",
    border: "/invitation/heirloom.svg",
    scriptTitle: true,
    layout: "signature",
    frame: "arch",
    bounds: [87, 750, 85],
    type: "script",
    paper: "#fffdf8",
  },
  {
    name: "jharokha",
    title: "Jharokha",
    style: "Traditional",
    border: "/invitation/jharokha.svg",
    scriptTitle: true,
    ink: "#31426b",
    top: 104,
    layout: "medallion",
    frame: "circle",
    bounds: [114, 749, 91],
    model: "rohan",
    paper: "#fffffd",
  },
  {
    name: "pichwai",
    title: "Pichwai",
    style: "Floral",
    border: "/invitation/pichwai.webp",
    ink: "#14615e",
    layout: "cameo",
    frame: "oval",
    bounds: [95, 699, 84],
    type: "script",
  },
  {
    name: "palace",
    title: "Udaipur",
    style: "Traditional",
    border: "/invitation/palace.webp",
    ink: "#923d28",
    layout: "classic",
    frame: "arch",
    bounds: [100, 659, 74],
    model: "rohan",
  },
  {
    name: "kamal",
    title: "Kamal",
    style: "Floral",
    border: "/invitation/kamal.svg",
    scriptTitle: true,
    ink: "#99374b",
    layout: "medallion",
    frame: "circle",
    bounds: [87, 713, 84],
    type: "script",
    paper: "#fffaf8",
  },
  {
    name: "genda",
    title: "Genda",
    style: "Traditional",
    border: "/invitation/genda.svg",
    ink: "#14615e",
    scriptTitle: true,
    top: 106,
    layout: "signature",
    frame: "square",
    bounds: [118, 736, 82],
    paper: "#fffdf6",
  },
  {
    name: "basic",
    title: "The Classic",
    style: "Simple",
    layout: "classic",
    frame: "square",
    bounds: [52, 776, 76],
    model: "rohan",
  },
  {
    name: "floral-lily",
    title: "Wildflower",
    style: "Floral",
    border: "/floral2.png",
    ink: "#674869",
    layout: "classic",
    frame: "oval",
    bounds: [110, 710, 93],
    type: "script",
    paper: "#fffbfe",
  },
  {
    name: "goth-border",
    title: "Timeless",
    style: "Simple",
    border: "/border.png",
    ink: "#383b49",
    layout: "folio",
    frame: "circle",
    bounds: [102, 740, 85],
    model: "rohan",
    type: "sans",
    paper: "#fdfdfc",
  },
  {
    name: "floral-border",
    title: "Golden Frame",
    style: "Traditional",
    border: "/border2.png",
    top: 145,
    ink: "#84521d",
    layout: "cameo",
    frame: "arch",
    bounds: [96, 748, 84],
    paper: "#fffaf0",
    model: "rohan",
    artwork: "/invitation/gold.svg",
  },
  {
    name: "border3",
    title: "Celebration",
    style: "Traditional",
    border: "/border3.png",
    top: 145,
    ink: "#9a2639",
    layout: "medallion",
    frame: "arch",
    bounds: [93, 745, 83],
    paper: "#fffaf1",
    artwork: "/invitation/bandhani.svg",
  },
  {
    name: "floral-lily-2",
    title: "Botanical",
    style: "Floral",
    border: "/floral3.png",
    ink: "#49613e",
    layout: "folio",
    frame: "oval",
    bounds: [103, 733, 76],
    type: "script",
    paper: "#fffef8",
  },
  {
    name: "bottom-flower",
    title: "In Bloom",
    style: "Floral",
    border: "/bottomflower.png",
    ink: "#284f65",
    layout: "signature",
    frame: "circle",
    bounds: [68, 729, 77],
    model: "rohan",
    type: "sans",
    paper: "#f5faf8",
  },
  {
    name: "petals",
    title: "Garden Party",
    style: "Floral",
    border: "/petals.png",
    top: 145,
    ink: "#ac4631",
    layout: "classic",
    frame: "circle",
    bounds: [125, 714, 81],
    type: "script",
  },
  {
    name: "flowers-border",
    title: "Floral Embrace",
    style: "Floral",
    border: "/flowers-border.png",
    ink: "#99374b",
    layout: "medallion",
    frame: "circle",
    bounds: [72, 690, 90],
    type: "sans",
  },
  {
    name: "flowers-border2",
    title: "Marigold",
    style: "Floral",
    border: "/flowers-border2.png",
    ink: "#983415",
    layout: "medallion",
    frame: "arch",
    bounds: [71, 672, 96],
    model: "rohan",
  },
  {
    name: "christmas",
    title: "Festive",
    style: "Floral",
    border: "/christmas.png",
    ink: "#17625b",
    layout: "cameo",
    frame: "square",
    bounds: [88, 743, 76],
    model: "rohan",
    paper: "#fffdf6",
  },
  {
    name: "minimal-flower",
    title: "Quiet Beauty",
    style: "Simple",
    border: "/minimal-flower.png",
    ink: "#70455a",
    layout: "signature",
    frame: "oval",
    bounds: [102, 730, 83],
    type: "script",
  },
];

export const templateNames = Object.fromEntries(templates.map(({ name, title }) => [name, title]));
export function headingInk(template: string, colour?: string) {
  return colour || templates.find((t) => t.name === template)?.ink || "#b94800";
}
