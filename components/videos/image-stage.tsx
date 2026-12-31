"use client";

import { useImperativeHandle, useRef, type Ref } from "react";
import { imageLayers } from "@/lib/videos/image-film";
import type { Layer } from "@/lib/videos/image-layers";
import type { Scene } from "@/lib/videos/render";

const namespace = "http://www.w3.org/2000/svg";

// Retain the decoded images and text. Compare against the last frame in JS
// so a camera move needs only one transform write and no XML parsing.
function update(parent: Element, before: Layer[], next: Layer[]) {
  for (let i = 0; i < next.length; i++) {
    const layer = next[i];
    let prev: Layer | undefined = before[i];
    if (layer === prev) continue;
    let node = parent.children[i];
    if (prev?.tag !== layer.tag) {
      const fresh = document.createElementNS(namespace, layer.tag);
      if (node) node.replaceWith(fresh);
      else parent.append(fresh);
      node = fresh;
      prev = undefined;
    }
    if (prev) {
      for (const key in prev.attrs) {
        if (!(key in layer.attrs)) node.removeAttribute(key);
      }
    }
    for (const key in layer.attrs) {
      const value = layer.attrs[key];
      if (value !== prev?.attrs[key]) node.setAttribute(key, String(value));
    }
    if (typeof layer.children === "string") {
      if (layer.children !== prev?.children) node.textContent = layer.children;
    } else {
      update(node, Array.isArray(prev?.children) ? prev.children : [], layer.children);
    }
  }
  for (let i = before.length; i > next.length; i--) parent.lastElementChild!.remove();
}

export type ShowFrame = (time: number) => void;

export default function ImageStage({ scene, ref }: { scene: Scene; ref: Ref<ShowFrame> }) {
  const host = useRef<HTMLDivElement>(null);
  const previous = useRef<Layer[]>([]);
  useImperativeHandle(ref, () => {
    const el = host.current!;
    const root = el.shadowRoot ?? el.attachShadow({ mode: "open" });
    let svg = root.firstElementChild;
    if (!svg) {
      svg = document.createElementNS(namespace, "svg");
      svg.setAttribute("viewBox", "0 0 720 1280");
      svg.setAttribute("width", "100%");
      svg.setAttribute("height", "100%");
      root.append(svg);
    }
    const frame = imageLayers(scene);
    return (time: number) => {
      const layers = frame(time);
      update(svg, previous.current, layers);
      previous.current = layers;
    };
  }, [scene]);
  return <div ref={host} style={{ width: "100%", height: "100%" }} aria-hidden />;
}
