import { collection, defaultOrder, isEdition, sampleDetails, type Edition } from "./collection";
import { details, visibleDetails } from "./details";
import { z } from "zod";
import {
  appearance,
  fontSchema,
  hex,
  maxPhotos,
  photo,
  sectionIds,
  isSection,
  type Extra,
  type Section,
} from "./layout";
export { sectionNames, fonts, photoLimit, maxPhotos, type Section } from "./layout";

const interactive = {
  gulab: {
    name: "Gulab Mahal",
    category: "Royal",
    art: "/weddings/gulab.webp",
    ink: "#ffe3ac",
    paper: "#751329",
    font: "cormorant",
    heading: "cormorant",
    opening: "interactive",
  },
  shikara: {
    name: "Kashmir Letters",
    category: "Traditional",
    art: "/weddings/shikara.webp",
    ink: "#34365e",
    paper: "#f4eff9",
    font: "cormorant",
    heading: "cormorant",
    opening: "interactive",
  },
  filmy: {
    name: "Filmy Shaadi",
    category: "Hand-drawn",
    art: "/weddings/filmy.webp",
    ink: "#821f22",
    paper: "#ffdf8a",
    font: "shrikhand",
    heading: "shrikhand",
    opening: "interactive",
  },
  noor: {
    name: "Noor",
    category: "Modern",
    art: "/weddings/noor.webp",
    ink: "#f9f6ed",
    paper: "#1c1d1a",
    font: "instrument",
    heading: "cormorant",
    opening: "interactive",
  },
  mayil: {
    name: "Mayil",
    category: "Traditional",
    art: "/weddings/mayil.webp",
    ink: "#ffe1a0",
    paper: "#053e38",
    font: "italiana",
    heading: "cormorant",
    opening: "interactive",
  },
  goa: {
    name: "Goa Calling",
    category: "Modern",
    art: "/weddings/goa.webp",
    ink: "#07594d",
    paper: "#fff7df",
    font: "fraunces",
    heading: "fraunces",
    opening: "interactive",
  },
} as const;
export type InteractiveTheme = keyof typeof interactive;
export const isInteractive = (theme: Theme): theme is InteractiveTheme =>
  Object.hasOwn(interactive, theme);

export const themes = {
  ...collection,
  ...interactive,
  sangeet: {
    name: "Blue Sangeet",
    category: "Hand-drawn",
    art: "/weddings/sangeet.webp",
    ink: "#124d9c",
    paper: "#fffaf0",
    font: "caveat",
    heading: "caveat",
    opening: "letter",
  },
  muhurtham: {
    name: "Muhurtham",
    category: "Traditional",
    art: "/weddings/arrival/mandap.webp",
    ink: "#214f38",
    paper: "#f7f8ee",
    font: "cormorant",
    heading: "cormorant",
    opening: "garden",
  },
  jaipur: {
    name: "Jaipur Nights",
    category: "Royal",
    art: "/weddings/arrival/night.webp",
    ink: "#ffdf9a",
    paper: "#091431",
    font: "instrument",
    heading: "cormorant",
    opening: "night",
  },
  baraat: {
    name: "Shaadi Express",
    category: "Hand-drawn",
    art: "/weddings/baraat.webp",
    ink: "#ab211e",
    paper: "#ffede9",
    font: "gaegu",
    heading: "gaegu",
    opening: "letter",
  },
  pichwai: {
    name: "Pichwai Garden",
    category: "Traditional",
    art: "/weddings/pichwai.webp",
    ink: "#913248",
    paper: "#fffcf1",
    font: "script",
    heading: "cormorant",
    opening: "gate",
  },
  pheras: {
    name: "Saat Phere",
    category: "Traditional",
    art: "/invitation/pheras.webp",
    ink: "#8c2716",
    paper: "#ffefd5",
    font: "cormorant",
    heading: "serif",
    opening: "gate",
  },
  udaipur: {
    name: "Royal Udaipur",
    category: "Royal",
    art: "/weddings/udaipur.webp",
    ink: "#174f54",
    paper: "#fff9ed",
    font: "italiana",
    heading: "serif",
    opening: "envelope",
  },
  genda: {
    name: "Genda",
    category: "Traditional",
    art: "/weddings/genda.webp",
    ink: "#9a310f",
    paper: "#fff1ca",
    font: "fraunces",
    heading: "serif",
    opening: "envelope",
  },
  romance: {
    name: "Modern Romance",
    category: "Modern",
    art: "/weddings/romance.webp",
    ink: "#78394c",
    paper: "#fff7f4",
    font: "instrument",
    heading: "italic",
    opening: "envelope",
  },
} as const;
export type Theme = keyof typeof themes;
export const sections = sectionIds;
export const isArrival = (theme: Theme) =>
  theme === "muhurtham" || theme === "rajwada" || theme === "jaipur";
