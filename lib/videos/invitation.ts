import { illustrated, stories, weddingCards, type Story } from "./stories";
import { traditions } from "./traditions";
import type { Tradition } from "./traditions/types";

export const occasions = [
  "Wedding",
  "Save the date",
  "Engagement",
  "Reception",
  "Anniversary",
] as const;
export type Occasion = (typeof occasions)[number];

export const languages = { en: "English", hi: "हिन्दी • Hindi", mr: "मराठी • Marathi" };
export type Language = keyof typeof languages;

export interface Template {
  story?: Story;
  tradition?: Tradition;
  id: string;
  sample: { names: [string, string]; venue: string; date: string };
  name: string;
  art: string;
  ink: string;
  gold: string;
  middle: number;
  backdrop: string;
  style: string;
  tags: string;
  occasions: [Occasion, ...Occasion[]];
}

// The first occasion provides the example shown in the unfiltered gallery.
const originals: Template[] = [
  {
    id: "jaipur",
    name: "Jaipur Ride",
    art: "jaipur",
    sample: { names: ["Tara", "Raghav"], venue: "Sisodia Garden, Jaipur", date: "2028-11-18" },
    ink: "#82233c",
    gold: "#b37932",
    middle: 490,
    backdrop: "#ebb19a",
    style: "Story",
    tags: "jaipur rajasthan rickshaw bicycle street haveli scroll Indian baraat mehndi sangeet cycle",
    occasions: ["Wedding", "Engagement", "Save the date", "Reception", "Anniversary"],
  },
  {
    id: "jodhpur",
    name: "Jodhpur Baraat",
    art: "jodhpur",
    sample: { names: ["Rhea", "Ishaan"], venue: "Maan Bagh, Jodhpur", date: "2028-12-09" },
    ink: "#194563",
    gold: "#b47b31",
    middle: 491,
    backdrop: "#91bdc9",
    style: "Story",
    tags: "royal Rajasthan elephant blue city baraat palace street twilight procession haldi sangeet",
    occasions: ["Wedding", "Engagement", "Reception", "Anniversary", "Save the date"],
  },
  {
    id: "vows",
    name: "Lake Vows",
    art: "vows",
    sample: { names: ["Anika", "Vir"], venue: "Jagmandir Island, Udaipur", date: "2028-02-19" },
    ink: "#692c48",
    gold: "#a45c35",
    middle: 469,
    backdrop: "#f2c8c2",
    style: "Floral",
    tags: "Rajasthani Udaipur mandap wedding watercolour lake wedding vows",
    occasions: ["Wedding", "Engagement", "Save the date", "Anniversary"],
  },
  {
    id: "mirror",
    name: "Mirror Ballroom",
    art: "vows",
    sample: { names: ["Zara", "Aman"], venue: "Sheesh Mahal, Amber", date: "2028-12-02" },
    ink: "#fff1ce",
    gold: "#f1cd90",
    middle: 510,
    backdrop: "#b4b5d2",
    style: "Royal",
    tags: "sangeet disco reception black tie music party ballroom evening lights",
    occasions: ["Reception", "Wedding", "Engagement", "Anniversary"],
  },
  {
    id: "palace",
    sample: { names: ["Mira", "Aditya"], venue: "Rambagh Palace, Jaipur", date: "2028-02-12" },
    name: "Palace",
    art: "rajwada",
    ink: "#77253b",
    gold: "#b37c3f",
    middle: 502,
    backdrop: "#e9beb5",
    style: "Royal",
    tags: "Jaipur Rajasthani palace wedding",
    occasions: ["Wedding", "Engagement", "Reception", "Anniversary"],
  },
  {
    id: "lotus",
    sample: { names: ["Ira", "Kabir"], venue: "The Lotus Court, Udaipur", date: "2028-10-21" },
    name: "Lotus Lake",
    art: "lotus",
    ink: "#fff0d1",
    gold: "#f1b296",
    middle: 560,
    backdrop: "#accab7",
    style: "Floral",
    tags: "pond botanical night",
    occasions: ["Engagement", "Wedding", "Reception", "Anniversary"],
  },
  {
    id: "party",
    sample: { names: ["Aarav", "Riya"], venue: "The Pink Parlour, Mumbai", date: "2028-05-06" },
    name: "Confetti",
    art: "cake",
    ink: "#74214a",
    gold: "#cd4960",
    middle: 545,
    backdrop: "#ffdbb2",
    style: "Playful",
    tags: "wedding anniversary cake balloons pastel",
    occasions: ["Anniversary"],
  },
  {
    id: "home",
    sample: { names: ["Anjali", "Manu"], venue: "Lake View Resort, Kochi", date: "2028-01-15" },
    name: "Backwaters",
    art: "kerala",
    ink: "#25533f",
    gold: "#ab7028",
    middle: 491,
    backdrop: "#c3d8c7",
    style: "Scenic",
    tags: "Kerala South Indian wedding backwaters",
    occasions: ["Wedding", "Engagement", "Save the date"],
  },
  {
    id: "moon",
    sample: { names: ["Noor", "Zayan"], venue: "The Courtyard, Lucknow", date: "2028-11-18" },
    name: "Moonlight",
    art: "mehfil",
    ink: "#ffe8bd",
    gold: "#e2b768",
    middle: 519,
    backdrop: "#acc7ce",
    style: "Royal",
    tags: "night nikah courtyard stars",
    occasions: ["Reception", "Wedding", "Engagement", "Anniversary"],
  },
  {
    id: "garden",
    sample: { names: ["Anya", "Rohan"], venue: "Gulmohar Garden, Pune", date: "2028-03-11" },
    name: "Garden",
    art: "gulmohar",
    ink: "#315336",
    gold: "#b75935",
    middle: 653,
    backdrop: "#e2c9b0",
    style: "Floral",
    tags: "spring red flowers minimalist",
    occasions: ["Anniversary", "Wedding", "Engagement"],
  },
  {
    id: "road",
    sample: { names: ["Zoya", "Karan"], venue: "Palm Beach, Goa", date: "2028-12-23" },
    name: "Getaway",
    art: "bollywood",
    ink: "#134858",
    gold: "#bb4527",
    middle: 418,
    backdrop: "#acd6d9",
    style: "Playful",
    tags: "Goa destination beach car travel party",
    occasions: ["Save the date", "Reception", "Engagement"],
  },
  {
    id: "bloom",
    sample: { names: ["Diya", "Arjun"], venue: "Haveli Gardens, Jodhpur", date: "2028-04-08" },
    name: "Marigold",
    art: "haldi",
    ink: "#fff3cd",
    gold: "#ffce6a",
    middle: 620,
    backdrop: "#f5c17c",
    style: "Traditional",
    tags: "Hindu Haldi Mehndi flowers puja",
    occasions: ["Wedding", "Engagement"],
  },
  {
    id: "sunset",
    sample: { names: ["Meher", "Dev"], venue: "Lake Pichola, Udaipur", date: "2028-02-19" },
    name: "Afterglow",
    art: "saanjh",
    ink: "#fff4da",
    gold: "#f9ce70",
    middle: 434,
    backdrop: "#e9b8a1",
    style: "Scenic",
    tags: "lake sunset silhouette evening",
    occasions: ["Reception", "Anniversary", "Save the date", "Wedding"],
  },
  {
    id: "letter",
    sample: { names: ["Rose", "Eli"], venue: "The Conservatory, Bengaluru", date: "2028-08-26" },
    name: "Wildflower",
    art: "letter",
    ink: "#63384c",
    gold: "#9c7853",
    middle: 620,
    backdrop: "#d7c3cd",
    style: "Floral",
    tags: "pressed flowers pastel minimalist",
    occasions: ["Engagement", "Save the date", "Anniversary"],
  },
  {
    id: "mandap",
    sample: { names: ["Kavya", "Rishi"], venue: "Mogra Baug, Nashik", date: "2028-11-25" },
    name: "Mandap",
    art: "shubh",
    ink: "#9c291d",
    gold: "#bd6b21",
    middle: 510,
    backdrop: "#efc1ad",
    style: "Traditional",
    tags: "Hindu Marathi mandap elephant puja",
    occasions: ["Wedding", "Engagement"],
  },
  {
    id: "mountain",
    sample: { names: ["Aarya", "Veer"], venue: "Pinewood Estate, Shimla", date: "2028-10-07" },
    name: "Pine Ridge",
    art: "himalayan",
    ink: "#fff8e8",
    gold: "#f8cd8c",
    middle: 440,
    backdrop: "#c2ccda",
    style: "Scenic",
    tags: "Himalayan mountain travel minimalist pines destination",
    occasions: ["Save the date", "Wedding", "Anniversary"],
  },
];

