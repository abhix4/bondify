import { z } from "zod";

export const themes = {
  udaipur: { name: "Royal Udaipur", ink: "#174f54", paper: "#fff9ed", font: "script" },
  genda: { name: "Genda", ink: "#9a310f", paper: "#fff1ca", font: "serif" },
  romance: { name: "Modern Romance", ink: "#78394c", paper: "#fff7f4", font: "italic" },
} as const;
export const sectionNames = {
  countdown: "Countdown",
  story: "Our story",
  events: "Celebrations",
  family: "Our families",
  gallery: "Gallery",
  rsvp: "RSVP",
};
export type Theme = keyof typeof themes;
export type Section = keyof typeof sectionNames;
export const sections = Object.keys(sectionNames) as Section[];
export const themeList = Object.keys(themes) as Theme[];
export const fonts = {
  script: "Calligraphy",
  serif: "Classic",
  italic: "Romantic",
  sans: "Modern",
};
export const inks = ["#174f54", "#9a310f", "#78394c", "#34446d", "#6b491f", "#382d29"];
export const idSchema = z.string().uuid();
export const slugSchema = z
  .string()
  .min(3)
  .max(60)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
export const maxPhotos = 7;
export const maxEvents = 12;
export const photoLimit = 300_000;

const text = (length: number) => z.string().trim().max(length);
const required = (length: number) => text(length).min(1);
const dateTime = z
  .string()
  .regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/)
  .refine((value) => {
    const date = new Date(value + "Z");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 16) === value;
  });
const eventSchema = z.object({
  name: required(80),
  time: dateTime,
  venue: required(240),
  note: text(200),
});
const photo = z
  .string()
  .max(4 * Math.ceil(photoLimit / 3) + 32)
  .regex(/^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+/]+=*$/);
export const invitationSchema = z.object({
  theme: z.enum(["udaipur", "genda", "romance"]),
  ink: z.enum(inks as [string, ...string[]]),
  font: z.enum(["script", "serif", "italic", "sans"]),
  first: required(60),
  second: required(60),
  greeting: text(180),
  city: text(80),
  story: text(2000),
  family: text(1000),
  closing: text(200),
  ceremony: eventSchema,
  events: z.array(eventSchema).max(maxEvents - 1),
  cover: photo.or(z.literal("")),
  photos: z.array(photo).max(maxPhotos - 1),
  order: z
    .array(z.enum(sections as [Section, ...Section[]]))
    .max(sections.length)
    .refine((list) => new Set(list).size === list.length),
});
export const publishSchema = z.object({
  id: idSchema,
  revision: idSchema.nullable(),
  slug: slugSchema,
  invitation: invitationSchema,
});
export const responseSchema = z
  .object({
    slug: slugSchema,
    requestId: idSchema,
    name: required(100),
    attending: z.boolean(),
    guests: z.number().int().min(0).max(20),
    message: text(500),
    website: z.literal(""),
  })
  .refine((value) => (value.attending ? value.guests > 0 : value.guests === 0));
export type Invitation = z.infer<typeof invitationSchema>;
export type Celebration = Invitation["ceremony"];
export type Draft = z.infer<typeof publishSchema>;
export type Website = {
  id: string;
  slug: string;
  revision: string;
  published: boolean;
  title: string;
};
export type Guest = { name: string; attending: boolean; guests: number; message: string };

export function design(theme: Theme) {
  const { ink, font } = themes[theme];
  return { theme, ink, font };
}
export function emptyInvitation(theme: Theme): Invitation {
  return {
    ...design(theme),
    first: "",
    second: "",
    city: "",
    cover: "",
    photos: [],
    greeting: "Together with our families, we invite you to celebrate our wedding",
    story: "",
    family: "",
    closing: "We can’t wait to celebrate with you.",
    ceremony: { name: "Wedding", time: "", venue: "", note: "" },
    events: [],
    order: [...sections],
  };
}
export function example(theme: Theme): Invitation {
  return {
    ...emptyInvitation(theme),
    first: "Ananya",
    second: "Aarav",
    city: "Udaipur, Rajasthan",
    cover: theme === "romance" ? "/weddings/romance.webp" : "",
    photos: theme === "romance" ? [] : ["/weddings/romance.webp"],
    story:
      "We met on a train to Jaipur. Two cups of chai and a missed stop later, we knew we’d found our favourite travel companion.",
    family: "With the blessings of our parents\nMeera & Aditya Kapoor\nand\nKavita & Raj Malhotra",
    ceremony: {
      name: "Wedding",
      time: "2028-02-12T17:30",
      venue: "The Palace Courtyard, Udaipur",
      note: "Traditional attire",
    },
    events: [
      {
        name: "Mehendi",
        time: "2028-02-11T11:00",
        venue: "The Lake Garden, Udaipur",
        note: "Wear your brightest colours",
      },
      {
        name: "Sangeet",
        time: "2028-02-11T19:00",
        venue: "The Palace Courtyard, Udaipur",
        note: "Bring your dancing shoes",
      },
      {
        name: "Reception",
        time: "2028-02-12T20:00",
        venue: "The Lake Garden, Udaipur",
        note: "Dinner under the stars",
      },
    ],
  };
}

export function envelopeTitle(data: Invitation) {
  const names = [data.first.trim(), data.second.trim()];
  if (names.some((name) => !name)) return "You’re invited";
  const full = names.join(" & ");
  const short = names.map((name) => name.split(/\s+/)[0]).join(" & ");
  if (full.length <= 18) return full;
  return short.length <= 18 ? short : "You’re invited";
}

export function suggestedSlug(data: Invitation) {
  return [data.first, data.second]
    .filter(Boolean)
    .join("-and-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");
}
export function instant(time: string) {
  return new Date(time + ":00+05:30");
}
export function formatTime(time: string, withTime = false) {
  const date = instant(time);
  if (!Number.isFinite(date.getTime())) return "";
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "long",
      year: "numeric",
      ...(withTime ? { hour: "numeric", minute: "2-digit", hour12: true } : {}),
    }).format(date) + (withTime ? " IST" : "")
  );
}
export function sortedEvents(data: Invitation) {
  return [data.ceremony, ...data.events].sort((a, b) => a.time.localeCompare(b.time));
}
export function photoPaths(data: Invitation) {
  return [data.cover, ...data.photos].filter(Boolean);
}
export function replacePhotos(data: Invitation, images: string[]): Invitation {
  return { ...data, cover: data.cover ? images[0] : "", photos: images.slice(data.cover ? 1 : 0) };
}

// Hidden sections stay editable by the owner and never travel in the guest page payload.
export function guestView(data: Invitation): Invitation {
  const { order } = data;
  return {
    ...data,
    family: order.includes("family") ? data.family : "",
    story: order.includes("story") ? data.story : "",
    photos: order.includes("gallery") ? data.photos : [],
    ceremony: order.includes("events")
      ? data.ceremony
      : { name: "", venue: "", note: "", time: data.ceremony.time },
    events: order.includes("events") ? data.events : [],
  };
}
