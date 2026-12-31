import type { Tradition } from "./types";

// The example orders and design references are documented in docs/videos/hills.md.
export const hills: Tradition[] = [
  {
    id: "kashmiri",
    label: "Kashmiri Muslim",
    region: "North",
    name: "Chinar in Gold",
    note: "On henna night, two groups of women may sing wanwun in chorus.",
    tags: "Kashmir Kashmiri Koshur Jammu and Kashmir Srinagar nikaah nikkah mehndi mehendiraat maenzraat wanvun tilla wazwan",
    names: ["Inaya", "Aqib"],
    programme: [
      { event: "Henna night", day: -1, time: "19:30", venue: "Willow House, Srinagar" },
      { event: "Nikah", day: 0, time: "15:00", venue: "Chinar Hall, Srinagar", main: true },
      { event: "Wazwan dinner", day: 0, time: "19:00", venue: "Hazel Garden, Srinagar" },
    ],
  },
  {
    id: "pandit",
    label: "Kashmiri Pandit",
    region: "North",
    name: "A Shawl of Petals",
    note: "For Posh Puza, relatives shower petals over a red shawl held above the couple.",
    tags: "Kashmir Kashmiri Koshur Hindu Jammu and Kashmir divgon devgun lagaan posha puza posh puja pooja",
    names: ["Sharika", "Aditya"],
    programme: [
      { event: "Devgon", day: -1, time: "10:00", venue: "Family home, Jammu" },
      { event: "Lagan", day: 0, time: "10:30", venue: "Kesar Courtyard, Jammu", main: true },
      {
        event: "Posh Puza",
        artwork: "cover",
        day: 0,
        time: "13:00",
        venue: "Kesar Courtyard, Jammu",
      },
    ],
  },
  {
    id: "ladakhi",
    label: "Ladakhi Buddhist",
    region: "North",
    name: "Turquoise of Leh",
    note: "In Leh, the groom’s mother may welcome the bride with tea and a ceremonial scarf.",
    tags: "Ladakh Ladakhi Leh Buddhist Buddhism pakston bakston perak perag goncha khatak khata nyopa",
    names: ["Dolma", "Tsering"],
    programme: [
      { event: "Family gathering", day: -1, time: "17:00", venue: "Apricot House, Leh" },
      { event: "Bak-ston", day: 0, time: "14:00", venue: "Poplar Court, Leh", main: true },
      { event: "Pakdon feast", day: 1, time: "13:00", venue: "Apricot House, Leh" },
    ],
  },
];
