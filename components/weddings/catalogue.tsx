"use client";

import { Price } from "@/components/store/shop";
import { useEffect, useLayoutEffect, useState, useRef, type CSSProperties } from "react";
import { PageHero } from "../landing/sunshine";
import dynamic from "next/dynamic";
import { Personalise, usePersonal } from "./personalise";
import { createLink, type Personal } from "@/lib/weddings/try-on";
import Link from "next/link";
import { revealFirstRow } from "../ui/choice-row";
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  Mail,
  Maximize2,
  Minimize2,
  Play,
  Square,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { isArrival, isInteractive, themeList, themes, type Theme } from "@/lib/weddings/model";
import { isEdition, isWatercolour, collection } from "@/lib/weddings/collection";
import { designs } from "@/lib/weddings/designs";
import css from "./catalogue.module.css";

const categories = [
  "All designs",
  "Watercolour",
  "New collection",
  "Interactive",
  ...new Set(themeList.map((key) => themes[key].category)),
];
// Keep the styling of each print consistent when the gallery is filtered.
const backdrops = {
  phulkari: "roses",
  chandni: "blue",
  palmgrove: "palm",
  rajwada: "roses",
  editorial: "silk",
  haldi: "marigold",
  sangeet: "blue",
  mehfil: "jasmine",
  goa: "palm",
  muhurtham: "jasmine",
  gulmohar: "roses",
  letter: "silk",
  mayil: "marigold",
  saanjh: "roses",
  mandap: "blue",
  kolkata: "jasmine",
  filmy: "palm",
  shikara: "blue",
  kerala: "palm",
  jaipur: "marigold",
  noor: "silk",
  shubh: "roses",
  bollywood: "marigold",
  himalayan: "blue",
  lotus: "jasmine",
  storybook: "silk",
  gulab: "roses",
  baraat: "palm",
  pichwai: "jasmine",
  pheras: "marigold",
  udaipur: "blue",
  genda: "palm",
  romance: "roses",
} satisfies Record<Theme, "roses" | "silk" | "marigold" | "blue" | "jasmine" | "palm">;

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
    <div
      className={css.mount}
      data-backdrop={backdrops[theme]}
      data-playing={playing}
      inert
      aria-hidden
      ref={host}
    >
      <div className={css.print}>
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
  const [large, setLarge] = useState(false);
  const cards = useRef<HTMLDivElement>(null);
  const place = useRef<Element | null>(null);
  const savedToggle = useRef<HTMLButtonElement>(null);
  const [saved, setSaved] = useState<Theme[]>([]);
  const reduced = useReducedMotion();
  function resizePreviews(button: HTMLButtonElement) {
    // Keep the first visible design when the number of cards per row changes.
    const grid = cards.current!;
    const top = button.parentElement!.getBoundingClientRect().bottom;
    if (grid.getBoundingClientRect().top < top) {
      place.current =
        Array.from(grid.children).find((card) => {
          const { bottom, height } = card.getBoundingClientRect();
          return bottom > top + height / 4;
        }) ?? null;
    }
    setLarge(!large);
  }
  useLayoutEffect(() => {
    place.current?.scrollIntoView({ block: "start", behavior: "instant" });
    place.current = null;
  }, [large]);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(archive) || "[]");
      if (Array.isArray(stored)) setSaved(designs.filter((key) => stored.includes(key)));
    } catch {
      /* Private browsing may disallow storage. */
    }
  }, []);
  function favourite(key: Theme) {
    if (filter === "Saved") savedToggle.current?.focus({ preventScroll: true });
    const selected = saved.includes(key) ? saved.filter((item) => item !== key) : [...saved, key];
    setSaved(selected);
    try {
      localStorage.setItem(archive, JSON.stringify(selected));
    } catch {
      /* Keep the in-session selection. */
    }
  }
  function select(category: string) {
    setActive(null);
    setHover(null);
    setFilter(category);
  }
  const matches = designs.filter(
    (key) =>
      filter === "All designs" ||
      (filter === "Watercolour" && isWatercolour(key)) ||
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
      <section className="ui-gallery" aria-label="Wedding designs">
        <div className={`ui-filters ui-enter ${css.tools}`}>
          <label className={css.picker}>
            <select
              aria-label="Filter wedding designs"
              value={filter}
              onChange={(event) => {
                revealFirstRow(event.currentTarget);
                select(event.target.value);
              }}
            >
              {filter === "Saved" && (
                <option value="Saved" disabled>
                  Category
                </option>
              )}
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                  {category === "All designs" ? " (" + designs.length + ")" : ""}
                </option>
              ))}
            </select>
            <ChevronDown size={16} />
          </label>
          <button
            ref={savedToggle}
            className={css.saved}
            aria-label="Saved designs"
            aria-pressed={filter === "Saved"}
            onClick={(event) => {
              revealFirstRow(event.currentTarget);
              select(filter === "Saved" ? "All designs" : "Saved");
            }}
          >
            <Heart size={17} fill={saved.length ? "currentColor" : "none"} />
            <span>Saved</span>
            {saved.length || ""}
          </button>
          <button
            aria-label="Larger previews"
            aria-pressed={large}
            title={large ? "Smaller previews" : "Larger previews"}
            onClick={(event) => resizePreviews(event.currentTarget)}
          >
            {large ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          <span role="status" className="sr-only">
            {matches.length} {matches.length === 1 ? "design" : "designs"} shown
          </span>
        </div>
        <div className={`ui-grid ${css.cards}`} data-large={large} ref={cards}>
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
                layoutDependency={filter}
                transition={{ type: "spring", stiffness: 300, damping: 33 }}
                style={{ "--stock": design.paper } as CSSProperties}
              >
                <div className={css.preview}>
                  <Print
                    theme={key}
                    details={fitting.details}
                    eager={i < 4}
                    playing={active === key}
                  />
                  <button
                    className={`ui-heart ${css.heart}`}
                    aria-pressed={selected}
                    aria-label={"Save " + design.name}
                    onClick={() => favourite(key)}
                  >
                    <Heart size={19} fill={selected ? "currentColor" : "none"} strokeWidth={1.7} />
                  </button>
                  <button
                    type="button"
                    className={css.play}
                    aria-pressed={active === key}
                    aria-label={(active === key ? "Stop " : "Play ") + design.name + " preview"}
                    title={active === key ? "Stop preview" : "Play preview"}
                    onClick={() => {
                      setHover(null);
                      setActive(active === key ? null : key);
                    }}
                  >
                    {active === key ? (
                      <Square size={11} fill="currentColor" />
                    ) : (
                      <Play size={13} fill="currentColor" />
                    )}
                  </button>
                </div>
                <div className={css.caption}>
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
                    <h2>
                      {design.name} <Price sku={"website:" + key} />
                    </h2>
                  </Link>
                  <Link
                    className={css.use}
                    href={createLink(key, fitting.details)}
                    aria-label={"Use " + design.name}
                    prefetch={false}
                  >
                    Use <ArrowUpRight size={15} />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
        {matches.length === 0 && (
          <div className={`ui-enter ${css.empty}`}>
            <Heart size={28} />
            <h2>No saved designs yet</h2>
            <p>Tap the heart on an invitation to keep it here.</p>
            <button
              className="app-button is-secondary"
              onClick={() => {
                select(categories[0]);
                savedToggle.current?.focus({ preventScroll: true });
              }}
            >
              Browse designs
            </button>
          </div>
        )}
      </section>
    </>
  );
}
