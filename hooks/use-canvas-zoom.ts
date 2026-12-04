import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

type Point = { x: number; y: number };
type Anchor = { page: HTMLElement; relative: Point; target: Point };
type Zoom = { level: number; anchor?: Anchor };

const clamp = (level: number) => Math.max(0.75, Math.min(3, level));

function touchPair(touches: TouchList) {
  const a = touches[0];
  const b = touches[1];
  return {
    center: { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 },
    distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
  };
}

export function useCanvasZoom(
  viewport: RefObject<HTMLDivElement | null>,
  onPinchStart: () => void,
) {
  const [zoom, setZoom] = useState<Zoom>({ level: 1 });
  const committedLevel = useRef(zoom.level);
  const stopEditingGesture = useRef(onPinchStart);

  useLayoutEffect(() => {
    stopEditingGesture.current = onPinchStart;
  }, [onPinchStart]);

  useLayoutEffect(() => {
    committedLevel.current = zoom.level;
    const surface = viewport.current;
    const anchor = zoom.anchor;
    if (!surface || !anchor?.page.isConnected) return;

    // Resolve the new page position after React has resized and centered it.
    const bounds = anchor.page.getBoundingClientRect();
    surface.scrollLeft += bounds.left + anchor.relative.x * bounds.width - anchor.target.x;
    surface.scrollTop += bounds.top + anchor.relative.y * bounds.height - anchor.target.y;
  }, [viewport, zoom]);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const surface = element;

    let pinch: { distance: number; level: number; anchor: Anchor } | null = null;
    let queued: Zoom | undefined;
    let frame: number | undefined;

    function getAnchor(target: Point): Anchor | undefined {
      let nearest: HTMLElement | undefined;
      let nearestDistance = Infinity;
      for (const page of surface.querySelectorAll<HTMLElement>("[data-zoom-page]")) {
        const bounds = page.getBoundingClientRect();
        const distance = Math.max(bounds.top - target.y, target.y - bounds.bottom, 0);
        if (distance < nearestDistance) {
          nearest = page;
          nearestDistance = distance;
        }
      }
      if (!nearest) return;
      const bounds = nearest.getBoundingClientRect();
      return {
        page: nearest,
        relative: {
          x: (target.x - bounds.left) / bounds.width,
          y: (target.y - bounds.top) / bounds.height,
        },
        target,
      };
    }

    function queue(level: number, anchor: Anchor) {
      queued = { level: clamp(level), anchor };
      if (frame !== undefined) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        if (queued) setZoom(queued);
        queued = undefined;
      });
    }

    function onTouch(event: TouchEvent) {
      if (event.touches.length < 2) return;
      const { center, distance } = touchPair(event.touches);
      if (event.cancelable) event.preventDefault();
      // Keep Konva's single-pointer drag handlers out of a two-finger gesture.
      event.stopPropagation();
      if (!pinch) {
        const anchor = getAnchor(center);
        if (!anchor || distance < 1) return;
        pinch = { distance, level: committedLevel.current, anchor };
        stopEditingGesture.current();
      }
      queue(pinch.level * (distance / pinch.distance), { ...pinch.anchor, target: center });
    }

    function endTouch(event: TouchEvent) {
      if (event.touches.length < 2) pinch = null;
    }

    function onWheel(event: WheelEvent) {
      // Browsers expose desktop trackpad pinch as a wheel event with Ctrl held.
      if (!event.ctrlKey) return;
      const anchor = getAnchor({ x: event.clientX, y: event.clientY });
      if (!anchor) return;
      if (event.cancelable) event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? surface.clientHeight : 1;
      queue(
        (queued?.level ?? committedLevel.current) * Math.exp(-event.deltaY * unit * 0.008),
        anchor,
      );
    }

    const capture = { capture: true, passive: false };
    surface.addEventListener("touchstart", onTouch, capture);
    surface.addEventListener("touchmove", onTouch, capture);
    surface.addEventListener("touchend", endTouch, true);
    surface.addEventListener("touchcancel", endTouch, true);
    surface.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      surface.removeEventListener("touchstart", onTouch, true);
      surface.removeEventListener("touchmove", onTouch, true);
      surface.removeEventListener("touchend", endTouch, true);
      surface.removeEventListener("touchcancel", endTouch, true);
      surface.removeEventListener("wheel", onWheel);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [viewport]);

  return [zoom.level, (level: number) => setZoom({ level: clamp(level) })] as const;
}
