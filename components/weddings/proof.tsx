"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import { example, type Theme } from "@/lib/weddings/model";
import { withDetails, type Personal } from "@/lib/weddings/try-on";
import InvitationPage from "./invitation";
import css from "./catalogue.module.css";

// Keep the actual typography, line wrapping and motion of the phone design.
// Some covers grow substantially with two full names in Indic scripts.
export default function Proof({
  theme,
  details,
  playing,
}: {
  theme: Theme;
  details: Personal | null;
  playing: boolean;
}) {
  const art = useRef<HTMLDivElement>(null);
  const sample = useMemo(() => withDetails(example(theme), details), [theme, details]);
  useLayoutEffect(() => {
    const el = art.current;
    if (!el || !el.parentElement) return;
    const host = el.parentElement;
    const resize = () => {
      const zoom = Math.min(
        (host.clientWidth * 0.87) / 390,
        (host.clientHeight * 0.85) / Math.max(1, el.offsetHeight),
      );
      el.style.transform = "scale(" + zoom + ")";
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div className={css.proof} data-proof={theme} ref={art}>
      <InvitationPage data={sample} open={!playing} proof={playing ? "play" : "still"} />
    </div>
  );
}
