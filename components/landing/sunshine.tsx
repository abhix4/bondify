"use client";

import type { ReactNode } from "react";
import { useLocale } from "../locale-provider";

export function HeroTitle({ lead, title }: { lead?: string; title: string }) {
  return (
    <>
      <div className="sun-flowers" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <h1>
        {lead && <span className="sun-lead">{lead} </span>}
        {title}
      </h1>
    </>
  );
}

export function PageHero({
  lead,
  title,
  children,
}: {
  lead?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="sun-hero page-hero ui-intro">
      <HeroTitle lead={lead} title={title} />
      {children}
    </header>
  );
}

export function Ribbon() {
  const { t } = useLocale();
  return (
    <div className="sun-ribbon" aria-hidden="true">
      <svg viewBox="0 0 1440 156" fill="none">
        <path
          id="ribbon-curve"
          d="M-50 53 Q118 147 305 78 T628 83 Q720 135 810 65 T980 65 Q1110 149 1250 88 T1500 85"
          stroke="currentColor"
          strokeWidth="58"
        />
        <text fill="white" dy="7">
          <textPath href="#ribbon-curve" startOffset="50%" textAnchor="middle">
            {t("home.ribbon").repeat(4)}
          </textPath>
        </text>
      </svg>
    </div>
  );
}