export const themeList = Object.keys(themes) as [Theme, ...Theme[]];
export const inks = ["#174f54", "#9a310f", "#78394c", "#34446d", "#6b491f", "#382d29"];
export const idSchema = z.string().uuid();
export const slugSchema = z
  .string()
  .min(3)
  .max(60)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
export const maxEvents = 12;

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
export const invitationSchema = z
  .object({
    theme: z.enum(themeList),
    ...appearance,
    ...details,
    music: z.literal("dawn").optional(),
    sharePreview: z.boolean().optional(),
    ink: hex,
    font: fontSchema,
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
  })
  .refine((data) => photoPaths(data).length <= maxPhotos, {
    path: ["photos"],
    message: "Use up to seven photos.",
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
  access_until?: string | null;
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

export function inverseSection(theme: Theme, id: string) {
  return themes[theme].opening !== "letter" && (id === "countdown" || id === "rsvp");
}

// Start new sites with the story, itinerary or family welcome their cover leads into.
// A saved draft always keeps the couple's chosen order.
const layouts: Record<Exclude<Theme, Edition>, Section[]> = {
  gulab: ["family", "story", "countdown", "gallery", "events", "rsvp"],
  shikara: ["story", "gallery", "events", "countdown", "family", "rsvp"],
  filmy: ["story", "events", "countdown", "family", "gallery", "rsvp"],
  noor: ["gallery", "story", "family", "events", "countdown", "rsvp"],
  mayil: ["family", "countdown", "events", "gallery", "story", "rsvp"],
  goa: ["events", "story", "gallery", "countdown", "family", "rsvp"],
  sangeet: ["story", "events", "gallery", "countdown", "family", "rsvp"],
  muhurtham: ["family", "events", "countdown", "gallery", "story", "rsvp"],
  jaipur: ["countdown", "story", "events", "family", "gallery", "rsvp"],
  baraat: ["events", "countdown", "gallery", "story", "family", "rsvp"],
  pichwai: ["family", "gallery", "story", "events", "countdown", "rsvp"],
  pheras: ["family", "story", "events", "gallery", "countdown", "rsvp"],
  udaipur: ["countdown", "events", "family", "story", "gallery", "rsvp"],
  genda: ["events", "family", "countdown", "gallery", "story", "rsvp"],
  romance: ["story", "countdown", "gallery", "family", "events", "rsvp"],
};

export function emptyInvitation(theme: Theme): Invitation {
  return {
    ...design(theme),
    first: "",
    second: "",
    city: "",
    cover: "",
    photos: [],
    greeting:
      theme === "muhurtham"
        ? "The wedding of"
        : isEdition(theme)
          ? collection[theme].greeting
          : theme === "filmy"
            ? "Starring in our own love story"
            : theme === "goa"
              ? "Meet us by the sea"
              : theme === "noor"
                ? "The wedding of"
                : isInteractive(theme)
                  ? "Join us for the wedding of"
                  : themes[theme].category === "Hand-drawn"
                    ? "We’re getting married!"
                    : "Together with our families, we invite you to celebrate our wedding",
    story: "",
    family: "",
    closing: "We can’t wait to celebrate with you.",
    ceremony: { name: "Wedding", time: "", venue: "", note: "" },
    events: [],
    order: isEdition(theme) ? (defaultOrder(theme) ?? [...sections]) : [...layouts[theme]],
  };
}
// Example weekends only. None of these defaults enter a draft or a published invitation.
const weekends: Record<Theme, string> = {
  phulkari: "02-19",
  chandni: "11-11",
  palmgrove: "12-02",
  rajwada: "02-12",
  gulmohar: "04-16",
  editorial: "11-04",
  shubh: "03-05",
  kerala: "01-15",
  kolkata: "12-03",
  mehfil: "10-21",
  bollywood: "01-29",
  letter: "06-17",
  haldi: "05-06",
  himalayan: "09-23",
  mandap: "11-19",
  lotus: "03-18",
  storybook: "07-08",
  saanjh: "12-16",
  gulab: "02-26",
  shikara: "06-03",
  filmy: "11-25",
  noor: "01-22",
  mayil: "01-30",
  goa: "12-09",
  sangeet: "03-11",
  muhurtham: "02-06",
  jaipur: "11-11",
  baraat: "10-14",
  pichwai: "03-26",
  pheras: "04-23",
  udaipur: "02-12",
  genda: "10-28",
  romance: "08-19",
};
export function example(theme: Theme): Invitation {
  const day = (offset: number) => {
    const date = new Date("2028-" + weekends[theme] + "T00:00:00Z");
    date.setUTCDate(date.getUTCDate() + offset);
    return date.toISOString().slice(0, 10) + "T";
  };
  const weekend = { eve: day(-1), wedding: day(0), tomorrow: day(1) };
  const photo = (name: string) => "/weddings/photographs/" + name + ".webp";
  const albums = {
    phulkari: "marigolds flowers pearls",
    chandni: "arches lake dusk",
    palmgrove: "coast sunlight golden",
    rajwada: "portal pearls canopy",
    gulmohar: "marigolds sunlight pearls",
    editorial: "sunlight pearls canopy",
    shubh: "rice flame vows",
    kerala: "kasavu palms rice",
    kolkata: "vows flowers rice",
    mehfil: "portal arches pearls",
    bollywood: "arches flame sunlight",
    letter: "pearls sunlight canopy",
    haldi: "flowers marigolds rice",
    himalayan: "twilight sunlight mist",
    mandap: "canopy rice flame",
    lotus: "plumes canopy pearls",
    saanjh: "lake dusk sunlight",
    gulab: "plumes portal pearls",
    shikara: "shikara twilight dusk",
    filmy: "arches sunlight marigolds",
    noor: "lake pearls vows",
    mayil: "gopuram kasavu flame",
    goa: "coast golden palms",
    muhurtham: "kasavu rice temple",
    jaipur: "pink portal arches",
    sangeet: "sunlight arches marigolds",
    baraat: "marigolds canopy arches",
    pichwai: "lake plumes rice",
    pheras: "flame vows rice",
    udaipur: "lake canopy portal",
    genda: "marigolds flowers flame",
    romance: "sunlight pearls marigolds",
  };
  if (theme === "storybook") return { ...emptyInvitation(theme), ...sampleDetails(theme, weekend) };
  const photos = albums[theme].split(" ").map(photo);
  if (isEdition(theme))
    return {
      ...emptyInvitation(theme),
      ...sampleDetails(theme, weekend),
      photos,
      cover: theme === "editorial" ? photo("arches") : "",
    };
  const samples: Partial<Record<Theme, [string, string, string]>> = {
    sangeet: ["Sofia", "Rohan", "Bandra, Mumbai"],
    genda: ["Mahi", "Aarush", "Indore"],
    romance: ["Sara", "Karan", "Bengaluru"],
    udaipur: ["Ananya", "Aarav", "Udaipur, Rajasthan"],
    gulab: ["Aisha", "Zain", "Jaipur, Rajasthan"],
    shikara: ["Zoya", "Rehan", "Srinagar, Kashmir"],
    filmy: ["Leela", "Raj", "Mumbai, Maharashtra"],
    noor: ["Aanya", "Vihaan", "Udaipur, Rajasthan"],
    mayil: ["Kavya", "Surya", "Chennai, Tamil Nadu"],
    goa: ["Maya", "Neil", "South Goa"],
    muhurtham: ["Meera", "Arjun", "Madurai, Tamil Nadu"],
    jaipur: ["Kiara", "Kabir", "Jaipur, Rajasthan"],
    baraat: ["Tara", "Dev", "Mumbai, Maharashtra"],
    pichwai: ["Ishita", "Rohan", "Nathdwara, Rajasthan"],
    pheras: ["Aditi", "Rishi", "Varanasi, Uttar Pradesh"],
  };
  const [first, second, city] = samples[theme] ?? ["Ananya", "Aarav", "Udaipur, Rajasthan"];
  const town = city.split(",")[0];
  const [venue, gardenName, welcome, evening, ceremonyName, meal, hosts, cohosts] = {
    gulab: [
      "Gulab Bagh",
      "Rose Terrace",
      "Mehendi",
      "Qawwali",
      "Nikah",
      "Walima",
      "Farah & Imran",
      "Saira & Adil",
    ],
    shikara: [
      "Chinar Courtyard",
      "Lakeside Verandah",
      "Kahwa by the lake",
      "Mehendi",
      "Nikah",
      "Wazwan",
      "Nusrat & Yusuf",
      "Hina & Arif",
    ],
    filmy: [
      "Liberty Hall",
      "Marine Drive Terrace",
      "Haldi",
      "Sangeet",
      "Wedding",
      "After-party",
      "Tara & Vijay",
      "Sonia & Mohan",
    ],
    noor: [
      "The Lake House",
      "West Lawn",
      "Welcome lunch",
      "Cocktails",
      "Wedding",
      "Dinner",
      "Maya & Nikhil",
      "Neena & Ravi",
    ],
    mayil: [
      "Music Hall",
      "Jasmine Pavilion",
      "Welcome lunch",
      "Carnatic concert",
      "Muhurtham",
      "Wedding lunch",
      "Vani & Ram",
      "Malini & Shankar",
    ],
    goa: [
      "Palm Court",
      "Sunset Beach",
      "Beach brunch",
      "Welcome dinner",
      "Sunset ceremony",
      "Beach party",
      "Louisa & Anthony",
      "Anita & Joseph",
    ],
    sangeet: [
      "The Bandstand",
      "Sea Garden",
      "Mehendi",
      "Sangeet",
      "Wedding",
      "Dinner & dancing",
      "Asha & Arjun",
      "Anita & Karim",
    ],
    muhurtham: [
      "Jasmine Courtyard",
      "Lotus Hall",
      "Welcome lunch",
      "Janavasam",
      "Muhurtham",
      "Wedding lunch",
      "Lakshmi & Krishnan",
      "Jaya & Raman",
    ],
    jaipur: [
      "Sheesh Mahal",
      "Haveli Lawn",
      "Haldi",
      "Sangeet",
      "Wedding",
      "Palace dinner",
      "Kiran & Sanjay",
      "Devika & Sameer",
    ],
    baraat: [
      "The Courtyard",
      "Garden Pavilion",
      "Mehendi",
      "Sangeet",
      "Pheras",
      "Reception",
      "Juhi & Prakash",
      "Sneha & Rahul",
    ],
    pichwai: [
      "Lotus Haveli",
      "Courtyard Garden",
      "Pithi",
      "Garba",
      "Wedding",
      "Family dinner",
      "Kajal & Jayesh",
      "Rupa & Amit",
    ],
    pheras: [
      "The Riverside Pavilion",
      "Ghat Terrace",
      "Haldi",
      "Sangeet",
      "Saat Phere",
      "Dinner",
      "Veena & Ashok",
      "Uma & Dinesh",
    ],
    udaipur: [
      "The Palace Courtyard",
      "The Lake Garden",
      "Mehendi",
      "Sangeet",
      "Wedding",
      "Reception",
      "Naina & Aditya",
      "Kavita & Raj",
    ],
    genda: [
      "Marigold Hall",
      "Garden Court",
      "Haldi",
      "Sangeet",
      "Pheras",
      "Wedding feast",
      "Preeti & Sudhir",
      "Suman & Deepak",
    ],
    romance: [
      "The Glasshouse",
      "Rose Garden",
      "Garden brunch",
      "Welcome dinner",
      "Wedding",
      "Reception",
      "Meena & Anil",
      "Nalini & Rakesh",
    ],
  }[theme];
  const courtyard = venue + ", " + town;
  const garden = gardenName + ", " + town;
  const morning = ["muhurtham", "mayil"].includes(theme);
  const stories: Record<Exclude<Theme, Edition>, string> = {
    udaipur:
      "A sudden shower stopped the last ferry. By the time the rain passed, we had shared a pot of chai and planned a second trip across the lake.",
    sangeet:
      "We were the last ones on the dance floor at a friend’s wedding. At two in the morning, the DJ finally gave us the aux cable.",
    romance:
      "Karan turned up for a life drawing class on the wrong Saturday. Sara moved her bag so he could sit down anyway.",
    genda:
      "We have two versions of how we met. The only part we agree on is that it began with a second plate of jalebi in Sarafa Bazaar.",
    baraat:
      "A delayed train, two middle berths and a pack of cards. By the time we got to Delhi, we’d made plans for the return journey.",
    pichwai:
      "A tiny painting of a lotus hangs in our hallway. It came from a workshop where we spent our first Sunday together, sharing a single brush.",
    pheras:
      "We met on the steps at Assi Ghat. Some mornings we still get up before sunrise and walk the long way back along the river.",
    jaipur:
      "We climbed six flights of stairs to a rooftop for the kite festival. We spent the afternoon untangling our lines. The next year, we brought one kite.",
    muhurtham:
      "Arjun knew the flower seller by name. Meera knew which lane always smelled of jasmine. On our first walk through Madurai, it turned out we’d been taking the same route for years.",
    shikara:
      "On our first date, the rain kept us in a little tea shop for three hours. Every monsoon since, we’ve gone back for a cup of kahwa and the table by the window.",
    filmy:
      "We bought tickets to the same film, argued about the ending all the way home and met for a second screening the very next day.",
    goa: "A borrowed surfboard, two spectacular wipeouts and a long walk along the shore. Seven summers later, we’re back on the beach where we met.",
    noor: "We lived three streets apart for years. It took a friend’s wedding in another city to put us at the same table.",
    mayil:
      "We first spoke over filter coffee after a December concert. By the end of the season, we knew each other’s favourite songs by heart.",
    gulab:
      "Zain saved the last seat on the terrace for me. We talked until the lanterns went out, and now we’d love you to join us under those same lights.",
  };
  const [closing, rsvpQuestion] = {
    gulab: ["We’ll save you a seat on the terrace.", "Will you join us for the walima?"],
    shikara: ["Until we meet by the water.", "Which day shall we send a boat to the jetty?"],
    filmy: ["See you at the premiere!", "What song should play over the end credits?"],
    noor: ["With love, always.", "Is there anything we can arrange for you?"],
    mayil: ["Join us for coffee after the concert.", "Any requests for the musicians?"],
    goa: ["See you at sunset.", "Do you need a ride from the station?"],
    sangeet: ["Save us the last dance.", "What song will get you on the dance floor?"],
    muhurtham: ["We look forward to your blessings.", "Will you be here in time for breakfast?"],
    jaipur: ["Meet us beneath the lanterns.", "Which evening will you arrive?"],
    baraat: ["See you at the first stop!", "Where should the wedding bus pick you up?"],
    pichwai: ["With love from both our families.", "Will you stay for the garba?"],
    pheras: ["Join us by the river.", "Would you like to share a boat to the ghat?"],
    udaipur: ["See you across the lake.", "Can we reserve a place for you on the ferry?"],
    genda: ["There’ll be jalebis for everyone.", "Any food allergies we should know about?"],
    romance: [
      "Meet us in the rose garden.",
      "Is there a favourite flower we can put at your table?",
    ],
  }[theme];
  return {
    ...emptyInvitation(theme),
    first,
    second,
    city,
    closing,
    rsvpQuestion,
    ...(
      {
        mayil: { greeting: "With the blessings of our families" },
        shikara: { greeting: "Join us by the lake" },
        goa: { greeting: "We’re getting married!" },
        gulab: { greeting: "With love, we invite you to the wedding of" },
        filmy: { greeting: "Starring in their very own love story" },
        noor: { greeting: "An invitation to the wedding of" },
        sangeet: { greeting: "We’re getting married!" },
        romance: { greeting: "A wedding in the garden" },
        genda: { greeting: "With the blessings of our families" },
        udaipur: { greeting: "Together with our families" },
        pichwai: { greeting: "The wedding of" },
        pheras: { greeting: "With the blessings of our families" },
        jaipur: { greeting: "An evening in the Pink City" },
      } as Partial<Record<Theme, Partial<Invitation>>>
    )[theme],
    cover: theme === "noor" ? photo("sunlight") : theme === "romance" ? photo("canopy") : "",
    ...(theme === "muhurtham" && {
      firstIntroPhoto: 0,
      secondIntroPhoto: 1,
      firstIntro:
        "My grandmother taught me to string jasmine. On our wedding morning, we’ll be making the garlands together.",
      secondIntro:
        "I keep a little notebook of places to take Meera. The first entry was the flower market at dawn.",
    }),
    photos,
    story: stories[theme],
    family: hosts + "\n&\n" + cohosts,
    ceremony: {
      name: ceremonyName,
      time: weekend.wedding + (morning ? "09:30" : "17:30"),
      venue: courtyard,
      note: "Traditional attire",
    },
    events: [
      {
        name: welcome,
        time: weekend.eve + (welcome.includes("lunch") ? "12:30" : "11:00"),
        venue: garden,
        note: /Haldi|Mehendi|Pithi/.test(welcome) ? "Wear your brightest colours" : "",
      },
      {
        name: evening,
        time: weekend.eve + "19:00",
        venue: courtyard,
        note: /Sangeet|Garba/.test(evening) ? "Bring your dancing shoes" : "",
      },
      {
        name: meal,
        time:
          (theme === "gulab" ? weekend.tomorrow : weekend.wedding) + (morning ? "12:30" : "20:00"),
        venue: garden,
        note: morning ? "Served on banana leaves" : theme === "goa" ? "Bare feet welcome" : "",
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
export function formatTime(time: string, withTime = false, language = "en") {
  const date = instant(time);
  if (!Number.isFinite(date.getTime())) return "";
  return (
    new Intl.DateTimeFormat(language + "-IN", {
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
export function photoPaths(data: { cover: string; photos: string[]; extras?: Extra[] }) {
  return [
    data.cover,
    ...data.photos,
    ...(data.extras ?? []).map((item) => (item.kind === "image" ? item.src : "")),
  ].filter(Boolean);
}
export function replacePhotos(data: Invitation, images: string[]): Invitation {
  const first = data.cover ? 1 : 0;
  let index = first + data.photos.length;
  return {
    ...data,
    cover: data.cover ? images[0] : "",
    photos: images.slice(first, index),
    extras: data.extras?.map((item) =>
      item.kind === "image" ? { ...item, src: images[index++] } : item,
    ),
  };
}

// Hidden sections stay editable by the owner and never travel in the guest page payload.
export function guestView(data: Invitation): Invitation {
  const { order } = data;
  return {
    ...data,
    ...visibleDetails(data),
    cover: data.looks?.portrait?.hidden ? "" : data.cover,
    greeting: data.looks?.greeting?.hidden ? "" : data.greeting,
    city: data.looks?.city?.hidden ? "" : data.city,
    closing: data.looks?.closing?.hidden ? "" : data.closing,
    extras: data.extras?.filter(
      (item) => !item.look.hidden && (!isSection(item.parent) || order.includes(item.parent)),
    ),
    looks:
      data.looks &&
      Object.fromEntries(
        Object.entries(data.looks).filter(([id]) => !isSection(id) || order.includes(id)),
      ),
    family: order.includes("family") && !data.looks?.familyText?.hidden ? data.family : "",
    story: order.includes("story") && !data.looks?.storyText?.hidden ? data.story : "",
    photos: order.includes("gallery") ? data.photos : [],
    ceremony: order.includes("events")
      ? data.ceremony
      : { name: "", venue: "", note: "", time: data.ceremony.time },
    events: order.includes("events") ? data.events : [],
  };
}

// The form stores Indian wall time. Export UTC so phone calendars can localise it.
export function calendarFile(event: Celebration, created: Date, uid: string) {
  const stamp = (date: Date) => date.toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z";
  const escape = (text: string) => text.replace(/([\\;,])/g, "\\$1").replace(/\r\n?|\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bondify//Wedding//EN",
    "BEGIN:VEVENT",
    "UID:" + uid + "@bondify.art",
    "DTSTAMP:" + stamp(created),
    "DTSTART:" + stamp(instant(event.time)),
    "SUMMARY:" + escape(event.name),
    "LOCATION:" + escape(event.venue),
    "DESCRIPTION:" + escape(event.note),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  // Fold long addresses without splitting a UTF-8 character.
  const encoder = new TextEncoder();
  return lines
    .map((line) => {
      let bytes = 0,
        output = "";
      for (const point of line) {
        const size = encoder.encode(point).length;
        if (bytes + size > 75) {
          output += "\r\n ";
          bytes = 1;
        }
        bytes += size;
        output += point;
      }
      return output;
    })
    .join("\r\n");
}