// Keep the two original processions and shorter invitations easy to find alongside the new films.
const earlier = stories.filter((story) => story.style === "Story");
export const templates = [
  ...traditions.slice(0, 4),
  ...illustrated,
  ...weddingCards.slice(0, 4),
  ...originals.slice(0, 2),
  ...traditions.slice(4, 10),
  ...weddingCards.slice(4),
  ...traditions.slice(10, 18),
  ...earlier.slice(0, 4),
  ...originals.slice(2, 6),
  ...traditions.slice(18, 26),
  ...earlier.slice(4, 10),
  ...originals.slice(6, 10),
  ...traditions.slice(26),
  ...earlier.slice(10, 17),
  ...originals.slice(10),
  ...earlier.slice(17),
];

export function supports(template: Template, occasion: Occasion) {
  return template.occasions.includes(occasion);
}

export function editorPath(template: Template, occasion: Occasion) {
  return "/videos/create?" + new URLSearchParams({ template: template.id, occasion });
}

export const width = 720;
export const height = 1280;
export function artworkPath(template: Template) {
  const folder = template.tradition
    ? "/videos/traditions/"
    : template.story
      ? "/videos/stories/"
      : isStreet(template) || template.art === "vows" || template.art === "cake"
        ? "/videos/"
        : "/weddings/collection/";
  return "/videos/illustrated" + folder + template.art + ".webp";
}

