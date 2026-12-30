"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLocale } from "../locale-provider";
import { templates } from "@/lib/templates";

export default function Questions() {
  const { t } = useLocale();
  return (
    <section className="questions" id="questions" tabIndex={-1}>
      <h2>{t("home.questions")}</h2>
      <div>
        <details>
          <summary>{t("home.q1")}</summary>
          <p>{t("home.a1")}</p>
        </details>
        <details>
          <summary>{t("home.q2")}</summary>
          <p>
            {t("home.a2")} <Link href="/weddings">{t("home.exploreWeddings")}</Link>
          </p>
        </details>
        <details>
          <summary>{t("home.q3")}</summary>
          <p>
            {t("home.a3")} <Link href="/how-to-create-marriage-biodata">{t("home.readGuides")}</Link>
          </p>
        </details>
        <details>
          <summary>{t("home.q4")}</summary>
          <p>{t("home.a4")}</p>
        </details>
        <details>
          <summary>{t("home.q5")}</summary>
          <p>
            <Link href="/create?import=pdf">{t("home.importPdf")}</Link>{" "}
            {t("home.a5", { count: templates.length })}
          </p>
        </details>
      </div>
      <Link href="/blogs" className="text-action">
        {t("home.readGuides")} <ArrowRight size={16} />
      </Link>
    </section>
  );
}
