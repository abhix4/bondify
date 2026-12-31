"use client";

import { ArrowRight, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLocale } from "../locale-provider";
import styles from "./video-invitation.module.css";

export default function VideoInvitation() {
  const { t } = useLocale();
  const [started, setStarted] = useState(false);
  const label = [t("common.preview"), t("footer.videos")].join(" · ");

  return (
    <section className={styles.feature} aria-labelledby="video-heading">
      <div className={styles.copy}>
        <h2 id="video-heading">{t("footer.videos")}</h2>
        <p>{t("home.videoPitch")}</p>
        <Link href="/videos" className="app-button is-large">
          {t("home.browseAllDesigns")} <ArrowRight size={18} />
        </Link>
      </div>
      <div className={styles.gallery}>
        <Image src="/landing/bengali.webp" alt="" fill unoptimized />
        <Image src="/landing/tamil.webp" alt="" fill unoptimized />
        {started ? (
          <video
            aria-label={label}
            src="/landing/wedding-invitation.mp4"
            poster="/landing/sikh.webp"
            autoPlay
            muted
            controls
            playsInline
            onEnded={() => setStarted(false)}
          />
        ) : (
          <button type="button" aria-label={label} onClick={() => setStarted(true)}>
            <Image src="/landing/sikh.webp" alt="" fill unoptimized />
            <Play size={26} fill="currentColor" />
          </button>
        )}
      </div>
    </section>
  );
}
