"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CloudCheck,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  ChevronsUp,
  SlidersHorizontal,
  Shapes,
  Hand,
  Layers3,
  MousePointer2,
  Palette,
  PanelRight,
  PenLine,
  Play,
  Redo2,
  Undo2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  getLook,
  isGroup,
  isNative,
  kinds,
  maxLayers,
  maxPhotos,
  moved,
  parentOf,
  patchLook,
  type Extra,
  type Kind,
} from "@/lib/weddings/layout";
import {
  design,
  inverseSection,
  photoPaths,
  themes,
  themeList,
  type Invitation,
  type Theme,
} from "@/lib/weddings/model";

import { readPhoto } from "@/lib/weddings/local";
import DesignFrame from "../design-frame";
import Layers, { icons, type Edit, type SetStyle } from "./layers";
import Fields, { tabs, type Tab } from "./fields";
import Inspector from "./inspector";
import Canvas, { insertionPoint } from "./canvas";
import css from "./workspace.module.css";
import base from "./studio.module.css";

const shortcuts = { text: "T", rectangle: "R", ellipse: "O", heart: "F", image: "I" };
const styles = [...new Set(themeList.map((theme) => themes[theme].category))];
const parts = [
  ["Content", PenLine],
  ["Themes", Palette],
  ["Tools", Shapes],
  ["Design", PanelRight],
  ["Layers", Layers3],
] as const;
type Part = (typeof parts)[number][0];
interface Props {
  data: Invitation;
  save: (next: Invitation) => void;
  status: string;
  issue?: { tab: Tab; message: string };
  disabled: boolean;
  preview: () => void;
  publish: () => void;
}
export default function Workspace({
  data,
  save,
  status,
  issue,
  disabled,
  preview,
  publish,
}: Props) {
  const [selected, setSelected] = useState("");
  const [focus, setFocus] = useState({ id: "" });
  const [tab, setTab] = useState<Tab>("Details");
  const [left, setLeft] = useState<Part>("Themes");
  const [right, setRight] = useState<Part>("Content");
  const [panel, setPanel] = useState<Part>();
  const [hand, setHand] = useState(false);
  const [busy, setBusy] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLInputElement>(null);
  const current = useRef(data);
  const history = useRef({
    past: [] as Invitation[],
    future: [] as Invitation[],
    key: "",
    time: 0,
  });
  const { past, future } = history.current;

  const [themeChoices] = useState(() => [
    data.theme,
    ...themeList.filter((theme) => theme !== data.theme),
  ]);
  const [filter, setFilter] = useState("");
  const [expanded, setExpanded] = useState(false);
  const choices = themeChoices.filter((theme) => !filter || themes[theme].category === filter);
  function choose(theme: Theme) {
    if (theme !== data.theme) change({ ...design(theme), paper: undefined });
    setSelected("");
    setFocus({ id: "cover" });
    setPanel(undefined);
  }
  function cycle(direction: number) {
    const index = choices.indexOf(data.theme);
    const start = index < 0 && direction < 0 ? 0 : index;
    choose(choices[(start + direction + choices.length) % choices.length]);
  }
  const activeTheme = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    activeTheme.current?.scrollIntoView({ block: "nearest" });
  }, [data.theme, left, panel, filter]);

  const nextTab = tabs[tabs.indexOf(tab) + 1];
  function show(part: Part) {
    if (part === "Layers" || part === "Themes") setLeft(part);
    else if (part !== "Tools") setRight(part);
    if (window.matchMedia("(max-width:1079px)").matches) {
      if (!panel || panel === "Tools") setExpanded(false);
      setPanel(part);
      if (part === "Design") setFocus({ id: selected });
    }
  }
  function content(next: Tab) {
    setTab(next);
    show("Content");
    const id = next === "Events" ? "events" : next === "Details" ? "names" : "cover";
    setSelected("");
    setFocus({ id });
  }
  useEffect(() => {
    if (issue) content(issue.tab);
  }, [issue]);

  const change: Edit = (patch, key) => {
    const h = history.current;
    const now = Date.now();
    if (!key || key !== h.key || now - h.time > 700) {
      h.past.push(current.current);
      if (h.past.length > 60) h.past.shift();
    }
    h.time = now;
    h.key = key || "";
    h.future.length = 0;
    current.current = { ...current.current, ...patch };
    save(current.current);
  };
  const style: SetStyle = (id, patch, key) =>
    change(patchLook(current.current, id, patch), key ? id + ":" + key : undefined);
  function travel(redo: boolean) {
    const next = (redo ? future : past).pop();
    if (!next) return;
    (redo ? past : future).push(current.current);
    history.current.key = "";
    if (!isNative(selected) && !next.extras?.some((item) => item.id === selected)) setSelected("");
    current.current = next;
    save(next);
  }
  function select(id: string, scroll = false) {
    setSelected(id);
    if (!id && !scroll) return;
    setRight("Design");
    if (panel === "Content") setPanel("Design");
    if (scroll) {
      show("Design");
      setFocus({ id });
    }
  }
  function canAdd(kind: Kind) {
    if ((data.extras?.length || 0) >= maxLayers) {
      toast.error("You can add up to 32 layers.");
      return false;
    }
    if (kind === "image" && photoPaths(data).length >= maxPhotos) {
      toast.error("You can use up to seven photos.");
      return false;
    }
    return true;
  }
  function insert(item: Extra) {
    setHand(false);
    setLeft("Layers");
    change({ extras: [...(data.extras ?? []), item] });
    select(item.id, true);
  }
  function add(kind: Kind, src?: string) {
    if (!canAdd(kind)) return;
    if (kind === "image" && !src) {
      image.current?.click();
      return;
    }
    const { parent, x, y } = insertionPoint(
      board.current,
      selected ? parentOf(data, selected) : undefined,
    );
    const ink = inverseSection(data.theme, parent)
      ? data.paper || themes[data.theme].paper
      : data.ink;
    const id = crypto.randomUUID();
    if (kind === "image")
      insert({ kind, id, parent, src: src!, look: { x, y, width: 38, ratio: 0.8, radius: 3 } });
    else if (kind === "text")
      insert({
        kind,
        id,
        parent,
        text: "Your text",
        look: { x, y, width: 60, size: 24, color: ink, font: "serif", leading: 1.2 },
      });
    else
      insert({
        kind,
        id,
        parent,
        look: {
          x,
          y,
          width: kind === "heart" ? 12 : 20,
          fill: ink,
          ratio: kind === "rectangle" ? 1.6 : 1,
        },
      });
  }
  function duplicate() {
    const item = data.extras?.find((item) => item.id === selected);
    if (item && canAdd(item.kind))
      insert({
        ...item,
        id: crypto.randomUUID(),
        look: { ...item.look, ...moved(item.look, true, 4, 3), locked: false },
      });
  }
  function remove() {
    if (getLook(data, selected).locked) {
      toast("Unlock this layer before deleting it.");
      return;
    }
    if (!data.extras?.some((item) => item.id === selected)) return;
    change({ extras: data.extras.filter((item) => item.id !== selected) });
    select("");
  }
  useEffect(() => {
    if (disabled || busy) return;
    function key(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        !(event.target instanceof Element) ||
        event.target.closest("input,textarea,select,[contenteditable]")
      )
        return;
      const key = event.key.toLowerCase();
      const command = event.metaKey || event.ctrlKey;
      if (command && (key === "z" || key === "y")) travel(key === "y" || event.shiftKey);
      else if (command && key === "d" && data.extras?.some((item) => item.id === selected))
        duplicate();
      else if (command || event.altKey) return;
      else if (key === "escape") {
        select("");
        setHand(false);
        setPanel(undefined);
      } else if (key === "v" || key === "h") setHand(key === "h");
      else if (key === "delete" || key === "backspace") remove();
      else if (
        key.startsWith("arrow") &&
        selected &&
        !isGroup(selected) &&
        !getLook(data, selected).locked
      ) {
        const extra = !isNative(selected);
        const amount = (event.shiftKey ? 10 : 1) * (extra ? 0.25 : 1);
        style(
          selected,
          moved(
            getLook(data, selected),
            extra,
            key === "arrowright" ? amount : key === "arrowleft" ? -amount : 0,
            key === "arrowup" ? -amount : key === "arrowdown" ? amount : 0,
          ),
          "nudge",
        );
      } else {
        const tool = (Object.keys(kinds) as Kind[]).find(
          (kind) => shortcuts[kind].toLowerCase() === key,
        );
        if (!tool || event.repeat) return;
        add(tool);
      }
      event.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const sheetControls = (
    <>
      <button
        className={css.close}
        aria-label={expanded ? "Collapse panel" : "Expand panel"}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronsDown /> : <ChevronsUp />}
      </button>
      <button className={css.close} aria-label="Close panel" onClick={() => setPanel(undefined)}>
        <X />
      </button>
    </>
  );
  return (
    <main className={css.editor} data-expanded={expanded} data-tools={panel === "Tools"}>
      <header className={css.top}>
        <div className={css.file}>
          <Link href="/weddings/dashboard" title="My invitations" aria-label="My invitations">
            <ArrowLeft />
          </Link>
          <div>
            <h1>Wedding website</h1>
            <div role="status">
              <CloudCheck />
              {busy ? "Preparing photo…" : status || "Saves on this device"}
            </div>
          </div>
        </div>
        <div className={`ui-tools ${css.history}`}>
          <button
            title="Undo (Ctrl/⌘ Z)"
            aria-label="Undo"
            disabled={!past.length || busy}
            onClick={() => travel(false)}
          >
            <Undo2 />
          </button>
          <button
            title="Redo (Ctrl/⌘ Shift Z)"
            aria-label="Redo"
            disabled={!future.length || busy}
            onClick={() => travel(true)}
          >
            <Redo2 />
          </button>
        </div>
        <div
          className={`ui-tools ${css.toolbar}`}
          role="toolbar"
          aria-label="Design tools"
          inert={busy}
        >
          <button
            title="Select (V)"
            aria-label="Select"
            aria-pressed={!hand}
            onClick={() => {
              setHand(false);
              setPanel(undefined);
            }}
          >
            <MousePointer2 />
            <span>Select</span>
          </button>
          <button
            title="Pan (H)"
            aria-label="Pan"
            aria-pressed={hand}
            onClick={() => {
              setHand(true);
              setPanel(undefined);
            }}
          >
            <Hand />
            <span>Pan</span>
          </button>
          <hr />
          {(Object.keys(kinds) as Kind[]).map((kind) => {
            const Icon = icons[kind];
            const label = "Add " + kinds[kind].toLowerCase();
            return (
              <button
                key={kind}
                aria-label={label}
                title={label + " (" + shortcuts[kind] + ")"}
                onClick={() => add(kind)}
              >
                <Icon />
                <span>{kinds[kind]}</span>
              </button>
            );
          })}
          <button
            className={css.dismiss}
            aria-label="Close tools"
            onClick={() => setPanel(undefined)}
          >
            <X />
            <span>Close</span>
          </button>
          <input
            type="file"
            hidden
            ref={image}
            accept="image/jpeg,image/png,image/webp"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setBusy(true);
              try {
                add("image", await readPhoto(file));
              } catch {
                toast.error("Choose a JPG, PNG or WebP up to 15 MB.");
              } finally {
                setBusy(false);
              }
            }}
          />
        </div>
        <div className={css.actions}>
          <button
            className={`app-button is-secondary ${css.preview}`}
            aria-label="Preview"
            disabled={busy}
            onClick={preview}
          >
            <Play />
            <span>Preview</span>
          </button>
          <button className={`app-button ${css.publish}`} disabled={busy} onClick={publish}>
            Publish <ArrowUpRight />
          </button>
        </div>
      </header>
      <aside
        className={`ui-mobile-sheet ${css.left}`}
        data-visible={panel === "Layers" || panel === "Themes"}
        inert={busy}
      >
        <div className={`ui-tools ${css.tabs}`}>
          {(["Themes", "Layers"] as const).map((part) => (
            <button key={part} aria-pressed={left === part} onClick={() => show(part)}>
              {part === "Themes" ? <Palette /> : <Layers3 />} {part}
            </button>
          ))}
          {sheetControls}
        </div>
        {left === "Layers" ? (
          <Layers
            data={data}
            selected={selected}
            select={(id) => select(id, true)}
            change={change}
            style={style}
          />
        ) : (
          <>
            <label className={css.filter}>
              <SlidersHorizontal size={17} />
              <select
                aria-label="Filter themes by style"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">All styles ({themeChoices.length})</option>
                {styles.map((style) => (
                  <option key={style} value={style}>
                    {style} (
                    {themeChoices.filter((theme) => themes[theme].category === style).length})
                  </option>
                ))}
              </select>
            </label>
            <div className={`ui-grid ${css.themes}`} key={filter}>
              {choices.map((theme) => (
                <button
                  ref={theme === data.theme ? activeTheme : undefined}
                  aria-label={themes[theme].name}
                  aria-pressed={theme === data.theme}
                  key={theme}
                  onClick={() => choose(theme)}
                >
                  <div aria-hidden>
                    <DesignFrame className={css.frame} />
                    <img
                      alt=""
                      src={"/weddings/previews/" + theme + ".webp"}
                      loading="lazy"
                      style={{ background: themes[theme].paper }}
                    />
                    {theme === data.theme && <Check />}
                  </div>
                  <span>{themes[theme].name}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </aside>
      <div className={css.center}>
        <div className={`ui-tools ${css.switcher}`}>
          <button aria-label="Previous theme" disabled={busy} onClick={() => cycle(-1)}>
            <ChevronLeft />
          </button>
          <h2 aria-live="polite">
            <span className="ui-enter" key={data.theme}>
              {themes[data.theme].name}
            </span>
          </h2>
          <button aria-label="Next theme" disabled={busy} onClick={() => cycle(1)}>
            <ChevronRight />
          </button>
        </div>
        <Canvas
          data={data}
          change={change}
          selected={selected}
          select={select}
          hand={hand}
          board={board}
          focus={focus}
          disabled={busy || disabled}
        />
      </div>
      <aside
        className={`ui-mobile-sheet ${css.right}`}
        data-visible={panel === "Design" || panel === "Content"}
      >
        <div className={`ui-tools ${css.tabs}`}>
          <button disabled={busy} aria-pressed={right === "Content"} onClick={() => content(tab)}>
            <PenLine /> Content
          </button>
          <button disabled={busy} aria-pressed={right === "Design"} onClick={() => show("Design")}>
            <PanelRight /> Design
          </button>
          {sheetControls}
        </div>
        {right === "Design" ? (
          <Inspector
            key={selected}
            id={selected}
            data={data}
            change={change}
            style={style}
            remove={remove}
            duplicate={duplicate}
            reset={() => change(patchLook(data, selected, {}, true))}
            content={content}
          />
        ) : (
          <>
            <nav className={`ui-tools ${css.categories}`}>
              {tabs.map((item) => (
                <button
                  disabled={busy}
                  key={item}
                  aria-pressed={tab === item}
                  onClick={() => content(item)}
                >
                  {item}
                </button>
              ))}
            </nav>
            <div
              className={base.panel + " ui-enter " + css.form}
              key={tab}
              onFocus={(event) => {
                const layer = event.target.dataset.previewLayer;
                if (layer) setFocus({ id: layer });
              }}
            >
              {issue && <p role="alert">{issue.message}</p>}
              <Fields
                tab={tab}
                data={data}
                change={(patch) => change(patch, "content:" + Object.keys(patch)[0])}
                busy={busy}
                setBusy={setBusy}
              />
            </div>
            <footer className={css.steps}>
              {tab !== "Details" && (
                <button
                  className="app-button is-secondary is-icon"
                  disabled={busy}
                  aria-label="Previous step"
                  onClick={() => content(tabs[tabs.indexOf(tab) - 1])}
                >
                  <ArrowLeft size={18} />
                </button>
              )}
              <button
                className={`app-button ${css.next}`}
                disabled={busy}
                onClick={() => (nextTab ? content(nextTab) : preview())}
              >
                {nextTab ? "Next: " + nextTab : "Preview invitation"} <ArrowRight size={18} />
              </button>
            </footer>
          </>
        )}
      </aside>
      <nav className={`ui-tools ${css.mobile}`}>
        {parts.map(([part, Icon]) => (
          <button
            key={part}
            disabled={busy}
            aria-pressed={panel === part}
            onClick={() =>
              panel === part ? setPanel(undefined) : part === "Content" ? content(tab) : show(part)
            }
          >
            <Icon />
            {part}
          </button>
        ))}
      </nav>
    </main>
  );
}
