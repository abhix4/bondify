"use client";

import type { ComponentProps } from "react";

/** A row of immediate choices. Keep tab navigation and add direct keyboard browsing. */
export default function ChoiceRow({
  className = "",
  ...props
}: Pick<ComponentProps<"div">, "className" | "children" | "aria-label">) {
  return (
    <div
      {...props}
      role="group"
      className={`choice-row ${className}`}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const buttons = Array.from(
          event.currentTarget.querySelectorAll<HTMLButtonElement>(":scope > button:enabled"),
        );
        const index = buttons.findIndex((button) => button === event.target);
        if (index < 0) return;
        let next: number;
        switch (event.key) {
          case "ArrowLeft":
            next = (index + buttons.length - 1) % buttons.length;
            break;
          case "ArrowRight":
            next = (index + 1) % buttons.length;
            break;
          case "Home":
            next = 0;
            break;
          case "End":
            next = buttons.length - 1;
            break;
          default:
            return;
        }
        event.preventDefault();
        buttons[next].focus();
        buttons[next].click();
      }}
    />
  );
}

// A sticky filter can be several rows away from the first matching design.
export function revealFirstRow(bar: HTMLElement) {
  const gallery = bar.closest(".ui-gallery");
  if (
    gallery &&
    gallery.getBoundingClientRect().top <
      (parseFloat(getComputedStyle(gallery).scrollMarginTop) || 0)
  ) {
    gallery.scrollIntoView({ block: "start", behavior: "instant" });
  }
}
