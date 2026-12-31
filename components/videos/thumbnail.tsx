"use client";

import { useEffect, useRef, useState } from "react";
import {
  gallerySample,
  posterTime,
  timeline,
  type Occasion,
  type Template,
} from "@/lib/videos/invitation";
import { drawFrame, loadArtwork, type Artwork } from "@/lib/videos/render";
import "./lettering.css";

export function useArtwork(template: Template, visible = true, posterOnly = false) {
  const [result, setResult] = useState<{ id: string; art?: Artwork; posterOnly?: boolean }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!visible) {
      setResult(undefined);
      return;
    }
    let active = true;
    loadArtwork(template, posterOnly)
      .then((art) => {
        if (active) setResult({ id: template.id, art, posterOnly });
      })
      .catch(() => {
        if (active) setResult({ id: template.id });
      });
    return () => {
      active = false;
    };
  }, [template, attempt, visible, posterOnly]);
  const current = result?.id === template.id ? result : undefined;
  return {
    art: current?.art,
    poster: current?.posterOnly,
    failed: !!current && !current.art,
    retry: () => {
      setResult(undefined);
      retry((n) => n + 1);
    },
  };
}

export default function Thumbnail({
  template,
  occasion,
  active = false,
}: {
  template: Template;
  occasion: Occasion;
  active?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  // Large galleries and the maker's scrollable rail only retain nearby painted scenes.
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (typeof IntersectionObserver === "undefined") {
      setNearby(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), {
      rootMargin: "260px 80px",
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  // Keep only the poster's scenery and foregrounds until the viewer plays the film.
  const { art, failed, poster: still } = useArtwork(template, nearby, !active);
  useEffect(() => {
    if (!nearby || !art) return;
    const pen = ref.current!.getContext("2d");
    if (!pen) return;
    const details = gallerySample(template, occasion);
    const scene = { template, art, details };
    const poster = posterTime(template);
    drawFrame(pen, scene, poster);
    if (still || !active || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { duration } = timeline(details, 0, template);
    // Wait until the pointer has settled. Only the active card plays, once.
    const start = performance.now() + 240;
    let previous = 0;
    let frame = 0;
    function animate(now: number) {
      const t = (now - start) / 1000;
      if (t >= duration || document.hidden) {
        drawFrame(pen!, scene, poster);
        return;
      }
      if (now >= start && now - previous >= 1000 / 24) {
        drawFrame(pen!, scene, t);
        previous = now;
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [active, art, template, occasion, nearby, still]);
  return (
    <>
      <canvas
        width={nearby ? 432 : 9}
        height={nearby ? 768 : 16}
        ref={ref}
        aria-hidden
        style={{ backgroundColor: template.backdrop }}
      />
      {failed && <span role="status">Preview unavailable</span>}
    </>
  );
}
