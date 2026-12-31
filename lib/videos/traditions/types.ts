export type Tradition = {
  id: string;
  label: string; // Community, e.g. "Punjabi Sikh"
  region: "North" | "South" | "West" | "East" | "Northeast" | "Central";
  name: string; // Distinctive template title
  note: string; // One short, specific, non-prescriptive sentence about a custom
  tags: string; // Include state, language, alternative spellings
  names: [string, string];
  programme: {
    event: string;
    day: number; // Days relative to wedding
    time: string; // HH:mm
    venue: string;
    main?: true; // Exactly one, day 0
    artwork?: "cover" | "detail" | "haldi"; // The illustrated moment can fall before or after the wedding.
  }[];
};

export type Emblem = (
  p: CanvasRenderingContext2D,
  t: number,
  colors: { ink: string; gold: string; accent: string; paper: string },
) => void;
