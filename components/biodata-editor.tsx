"use client";

import { useAtom, useAtomValue, useSetAtom, useStore } from "jotai";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Konva from "konva";
import { toast } from "sonner";
import { readDraftImage } from "@/lib/draft-image";
import styles from "./editor-workspace.module.css";
import {
  Undo2,
  Maximize2,
  Minus,
  Plus,
  Palette,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Pencil,
  Redo2,
  RotateCcw,
  Type,
  ImagePlus,
  SquarePlus,
  PanelsTopLeft,
  SlidersHorizontal,
} from "lucide-react";
import { Stage, Layer, Line, Rect, Text, Image as CanvasImage, Transformer } from "react-konva";
import {
  EditLayoutAtom,
  EditorLayoutsAtom,
  SelectedLayerAtom,
  LayoutEditingAtom,
  TemplateAtom,
} from "@/atoms/user";
import {
  PAGE_HEIGHT,
  PAGE_WIDTH,
  clampNode,
  type NodeEdit,
  type SceneNode,
  type ScenePage,
  type Scene,
} from "@/lib/editor-scene";
import { templateNames, templates } from "@/lib/templates";
import { useCanvasZoom } from "@/hooks/use-canvas-zoom";
import { sceneAssets, loadSceneAssets, nodeAttributes } from "@/lib/editor-canvas";

import EditorInspector from "./editor-inspector";
import EditorLayers, { layerName } from "./editor-layers";
import { useLocale } from "./locale-provider";

