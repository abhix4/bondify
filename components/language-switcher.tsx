"use client";

import { Globe } from "lucide-react";
import { useLocale } from "./locale-provider";
import { isLocale, localeCodes, locales, type Locale } from "@/lib/i18n";

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <label className={`language-switcher ${className}`.trim()}>
      <Globe aria-hidden="true" />
      <span className="sr-only">{t("common.language")}</span>
      <select
        aria-label={t("common.language")}
        value={locale}
        onChange={(event) => {
          if (isLocale(event.target.value)) setLocale(event.target.value as Locale);
        }}
      >
        {localeCodes.map((code) => (
          <option key={code} value={code}>
            {locales[code].native}
          </option>
        ))}
      </select>
    </label>
  );
}
