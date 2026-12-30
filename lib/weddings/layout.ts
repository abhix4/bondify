import { z } from "zod";

export const sectionNames = {
  countdown: "Countdown",
  story: "Our story",
  events: "Celebrations",
  family: "Our families",
  gallery: "Gallery",
  rsvp: "RSVP",
};
export const headings = {
  countdown: "The countdown",
  story: "Our story",
  events: "The celebrations",
  family: "Our families",
  gallery: "Our moments",
  rsvp: "RSVP",
};
export const coverLayers = {
  greeting: "Invitation wording",
  names: "Couple’s names",
  date: "Wedding date",
  city: "City",
  portrait: "Cover photo",
};
export const groups = { cover: "Cover", ...sectionNames, footer: "Closing" };
export const layers = {
  ...groups,
  ...coverLayers,
  closing: "Closing message",
  storyText: "Story text",
  familyText: "Family text",
};
export type Section = keyof typeof sectionNames;
export type Group = keyof typeof groups;
export type Native = keyof typeof layers;
export const sectionIds = Object.keys(sectionNames) as Section[];
export const kinds = {
  text: "Text",
  rectangle: "Rectangle",
  ellipse: "Ellipse",
  heart: "Heart",
  image: "Image",
};
export const photoLimit = 300_000;
export const maxPhotos = 7;
export const maxLayers = 32;
export const photo = z
  .string()
  .max(4 * Math.ceil(photoLimit / 3) + 32)
  .regex(/^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+/]+=*$/);
export const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const fontSchema = z.enum([
  "script",
  "serif",
  "italic",
  "sans",
  "outfit",
  "georgia",
  "caveat",
  "gaegu",
  "cormorant",
  "shrikhand",
  "fraunces",
  "instrument",
  "bodoni",
  "italiana",
]);
export const fonts = {
  script: "Alex Brush",
  serif: "Eczar",
  italic: "Georgia Italic",
  sans: "DM Sans",
  outfit: "Outfit",
  georgia: "Georgia",
  caveat: "Caveat",
  gaegu: "Gaegu",
  cormorant: "Cormorant Garamond",
  shrikhand: "Shrikhand",
  fraunces: "Fraunces",
  instrument: "Instrument Serif",
  bodoni: "Bodoni Moda",
  italiana: "Italiana",
};
export const families = {
  script: "var(--font-script)",
  serif: "Eczar, Georgia, serif",
  italic: "Georgia, serif",
  sans: "DM Sans, sans-serif",
  outfit: "var(--font-outfit), sans-serif",
  georgia: "Georgia, serif",
  caveat: "Caveat, cursive",
  gaegu: "Gaegu, cursive",
  cormorant: '"Cormorant Garamond", Georgia, serif',
  shrikhand: "Shrikhand, Georgia, serif",
  fraunces: "Fraunces, Georgia, serif",
  instrument: "Instrument Serif,Georgia,serif",
  bodoni: "Bodoni Moda,Georgia,serif",
  italiana: "Italiana,Georgia,serif",
};
const range = (a: number, b: number) => z.number().finite().min(a).max(b);
const percent = range(0, 100);
export const lookSchema = z
  .object({
    color: hex,
    fill: hex,
    font: fontSchema,
    size: range(8, 140),
    tracking: range(-3, 15),
    leading: range(0.8, 2.5),
    bold: z.boolean(),
    italic: z.boolean(),
    underline: z.boolean(),
    align: z.enum(["left", "center", "right"]),
    uppercase: z.boolean(),
    x: range(-390, 390),
    y: range(-390, 390),
    width: range(3, 100),
    rotation: range(-180, 180),
    opacity: percent,
    radius: range(0, 50),
    ratio: range(0.2, 5),
    focus: percent,
    behind: z.boolean(),
    locked: z.boolean(),
    hidden: z.boolean(),
    title: z.string().max(80),
    spacing: range(0, 160),
    columns: z.number().int().min(0).max(3),
  })
  .partial()
  .strict();
export type Look = z.infer<typeof lookSchema>;
const base = z.object({
  id: z.string().uuid(),
  parent: z.enum(Object.keys(groups) as [Group, ...Group[]]),
  look: lookSchema,
});
const extra = z
  .discriminatedUnion("kind", [
    base.extend({ kind: z.literal("image"), src: photo }),
    base.extend({ kind: z.literal("text"), text: z.string().max(500) }),
    base.extend({ kind: z.enum(["heart", "rectangle", "ellipse"]) }),
  ])
  .refine(({ look }) => [look.x, look.y].every((n) => n === undefined || (n >= 0 && n <= 100)));
export const appearance = {
  paper: hex.optional(),
  envelope: z.boolean().optional(),
  looks: z.record(z.enum(Object.keys(layers) as [Native, ...Native[]]), lookSchema).optional(),
  extras: z
    .array(extra)
    .max(maxLayers)
    .refine((items) => new Set(items.map((item) => item.id)).size === items.length)
    .optional(),
};
export type Extra = z.infer<typeof extra>;
export type Kind = Extra["kind"];
type Layout = { looks?: Partial<Record<Native, Look>>; extras?: Extra[] };
export const isGroup = (id: string): id is Group => Object.hasOwn(groups, id);
export const isSection = (id: string): id is Section => Object.hasOwn(sectionNames, id);
export const isNative = (id: string): id is Native => Object.hasOwn(layers, id);
export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function parentOf(layout: Layout, id: string): Group {
  if (isGroup(id)) return id;
  if (id === "closing") return "footer";
  if (id === "storyText") return "story";
  if (id === "familyText") return "family";
  return layout.extras?.find((item) => item.id === id)?.parent ?? "cover";
}
export function getLook(layout: Layout, id: string): Look {
  if (isNative(id)) return layout.looks?.[id] || {};
  return layout.extras?.find((item) => item.id === id)?.look || {};
}
export function patchLook(layout: Layout, id: string, patch: Look, reset = false): Layout {
  const look = reset ? {} : { ...getLook(layout, id), ...patch };
  if (isNative(id)) return { looks: { ...layout.looks, [id]: look } };
  return { extras: layout.extras?.map((item) => (item.id === id ? { ...item, look } : item)) };
}
export function moved(look: Look, floating: boolean, dx: number, dy: number): Look {
  const position = (value: number | undefined, delta: number) =>
    floating
      ? clamp(Math.round(((value ?? 50) + delta) * 10) / 10, 0, 100)
      : clamp(Math.round((value ?? 0) + delta), -390, 390);
  return { x: position(look.x, dx), y: position(look.y, dy) };
}
export function placeExtra(items: Extra[], id: string, parent: Group, patch: Look) {
  return items.map((item) =>
    item.id === id ? { ...item, parent, look: { ...item.look, ...patch } } : item,
  );
}
export function reorder<T>(items: T[], from: number, to: number) {
  if (from === to || from < 0 || from >= items.length || to < 0 || to >= items.length) return items;
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