function CanvasPage({
  page,
  zoom,
  assets,
  editing,
  selected,
  onSelect,
  onEdit,
}: {
  page: ScenePage;
  zoom: number;
  assets: Map<string, HTMLImageElement>;
  editing: boolean;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onEdit: (node: SceneNode, edit: NodeEdit) => void;
}) {
  const { t } = useLocale();
  const stage = useRef<Konva.Stage>(null);
  const transformer = useRef<Konva.Transformer>(null);
  const activeAnchor = useRef<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [centerGuide, setCenterGuide] = useState(false);
  const [textDraft, setTextDraft] = useState<{ id: string; value: string } | null>(null);
  const textSession = useRef<typeof textDraft>(null);
  const textInput = useRef<HTMLTextAreaElement>(null);
  const selectedNode = page.nodes.find(
    (node) => node.id === selected && !node.hidden && !node.locked,
  );
  const hoveredNode = page.nodes.find(
    (node) => node.id === hovered && !node.hidden && !node.locked,
  );
  const editingNode = editing && page.nodes.find((node) => node.id === textDraft?.id);

  useLayoutEffect(() => {
    const shape = stage.current?.findOne(
      (node: Konva.Node) => node.id() === selected && node.isVisible() && node.draggable(),
    );
    transformer.current?.nodes(shape ? [shape] : []);
    transformer.current?.getLayer()?.batchDraw();
  }, [selected, page, zoom, assets, textDraft?.id]);

  useEffect(() => {
    if (textDraft) {
      textInput.current?.focus({ preventScroll: true });
      textInput.current?.select();
    }
  }, [textDraft?.id]);

  const finishText = (save: boolean) => {
    const session = textSession.current;
    textSession.current = null;
    setTextDraft(null);
    const node = page.nodes.find((node) => node.id === session?.id);
    if (save && session && node && session.value !== (node.text ?? "")) {
      onEdit(node, { text: session.value });
    }
  };
  const startText = (node: SceneNode) => {
    if (!editing || node.kind !== "text" || node.locked) return;
    onSelect(node.id);
    const session = { id: node.id, value: node.text ?? "" };
    textSession.current = session;
    setTextDraft(session);
    setHovered(null);
  };
  const renderNode = (node: SceneNode) => {
    const attrs = nodeAttributes(node, node.src ? assets.get(node.src) : undefined);
    const interactions = node.locked
      ? { listening: false, draggable: false }
      : {
          draggable: editing && textDraft?.id !== node.id,
          onClick: () => onSelect(node.id),
          onTap: () => onSelect(node.id),
          onDblClick: () => startText(node),
          onDblTap: () => startText(node),
          onDragStart: () => {
            onSelect(node.id);
            setHovered(null);
          },
          onDragMove: (event: Konva.KonvaEventObject<DragEvent>) => {
            const target = event.target;
            const x = Math.max(0, Math.min(PAGE_WIDTH - node.width, target.x()));
            const y = Math.max(0, Math.min(PAGE_HEIGHT - node.height, target.y()));
            const centered = Math.abs(x + node.width / 2 - PAGE_WIDTH / 2) < 4 / zoom;
            setCenterGuide(centered);
            target.position({ x: centered ? (PAGE_WIDTH - node.width) / 2 : x, y });
          },
          onDragEnd: (event: Konva.KonvaEventObject<DragEvent>) => {
            setCenterGuide(false);
            onEdit(node, { x: event.target.x(), y: event.target.y() });
          },
          onTransformStart: () => {
            activeAnchor.current = transformer.current?.getActiveAnchor() ?? null;
            setHovered(null);
          },
          onTransformEnd: (event: Konva.KonvaEventObject<Event>) => {
            const target = event.target;
            const scaleX = target.scaleX(),
              scaleY = target.scaleY();
            const widthOnly =
              activeAnchor.current === "middle-left" || activeAnchor.current === "middle-right";
            const edit = {
              x: target.x(),
              y: target.y(),
              width: node.width * scaleX,
              height: node.height * scaleY,
              ...(node.kind === "text" && !widthOnly
                ? { fontSize: (node.fontSize || 12) * scaleX }
                : {}),
            };
            target.scale({ x: 1, y: 1 });
            onEdit(node, edit);
          },
          onMouseEnter: (event: Konva.KonvaEventObject<MouseEvent>) => {
            setHovered(node.id);
            event.target.getStage()!.container().style.cursor = editing ? "move" : "pointer";
          },
          onMouseLeave: (event: Konva.KonvaEventObject<MouseEvent>) => {
            setHovered(null);
            event.target.getStage()!.container().style.cursor = "default";
          },
        };
    if (node.kind === "text")
      return (
        <Text
          key={node.id}
          {...attrs}
          {...interactions}
          visible={!node.hidden && textDraft?.id !== node.id}
        />
      );
    if (node.kind === "image")
      return (
        <CanvasImage
          key={node.id}
          {...attrs}
          image={node.src ? assets.get(node.src) : undefined}
          {...interactions}
        />
      );
    return <Rect key={node.id} {...attrs} {...interactions} />;
  };
  return (
    <div className={styles.canvasPage}>
      <Stage
        ref={stage}
        width={PAGE_WIDTH * zoom}
        height={PAGE_HEIGHT * zoom}
        scaleX={zoom}
        scaleY={zoom}
        onMouseDown={(event) => {
          if (event.target === event.target.getStage()) {
            finishText(true);
            onSelect(null);
          }
        }}
        onTouchStart={(event) => {
          if (event.target === event.target.getStage()) {
            finishText(true);
            onSelect(null);
          }
        }}
        onMouseLeave={() => setHovered(null)}
      >
        <Layer listening={false}>{page.nodes.filter((node) => node.locked).map(renderNode)}</Layer>
        <Layer>
          {page.nodes.filter((node) => !node.locked).map(renderNode)}
          <Transformer
            ref={transformer}
            rotateEnabled={false}
            flipEnabled={false}
            keepRatio={selectedNode?.kind !== "rect"}
            enabledAnchors={
              selectedNode?.kind === "text"
                ? [
                    "top-left",
                    "top-right",
                    "middle-left",
                    "middle-right",
                    "bottom-left",
                    "bottom-right",
                  ]
                : [
                    "top-left",
                    "top-center",
                    "top-right",
                    "middle-left",
                    "middle-right",
                    "bottom-left",
                    "bottom-center",
                    "bottom-right",
                  ]
            }
            anchorSize={7}
            anchorCornerRadius={0}
            anchorFill="#ffffff"
            anchorStrokeWidth={1}
            borderStroke="#c84d00"
            borderStrokeWidth={1}
            anchorStroke="#c84d00"
            padding={0}
            boundBoxFunc={(oldBox, nextBox) =>
              nextBox.width < 8 * zoom ||
              nextBox.height < 8 * zoom ||
              nextBox.x < 0 ||
              nextBox.y < 0 ||
              nextBox.x + nextBox.width > PAGE_WIDTH * zoom ||
              nextBox.y + nextBox.height > PAGE_HEIGHT * zoom
                ? oldBox
                : nextBox
            }
          />
        </Layer>
        <Layer listening={false}>
          {hoveredNode && hovered !== selected && !textDraft && (
            <Rect
              x={hoveredNode.x}
              y={hoveredNode.y}
              width={hoveredNode.width}
              height={hoveredNode.height}
              stroke="#c84d00"
              strokeWidth={1 / zoom}
            />
          )}
          {centerGuide && (
            <Line
              points={[PAGE_WIDTH / 2, 0, PAGE_WIDTH / 2, PAGE_HEIGHT]}
              stroke="#93460c"
              strokeWidth={1 / zoom}
              dash={[4 / zoom, 4 / zoom]}
            />
          )}
        </Layer>
      </Stage>
      {editing && selectedNode && !textDraft && (
        <span
          className={styles.selectionSize}
          aria-label={t("editor.selectedSize")}
          style={{
            left: Math.max(
              40,
              Math.min((selectedNode.x + selectedNode.width / 2) * zoom, PAGE_WIDTH * zoom - 40),
            ),
            top: Math.min(
              (selectedNode.y + selectedNode.height) * zoom + 7,
              PAGE_HEIGHT * zoom - 22,
            ),
          }}
        >
          {Math.round(selectedNode.width)} × {Math.round(selectedNode.height)}
        </span>
      )}
      {editingNode && textDraft && (
        <textarea
          ref={textInput}
          aria-label={t("editor.editCanvasText")}
          className={styles.canvasTextInput}
          value={textDraft.value}
          spellCheck={false}
          style={{
            left: editingNode.x * zoom,
            top: editingNode.y * zoom,
            width: editingNode.width * zoom,
            height: Math.max(
              editingNode.height * zoom + 4,
              (editingNode.fontSize ?? 12) * zoom * 1.5,
            ),
            fontFamily: editingNode.fontFamily,
            fontSize: (editingNode.fontSize ?? 12) * zoom,
            fontWeight: editingNode.fontStyle?.includes("bold") ? "bold" : "normal",
            fontStyle: editingNode.fontStyle?.includes("italic") ? "italic" : "normal",
            textAlign: editingNode.align ?? "left",
            color: editingNode.fill ?? "#262626",
          }}
          onChange={(event) => {
            const next = { ...textDraft, value: event.target.value };
            textSession.current = next;
            setTextDraft(next);
          }}
          onBlur={() => finishText(true)}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape" || (event.key === "Enter" && !event.shiftKey)) {
              event.preventDefault();
              finishText(event.key !== "Escape");
              stage.current
                ?.container()
                .closest<HTMLElement>("[data-canvas-editor]")
                ?.focus({ preventScroll: true });
            }
          }}
        />
      )}
    </div>
  );
}

