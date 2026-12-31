import type { Tradition } from "./types";

export const central: Tradition[] = [
  {
    id: "gond",
    label: "Gond · Mandla",
    region: "Central",
    name: "Under Jamun Leaves",
    note: "In this Mandla wedding, the couple circle a carved wooden post called the mangrohi.",
    tags: "Madhya Pradesh Mandla Gondi Gond Adivasi गोंड गोंडी mangrohi khamb madwa mandap bhanwar",
    names: ["Phoolmati", "Mohan"],
    programme: [
      { event: "Haldi", day: -1, time: "10:00", venue: "Our home, Mandla" },
      { event: "Baraat welcome", day: 0, time: "16:00", venue: "Jamun Courtyard, Mandla" },
      { event: "Bhanware", day: 0, time: "17:00", venue: "Jamun Courtyard, Mandla", main: true },
    ],
  },
  {
    id: "buddhist",
    label: "Ambedkarite Buddhist",
    region: "West",
    name: "Vihara by Candlelight",
    note: "The couple light candles, pledge mutual respect and exchange garlands under a shower of petals.",
    tags: "Maharashtra Marathi Nagpur Vidarbha Buddhist Buddhism Ambedkarite Bouddha Bauddha Navayana Dalit बौद्ध विवाह trisaran panchsheel panchashila Bhimsmaran",
    names: ["Pradnya", "Milind"],
    programme: [
      { event: "Candle lighting", day: 0, time: "17:00", venue: "Samata Vihara, Nagpur" },
      { event: "Wedding vows", day: 0, time: "17:30", venue: "Samata Vihara, Nagpur", main: true },
      { event: "Reception", day: 0, time: "19:00", venue: "Maitri Hall, Nagpur" },
    ],
  },
  {
    id: "bene",
    label: "Bene Israel Jewish",
    region: "West",
    name: "Flowers for Malida",
    note: "In some Mumbai families, the evening of mehndi includes Malida, a thanksgiving honouring Elijah.",
    tags: "Maharashtra Marathi Hebrew Mumbai Bombay Bnei Yisrael Bene Israel Jewish Judaism Malida Malidah henna mehendi chuppah huppah ketubah synagogue",
    names: ["Leah", "Eli"],
    programme: [
      { event: "Mehndi & Malida", day: -1, time: "21:00", venue: "Seaview Hall, Mumbai" },
      { event: "Chuppah", day: 0, time: "16:00", venue: "Or Gan Synagogue, Mumbai", main: true },
      { event: "Reception", day: 0, time: "19:00", venue: "Seaview Hall, Mumbai" },
    ],
  },
];
