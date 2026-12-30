import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent,
} from "react";
import { Minus, Plus, Monitor, Smartphone } from "lucide-react";
import {
  clamp,
  getLook,
  isGroup,
  isNative,
  moved,
  patchLook,
  placeExtra,
  type Group,
  type Look,
} from "@/lib/weddings/layout";
import type { Invitation } from "@/lib/weddings/model";
import InvitationPage from "./invitation";
import type { Edit } from "./layers";
import css from "./workspace.module.css";

type Props = {
  data: Invitation;
  selected: string;
  select: (id: string) => void;
  change: Edit;
  hand: boolean;
  focus: { id: string };
  board: React.RefObject<HTMLDivElement | null>;
  disabled: boolean;
};
function find(board: HTMLElement, id: string) {
  return board.querySelector<HTMLElement>('[data-layer="' + CSS.escape(id) + '"]');
}
function at(node: EventTarget | null, selector: string) {
  return node instanceof Element ? node.closest<HTMLElement>(selector) : null;
}
function editText(element: HTMLElement, id: string, data: Invitation, change: Edit) {
  if (element.isContentEditable || getLook(data, id).locked) return;
  const key = element.dataset.edit;
  const original = element.textContent || "";
  const limits = {
    first: 60,
    second: 60,
    greeting: 180,
    closing: 200,
    city: 80,
    story: 2000,
    family: 1000,
  };
  element.contentEditable = "plaintext-only";
  element.focus({ preventScroll: true });
  window.getSelection()?.selectAllChildren(element);
  let cancel = false;
  function keydown(event: KeyboardEvent) {
    event.stopPropagation();
    if (event.isComposing) return;
    if (event.key === "Escape" || (event.key === "Enter" && !event.shiftKey)) {
      event.preventDefault();
      cancel = event.key === "Escape";
      element.blur();
    }
  }
  element.addEventListener("keydown", keydown);
  element.addEventListener(
    "blur",
    () => {
      const value = (
        getComputedStyle(element).textTransform === "uppercase"
          ? element.textContent || ""
          : element.innerText
      ).trim();
      element.removeAttribute("contenteditable");
      element.removeEventListener("keydown", keydown);
      element.textContent = original;
      if (cancel || value === original) return;
      if (key === "title") change(patchLook(data, id, { title: value.slice(0, 80) }));
      else if (key === "text")
        change({
          extras: data.extras?.map((item) =>
            item.id === id && item.kind === "text" ? { ...item, text: value.slice(0, 500) } : item,
          ),
        });
      else if (key && Object.hasOwn(limits, key))
        change({ [key]: value.slice(0, limits[key as keyof typeof limits]) });
    },
    { once: true },
  );
}

export function insertionPoint(board: HTMLElement | null, preferred?: Group) {
  if (!board) return { parent: "cover" as Group, x: 50, y: 50 };
  const stage = board.parentElement!.getBoundingClientRect();
  const rect = board.getBoundingClientRect();
  const x = clamp(stage.left + stage.width / 2, rect.left, rect.right);
  const y = clamp(stage.top + stage.height * 0.43, rect.top, rect.bottom);
  const node = preferred && find(board, preferred);
  if (node && preferred) {
    const area = node.getBoundingClientRect();
    if (area.height && area.bottom >= stage.top + 60 && area.top < stage.bottom - 60) {
      const target =
        preferred === "cover" ? area.top + area.height * 0.66 : area.top + area.height * 0.84;
      const visible = clamp(target, stage.top + 45, stage.bottom - 100);
      return {
        parent: preferred,
        x: 50,
        y: clamp(Math.round(((visible - area.top) / area.height) * 100), 10, 90),
      };
    }
  }
  const sections = board.querySelectorAll<HTMLElement>("[data-layer]");
  for (const element of sections) {
    const parent = element.dataset.layer!;
    if (!isGroup(parent)) continue;
    const area = element.getBoundingClientRect();
    if (area.top <= y && area.bottom >= y)
      return {
        parent,
        x: Math.round(((x - area.left) / area.width) * 100),
        y: Math.round(((y - area.top) / area.height) * 100),
      };
  }
  return { parent: "cover" as Group, x: 50, y: 50 };
}

