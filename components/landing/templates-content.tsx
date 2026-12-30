"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "./sunshine";
import Collection from "./collection";
import { useLocale } from "../locale-provider";

export default function TemplatesContent() {
  const { t } = useLocale();
  return (
    <>
      <PageHero lead={t("templates.lead")} title={t("templates.title")}>
        <p>{t("templates.intro")}</p>
        <Link href="/create" className="app-button">
          {t("templates.openEditor")} <ArrowRight size={16} />
        </Link>
      </PageHero>
      <Collection catalogue />
    </>
  );
}
