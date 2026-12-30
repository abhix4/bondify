import type { Invitation } from "./model";
import type { fonts, Section } from "./layout";
type Font = keyof typeof fonts;

function edition(
  name: string,
  category: string,
  art: string,
  ink: string,
  paper: string,
  font: Font,
  heading: Font,
  description: string,
  greeting: string,
  gesture = "scroll",
) {
  return {
    name,
    category,
    art: "/weddings/collection/" + art + (art === "mandap" || art === "alpana" ? ".svg" : ".webp"),
    ink,
    paper,
    font,
    heading,
    description,
    greeting,
    gesture,
    opening: "collection" as const,
  };
}

export const collection = {
  rajwada: edition(
    "Rajwada",
    "Royal",
    "rajwada",
    "#722d31",
    "#fff5e3",
    "cormorant",
    "italiana",
    "Rose sandstone doors open onto a miniature palace garden.",
    "Together with our families",
    "doors",
  ),
  gulmohar: edition(
    "Gulmohar",
    "Botanical",
    "gulmohar",
    "#773220",
    "#fff9ef",
    "instrument",
    "fraunces",
    "Scarlet branches unfold across warm botanical paper.",
    "Under the trees where we first met",
  ),
  editorial: edition(
    "The Wedding Editorial",
    "Modern",
    "editorial",
    "#201e1c",
    "#f8f6f0",
    "bodoni",
    "instrument",
    "An asymmetric fashion spread with a cinematic portrait reveal.",
    "A wedding in two portraits",
  ),
  shubh: edition(
    "Shubh Vivah",
    "Traditional",
    "shubh",
    "#9a291a",
    "#fff3d7",
    "serif",
    "serif",
    "A vermilion block print unfolds along the seams of the invitation.",
    "With the blessings of our families",
    "fold",
  ),
  kerala: edition(
    "Kerala",
    "Regional",
    "kerala",
    "#204233",
    "#fffbef",
    "italiana",
    "cormorant",
    "A kasavu-inspired edge and a slow reveal across the backwaters.",
    "With love from the backwaters",
  ),
  kolkata: edition(
    "Kolkata",
    "Regional",
    "alpana",
    "#962621",
    "#fff9ea",
    "cormorant",
    "instrument",
    "Alpana lines trace a crimson and ivory bookplate.",
    "সপরিবারে আমন্ত্রণ",
  ),
  mehfil: edition(
    "Mehfil",
    "Royal",
    "mehfil",
    "#f5dbab",
    "#08272d",
    "instrument",
    "italiana",
    "Candlelight fills a midnight arch as the evening begins.",
    "An evening in your company",
  ),
  bollywood: edition(
    "The Bollywood Premiere",
    "Hand-drawn",
    "bollywood",
    "#912a22",
    "#ffdf8c",
    "shrikhand",
    "shrikhand",
    "A hand-printed title sequence with a chapter for each event.",
    "Together on the big day",
  ),
  letter: edition(
    "The Love Letter",
    "Modern",
    "letter",
    "#55392f",
    "#fff9ed",
    "script",
    "instrument",
    "Lift a sealed flap to read a letter with pressed flowers.",
    "To the people we love most",
    "letter",
  ),
  haldi: edition(
    "Haldi & Marigold",
    "Traditional",
    "haldi",
    "#a10a43",
    "#fff7e7",
    "script",
    "shrikhand",
    "A bright marigold curtain and a scalloped pink paper frame.",
    "With joy in our hearts, we invite you to celebrate",
  ),
  himalayan: edition(
    "The Himalayan Wedding",
    "Destination",
    "himalayan",
    "#273b35",
    "#f4f1e7",
    "instrument",
    "cormorant",
    "Mountain mist gives way to layers of pine forest.",
    "Join us above the clouds",
  ),
  mandap: edition(
    "Modern Mandap",
    "Modern",
    "mandap",
    "#272722",
    "#fbf8ee",
    "italiana",
    "outfit",
    "Four fine strokes draw a canopy over a typographic invitation.",
    "The wedding of",
  ),
  lotus: edition(
    "Pichwai",
    "Botanical",
    "lotus",
    "#ffdebe",
    "#073c34",
    "cormorant",
    "italiana",
    "Painted lotuses and paired herons emerge from a green pond.",
    "We invite you to celebrate our marriage",
  ),
  storybook: edition(
    "Our Story",
    "Hand-drawn",
    "story",
    "#492e24",
    "#fcf4e5",
    "caveat",
    "fraunces",
    "Photographs and handwritten memories settle into a scrapbook.",
    "Look how far we’ve come",
  ),
  saanjh: edition(
    "Saanjh",
    "Destination",
    "saanjh",
    "#6b3025",
    "#fceadd",
    "instrument",
    "bodoni",
    "Watch the light turn from amber to dusk over the lake.",
    "As the sun sets, we begin",
  ),
} as const;

