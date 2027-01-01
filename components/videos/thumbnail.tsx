"use client";

import { useShop } from "../store/shop";
import { artworkPath } from "@/lib/videos/invitation";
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
import { playPreview } from "@/lib/videos/preview";
import ImageStage, { type ShowFrame } from "./image-stage";

export function useArtwork(template: Template, visible = true, posterOnly = false) {
  const { data } = useShop();
  const sku = "video:" + template.id;
  const item = data?.items.find((t) => t.key === sku);
  const proof = item?.customCover && item.price ? "/api/store/preview/edition/" + sku : undefined;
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
      : loadArtwork(template, posterOnly, proof ? { [artworkPath(template)]: proof } : undefined);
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
  }, [template, attempt, visible, posterOnly, proof]);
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
  const film = useRef<ShowFrame>(null);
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
  // Don't fetch entire films while the pointer is crossing the gallery.
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!nearby || !active || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setPlaying(true), 240);
    return () => window.clearTimeout(timer);
  }, [nearby, active]);
  const { art, failed, poster: still } = useArtwork(template, nearby, !playing);
  const scene = useMemo(
    () => art && { template, art, details: gallerySample(template, occasion) },
    [template, art, occasion],
  );
  useEffect(() => {
    if (!nearby || !scene) return;
    const pen = ref.current?.getContext("2d");
    const poster = posterTime(template);
    const show = (value: number) => {
      if (film.current) film.current(value);
      else if (pen) drawFrame(pen, scene, value);
    };
    show(poster);
    if (still || !active || !playing) return;
    const { duration } = timeline(scene.details, 0, template);
    const stop = playPreview({ duration, fps: template.tradition ? 60 : 30 }, (t) => {
      show(t === duration ? poster : t);
    });
    const onVisibility = () => {
      if (document.hidden) {
        stop();
        show(poster);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active, playing, scene, template, nearby, still]);
  return (
    <>
      {template.tradition ? (
        <div
          data-film=""
          ref={images}
          style={{ aspectRatio: "9/16", backgroundColor: template.backdrop }}
        >
          {scene && <ImageStage scene={scene} ref={film} />}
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
