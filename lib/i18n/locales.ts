export const locales = {
  en: { label: "English", native: "English", dir: "ltr" },
  hi: { label: "Hindi", native: "हिन्दी", dir: "ltr" },
  mr: { label: "Marathi", native: "मराठी", dir: "ltr" },
  bn: { label: "Bengali", native: "বাংলা", dir: "ltr" },
  pa: { label: "Punjabi", native: "ਪੰਜਾਬੀ", dir: "ltr" },
  gu: { label: "Gujarati", native: "ગુજરાતી", dir: "ltr" },
  ta: { label: "Tamil", native: "தமிழ்", dir: "ltr" },
  te: { label: "Telugu", native: "తెలుగు", dir: "ltr" },
  kn: { label: "Kannada", native: "ಕನ್ನಡ", dir: "ltr" },
  ml: { label: "Malayalam", native: "മലയാളം", dir: "ltr" },
  or: { label: "Odia", native: "ଓଡ଼ିଆ", dir: "ltr" },
  as: { label: "Assamese", native: "অসমীয়া", dir: "ltr" },
  ur: { label: "Urdu", native: "اردو", dir: "rtl" },
} as const;

export type Locale = keyof typeof locales;
export const localeCodes = Object.keys(locales) as Locale[];
export const defaultLocale: Locale = "en";
export const storageKey = "bondify-language";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && Object.hasOwn(locales, value);
}