export type Edition = keyof typeof collection;
export function isEdition(key: string): key is Edition {
  return Object.hasOwn(collection, key);
}
export const editions = Object.keys(collection) as Edition[];
const sequences: Partial<Record<Edition, Section[]>> = {
  editorial: ["story", "gallery", "events", "family", "countdown", "rsvp"],
  shubh: ["family", "events", "countdown", "story", "gallery", "rsvp"],
  kerala: ["family", "countdown", "events", "gallery", "story", "rsvp"],
  kolkata: ["family", "story", "events", "countdown", "gallery", "rsvp"],
  mehfil: ["events", "family", "story", "gallery", "countdown", "rsvp"],
  bollywood: ["story", "events", "gallery", "family", "countdown", "rsvp"],
  letter: ["story", "family", "gallery", "events", "countdown", "rsvp"],
  haldi: ["events", "gallery", "countdown", "story", "family", "rsvp"],
  himalayan: ["countdown", "events", "story", "gallery", "family", "rsvp"],
  mandap: ["events", "family", "gallery", "countdown", "story", "rsvp"],
  lotus: ["family", "events", "gallery", "story", "countdown", "rsvp"],
  storybook: ["story", "gallery", "countdown", "events", "family", "rsvp"],
  saanjh: ["story", "countdown", "events", "gallery", "family", "rsvp"],
};
export function defaultOrder(key: Edition) {
  return sequences[key]?.slice();
}

