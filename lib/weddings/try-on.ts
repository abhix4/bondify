import type { Invitation, Theme } from "./model";
import { z } from "zod";

const input = z.object({
  first: z.string().trim().min(1).max(60),
  second: z.string().trim().min(1).max(60),
  city: z.string().trim().max(80),
  time: z.string().refine((time) => {
    if (!time) return true;
    if (!/^[1-9]\d{3}-\d\d-\d\dT\d\d:\d\d$/.test(time)) return false;
    const day = new Date(time + "Z");
    return Number.isFinite(+day) && day.toISOString().slice(0, 16) === time;
  }),
});
export type Personal = z.infer<typeof input>;
const key = "bondify.try-on";
let fallback: Personal | null = null;
export function readDetails() {
  try {
    const stored = input.safeParse(JSON.parse(sessionStorage.getItem(key) || "null"));
    return stored.success ? stored.data : null;
  } catch {
    return fallback;
  }
}
export function saveDetails(next: Personal | null) {
  fallback = next;
  try {
    if (next) sessionStorage.setItem(key, JSON.stringify(next));
    else sessionStorage.removeItem(key);
  } catch {
    /* Keep this tab usable when browser storage is disabled. */
  }
}
export function createLink(theme: Theme, details: Personal | null) {
  return "/weddings/create?theme=" + theme + (details ? "&personal=1" : "");
}
// This also runs on a fresh draft. Only the four fields supplied by the
// couple can enter a draft. Example prose and images never cross over.
export function withDetails(data: Invitation, details: Personal | null): Invitation {
  if (!details) return data;
  const { first, second, city, time } = details;
  const wedding = data.ceremony.time;
  const offset =
    time && wedding ? Date.parse(time.slice(0, 10)) - Date.parse(wedding.slice(0, 10)) : 0;
  const replace = (value: string) => {
    if (!data.first || !data.second) return value;
    const changes = new Map([
      [data.first, first],
      [data.second, second],
    ]);
    if (city && data.city) changes.set(data.city, city);
    return value.replace(/[\p{L}\p{M}]+/gu, (token) => changes.get(token) ?? token);
  };
  const shift = (value: string) =>
    offset ? new Date(Date.parse(value + "Z") + offset).toISOString().slice(0, 16) : value;
  return {
    ...data,
    first,
    second,
    city: city || data.city,
    ceremony: { ...data.ceremony, time: time || wedding, venue: replace(data.ceremony.venue) },
    events: data.events.map((e) => ({ ...e, time: shift(e.time), venue: replace(e.venue) })),
    story: replace(data.story),
    closing: replace(data.closing),
    ...(data.firstIntro && { firstIntro: replace(data.firstIntro) }),
    ...(data.secondIntro && { secondIntro: replace(data.secondIntro) }),
    ...(data.hashtag && { hashtag: replace(data.hashtag) }),
    ...(data.milestones && {
      milestones: data.milestones.map((m) => ({ ...m, text: replace(m.text) })),
    }),
  };
}
