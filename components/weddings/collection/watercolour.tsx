import { useEffect, useId, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import type { Invitation, Section } from "@/lib/weddings/model";
import { copy } from "@/lib/weddings/translations";
import { Monogram } from "../correspondence";
import { Soundtrack } from "./music";
import css from "./watercolour.module.css";

type Destination = Section | "guide";

export function FloatingMenu({
  data,
  editing,
  links,
  jump,
}: {
  data: Invitation;
  editing: boolean;
  links: Destination[];
  jump: (id: Destination) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const panel = useId();
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const labels = copy(data.language).nav;
  const sections = links.filter((id) => id !== "rsvp");

  useEffect(() => {
    if (!expanded) return;
    function dismiss(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setExpanded(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [expanded]);

  function link(id: Destination) {
    return (
      <button
        key={id}
        type="button"
        data-jump={id}
        onClick={() => {
          setExpanded(false);
          jump(id);
        }}
      >
        {labels[id]}
        {id === "rsvp" && <span aria-hidden>✦</span>}
      </button>
    );
  }

  return (
    <nav
      className={css.nav}
      aria-label="Wedding details"
      ref={nav}
      inert={editing}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
          setExpanded(false);
      }}
      onKeyDown={(event) => {
        if (expanded && event.key === "Escape") {
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
    >
      <Monogram small data={data} />
      {sections.length > 0 && (
        <>
          <button
            ref={toggle}
            type="button"
            className={css.toggle}
            aria-label="Wedding details"
            aria-controls={panel}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <X size={19} /> : <Menu size={19} />}
          </button>
          <div className={css.links} id={panel} data-open={expanded}>
            {sections.map(link)}
          </div>
        </>
      )}
      {data.music && <Soundtrack language={data.language} />}
      {links.includes("rsvp") && link("rsvp")}
    </nav>
  );
}
