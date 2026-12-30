import { defaultLocale, isLocale, localeCodes, locales, storageKey, type Locale } from "./locales";
import type { MessageKey, Messages } from "./en";
import { en } from "./en";
import { hi } from "./hi";
import { mr } from "./mr";
import { bn } from "./bn";
import { pa } from "./pa";
import { gu } from "./gu";
import { ta } from "./ta";
import { te } from "./te";
import { kn } from "./kn";
import { ml } from "./ml";
import { or } from "./or";
import { as } from "./as";
import { ur } from "./ur";

export type { Locale, MessageKey, Messages };
export { defaultLocale, isLocale, localeCodes, locales, storageKey };

export const messages: Record<Locale, Messages> = {
  en,
  hi,
  mr,
  bn,
  pa,
  gu,
  ta,
  te,
  kn,
  ml,
  or,
  as,
  ur,
};

export function translate(
  locale: Locale,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  let text = messages[locale]?.[key] ?? en[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}