export function isStreet(template: Template) {
  return template.id === "jaipur" || template.id === "jodhpur";
}
export function posterTime(template: Template) {
  return template.story ? template.story.pace[0] * 0.44 : isStreet(template) ? 3.6 : 2.5;
}
export function hasVenues(template: Template) {
  return (
    !!template.story ||
    isStreet(template) ||
    ["palace", "moon", "bloom", "mandap", "vows", "mirror"].includes(template.id)
  );
}
export const venueStyles = {
  auto: "Match event",
  original: "Keep cover artwork",
  destination: "Destination view",
  vows: "Lakeside mandap",
  mehndi: "Mehndi garden",
  haldi: "Haldi courtyard",
  sangeet: "Mirror ballroom",
};
export type VenueStyle = keyof typeof venueStyles;
export function venueFor(item: VideoEvent): Exclude<VenueStyle, "auto"> {
  if (item.setting && item.setting !== "auto") return item.setting;
  if (/nikah|nikkah|निकाह/i.test(item.event)) return "original";
  if (
    /me?h[ae]?ndi|henna|engagement|ring ceremony|मेह[ंँ]?दी|सगाई|साखरपुडा|अंगूठी|अंगठी/i.test(
      item.event,
    )
  )
    return "mehndi";
  if (/haldi|pithi|p[ou]+ja|turmeric|lunch|दोपहर|दुपार|हल्दी|हळद|पूजा/i.test(item.event))
    return "haldi";
  if (/anniversary|सालगिरह|लग्नाचा वाढदिवस/i.test(item.event)) return "vows";
  if (
    /sangeet|sangit|cocktail|party|cake cutting|केक|dance|reception|dinner|संगीत|स्वागत|रात्र/i.test(
      item.event,
    )
  )
    return "sangeet";
  return "vows";
}
export const maxEvents = 5;
export const maxPhotos = 3;
export const fonts = ["Original", "Classic", "Script", "Modern"] as const;
export type Font = (typeof fonts)[number];

