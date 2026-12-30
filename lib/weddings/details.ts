import { z } from "zod";
import type { Invitation } from "./model";

export const languages = {
  en: "English",
  hi: "हिन्दी · Hindi",
  mr: "मराठी · Marathi",
  bn: "বাংলা · Bengali",
  ta: "தமிழ் · Tamil",
  te: "తెలుగు · Telugu",
  ml: "മലയാളം · Malayalam",
  gu: "ગુજરાતી · Gujarati",
  pa: "ਪੰਜਾਬੀ · Punjabi",
  kn: "ಕನ್ನಡ · Kannada",
  or: "ଓଡ଼ିଆ · Odia",
  as: "অসমীয়া · Assamese",
  ur: "اردو · Urdu",
};
export type Language = keyof typeof languages;

export const maxMemories = 12;
const photoIndex = z.number().int().min(0).max(5).optional();
const memorySchema = z.object({
  when: z.string().trim().max(60),
  text: z.string().trim().max(400),
  photo: photoIndex,
});
export type Memory = z.infer<typeof memorySchema>;

export const textLimits = {
  message: 800,
  firstIntro: 500,
  secondIntro: 500,
  grandparents: 500,
  travel: 800,
  stay: 800,
  contact: 300,
  hashtag: 80,
  rsvpQuestion: 140,
};
const field = (key: keyof typeof textLimits) => z.string().trim().max(textLimits[key]).optional();

// All new keys are optional so an invitation saved before this collection remains valid.
export const details = {
  language: z.enum(Object.keys(languages) as [Language, ...Language[]]).optional(),
  message: field("message"),
  firstIntro: field("firstIntro"),
  firstIntroPhoto: photoIndex,
  secondIntroPhoto: photoIndex,
  secondIntro: field("secondIntro"),
  grandparents: field("grandparents"),
  travel: field("travel"),
  stay: field("stay"),
  contact: field("contact"),
  hashtag: field("hashtag"),
  milestones: z.array(memorySchema).max(maxMemories).optional(),
  shubhHeading: z.boolean().optional(),
  rsvpLimit: z.number().int().min(1).max(20).optional(),
  rsvpQuestion: field("rsvpQuestion"),
  rsvpEvents: z.boolean().optional(),
};

export function visibleDetails(data: Invitation) {
  const { order, looks } = data;
  return {
    ...(!order.includes("gallery") && { firstIntroPhoto: undefined, secondIntroPhoto: undefined }),
    ...(!order.includes("story") || looks?.storyText?.hidden
      ? { milestones: undefined }
      : data.milestones && {
          milestones: data.milestones
            .filter((item) => item.text.trim())
            .map((item) => (order.includes("gallery") ? item : { ...item, photo: undefined })),
        }),
    ...((!order.includes("family") || looks?.familyText?.hidden) && { grandparents: undefined }),
    ...(!order.includes("rsvp") && {
      rsvpLimit: undefined,
      rsvpQuestion: undefined,
      rsvpEvents: undefined,
    }),
  };
}

export function removeGalleryPhoto(data: Invitation, index: number) {
  // A deleted photo must never be replaced by the next person's portrait.
  const adjust = (photo?: number) =>
    photo === undefined || photo === index ? undefined : photo > index ? photo - 1 : photo;
  return {
    photos: data.photos.filter((_, i) => i !== index),
    firstIntroPhoto: adjust(data.firstIntroPhoto),
    secondIntroPhoto: adjust(data.secondIntroPhoto),
    milestones: data.milestones?.map((item) => ({ ...item, photo: adjust(item.photo) })),
  };
}

// The existing response endpoint stores one 500-character message. Keep party choices
// readable in the dashboard and reserve room in the form before a guest starts typing.
export function attendanceSummary(selected: FormDataEntryValue[]) {
  return selected.length ? "Attending " + selected.join(", ") + "\n" : "";
}

export function attendanceNote(fields: FormData) {
  return attendanceSummary(fields.getAll("occasions")) + (fields.get("message") || "");
}
