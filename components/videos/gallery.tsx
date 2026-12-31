"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, ChevronDown, LoaderCircle, Play, Search } from "lucide-react";
import { DialogPanel } from "@/components/ui/dialog-panel";
import { PageHero } from "@/components/landing/sunshine";
import {
  editorPath,
  gallerySample,
  occasions,
  supports,
  templates,
  type Occasion,
  type Template,
} from "@/lib/videos/invitation";
import Thumbnail, { useArtwork } from "./thumbnail";
import Player from "./player";
import fonts from "../weddings/scripts.module.css";
import css from "./gallery.module.css";
import playerCss from "./maker.module.css";

const styles = [...new Set(templates.map((item) => item.style))];
const regions = ["North", "South", "East", "West", "Northeast", "Central"];
const traditions = templates.flatMap((item) => item.tradition ?? []);

function PreviewPlayer({ template, occasion }: { template: Template; occasion: Occasion }) {
  const { art, failed, retry } = useArtwork(template);
  const scene = useMemo(
    () => art && { art, template, details: gallerySample(template, occasion) },
    [template, occasion, art],
  );
  return scene ? (
    <Player scene={scene} autoPlay />
  ) : failed ? (
    <button className="app-button is-secondary" onClick={retry}>
      Retry preview
    </button>
  ) : (
    <LoaderCircle className="animate-spin" aria-label="Loading preview" />
  );
}
function Preview({ template, occasion }: { template: Template; occasion: Occasion }) {
  return (
    <DialogPanel
      className={playerCss.preview}
      title={template.name}
      description={
        template.tradition ? (
          <>
            <strong>{template.tradition.label}</strong> · {template.tradition.note}
          </>
        ) : (
          occasion + " · " + (template.story?.concept ?? template.style)
        )
      }
      footer={
        <Link className="app-button" href={editorPath(template, occasion)}>
          Use this template <ArrowUpRight size={18} />
        </Link>
      }
    >
      <PreviewPlayer template={template} occasion={occasion} />
    </DialogPanel>
  );
}

export default function Gallery() {
  const [category, setCategory] = useState<Occasion | "All">("All");
  const [active, setActive] = useState("");
  const [style, setStyle] = useState("");
  const [region, setRegion] = useState("");
  const [tradition, setTradition] = useState("");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const regional = style === "Traditions";
  const showTraditions =
    category === "All" || templates.some((item) => item.tradition && supports(item, category));
  function selectStyle(value: string) {
    setStyle(value);
    setRegion("");
    setTradition("");
  }
  function selectOccasion(value: Occasion | "All") {
    setCategory(value);
    if (value !== "All" && !templates.some((item) => item.style === style && supports(item, value)))
      selectStyle("");
  }
  const words = query.split(/\s+/);
  const matches = templates.filter((t) => {
    const keywords = [t.name, t.tags, t.style, ...t.occasions].join(" ").toLowerCase();
    return (
      (category === "All" || supports(t, category)) &&
      (!style || t.style === style) &&
      (!region || t.tradition?.region === region) &&
      (!tradition || t.id === tradition) &&
      words.every((word) => keywords.includes(word))
    );
  });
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
                {styles
                  .filter((label) => label !== "Traditions" || showTraditions)
                  .map((label) => (
                    <option key={label}>{label}</option>
                  ))}
              </select>
              <ChevronDown size={16} />
            </label>
          </div>
        </div>
        {showTraditions && (
          <div className={css.traditions}>
            <div className={css.regions} role="group" aria-label="Wedding traditions by region">
              <button
                aria-pressed={regional && !region}
                onClick={() => selectStyle(regional && !region && !tradition ? "" : "Traditions")}
              >
                Indian traditions
              </button>
              {regions.map((label) => (
                <button
                  key={label}
                  aria-pressed={region === label}
                  onClick={() => {
                    selectStyle("Traditions");
                    setRegion(region === label ? "" : label);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <label>
              <select
                aria-label="Filter by tradition"
                value={tradition}
                onChange={(event) => {
                  setTradition(event.target.value);
                  setStyle("Traditions");
                }}
              >
                <option value="">All communities</option>
                {traditions
                  .filter((item) => !region || item.region === region)
                  .sort((a, b) => a.label.localeCompare(b.label, "en"))
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
              </select>
              <ChevronDown size={16} />
            </label>
          </div>
        )}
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