const translations = {
  Wedding: ["शुभ विवाह", "शुभविवाह"],
  "Save the date": ["तारीख़ याद रखें", "तारीख लक्षात ठेवा"],
  Engagement: ["सगाई", "साखरपुडा"],
  Reception: ["स्वागत समारोह", "स्वागत समारंभ"],
  Anniversary: ["शादी की सालगिरह", "लग्नाचा वाढदिवस"],
  Haldi: ["हल्दी", "हळद"],
  Mehndi: ["मेहंदी", "मेहंदी"],
  Sangeet: ["संगीत", "संगीत"],
  Pooja: ["पूजा", "पूजा"],
  Lunch: ["दोपहर का भोजन", "दुपारचे जेवण"],
  Dinner: ["रात्रि भोज", "रात्रीचे जेवण"],
  "Cake cutting": ["केक कटिंग", "केक कापण्याचा कार्यक्रम"],
  "Ring ceremony": ["अंगूठी की रस्म", "अंगठी समारंभ"],
  "The wedding of": ["शुभ विवाह", "शुभविवाह"],
  "Celebrating the engagement of": ["सगाई समारोह", "साखरपुडा समारंभ"],
  "A reception in honour of": ["विवाह स्वागत समारोह", "विवाह स्वागत समारंभ"],
  "You’re invited": ["सादर निमंत्रण", "सप्रेम निमंत्रण"],
  "We’d love to celebrate with you.": [
    "आपकी उपस्थिति की प्रतीक्षा रहेगी।",
    "आपल्या उपस्थितीची आतुरतेने वाट पाहत आहोत.",
  ],
};
type Phrase = keyof typeof translations;
export const suggestions: Record<Occasion, Phrase[]> = {
  Wedding: ["Haldi", "Mehndi", "Sangeet", "Wedding", "Reception"],
  "Save the date": ["Wedding", "Reception"],
  Engagement: ["Ring ceremony", "Sangeet", "Dinner"],
  Reception: ["Wedding", "Reception", "Dinner"],
  Anniversary: ["Pooja", "Cake cutting", "Dinner"],
};

export function translate(phrase: Phrase, language: Language) {
  return language === "en" ? phrase : translations[phrase][language === "hi" ? 0 : 1];
}
export interface VideoEvent {
  setting?: VenueStyle;
  id: number;
  event: string;
  date: string;
  time: string;
  venue: string;
}
export function newEvent(id: number, event: string): VideoEvent {
  return { id, event, date: "", time: "", venue: "" };
}
// Only the event headings are copied. Keep the user's own wedding details on the main event.
export function applyProgramme(tradition: Tradition, wedding: VideoEvent, firstId: number) {
  return tradition.programme.map((entry) =>
    entry.main ? { ...wedding, event: entry.event } : newEvent(firstId++, entry.event),
  );
}

export function eventSuggestions(template: Template, details: Details) {
  const { occasion, language } = details;
  return template.tradition && occasion === "Wedding"
    ? template.tradition.programme.map((item) => item.event)
    : suggestions[occasion].map((key) => translate(key, language));
}

const openings: Record<Occasion, Phrase> = {
  Wedding: "The wedding of",
  Engagement: "Celebrating the engagement of",
  Reception: "A reception in honour of",
  "Save the date": "Save the date",
  Anniversary: "You’re invited",
};
export function blankDetails(occasion: Occasion, language: Language = "en") {
  return {
    occasion,
    language,
    first: "",
    second: "",
    firstFamily: "",
    secondFamily: "",
    reverse: false,
    milestone: "",
    greeting: translate(openings[occasion], language),
    events: [newEvent(0, translate(occasion, language))],
    message: translate("We’d love to celebrate with you.", language),
    rsvp: "",
  };
}
export type Details = ReturnType<typeof blankDetails>;

