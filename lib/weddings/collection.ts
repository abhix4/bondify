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
    art: "/weddings/collection/" + art + (art === "alpana" ? ".svg" : ".webp"),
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

const watercolours = {
  phulkari: edition(
    "Phulkari",
    "Regional",
    "phulkari",
    "#76203b",
    "#fff4e2",
    "cormorant",
    "cormorant",
    "An Amritsar haveli in bloom, framed by rose petals and gold embroidery.",
    "The wedding of",
  ),
  chandni: edition(
    "Chandni",
    "Royal",
    "chandni",
    "#ffedcb",
    "#102341",
    "italiana",
    "instrument",
    "A moonlit palace, an indigo lake and a trail of gold stars.",
    "Under the same moon",
  ),
  palmgrove: edition(
    "Palm Grove",
    "Destination",
    "palmgrove",
    "#114c42",
    "#fff9ea",
    "bodoni",
    "bodoni",
    "Coral flowers and a seaside mandap under the palms of Goa.",
    "Join us by the sea",
  ),
};

export type Watercolour = keyof typeof watercolours;
export function isWatercolour(key: string): key is Watercolour {
  return Object.hasOwn(watercolours, key);
}

export const collection = {
  ...watercolours,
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
    "himalayan-dawn",
    "#273b35",
    "#f4f1e7",
    "instrument",
    "cormorant",
    "The first light of dawn falls over a mountain wedding.",
    "Join us above the clouds",
  ),
  mandap: edition(
    "Modern Mandap",
    "Modern",
    "mandap",
    "#344b39",
    "#fbf8ee",
    "italiana",
    "outfit",
    "A rose-covered pavilion and marigold garlands frame an ivory wedding folio.",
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
  phulkari: ["family", "countdown", "events", "story", "gallery", "rsvp"],
  chandni: ["story", "countdown", "events", "family", "gallery", "rsvp"],
  palmgrove: ["events", "gallery", "story", "family", "countdown", "rsvp"],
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
const samples: Record<
  Exclude<Edition, Watercolour>,
  [string, string, string, string, string, string, string]
> = {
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
type Weekend = { eve: string; wedding: string; tomorrow: string };

function watercolourSample(
  theme: Watercolour,
  { eve, wedding, tomorrow }: Weekend,
): Partial<Invitation> {
  const shared = { rsvpEvents: true, rsvpQuestion: "Any food allergies or requests for the DJ?" };
  switch (theme) {
    case "phulkari":
      return {
        ...shared,
        first: "Simran",
        second: "Armaan",
        city: "Amritsar",
        family: "Jasleen Kaur & Manjit Singh\n\nNavneet Kaur & Harjit Singh",
        grandparents:
          "With the blessings of our grandparents, we invite you to the Anand Karaj of our children.",
        ceremony: {
          name: "Anand Karaj",
          time: wedding + "09:30",
          venue: "Gurdwara Sahib, Amritsar",
          note: "Please bring a scarf or rumal to cover your head. Join us for langar after the ceremony.",
        },
        events: [
          {
            name: "Mehndi",
            time: eve + "14:00",
            venue: "Rose Courtyard, Amritsar",
            note: "Find us under the pink canopy for henna, chai and hot jalebis.",
          },
          {
            name: "Jaggo",
            time: eve + "19:30",
            venue: "Gulnaar Haveli, Amritsar",
            note: "Wear your brightest phulkari. The dhol players will meet us at the gate.",
          },
          {
            name: "Reception",
            time: wedding + "19:00",
            venue: "Gulnaar Haveli, Amritsar",
            note: "Dinner in the courtyard, followed by dancing under the lights.",
          },
        ],
        story:
          "It started with a borrowed camera at a cousin’s wedding. When the roll came back, half the pictures were of the same two people laughing.",
        travel:
          "Look for the marigold garland on our shuttle at the railway station. It leaves at noon on the day of the mehndi.",
        stay: "Rooms at the haveli are reserved for both nights. Tell us in your reply if you’ll need one.",
        closing: "See you on the dance floor!",
      };
    case "chandni":
      return {
        ...shared,
        first: "Tara",
        second: "Kunal",
        city: "Udaipur",
        story:
          "On our first evening in Udaipur we missed the last boat. We stayed on the steps until the lights came on across the lake. That’s where we’re getting married.",
        family: "With love from the Mehta and Kapoor families",
        ceremony: {
          name: "Pheras",
          time: wedding + "17:30",
          venue: "Moonlight Terrace, Udaipur",
          note: "Please take your seats by sunset. The mandap is beside the fountain.",
        },
        events: [
          {
            name: "Welcome cruise",
            time: eve + "16:30",
            venue: "Lake Pichola, Udaipur",
            note: "Meet us at the jetty for a sail across the lake. Bring a light wrap.",
          },
          {
            name: "Sangeet",
            time: eve + "20:00",
            venue: "Sheesh Mahal, Udaipur",
            note: "Silver, indigo and a song for the couple.",
          },
          {
            name: "Dinner",
            time: wedding + "20:00",
            venue: "Lakeside Lawns, Udaipur",
            note: "Our favourite family recipes, served under the stars.",
          },
        ],
        travel:
          "A boat leaves the hotel jetty every twenty minutes from 4 pm. The last one back is at midnight.",
        stay: "The Lake House is a short walk from the jetty. Ask for the wedding rate when booking.",
        closing: "Until we meet by the lake.",
      };
    case "palmgrove":
      return {
        ...shared,
        first: "Maya",
        second: "Neil",
        city: "Goa",
        story:
          "One beach, two dogs and a very tangled pair of leads. Our Saturday walks soon turned into Sunday breakfasts.",
        family: "The D’Souza and Rao families invite you to spend a weekend by the sea.",
        ceremony: {
          name: "Beach vows",
          time: wedding + "16:30",
          venue: "Palolem Beach, Goa",
          note: "Follow the trail of hibiscus flowers to the shore. Sandals welcome.",
        },
        events: [
          {
            name: "Sundowner",
            time: eve + "17:00",
            venue: "Palm Grove, Goa",
            note: "Fresh coconuts, an acoustic set and a front row seat for sunset.",
          },
          {
            name: "Wedding supper",
            time: wedding + "19:30",
            venue: "The Palm House, Goa",
            note: "Dinner on the lawn. Bring a song to add to our playlist.",
          },
          {
            name: "Farewell brunch",
            time: tomorrow + "10:00",
            venue: "Palm Grove, Goa",
            note: "One last swim and a long breakfast before we head home.",
          },
        ],
        travel:
          "Our shuttle meets the afternoon train at Canacona station. Send us your arrival time in your reply.",
        stay: "We’ve saved a few cottages behind the beach for the weekend. Let us know if you would like one.",
        closing: "With love and sandy feet.",
      };
  }
}

export function sampleDetails(theme: Edition, weekend: Weekend): Partial<Invitation> {
  if (isWatercolour(theme)) return watercolourSample(theme, weekend);
  const { eve, wedding, tomorrow } = weekend;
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
