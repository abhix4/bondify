"use client";

import { useEffect, useState, useRef, type CSSProperties } from "react";
import { PageHero } from "../landing/sunshine";
import dynamic from "next/dynamic";
import { Personalise, usePersonal } from "./personalise";
import { createLink, type Personal } from "@/lib/weddings/try-on";
import Link from "next/link";
import ChoiceRow, { revealFirstRow } from "../ui/choice-row";
import { ArrowUpRight, Heart, Mail, Play, Square } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { isArrival, isInteractive, themeList, themes, type Theme } from "@/lib/weddings/model";
import { isEdition, collection } from "@/lib/weddings/collection";
import css from "./catalogue.module.css";

const categories = [
  "All designs",
  "New collection",
  "Interactive",
  ...new Set(themeList.map((key) => themes[key].category)),
];
import { designs } from "@/lib/weddings/designs";
const descriptions = {
  muhurtham: "Enter a temple courtyard draped in jasmine.",
  jaipur: "An evening procession through the Pink City.",
  gulab: "Crimson roses and a gilded palace arch.",
  shikara: "A quiet morning on Dal Lake.",
  filmy: "A love story in technicolour, with a ticket for two.",
  noor: "Monochrome portraits and sweeping italics.",
  mayil: "Peacock feathers in peacock green and gold.",
  goa: "A sunlit postcard from the Konkan coast.",
  sangeet: "A night of dancing, sketched in blue ink.",
  baraat: "A wedding procession in pen and ink.",
  pichwai: "Lotus blooms and a pair of painted peacocks.",
  pheras: "Seven vows around the sacred fire.",
  udaipur: "A lakeside palace framed in carved stone.",
  genda: "Strings of marigolds in saffron and yellow.",
  romance: "A garden portrait tied with a ribbon.",
};
const archive = "bondify.saved-designs";
const Proof = dynamic(() => import("./proof"), { ssr: false });
function Print({
  theme,
  details,
  eager,
  playing,
}: {
  theme: Theme;
  details: Personal | null;
  eager: boolean;
  playing: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!details || !host.current) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "380px 0px",
    });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [details]);
  return (
    <div className={css.mount} inert aria-hidden ref={host}>
      {!details && (
        <img
          src={"/weddings/previews/" + theme + ".webp"}
          loading={eager ? "eager" : "lazy"}
          alt=""
        />
      )}
      {(playing || (details && near)) && (
        <Proof key={String(playing)} theme={theme} details={details} playing={playing} />
      )}
    </div>
  );
}
export default function Catalogue() {
  const fitting = usePersonal();
  const [active, setActive] = useState<Theme | null>(null);
  const [hover, setHover] = useState<Theme | null>(null);
  useEffect(() => {
    if (!active) return;
    const timeout = window.setTimeout(() => setActive(null), 8000);
    return () => clearTimeout(timeout);
  }, [active]);
  useEffect(() => {
    if (!hover) return;
    const timer = window.setTimeout(() => setActive(hover), 550);
    return () => clearTimeout(timer);
  }, [hover]);
  const [filter, setFilter] = useState(categories[0]);
  const [saved, setSaved] = useState<Theme[]>([]);
  const reduced = useReducedMotion();
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(archive) || "[]");
      if (Array.isArray(stored)) setSaved(designs.filter((key) => stored.includes(key)));
    } catch {
      /* Private browsing may disallow storage. */
    }
  }, []);
  function favourite(key: Theme) {
    const selected = saved.includes(key) ? saved.filter((item) => item !== key) : [...saved, key];
    setSaved(selected);
    try {
      localStorage.setItem(archive, JSON.stringify(selected));
    } catch {
      /* Keep the in-session selection. */
    }
  }
  const matches = designs.filter(
    (key) =>
      filter === "All designs" ||
      (filter === "Saved"
        ? saved.includes(key)
        : filter === "New collection"
          ? isEdition(key)
          : filter === "Interactive"
            ? isInteractive(key) ||
              isArrival(key) ||
              !isEdition(key) ||
              collection[key].gesture !== "scroll"
            : themes[key].category === filter),
  );
  return (
    <>
      <PageHero lead="Wedding" title="websites">
        <p>Share your story, invite your guests and collect RSVPs in one place.</p>
        <div className="start-actions">
          <Link className="app-button" href="/weddings/dashboard">
            <Mail size={17} /> My invitations
          </Link>
          <Personalise {...fitting} />
        </div>
      </PageHero>
      <div className="ui-gallery">
        <div className={`gallery-tools ui-filters ui-enter ${css.tools}`}>
          <ChoiceRow
            className={`design-filters ${css.filters}`}
            aria-label="Filter wedding designs"
          >
            {categories.map((category) => (
              <button
                key={category}
                aria-label={category}
                aria-pressed={filter === category}
                onClick={(e) => {
                  setActive(null);
                  setHover(null);
                  revealFirstRow(e.currentTarget);
                  setFilter(category);
                  e.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest" });
                }}
              >
                {category}
                {category === "All designs" && <sup>{designs.length}</sup>}
              </button>
            ))}
          </ChoiceRow>
          <button
            className={css.saved}
            aria-label="Saved designs"
            aria-pressed={filter === "Saved"}
            onClick={(event) => {
              revealFirstRow(event.currentTarget);
              setActive(null);
              setHover(null);
              setFilter(filter === "Saved" ? "All designs" : "Saved");
            }}
          >
            <Heart size={16} fill={filter === "Saved" ? "currentColor" : "none"} />
            <span>Saved</span>
            {saved.length || ""}
          </button>
        </div>
        <div className={`ui-grid ${css.cards}`}>
          {matches.map((key, i) => {
            const design = themes[key];
            const selected = saved.includes(key);
            return (
              <motion.article
                key={key}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") {
                    setHover(null);
                    setActive((value) => (value === key ? null : value));
                  }
                }}
                layout={reduced ? false : "position"}
                transition={{ type: "spring", stiffness: 300, damping: 33 }}
                style={{ "--tint": design.ink, "--stock": design.paper } as CSSProperties}
              >
                <Print
                  theme={key}
                  details={fitting.details}
                  eager={i < 3}
                  playing={active === key}
                />
                <Link
                  className={css.sample}
                  href={"/weddings/preview/" + key}
                  aria-label={"Preview " + design.name}
                  prefetch={false}
                  onPointerEnter={(e) => {
                    if (!reduced && e.pointerType === "mouse") setHover(key);
                  }}
                  onPointerLeave={() => setHover(null)}
                >
                  <h2>{design.name}</h2>
                </Link>
                <button
                  type="button"
                  className={css.play}
                  aria-pressed={active === key}
                  aria-label={(active === key ? "Stop " : "Play ") + design.name + " preview"}
                  onClick={() => {
                    setHover(null);
                    setActive(active === key ? null : key);
                  }}
                >
                  {active === key ? (
                    <Square size={10} fill="currentColor" />
                  ) : (
                    <Play size={11} fill="currentColor" />
                  )}
                </button>
                <button
                  className={`ui-heart ${css.heart}`}
                  aria-pressed={selected}
                  aria-label={"Save " + design.name}
                  onClick={() => favourite(key)}
                >
                  <Heart size={18} fill={selected ? "currentColor" : "none"} strokeWidth={1.6} />
                </button>
                <p>{isEdition(key) ? collection[key].description : descriptions[key]}</p>
                <Link
                  className={`app-button is-small ${css.use}`}
                  href={createLink(key, fitting.details)}
                  aria-label={"Use " + design.name}
                  prefetch={false}
                >
                  Use design <ArrowUpRight size={14} />
                </Link>
              </motion.article>
            );
          })}
        </div>
        {matches.length === 0 && (
          <div className={`ui-enter ${css.empty}`}>
            <h2>No saved designs yet</h2>
            <p>Tap the heart on an invitation to keep it here.</p>
            <button className="app-button is-secondary" onClick={() => setFilter(categories[0])}>
              Browse designs
            </button>
          </div>
        )}
      </div>
    </>
  );
}
