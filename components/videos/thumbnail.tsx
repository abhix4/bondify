"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  gallerySample,
  posterTime,
  timeline,
  type Occasion,
  type Template,
} from "@/lib/videos/invitation";
import { drawFrame, loadArtwork, type Artwork } from "@/lib/videos/render";
import { loadPortraitArtwork, portraitAssets } from "@/lib/videos/portrait-scenes";
import "./lettering.css";
import ImageStage from "./image-stage";

export function useArtwork(template: Template, visible = true, posterOnly = false) {
  const [result, setResult] = useState<{ id: string; art?: Artwork; posterOnly?: boolean }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!visible) {
      setResult(undefined);
      return;
    }
    let active = true;
    const artwork = portraitAssets(template.id).length
      ? loadPortraitArtwork(template.id, posterOnly)
      : loadArtwork(template, posterOnly);
    artwork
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
  const images = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState<number>();
  // Large galleries and the maker's scrollable rail only retain nearby painted scenes.
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    const canvas = ref.current ?? images.current;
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
  }, [template.id]);
  // Keep only the poster's scenery and foregrounds until the viewer plays the film.
  const { art, failed, poster: still } = useArtwork(template, nearby, !active);
  const scene = useMemo(
    () => art && { template, art, details: gallerySample(template, occasion) },
    [template, art, occasion],
  );
  useEffect(() => {
    if (!nearby || !scene) return;
    const pen = ref.current?.getContext("2d");
    const { details } = scene;
    const poster = posterTime(template);
    const show = (value: number) => {
      if (template.tradition) setTime(value);
      else if (pen) drawFrame(pen, scene, value);
    };
    show(poster);
    if (still || !active || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { duration } = timeline(details, 0, template);
    // Wait until the pointer has settled. Only the active card plays, once.
    const start = performance.now() + 240;
    let previous = 0;
    let frame = 0;
    function animate(now: number) {
      const t = (now - start) / 1000;
      if (t >= duration || document.hidden) {
        show(poster);
        return;
      }
      if (now >= start && now - previous >= 1000 / 24) {
        show(t);
        previous = now;
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [active, scene, template, nearby, still]);
  return (
    <>
      {template.tradition ? (
        <div
          data-film=""
          ref={images}
          style={{ aspectRatio: "9/16", backgroundColor: template.backdrop }}
        >
          {scene && <ImageStage scene={scene} time={time ?? posterTime(template)} />}
        </div>
      ) : (
        <canvas
          width={nearby ? 432 : 9}
          height={nearby ? 768 : 16}
          ref={ref}
          aria-hidden
          style={{ backgroundColor: template.backdrop }}
        />
      )}
      {failed && <span role="status">Preview unavailable</span>}
    </>
  );
}