type EditorProps = {
  scene: Scene;
  example: boolean;
  canShowExample: boolean;
  onToggleExample: () => void;
  onEditStart: () => void;
  onFollow: (id: string) => void;
  onDesign: () => void;
  onExpand?: () => void;
};

export default function BiodataEditor({
  scene,
  example,
  canShowExample,
  onToggleExample,
  onEditStart,
  onFollow,
  onDesign,
  onExpand,
}: EditorProps) {
  const { t } = useLocale();
  const store = useStore();
  const [{ name: template }, setTemplate] = useAtom(TemplateAtom);
  const layouts = useAtomValue(EditorLayoutsAtom);
  const editLayout = useSetAtom(EditLayoutAtom);
  const [selected, setSelected] = useAtom(SelectedLayerAtom);
  const [editing, setEditing] = useAtom(LayoutEditingAtom);

  function changeDesign(direction: -1 | 1) {
    const current = templates.findIndex((item) => item.name === template);
    const next = templates[(current + direction + templates.length) % templates.length];
    setSelected(null);
    setTemplate({ name: next.name });
  }

  const [panel, setPanel] = useState<"layers" | "inspector" | null>(null);
  const upload = useRef<HTMLInputElement>(null);
  const [width, setWidth] = useState(600);
  const [height, setHeight] = useState(900);
  const viewport = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useCanvasZoom(viewport, () => {
    if (!editing) return;
    for (const stage of Konva.stages) {
      if (!viewport.current?.contains(stage.container())) continue;
      stage.findOne<Konva.Transformer>("Transformer")?.stopTransform();
      stage.find((node: Konva.Node) => node.isDragging()).forEach((node) => node.stopDrag());
    }
  });
  const [assets, setAssets] = useState(new Map<string, HTMLImageElement>());
  const [assetState, setAssetState] = useState(t("editor.loadingImages"));
  const container = useRef<HTMLDivElement>(null);
  // Geometry changes do not require a new set of assets.
  const sources = useMemo(() => JSON.stringify(sceneAssets(scene)), [scene]);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
      setHeight(entry.contentRect.height);
    });
    if (viewport.current) observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let cancelled = false;
    setAssetState(t("editor.loadingImages"));
    loadSceneAssets(JSON.parse(sources))
      .then((images) => {
        if (!cancelled) {
          setAssets(images);
          setAssetState("");
        }
      })
      .catch((error: Error) => {
        if (!cancelled) setAssetState(error.message);
      });
    return () => {
      cancelled = true;
    };
  }, [sources, t]);
  const history = layouts[template];
  const selectedPage = scene.pages.find((page) => page.nodes.some((node) => node.id === selected));
  const selectedNode = selectedPage?.nodes.find((node) => node.id === selected);
  const onEdit = (node: SceneNode, edit: NodeEdit) => {
    if (node.locked || store.get(TemplateAtom).name !== template) return;
    const latest = store.get(EditorLayoutsAtom)[template]?.present[node.id];
    if (
      node.kind === "text" &&
      node.printedText === undefined &&
      ["text", "width", "fontSize", "fontFamily", "fontStyle"].some((key) => key in edit)
    ) {
      const measurement = new Konva.Text({
        text: edit.text ?? node.text,
        width: edit.width ?? node.width,
        fontFamily: edit.fontFamily ?? node.fontFamily,
        fontStyle: edit.fontStyle ?? node.fontStyle,
        fontSize: edit.fontSize ?? node.fontSize,
        lineHeight: 1.3,
      });
      edit = { ...edit, height: Math.max(edit.height ?? node.height, measurement.height()) };
      measurement.destroy();
    }
    const geometry = ["x", "y", "width", "height"].some((key) => key in edit);
    if (geometry) {
      const clamped = clampNode(node, edit);
      // Text edits reflow automatically. Record coordinates only for explicit
      // moves, otherwise the next change of layout would anchor the old row.
      if (edit.x === undefined && clamped.x === node.x) delete clamped.x;
      if (edit.y === undefined && clamped.y === node.y) delete clamped.y;
      if (edit.width === undefined) delete clamped.width;
      if (
        node.printedText !== undefined &&
        (edit.height === undefined || edit.fontSize !== undefined)
      )
        delete clamped.height;
      edit = clamped;
    }
    editLayout({
      type: "change",
      edits: {
        [node.id]: { ...latest, ...edit },
      },
    });
  };
  const addLayer = (kind: SceneNode["kind"], src?: string) => {
    setEditing(true);
    const page = selectedPage ?? scene.pages[0];
    if (!page) return;
    const id = `custom:${crypto.randomUUID()}`;
    const node: SceneNode = {
      id,
      kind,
      x: 170,
      y: 245,
      width: 220,
      height: kind === "text" ? 36 : 140,
      order: Math.max(0, ...page.nodes.map((node) => node.order ?? 0)) + 1,
      ...(kind === "text"
        ? { text: t("editor.newText"), fontFamily: "Arial", fontSize: 22, fill: "#111827" }
        : kind === "image"
          ? { src, fit: "contain" }
          : { fill: "#ffdbb6" }),
    };
    editLayout({ type: "change", edits: { [id]: { addition: { pageId: page.id, node } } } });
    setSelected(id);
  };
  const duplicateSelected = () => {
    if (
      !selectedNode ||
      selectedNode.locked ||
      !selectedPage ||
      store.get(TemplateAtom).name !== template
    )
      return;
    const id = `custom:${crypto.randomUUID()}`;
    const node: SceneNode = {
      ...selectedNode,
      printedText: undefined,
      ...clampNode(selectedNode, { x: selectedNode.x + 12, y: selectedNode.y + 12 }),
      id,
      hidden: false,
      order: Math.max(0, ...selectedPage.nodes.map((item) => item.order ?? 0)) + 1,
    };
    editLayout({
      type: "change",
      edits: { [id]: { addition: { pageId: selectedPage.id, node } } },
    });
    setSelected(id);
    viewport.current?.focus({ preventScroll: true });
  };
  const togglePanel = (next: "layers" | "inspector") =>
    setPanel((current) => (current === next ? null : next));
  const pageLabels = scene.pages.length > 1;
  const fitZoom = Math.min(
    1,
    Math.max(0.1, width / PAGE_WIDTH),
    Math.max(0.1, (height - (pageLabels ? 30 : 0)) / PAGE_HEIGHT),
  );
  const zoom = fitZoom * zoomLevel;
  const centerPage = !pageLabels && zoom * PAGE_HEIGHT + 1 < height;
  const buttonClass = `${styles.toolButton} flex h-8 items-center gap-1.5 px-2.5 text-xs disabled:opacity-35`;

  return (
    <div
      ref={container}
      className={`${styles.editor} relative flex h-full min-h-0 w-full`}
      onKeyDown={(event) => {
        if (
          event.defaultPrevented ||
          (event.target instanceof HTMLElement &&
            event.target.closest('input, textarea, select, [contenteditable="true"]'))
        )
          return;
        if (!editing) return;
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
          event.preventDefault();
          editLayout({ type: event.shiftKey ? "redo" : "undo" });
          return;
        }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
          event.preventDefault();
          editLayout({ type: "redo" });
          return;
        }
        if (
          (event.ctrlKey || event.metaKey) &&
          event.key.toLowerCase() === "d" &&
          selectedNode &&
          !selectedNode.locked
        ) {
          event.preventDefault();
          duplicateSelected();
          return;
        }
        if (
          (event.key === "Delete" || event.key === "Backspace") &&
          selectedNode &&
          history?.present[selectedNode.id]?.addition
        ) {
          event.preventDefault();
          editLayout({ type: "change", edits: { [selectedNode.id]: {} } });
          setSelected(null);
          viewport.current?.focus({ preventScroll: true });
          return;
        }
        if (event.key === "Escape") setSelected(null);
        const delta: Record<string, [number, number]> = {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, -1],
          ArrowDown: [0, 1],
        };
        if (!selectedNode || selectedNode.locked || selectedNode.hidden || !delta[event.key])
          return;
        event.preventDefault();
        const [dx, dy] = delta[event.key],
          step = event.shiftKey ? 10 : 1;
        onEdit(selectedNode, { x: selectedNode.x + dx * step, y: selectedNode.y + dy * step });
      }}
    >
      <div className={`${styles.canvasColumn} flex min-w-0 flex-1 flex-col`}>
        <div className={`ui-tools ${styles.toolbar}`} data-editing={editing}>
          {!editing && (
            <div className={styles.canvasTitle}>
              {canShowExample ? (
                <button
                  type="button"
                  className={styles.sampleSwitch}
                  role="switch"
                  aria-checked={example}
                  onClick={onToggleExample}
                >
                  <span aria-hidden="true" />
                  {t("editor.sampleData")}
                </button>
              ) : (
                <h2>{t("editor.livePreview")}</h2>
              )}
            </div>
          )}
          <button
            type="button"
            className={`app-button is-small ${editing ? "" : "is-secondary ml-auto"}`}
            aria-pressed={editing}
            onClick={() => {
              if (editing) {
                setSelected(null);
                setPanel(null);
              }
              if (!editing) onEditStart();
              setEditing(!editing);
            }}
          >
            {editing ? <Check size={14} /> : <Pencil size={14} />}
            {editing ? t("common.done") : t("editor.editLayout")}
          </button>
          {editing && (
            <>
              <button
                type="button"
                className={buttonClass}
                disabled={!history?.past.length}
                onClick={() => editLayout({ type: "undo" })}
              >
                <Undo2 size={14} /> {t("common.undo")}
              </button>
              <button
                type="button"
                className={buttonClass}
                disabled={!history?.future.length}
                onClick={() => editLayout({ type: "redo" })}
              >
                <Redo2 size={14} /> {t("common.redo")}
              </button>
              <button
                type="button"
                aria-label={t("editor.resetLayout")}
                className={buttonClass}
                disabled={!Object.keys(history?.present || {}).length}
                onClick={() => editLayout({ type: "reset" })}
              >
                <RotateCcw size={13} />{" "}
                <span className="hidden sm:inline">{t("editor.resetLayout")}</span>
                <span className="sm:hidden">{t("editor.reset")}</span>
              </button>
            </>
          )}
          <div className={styles.zoomTools}>
            <button
              aria-label={t("editor.zoomOut")}
              disabled={zoomLevel <= 0.75}
              onClick={() => setZoomLevel(zoomLevel - 0.25)}
            >
              <Minus size={15} />
            </button>
            <label>
              {zoomLevel === 1 ? t("editor.fit") : `${Math.round(zoomLevel * 100)}%`}
              <ChevronDown size={13} />
              <select
                aria-label={t("editor.canvasZoom")}
                value={zoomLevel}
                onChange={(event) => setZoomLevel(Number(event.target.value))}
              >
                {![0.75, 1, 1.25, 1.5, 2, 3].includes(zoomLevel) && (
                  <option value={zoomLevel}>{Math.round(zoomLevel * 100)}%</option>
                )}
                {[0.75, 1, 1.25, 1.5, 2, 3].map((level) => (
                  <option key={level} value={level}>
                    {level === 1 ? t("editor.fitPage") : `${level * 100}%`}
                  </option>
                ))}
              </select>
            </label>
            <button
              aria-label={t("editor.zoomIn")}
              disabled={zoomLevel >= 3}
              onClick={() => setZoomLevel(zoomLevel + 0.25)}
            >
              <Plus size={15} />
            </button>
          </div>
          {onExpand && !editing && (
            <button
              className="app-button is-quiet is-icon"
              type="button"
              aria-label={t("editor.expandPreview")}
              title={t("editor.expandPreview")}
              onClick={onExpand}
            >
              <Maximize2 size={17} />
            </button>
          )}
        </div>
        <div
          hidden={!editing}
          className={`ui-tools ${styles.insertToolbar} flex shrink-0 flex-wrap items-center gap-1`}
          role="toolbar"
          aria-label={t("editor.addElements")}
        >
          <button
            type="button"
            className={`${buttonClass} min-[1080px]:hidden`}
            aria-expanded={panel === "layers"}
            onClick={() => {
              setEditing(true);
              togglePanel("layers");
            }}
          >
            <PanelsTopLeft size={14} /> {t("editor.layers")}
          </button>
          <button type="button" className={buttonClass} onClick={() => addLayer("text")}>
            <Type size={14} /> {t("editor.text")}
          </button>
          <button type="button" className={buttonClass} onClick={() => addLayer("rect")}>
            <SquarePlus size={14} /> {t("editor.shape")}
          </button>
          <button type="button" className={buttonClass} onClick={() => upload.current?.click()}>
            <ImagePlus size={14} /> {t("editor.image")}
          </button>
          <input
            ref={upload}
            type="file"
            accept="image/*"
            hidden
            onChange={async (event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (!file) return;
              try {
                const src = await readDraftImage(file);
                if (store.get(TemplateAtom).name === template) addLayer("image", src);
              } catch {
                toast.error(t("editor.couldNotReadImage"));
              }
            }}
          />
          <button
            type="button"
            className={`${buttonClass} ml-auto min-[1080px]:hidden`}
            aria-expanded={panel === "inspector"}
            onClick={() => togglePanel("inspector")}
          >
            <SlidersHorizontal size={14} /> {t("editor.properties")}
          </button>
        </div>
        <div
          ref={viewport}
          className={`${styles.surface} biodata-canvas-surface focus-visible:ring-primary min-h-0 flex-1 [touch-action:pan-x_pan-y] overflow-auto p-3 outline-none focus-visible:ring-1 min-[1080px]:px-6 min-[1080px]:py-3`}
          tabIndex={0}
          role="region"
          aria-label={t("editor.canvasEditor")}
          data-canvas-editor
        >
          {scene.pages.map((page, index) => (
            <div
              key={page.id}
              className="mx-auto mb-8 w-fit last:mb-0"
              style={centerPage ? { marginTop: (height - zoom * PAGE_HEIGHT) / 2 } : undefined}
            >
              {pageLabels && (
                <div
                  className={`${styles.pageCaption} mb-3 flex items-center justify-between gap-2`}
                >
                  <span className="font-medium">
                    {page.id === "photographs"
                      ? t("editor.pagePhotos", { number: index + 1 })
                      : t("editor.page", { number: index + 1 })}
                  </span>
                  <span>{editing ? t("editor.a4") : templateNames[template]}</span>
                </div>
              )}
              <div
                data-zoom-page
                className={`${styles.paper} overflow-hidden bg-white`}
                style={{ width: PAGE_WIDTH * zoom, height: PAGE_HEIGHT * zoom }}
              >
                <CanvasPage
                  page={page}
                  zoom={zoom}
                  assets={assets}
                  editing={editing}
                  selected={editing ? selected : null}
                  onSelect={(id) => {
                    if (!editing) {
                      if (id) onFollow(id);
                      return;
                    }
                    setSelected(id);
                    container.current
                      ?.querySelector<HTMLElement>("[data-canvas-editor]")
                      ?.focus({ preventScroll: true });
                  }}
                  onEdit={onEdit}
                />
              </div>
            </div>
          ))}
        </div>
        <div className={styles.statusBar} data-editing={editing}>
          {editing ? (
            assetState ? (
              <span role="status">{assetState}</span>
            ) : (
              <>
                <span>{t("editor.dragMove")}</span>
                {selectedNode && <span>{layerName(selectedNode, t)}</span>}
              </>
            )
          ) : (
            <>
              <div
                className={styles.designSwitcher}
                role="group"
                aria-label={t("editor.previewDesigns")}
              >
                <button
                  type="button"
                  aria-label={t("editor.previousDesign")}
                  onClick={() => changeDesign(-1)}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={onDesign}
                  aria-label={t("editor.changeDesign", { name: templateNames[template] })}
                >
                  <Palette size={17} />
                  <span aria-live="polite">{templateNames[template]}</span>
                  <ChevronDown size={15} />
                </button>
                <button
                  type="button"
                  aria-label={t("editor.nextDesign")}
                  onClick={() => changeDesign(1)}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
              <span role="status" className={styles.pageInfo}>
                {assetState ||
                  `${t("editor.a4")} · ${
                    scene.pages.length === 1
                      ? t("editor.pageSingular", { count: scene.pages.length })
                      : t("editor.pages", { count: scene.pages.length })
                  }`}
              </span>
            </>
          )}
        </div>
      </div>
      {editing && panel === "layers" && (
        <div className="ui-mobile-sheet absolute inset-x-0 bottom-0 z-20 mx-auto flex max-h-[65%] max-w-[520px] flex-col border-t bg-white shadow-xl min-[1080px]:hidden">
          <div className="min-h-0 flex-1 overflow-auto">
            <EditorLayers />
          </div>
          <button
            type="button"
            className="text-primary w-full shrink-0 border-t bg-white p-3 text-sm font-semibold"
            onClick={() => setPanel(null)}
          >
            {t("editor.closeLayers")}
          </button>
        </div>
      )}
      {editing && (
        <div
          className={`ui-mobile-sheet ${styles.inspectorFrame} ${panel === "inspector" ? "absolute inset-x-0 bottom-0 z-20 mx-auto flex h-[65%] max-w-[520px] flex-col border-t border-neutral-300 shadow-xl" : "hidden"} min-[1080px]:static min-[1080px]:block min-[1080px]:h-full min-[1080px]:w-[312px] min-[1080px]:shrink-0 min-[1080px]:border-y-0 min-[1080px]:border-l min-[1080px]:border-neutral-200 min-[1080px]:shadow-none`}
        >
          <div className="min-h-0 flex-1 min-[1080px]:h-full">
            <EditorInspector
              node={selectedNode}
              onDuplicate={selectedNode && !selectedNode.locked ? duplicateSelected : undefined}
              onClear={() => setSelected(null)}
              onRemove={
                selectedNode && history?.present[selectedNode.id]?.addition
                  ? () => {
                      editLayout({ type: "change", edits: { [selectedNode.id]: {} } });
                      setSelected(null);
                      viewport.current?.focus({ preventScroll: true });
                    }
                  : undefined
              }
              onEdit={(edit) => {
                if (selectedNode) onEdit(selectedNode, edit);
              }}
              onStack={(front) => {
                if (!selectedNode || !selectedPage) return;
                const orders = selectedPage.nodes
                  .filter((node) => !node.locked)
                  .map((node) => node.order ?? 0);
                onEdit(selectedNode, {
                  order: front ? Math.max(...orders) + 1 : Math.min(...orders) - 1,
                });
              }}
            />
          </div>
          <button
            type="button"
            className="shrink-0 border-t border-neutral-200 bg-white p-2 text-xs font-medium min-[1080px]:hidden"
            onClick={() => setPanel(null)}
          >
            {t("editor.closeProperties")}
          </button>
        </div>
      )}
    </div>
  );
}
