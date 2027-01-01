"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import HomeHeader from "./home-header";
import Signature from "../signature";
import { useLocale } from "../locale-provider";
import "./site.css";

export default function Site({ children, home = false }: { children: ReactNode; home?: boolean }) {
  const { t } = useLocale();
  return (
    <div id="top" className={home ? "invitation home" : "invitation"}>
      <div className="stationery">
        <HomeHeader home={home} />
        <main>{children}</main>
        <footer className="colophon">
          <Signature />
          <nav aria-label="Footer">
            <div>
              <strong>{t("footer.create")}</strong>
              <Link href="/create">{t("footer.biodata")}</Link>
              <Link href="/weddings/create">{t("footer.website")}</Link>
              <Link href="/videos">{t("footer.videos")}</Link>
              <Link href="/weddings/dashboard">{t("footer.invitations")}</Link>
            </div>
            <div>
              <strong>{t("footer.about")}</strong>
              <Link href="/vision">{t("footer.story")}</Link>
              <Link href="/blogs">{t("footer.guides")}</Link>
              <Link href="/contact-us">{t("footer.contact")}</Link>
            </div>
            <div>
              <strong>{t("footer.support")}</strong>
              <Link href="/purchases">{t("shop.purchases")}</Link>
              <Link href="/pricing">{t("footer.pricing")}</Link>
              <Link href="/refund-policy">{t("footer.refund")}</Link>
            </div>
          </nav>
          <a href="#top" className="to-top">
            {t("footer.top")} <span aria-hidden="true">↑</span>
          </a>

          <Image
            src="/invitation/pavilion.webp"
            width={2172}
            height={724}
            alt=""
            className="sketch"
            loading="lazy"
            fetchPriority="low"
            unoptimized
          />
        </footer>
      </div>
    </div>
  );
}
