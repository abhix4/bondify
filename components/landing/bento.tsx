"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Sample } from "./showcase";
import SampleDownload from "./sample-download";
import { useLocale } from "../locale-provider";
import css from "./bento.module.css";

function InvitationArt() {
  return (
    <svg className={css.art} viewBox="0 0 112 94" aria-hidden="true">
      <g transform="rotate(-9 56 47)" stroke="#963918" strokeWidth="2" strokeLinejoin="round">
        <path fill="#eb5829" d="M12 38 51 9Q56 5 61 9L100 38V79H12Z" />
        <rect x="22" y="19" width="68" height="54" rx="5" fill="#fffaf0" />
        <path fill="#ed502c" stroke="none" d="M56 49C28 33 51 23 56 33C61 23 84 33 56 49" />
        <path fill="#ffd083" d="M12 38 56 64 100 38V78Q100 83 95 83H17Q12 83 12 78Z" />
        <path fill="#ffe5ae" d="M13 81 52 56Q56 53 60 56L99 81Q98 83 95 83H17Q14 83 13 81Z" />
      </g>
      <path
        fill="#fffaf0"
        d="m94 6 3 9 9 3-9 3-3 9-3-9-9-3 9-3ZM10 9l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"
      />
    </svg>
  );
}

function DocumentArt() {
  return (
    <svg className={css.art} viewBox="0 0 112 94" aria-hidden="true">
      <g strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <rect
          x="19"
          y="13"
          width="55"
          height="72"
          rx="5"
          fill="#ffac18"
          stroke="#742912"
          transform="rotate(-12 46 49)"
        />
        <g transform="rotate(8 58 44)" stroke="#742912">
          <path d="M34 8H70L86 24V76Q86 81 81 81H34Q29 81 29 76V13Q29 8 34 8Z" fill="#fffaf0" />
          <path d="M70 8V24H86" fill="#ffcf78" />
          <circle cx="47" cy="29" r="8" fill="#ffaf6c" stroke="none" />
          <path d="M40 46H73M40 55H62M40 64H55" stroke="#cc6939" strokeWidth="3" />
        </g>
        <circle cx="80" cy="66" r="20" fill="#ffa609" stroke="#742912" />
        <path d="M80 76V56M72 64L80 56L88 64" stroke="#582413" strokeWidth="3" fill="none" />
      </g>
    </svg>
  );
}

export default function Bento() {
  const { t } = useLocale();
  return (
    <section className={css.section} id="how-it-works" aria-labelledby="bento-title" tabIndex={-1}>
      <h2 id="bento-title" className="sun-title">
        {t("home.howItWorks")}
      </h2>
      <div className={css.grid}>
        <article className={css.wedding}>
          <div className={css.copy}>
            <h3>{t("home.weddingWebsites")}</h3>
            <p>{t("home.weddingWebsitesText")}</p>
            <Link className="app-button is-secondary" href="/weddings/preview/gulmohar">
              {t("home.previewWebsite")} <ArrowUpRight />
            </Link>
          </div>
          <div className={css.visual} aria-hidden="true">
            <div className={css.phone}>
              <Image
                src="/weddings/previews/gulmohar.webp"
                alt=""
                width={200}
                height={296}
                unoptimized
              />
            </div>
          </div>
        </article>

        <Link href="/weddings/dashboard" className={css.invitations}>
          <InvitationArt />
          <div>
            <h3>{t("home.myInvitations")}</h3>
            <p>{t("home.myInvitationsText")}</p>
          </div>
          <ArrowUpRight className={css.arrow} />
        </Link>

        <article className={css.video}>
          <div className={css.copy}>
            <h3>{t("footer.videos")}</h3>
            <p>{t("home.videoPitch")}</p>
            <Link className="app-button is-secondary" href="/videos">
              {t("home.createVideo")} <ArrowUpRight />
            </Link>
          </div>
          <div className={css.film} aria-hidden="true">
            {["bengali", "tamil", "sikh"].map((name) => (
              <Image
                key={name}
                src={`/landing/${name}.webp`}
                alt=""
                width={153}
                height={272}
                unoptimized
              />
            ))}
          </div>
        </article>

        <Link href="/create?import=pdf" className={css.import}>
          <DocumentArt />
          <div>
            <h3>{t("home.importPdf")}</h3>
            <p>{t("home.importPdfText")}</p>
          </div>
          <ArrowUpRight className={css.arrow} />
        </Link>

        <article className={css.biodata}>
          <div className={css.copy}>
            <h3>{t("home.marriageBiodata")}</h3>
            <p>{t("home.biodataText")}</p>
            <SampleDownload withPhoto />
          </div>
          <div className={css.visual} aria-hidden="true">
            <div className={css.paper}>
              <Sample name="heirloom" withPhoto />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
