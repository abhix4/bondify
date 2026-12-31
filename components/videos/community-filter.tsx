"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Search, SlidersHorizontal } from "lucide-react";
import { DialogPanel } from "@/components/ui/dialog-panel";
import { templates } from "@/lib/videos/invitation";
import css from "./community-filter.module.css";

const communities = templates
  .flatMap((item) => item.tradition ?? [])
  .sort((a, b) => a.label.localeCompare(b.label, "en"));
const regions = ["North", "South", "East", "West", "Northeast", "Central"];

type Props = {
  selected: string[];
  resultCount: (ids: string[]) => number;
  onApply: (ids: string[]) => void;
};

export default function CommunityFilter({ selected, resultCount, onApply }: Props) {
  const [draft, setDraft] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const exactRegion = regions.find((region) => region.toLowerCase() === query);
  const visible = communities.filter(({ label, region }) =>
    exactRegion
      ? region === exactRegion
      : label.toLowerCase().includes(query) || region.toLowerCase().includes(query),
  );
  const count = resultCount(draft);

  function checkbox(ids: string[], label: string) {
    const checked = ids.filter((id) => draft.includes(id)).length;
    return (
      <label>
        <input
          type="checkbox"
          checked={checked === ids.length}
          ref={(input) => {
            if (input) input.indeterminate = checked > 0 && checked < ids.length;
          }}
          onChange={(event) => {
            const others = draft.filter((id) => !ids.includes(id));
            setDraft(event.target.checked ? [...others, ...ids] : others);
          }}
        />
        {label}
      </label>
    );
  }

  function options(items: typeof communities) {
    return (
      <div className={css.options}>
        {items.map(({ id, label }) => (
          <div key={id}>{checkbox([id], label)}</div>
        ))}
      </div>
    );
  }

  return (
    <Dialog.Root
      onOpenChange={(open) => {
        if (open) {
          setDraft(selected);
          setSearch("");
        }
      }}
    >
      <Dialog.Trigger
        className={css.trigger}
        aria-label={`Communities filter, ${selected.length} selected`}
        title="Filter by community"
      >
        <SlidersHorizontal size={17} />
        <span>Communities</span>
        {selected.length > 0 && <strong>{selected.length}</strong>}
      </Dialog.Trigger>
      <DialogPanel
        className={css.panel}
        title="Communities"
        description="Choose one or more communities or regions."
        blurBackdrop={false}
        footer={
          <div className={css.actions}>
            <button
              className="app-button is-quiet"
              disabled={!draft.length && !search}
              onClick={() => {
                setDraft([]);
                setSearch("");
              }}
            >
              Clear all
            </button>
            <Dialog.Close
              className="app-button"
              disabled={count === 0 && draft.length > 0}
              onClick={() => onApply(draft)}
            >
              <span aria-live="polite">
                {count
                  ? `Show ${count} ${count === 1 ? "design" : "designs"}`
                  : draft.length
                    ? "No matches"
                    : "Apply filters"}
              </span>
            </Dialog.Close>
          </div>
        }
      >
        <div className={css.search}>
          <Search size={17} />
          <input
            type="search"
            aria-label="Search communities or regions"
            placeholder="Search communities or regions"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className={css.choices} key={query}>
          <div className={css.summary}>
            {visible.length > 1 ? (
              checkbox(
                visible.map(({ id }) => id),
                query ? "Select all matches" : "All Indian traditions",
              )
            ) : (
              <p role="status">{visible.length ? "1 match" : "No communities found"}</p>
            )}
            <span>{draft.length} selected</span>
          </div>
          {query
            ? options(visible)
            : regions.map((region) => {
                const group = communities.filter((item) => item.region === region);
                if (!group.length) return null;
                return (
                  <fieldset key={region}>
                    <legend>
                      {checkbox(
                        group.map(({ id }) => id),
                        region,
                      )}
                    </legend>
                    {options(group)}
                  </fieldset>
                );
              })}
        </div>
      </DialogPanel>
    </Dialog.Root>
  );
}
