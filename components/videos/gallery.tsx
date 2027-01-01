"use client";

import { Price } from "@/components/store/shop";
import { memo, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, ChevronDown, Play, Search } from "lucide-react";
import { PageHero } from "@/components/landing/sunshine";
import {
  editorPath,
  occasions,
  supports,
  templates,
  type Template,
  type Occasion,
} from "@/lib/videos/invitation";
import Thumbnail from "./thumbnail";
import Preview from "./preview";
import fonts from "../weddings/scripts.module.css";
import css from "./gallery.module.css";

const categories = ["All", ...occasions, "Communities"] as const;
type Category = (typeof categories)[number];

const styles = [...new Set(templates.map((item) => item.style))].filter(
  (style) => style !== "Traditions",
);

export default function Gallery() {
  const [category, setCategory] = useState<Category>("All");
  const [active, setActive] = useState("");
  const [style, setStyle] = useState("");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  function selectCategory(value: Category) {
    setCategory(value);
    if (
      value === "Communities" ||
      (style &&
        value !== "All" &&
        !templates.some((item) => item.style === style && supports(item, value)))
    ) {
      setStyle("");
    }
  }
  const words = query.split(/\s+/);
  const matches = templates.filter((t) => {
    if (category === "Communities") {
      if (!t.tradition) return false;
    } else if (category !== "All" && !supports(t, category)) return false;
    if (style && t.style !== style) return false;
    const keywords = [t.name, t.tags, t.style, ...t.occasions].join(" ").toLowerCase();
    return words.every((word) => keywords.includes(word));
  });
  return (
    <div className={fonts.scripts}>
      <PageHero title="Wedding video invitations">
        <p>Pick a design, add your details and download your video.</p>
      </PageHero>
      <section className={css.gallery} aria-label="Video templates">
        <div className={css.tools}>
          <div className={css.categories} role="group" aria-label="Video category">
            {categories.map((label) => (
              <button
                key={label}
                aria-pressed={category === label}
                onClick={() => selectCategory(label)}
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
                placeholder="Search designs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label>
              <select
                aria-label="Filter by style"
                value={style}
                onChange={(e) => {
                  setStyle(e.target.value);
                  if (category === "Communities") setCategory("All");
                }}
              >
                <option value="">All styles</option>
                {styles.map((label) => (
                  <option key={label}>{label}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </label>
          </div>
        </div>
        <div className={css.grid}>
          {matches.map((template) => {
            const occasion =
              category !== "All" && category !== "Communities"
                ? category
                : (template.occasions.find(
                    (label) => query && label.toLowerCase().includes(query),
                  ) ?? template.occasions[0]);
            return (
              <GalleryCard
                key={template.id}
                template={template}
                occasion={occasion}
                active={active === template.id}
                setActive={setActive}
              />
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
                setStyle("");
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

// Moving between two cards should leave the other previews and dialogs alone.
const GalleryCard = memo(function GalleryCard({
  template,
  occasion,
  active,
  setActive,
}: {
  template: Template;
  occasion: Occasion;
  active: boolean;
  setActive: (id: string) => void;
}) {
  return (
    <article>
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
          <Thumbnail active={active} template={template} occasion={occasion} />
          <span className={css.play}>
            <Play size={17} fill="currentColor" />
          </span>
        </Dialog.Trigger>
        <Preview template={template} occasion={occasion} />
      </Dialog.Root>
      <div className={css.caption}>
        <div>
          <h2>
            {template.name} <Price sku={"video:" + template.id} />
          </h2>
          <p>{template.story?.concept ?? occasion}</p>
        </div>
        <Link aria-label={"Customize " + template.name} href={editorPath(template, occasion)}>
          Customize <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  );
});
