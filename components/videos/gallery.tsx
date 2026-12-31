"use client";

import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, ChevronDown, Play, Search } from "lucide-react";
import { PageHero } from "@/components/landing/sunshine";
import { editorPath, occasions, supports, templates, type Occasion } from "@/lib/videos/invitation";
import CommunityFilter from "./community-filter";
import Thumbnail from "./thumbnail";
import Preview from "./preview";
import fonts from "../weddings/scripts.module.css";
import css from "./gallery.module.css";

const styles = [...new Set(templates.map((item) => item.style))].filter(
  (style) => style !== "Traditions",
);

export default function Gallery() {
  const [category, setCategory] = useState<Occasion | "All">("All");
  const [active, setActive] = useState("");
  const [style, setStyle] = useState("");
  const [communities, setCommunities] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const showTraditions =
    category === "All" || templates.some((item) => item.tradition && supports(item, category));
  function selectStyle(value: string) {
    setStyle(value);
    setCommunities([]);
  }
  function selectOccasion(value: Occasion | "All") {
    setCategory(value);
    if (
      value !== "All" &&
      !templates.some(
        (item) =>
          supports(item, value) &&
          (communities.length ? communities.includes(item.id) : item.style === style),
      )
    )
      selectStyle("");
  }
  const words = query.split(/\s+/);
  const candidates = templates.filter((t) => {
    const keywords = [t.name, t.tags, t.style, ...t.occasions].join(" ").toLowerCase();
    return (
      (category === "All" || supports(t, category)) &&
      words.every((word) => keywords.includes(word))
    );
  });
  function filterDesigns(ids: string[]) {
    return candidates.filter((t) =>
      ids.length ? ids.includes(t.id) : !style || t.style === style,
    );
  }
  const matches = filterDesigns(communities);
  return (
    <div className={fonts.scripts}>
      <PageHero title="Wedding video invitations">
        <p>Pick a design, add your details and download your video.</p>
      </PageHero>
      <section className={css.gallery} aria-label="Video templates">
        <div className={css.tools}>
          <div className={css.categories} role="group" aria-label="Occasion">
            {(["All", ...occasions] as const).map((label) => (
              <button
                key={label}
                aria-pressed={category === label}
                onClick={() => selectOccasion(label)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className={css.filters}>
            <label>
              <Search size={17} />
              <input
                type="search"
                aria-label="Search templates"
                placeholder="Search designs or rituals"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label className={css.occasion}>
              <select
                aria-label="Filter by occasion"
                value={category}
                onChange={(e) => selectOccasion(e.target.value as Occasion | "All")}
              >
                <option value="All">All occasions</option>
                {occasions.map((label) => (
                  <option key={label}>{label}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </label>
            <label>
              <select
                aria-label="Filter by style"
                value={style}
                onChange={(e) => selectStyle(e.target.value)}
              >
                <option value="">All styles</option>
                {styles.map((label) => (
                  <option key={label}>{label}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </label>
            {showTraditions && (
              <CommunityFilter
                selected={communities}
                resultCount={(ids) => filterDesigns(ids).length}
                onApply={(ids) => {
                  setCommunities(ids);
                  if (ids.length) setStyle("");
                }}
              />
            )}
          </div>
        </div>
        <div className={css.grid}>
          {matches.map((template) => {
            const occasion =
              category !== "All"
                ? category
                : (template.occasions.find(
                    (label) => query && label.toLowerCase().includes(query),
                  ) ?? template.occasions[0]);
            return (
              <article key={template.id}>
                <Dialog.Root>
                  <Dialog.Trigger
                    className={css.card}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setActive(template.id);
                    }}
                    onPointerLeave={() => setActive("")}
                    onFocus={(e) => {
                      if (e.currentTarget.matches(":focus-visible")) setActive(template.id);
                    }}
                    onBlur={() => setActive("")}
                    onClick={() => setActive("")}
                    style={{ backgroundColor: template.backdrop }}
                    aria-label={"Preview " + template.name}
                  >
                    <Thumbnail
                      active={active === template.id}
                      template={template}
                      occasion={occasion}
                    />
                    <span className={css.play}>
                      <Play size={17} fill="currentColor" />
                    </span>
                  </Dialog.Trigger>
                  <Preview template={template} occasion={occasion} />
                </Dialog.Root>
                <div className={css.caption}>
                  <div>
                    <h2>{template.name}</h2>
                    <p>{template.story?.concept ?? occasion}</p>
                  </div>
                  <Link
                    aria-label={"Customize " + template.name}
                    href={editorPath(template, occasion)}
                  >
                    Customize <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        {!matches.length && (
          <div className={css.empty} role="status">
            <h2>No templates match these filters</h2>
            <button
              className="app-button"
              onClick={() => {
                setCategory("All");
                selectStyle("");
                setSearch("");
              }}
            >
              Show all templates
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