// Example content is used only by discovery and previews. Personal invitations start empty.
const samples: Record<Edition, [string, string, string, string, string, string, string]> = {
  rajwada: [
    "Mira",
    "Aditya",
    "Jaipur",
    "Kesar Courtyard",
    "Wedding",
    "Mehendi",
    "We saw the city turn pink from the terrace that evening. Neither of us remembers the concert we were meant to be watching.",
  ],
  gulmohar: [
    "Avni",
    "Dhruv",
    "Vadodara",
    "Gulmohar Gardens",
    "Wedding",
    "Garba",
    "Every summer our lane fills with red petals. We met on that lane, walking home from different colleges, slowing down on purpose.",
  ],
  editorial: [
    "Ira",
    "Aman",
    "New Delhi",
    "The Gallery",
    "Ceremony",
    "Welcome dinner",
    "One shared studio. Two separate desks. A roll of film we kept for the day we moved into our first home.",
  ],
  shubh: [
    "Nandini",
    "Raghav",
    "Lucknow",
    "Amaltas Bagh",
    "Pheras",
    "Haldi",
    "Our mothers met first, on a morning walk. Somehow they managed to introduce us without letting on that they had been planning it for a year.",
  ],
  kerala: [
    "Anna",
    "Joseph",
    "Kumarakom",
    "The Lake House",
    "Wedding ceremony",
    "Family supper",
    "One summer we took the long ferry instead of the bus. We’ve taken the long way home ever since.",
  ],
  kolkata: [
    "মেঘলা",
    "ঋদ্ধি",
    "কলকাতা",
    "Bakul Courtyard",
    "Wedding",
    "Gaye holud",
    "College Street gave us a secondhand book with a train ticket tucked inside. We still keep that ticket between the same two pages.",
  ],
  mehfil: [
    "Zoya",
    "Idris",
    "Hyderabad",
    "Chandni Hall",
    "Nikah",
    "Mehendi",
    "It was the last ghazal of the night when we finally spoke. Years later we are still building a shared collection of poems.",
  ],
  bollywood: [
    "Tara",
    "Veer",
    "Mumbai",
    "Rivoli Lawns",
    "Wedding",
    "Sangeet",
    "A double booking at a tiny cinema put us in the same seat. We spent the interval arguing about the plot and the next five years watching films together.",
  ],
  letter: [
    "Diya",
    "Reuben",
    "Bengaluru",
    "Lavender House",
    "Vows",
    "Garden lunch",
    "We have kept every postcard from our years apart. This is the one we have been waiting to send together. We hope you will be there to read the next page with us.",
  ],
  haldi: [
    "Aditi",
    "Samar",
    "Pune",
    "The Mango Grove",
    "Wedding",
    "Haldi",
    "Our first photograph together is mostly a blur of yellow. Our friends were dancing, the flowers were flying and we were laughing too much to stand still.",
  ],
  himalayan: [
    "Noor",
    "Kabir",
    "Dharamshala",
    "Cedar Ridge",
    "Wedding ceremony",
    "Welcome tea",
    "We took the wrong turn on a walk and found a clearing above the valley. We have come back each year to watch the sun rise.",
  ],
  mandap: [
    "Anika",
    "Dev",
    "Ahmedabad",
    "The Courtyard",
    "Wedding",
    "Dinner",
    "We were neighbours for three years before a power cut brought us both to the same rooftop.",
  ],
  lotus: [
    "Kavya",
    "Mihir",
    "Udaipur",
    "Lotus Terrace",
    "Wedding",
    "Mehendi",
    "We used to draw the birds by the lake on Sunday mornings. Our favourite sketch is the one where we drew each other.",
  ],
  storybook: [
    "Nina",
    "Sid",
    "Mumbai",
    "Sea View Pavilion",
    "Ceremony",
    "Sundowner",
    "Three little things we kept from the last six years.",
  ],
  saanjh: [
    "Rhea",
    "Arjun",
    "Udaipur",
    "The West Terrace",
    "Sunset ceremony",
    "Welcome supper",
    "The evening light across the lake has a way of making us pause. We want to spend the last light of this day surrounded by you.",
  ],
};
export function sampleDetails(
  theme: Edition,
  { eve, wedding, tomorrow }: { eve: string; wedding: string; tomorrow: string },
): Partial<Invitation> {
  const [first, second, city, venue, ceremony, prelude, story] = samples[theme];
  const garden = venue + ", " + city;
  const late = ["mehfil", "bollywood", "saanjh", "editorial", "rajwada"].includes(theme);
  const eveningPrelude = late || ["kerala", "gulmohar", "mandap", "storybook"].includes(theme);
  const photo = "/weddings/collection/";
  return {
    first,
    second,
    city,
    story,
    language: theme === "kolkata" ? "bn" : "en",
    family:
      theme === "editorial" || theme === "storybook" || theme === "mandap"
        ? ""
        : "Together with our parents and grandparents, we look forward to welcoming you.",
    closing:
      theme === "letter"
        ? "With all our love, always."
        : theme === "storybook"
          ? "Let’s make another memory."
          : "We can’t wait to see you.",
    ceremony: {
      name: ceremony,
      time: wedding + (late ? "17:30" : "10:30"),
      venue: garden,
      note: theme === "himalayan" ? "Bring a warm layer for the terrace." : "",
    },
    events: [
      {
        name: prelude,
        time: eve + (eveningPrelude ? "18:00" : theme === "himalayan" ? "16:00" : "11:00"),
        venue: "Garden Terrace, " + city,
        note: theme === "haldi" ? "Wear a colour you love." : "",
      },
      {
        name: theme === "mehfil" ? "Walima" : late ? "Dinner" : "Reception",
        time: theme === "mehfil" ? tomorrow + "19:30" : wedding + "19:30",
        venue: garden,
        note: "",
      },
    ],
    photos:
      theme === "storybook"
        ? ["/weddings/terrace.webp", ...[1, 2, 3].map((i) => photo + "memory-" + i + ".webp")]
        : [],
    milestones:
      theme === "storybook"
        ? [
            {
              when: "Monsoon, 2022",
              text: "Two cutting chais and one very small umbrella.",
              photo: 1,
            },
            {
              when: "July, 2024",
              text: "The taxi ride to our first home. We carried the plants on our laps.",
              photo: 2,
            },
            { when: "December, 2026", text: "The walk we took just after saying yes.", photo: 3 },
          ]
        : undefined,
    ...(theme === "kolkata"
      ? {
          story:
            "কলেজ স্ট্রিটের একটা পুরোনো বইয়ের ভাঁজে লুকিয়ে ছিল ট্রেনের টিকিট। আজও সেই পাতাতেই টিকিটটা রেখে দিয়েছি।",
          family: "আমাদের দুই পরিবারের ভালোবাসা ও আশীর্বাদ নিয়ে নতুন পথ চলা শুরু করছি।",
          closing: "আপনাদের অপেক্ষায় রইলাম।",
          ceremony: {
            name: "বিবাহ",
            time: wedding + "18:00",
            venue: "বকুল বাগান, কলকাতা",
            note: "",
          },
          events: [
            { name: "গায়ে হলুদ", time: wedding + "10:00", venue: "বকুল বাগান, কলকাতা", note: "" },
            { name: "বৌভাত", time: tomorrow + "19:30", venue: "নন্দন ভবন, কলকাতা", note: "" },
          ],
        }
      : {}),
    travel:
      theme === "himalayan"
        ? "We’ll meet at the lower car park for the short drive up the hill."
        : theme === "kerala"
          ? "A boat will meet guests at the village jetty half an hour before the ceremony."
          : "",
    stay:
      theme === "himalayan"
        ? "Rooms are set aside at Cedar Ridge for both nights. Please include your arrival day in your reply."
        : "",
  };
}