export function sampleDetails(
  occasion: Occasion,
  language: Language = "en",
  template?: Template,
): Details {
  const sample = template?.sample;
  const details = blankDetails(occasion, language);
  const ceremony =
    occasion === "Wedding" ? template?.tradition?.programme.find((item) => item.main) : undefined;
  return {
    ...details,
    first: sample?.names[0] ?? "Mira",
    second: sample?.names[1] ?? "Aditya",
    milestone: occasion === "Anniversary" ? "25" : "",
    events: [
      {
        ...details.events[0],
        event: ceremony?.event ?? details.events[0].event,
        date: sample?.date ?? "2028-02-12",
        time: ceremony?.time ?? "18:30",
        venue: sample?.venue ?? "The Rose Garden, Jaipur",
      },
    ],
  };
}

// Localize stock copy while keeping personal wording and names as entered.
export function changeLanguage(details: Details, language: Language): Details {
  function localize(text: string) {
    const phrase = (Object.keys(translations) as Phrase[]).find(
      (key) => translate(key, details.language) === text,
    );
    return phrase ? translate(phrase, language) : text;
  }
  return {
    ...details,
    language,
    greeting:
      details.greeting === translate(openings[details.occasion], details.language)
        ? translate(openings[details.occasion], language)
        : details.greeting,
    message: localize(details.message),
    events: details.events.map((event) => ({ ...event, event: localize(event.event) })),
  };
}

export function invitationText(details: Details): Details {
  // Keep calendar days and wall times independent of the viewer's time zone.
  const locale = details.language + "-IN";
  const events = details.events.map((event) => {
    const day = new Date(event.date + "T00:00:00Z");
    const time = new Date("2000-01-01T" + event.time + "Z");
    return {
      ...event,
      date: Number.isNaN(+day)
        ? ""
        : day.toLocaleDateString(locale, {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          }),
      time: Number.isNaN(+time)
        ? ""
        : time.toLocaleTimeString(locale, {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
            timeZone: "UTC",
          }),
    };
  });
  const { first, second, firstFamily, secondFamily, reverse } = details;
  return {
    ...details,
    events,
    first: (reverse ? second : first).trim(),
    second: (reverse ? first : second).trim(),
    firstFamily: (reverse ? secondFamily : firstFamily).trim(),
    secondFamily: (reverse ? firstFamily : secondFamily).trim(),
  };
}