export default function Canvas({
  data,
  selected,
  select,
  change,
  hand,
  focus,
  board,
  disabled,
}: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const [phone, setPhone] = useState(true);
  const [available, setAvailable] = useState(500);
  const [manual, setManual] = useState<number>();
  const [drag, setDrag] = useState<Partial<Invitation>>();
  const [guide, setGuide] = useState(false);
  const [horizontal, setHorizontal] = useState<number>();
  const [space, setSpace] = useState(false);
  const [box, setBox] = useState<DOMRect>();
  const stop = useRef<() => void>(undefined);
  const width = phone ? 390 : 1100;
  const fit = Math.min(1, (available - 4) / width);
  const zoom = manual ?? Math.max(0.2, Math.round(fit * 100) / 100);
  const active = drag ? { ...data, ...drag } : data;
  const pan = hand || space;
  useEffect(() => {
    const observer = new ResizeObserver((entries) => setAvailable(entries[0].contentRect.width));
    observer.observe(viewport.current!);
    return () => {
      observer.disconnect();
      stop.current?.();
    };
  }, []);
  useEffect(() => {
    function press(event: KeyboardEvent) {
      if (event.key === "Escape" && stop.current) {
        event.stopImmediatePropagation();
        stop.current();
        return;
      }
      if (
        event.code === "Space" &&
        !at(event.target, "input,textarea,select,button,[contenteditable]")
      ) {
        event.preventDefault();
        setSpace(true);
      }
    }
    function release(event: KeyboardEvent) {
      if (event.code === "Space") setSpace(false);
    }
    function blur() {
      setSpace(false);
      stop.current?.();
    }
    window.addEventListener("keydown", press, true);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", press, true);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", blur);
    };
  }, []);
  useLayoutEffect(() => {
    const root = board.current;
    if (!root) return;
    const node = selected && find(root, selected);
    if (!node || !node.getClientRects().length) {
      setBox(undefined);
      return;
    }
    node.dataset.selected = "true";
    function measure() {
      if (!node || !root) return;
      const a = root.getBoundingClientRect(),
        b = node.getBoundingClientRect();
      const scale = a.width / width;
      if (scale > 0)
        setBox(
          new DOMRect(
            (b.left - a.left) / scale,
            (b.top - a.top) / scale,
            b.width / scale,
            b.height / scale,
          ),
        );
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    observer.observe(root);
    return () => {
      delete node.dataset.selected;
      observer.disconnect();
    };
  }, [selected, drag, data, zoom, width, board]);
  useLayoutEffect(() => {
    if (!focus.id || !board.current) return;
    const node = find(board.current, focus.id);
    if (node) node.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  }, [focus, board]);

  useLayoutEffect(() => {
    if (selected && board.current)
      find(board.current, selected)?.scrollIntoView({
        block: "nearest",
        inline: "nearest",
        behavior: "instant",
      });
  }, [zoom, board]);
  function start(event: ReactPointerEvent<HTMLDivElement>) {
    if (disabled || event.button > 1 || at(event.target, "[contenteditable]")) return;
    const root = board.current!,
      stage = viewport.current!;
    const corner = at(event.target, "[data-corner]")?.dataset.corner;
    const node = corner ? find(root, selected) : at(event.target, "[data-layer]");
    const id = node?.dataset.layer ?? "";
    const moving = pan || event.button === 1;
    if (!moving) select(id);
    if (!moving && (!node || isGroup(id) || getLook(data, id).locked)) return;
    if (!moving && event.pointerType === "touch" && selected !== id) return;
    stop.current?.();
    const initial = getLook(data, id);
    const floating = !isNative(id);
    const parent = node?.parentElement?.getBoundingClientRect();
    const bounds = node?.getBoundingClientRect();
    const art = root.getBoundingClientRect();
    const scale = art.width / width;
    const x = event.clientX,
      y = event.clientY;
    const regions = floating
      ? Array.from(root.querySelectorAll<HTMLElement>("[data-layer]"))
          .filter((element) => isGroup(element.dataset.layer!))
          .map((element) => ({
            parent: element.dataset.layer as Group,
            rect: element.getBoundingClientRect(),
          }))
      : [];
    const left = stage.scrollLeft,
      top = stage.scrollTop;
    const startSize = node
      ? parseFloat(getComputedStyle(node).fontSize) / Math.min(1.6, width / 390)
      : 16;
    let patch: Partial<Invitation> | undefined;
    function move(e: PointerEvent) {
      const dx = e.clientX - x,
        dy = e.clientY - y;
      if (e.pointerId !== event.pointerId || (!patch && Math.abs(dx) + Math.abs(dy) < 3)) return;
      if (moving) {
        stage.scrollTo(left - dx, top - dy);
        return;
      }
      if (!node || !parent || !bounds) return;
      let next: Look;
      if (corner) {
        const sx = dx * (corner.endsWith("e") ? 1 : -1);
        const sy = dy * (corner.startsWith("s") ? 1 : -1);
        const factor = clamp(
          1 + 2 * (Math.abs(sx) > Math.abs(sy) ? sx / bounds.width : sy / bounds.height),
          0.1,
          6,
        );
        if (node.tagName === "IMG" || (floating && !node.dataset.edit)) {
          const base = initial.width ?? (100 * bounds.width) / parent.width;
          next = { width: clamp(Math.round(base * factor), 3, 100) };
        } else {
          next = { size: clamp(Math.round((initial.size ?? startSize) * factor), 8, 140) };
          if (floating) next.width = clamp(Math.round((initial.width ?? 40) * factor), 3, 100);
        }
      } else {
        const centre = (bounds.left + bounds.right - art.left - art.right) / 2;
        const snap = !e.altKey && Math.abs(centre + dx) < 5;
        setGuide(snap);
        if (floating) {
          const cy = bounds.top + bounds.height / 2 + dy;
          const region = regions.find((r) => r.rect.top <= cy && r.rect.bottom >= cy);
          if (!region) return;
          const mid = region.rect.top + region.rect.height / 2;
          const snapY = !e.altKey && Math.abs(cy - mid) < 5;
          setHorizontal(snapY ? (mid - art.top) / scale : undefined);
          const position = moved(
            { x: 50, y: 50 },
            true,
            snap ? 0 : ((centre + dx) * 100) / art.width,
            snapY ? 0 : ((cy - mid) * 100) / region.rect.height,
          );
          patch = { extras: placeExtra(data.extras ?? [], id, region.parent, position) };
          setDrag(patch);
          return;
        }
        const unit = scale * Math.min(1.6, width / 390);
        next = moved(initial, false, (snap ? -centre : dx) / unit, dy / unit);
      }
      patch = patchLook(data, id, next);
      setDrag(patch);
    }
    function finish() {
      stop.current?.();
      if (patch) change(patch);
    }
    function cancel() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", cancel);
      stop.current = undefined;
      setGuide(false);
      setHorizontal(undefined);
      setDrag(undefined);
    }
    stop.current = cancel;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", cancel);
  }

  function inline(event: MouseEvent) {
    const element = at(event.target, "[data-edit]");
    const id = at(event.target, "[data-layer]")?.dataset.layer;
    if (!disabled && !pan && element && id) editText(element, id, data, change);
  }
  const resizable = selected && !isGroup(selected) && !getLook(data, selected).locked;
  return (
    <section className={css.stage} aria-label="Design canvas">
      <div
        className={css.viewport}
        ref={viewport}
        onPointerDown={start}
        data-pan={pan}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className={css.sheet} ref={board} style={{ width, zoom }} onDoubleClick={inline}>
          <div
            className={css.surface}
            inert={disabled}
            onClick={(e) => {
              if (at(e.target, "a,button")) e.preventDefault();
            }}
          >
            <InvitationPage data={active} editing />
          </div>
          {box && (
            <div
              className={css.selection}
              style={
                {
                  left: box.x,
                  top: box.y,
                  width: box.width,
                  height: box.height,
                  "--inverse": 1 / zoom,
                } as React.CSSProperties
              }
            >
              {resizable &&
                ["nw", "ne", "sw", "se"].map((corner) => (
                  <span key={corner} data-corner={corner} />
                ))}
              {resizable && (
                <small>
                  {Math.round(box.width)} × {Math.round(box.height)}
                </small>
              )}
            </div>
          )}
          {guide && <div className={css.guide} />}
          {horizontal !== undefined && (
            <div className={css.horizontal} style={{ top: horizontal }} />
          )}
        </div>
      </div>
      <div className={`ui-tools ${css.zoom}`}>
        <span>{width} px</span>
        <button
          title="Phone preview"
          aria-pressed={phone}
          onClick={() => {
            setPhone(true);
            setManual(undefined);
          }}
        >
          <Smartphone />
        </button>
        <button
          title="Desktop preview"
          aria-pressed={!phone}
          onClick={() => {
            setPhone(false);
            setManual(undefined);
          }}
        >
          <Monitor />
        </button>
        <hr />
        <button
          title="Zoom out"
          disabled={zoom <= 0.2}
          onClick={() => setManual(Math.max(0.2, zoom - 0.1))}
        >
          <Minus />
        </button>
        <button title="Fit to width" onClick={() => setManual(undefined)}>
          {Math.round(100 * zoom)}%
        </button>
        <button
          title="Zoom in"
          disabled={zoom >= 2}
          onClick={() => setManual(Math.min(2, zoom + 0.1))}
        >
          <Plus />
        </button>
      </div>
    </section>
  );
}
