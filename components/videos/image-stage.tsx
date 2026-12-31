"use client";

import { useEffect, useMemo, useRef } from "react";
import { imageFilm } from "@/lib/videos/image-film";
import type { Scene } from "@/lib/videos/render";

// Isolate each poster's mask IDs and retain the same decoded image elements
// between frames. The XML serializer used for downloads embeds the same layout.
function update(node: Element, next: Element) {
  if (node.nodeName !== next.nodeName || node.childElementCount !== next.childElementCount) {
    node.replaceWith(next);
    return;
  }
  for (const attr of Array.from(next.attributes)) {
    if (node.getAttribute(attr.name) !== attr.value) node.setAttribute(attr.name, attr.value);
  }
  if (!next.children.length) {
    if (node.textContent !== next.textContent) node.textContent = next.textContent;
    return;
  }
  const children = Array.from(next.children);
  children.forEach((item, index) => update(node.children[index], item));
}

export default function ImageStage({ scene, time }: { scene: Scene; time: number }) {
  const host = useRef<HTMLDivElement>(null);
  const frame = useMemo(() => imageFilm(scene), [scene]);
  useEffect(() => {
    const el = host.current!;
    const root = el.shadowRoot ?? el.attachShadow({ mode: "open" });
    const svg = new DOMParser().parseFromString(frame(time), "image/svg+xml").documentElement;
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    if (root.firstElementChild) update(root.firstElementChild, svg);
    else root.append(svg);
  }, [frame, time]);
  return <div ref={host} style={{ width: "100%", height: "100%" }} aria-hidden />;
}