export function milestoneText(details: Details) {
  const { milestone, language, occasion } = details;
  const label = translate(occasion, language);
  if (!milestone) return label;
  const number = Number(milestone);
  const suffix =
    number % 100 >= 11 && number % 100 <= 13
      ? "th"
      : (({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[number % 10] ?? "th");
  if (language === "en") return number + suffix + " " + label;
  if (language === "hi") return number + "वीं " + label;
  return number + "वा " + label;
}

// A family page and additional photos only add time when they have content.
export function timeline(details: Details, photos: number, template?: Template) {
  const sceneSeconds = template && isStreet(template) ? 9 : 5;
  const pace = template?.story?.pace;
  const family = Boolean(details.firstFamily.trim() || details.secondFamily.trim());
  const eventsStart = family ? 2 : 1;
  const photosStart = eventsStart + details.events.length;
  const closing = photosStart + Math.max(0, photos - 1);
  function secondsAt(page: number) {
    if (!pace) return sceneSeconds;
    if (page === 0) return pace[0];
    if (page === closing) return pace[2];
    if (page >= photosStart) return 6;
    if (family && page === 1) return 7;
    return pace[1];
  }
  const starts = [0];
  for (let i = 0; i <= closing; i++) starts.push(starts[i] + secondsAt(i));
  const startAt = (page: number) => starts[page];
  function indexAt(t: number) {
    let i = 0;
    while (i < closing && t >= starts[i + 1]) i++;
    return i;
  }
  function programmeEntry(event: VideoEvent) {
    const label = event.event.trim().toLowerCase();
    return template?.tradition?.programme.find((item) => item.event.toLowerCase() === label);
  }
  function venueAt(page: number) {
    const event = details.events[page - eventsStart];
    if (!event || !template || !hasVenues(template)) return null;
    if (template.tradition) {
      // Both sets belong to this community. Ignore leftover settings from other templates.
      if (event.setting === "original") return null;
      if (event.setting === "destination") return "destination";
      const entry = programmeEntry(event);
      if (entry?.artwork) return entry.artwork === "cover" ? null : "destination";
      return (entry ? entry.main : event.id === 0) ? null : "destination";
    }
    const setting = venueFor(event);
    if (setting === "original") return null;
    if (setting === "destination") return template.story ? "destination" : "vows";
    if (setting === "vows" && template.story && (!event.setting || event.setting === "auto"))
      return "destination";
    return setting;
  }
  // In automatic mode the festivities take place in the film's own landscape.
  // Choosing a particular set in the editor always takes precedence.
  function celebrationAt(page: number) {
    if (!template?.story) return;
    const event = details.events[page - eventsStart];
    if (!event || (event.setting && event.setting !== "auto")) return;
    const venue = venueAt(page);
    if (venue === "haldi" || venue === "mehndi" || venue === "sangeet") return venue;
  }
  function paintingAt(page: number) {
    const event = details.events[page - eventsStart];
    if (!template?.story?.inserts || !event || (event.setting && event.setting !== "auto")) return;
    if (template.tradition) {
      const choice = programmeEntry(event)?.artwork;
      if (choice && choice !== "cover" && choice !== "detail") return choice;
      return;
    }
    const choice = venueFor(event);
    if (choice === "original" || choice === "destination") return;
    const key = choice === "vows" ? "wedding" : choice;
    if (template.story.inserts[key]) return key;
  }
  return {
    venueAt,
    celebrationAt,
    paintingAt,
    family,
    eventsStart,
    photosStart,
    closing,
    sceneSeconds,
    secondsAt,
    startAt,
    indexAt,
    duration: starts[closing + 1],
  };
}

// Gallery films demonstrate the sequence without inserting example events into a new invitation.
export function gallerySample(template: Template, occasion: Occasion) {
  const sample = sampleDetails(occasion, "en", template);
  if (template.tradition && occasion === "Wedding") {
    const [wedding] = sample.events;
    sample.events = template.tradition.programme.map((entry, i) => {
      const day = new Date(wedding.date + "T00:00:00Z");
      day.setUTCDate(day.getUTCDate() + entry.day);
      return {
        ...newEvent(entry.main ? 0 : i + 1, entry.event),
        date: day.toISOString().slice(0, 10),
        time: entry.time,
        venue: entry.venue,
      };
    });
  } else if ((isStreet(template) || template.story) && occasion === "Wedding") {
    const [wedding] = sample.events;
    const start = template.story?.start ?? (template.id === "jaipur" ? "Mehndi" : "Haldi");
    const [dayVenue, nightVenue] = template.story?.stops ?? [
      start === "Mehndi" ? "The Blue Garden" : "The Courtyard",
      "Sheesh Mahal",
    ];
    const day = new Date(wedding.date + "T00:00:00Z");
    day.setUTCDate(day.getUTCDate() - 1);
    const date = day.toISOString().slice(0, 10);
    sample.events = [
      {
        ...newEvent(1, start),
        date,
        time: "11:00",
        venue: dayVenue,
      },
      { ...newEvent(2, "Sangeet"), date, time: "19:00", venue: nightVenue },
      wedding,
    ];
  }
  return invitationText(sample);
}
