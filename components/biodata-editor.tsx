"use client";

import { useAtom, useAtomValue, useSetAtom, useStore } from "jotai";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Konva from "konva";
import { toast } from "sonner";
import { readDraftImage } from "@/lib/draft-image";
import styles from "./editor-workspace.module.css";
import {
  Undo2,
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
import { Stage, Layer, Rect, Text, Image as CanvasImage, Transformer } from "react-konva";
import {
  EditLayoutAtom,
  EditorLayoutsAtom,
  EditorSceneAtom,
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
} from "@/lib/editor-scene";
import { useCanvasZoom } from "@/hooks/use-canvas-zoom";
import { loadSceneAssets, nodeAttributes } from "@/lib/editor-canvas";

import EditorInspector from "./editor-inspector";
import EditorLayers, { layerName } from "./editor-layers";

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
  const stage = useRef<Konva.Stage>(null);
  const transformer = useRef<Konva.Transformer>(null);
  useLayoutEffect(() => {
    const shape = stage.current?.findOne(
      (node: Konva.Node) => node.id() === selected && node.isVisible() && node.draggable(),
    );
    transformer.current?.nodes(shape ? [shape] : []);
    transformer.current?.getLayer()?.batchDraw();
  }, [selected, page, zoom, assets]);

  const renderNode = (node: SceneNode) => {
    const attrs = nodeAttributes(node, node.src ? assets.get(node.src) : undefined);
    const interactions =
      node.locked || !editing
        ? { listening: false, draggable: false }
        : {
            draggable: true,
            onClick: () => onSelect(node.id),
            onTap: () => onSelect(node.id),
            onDragStart: () => onSelect(node.id),
            onDragMove: (event: Konva.KonvaEventObject<DragEvent>) => {
              const target = event.target;
              const x = Math.max(0, Math.min(PAGE_WIDTH - node.width, target.x()));
              const y = Math.max(0, Math.min(PAGE_HEIGHT - node.height, target.y()));
              target.position({
                x:
                  Math.abs(x + node.width / 2 - PAGE_WIDTH / 2) < 4
                    ? (PAGE_WIDTH - node.width) / 2
                    : x,
                y,
              });
            },
            onDragEnd: (event: Konva.KonvaEventObject<DragEvent>) =>
              onEdit(node, { x: event.target.x(), y: event.target.y() }),
            onTransformEnd: (event: Konva.KonvaEventObject<Event>) => {
              const target = event.target;
              const scaleX = target.scaleX(),
                scaleY = target.scaleY();
              const edit = {
                x: target.x(),
                y: target.y(),
                width: node.width * scaleX,
                height: node.height * scaleY,
                ...(node.kind === "text" ? { fontSize: (node.fontSize || 12) * scaleX } : {}),
              };
              target.scale({ x: 1, y: 1 });
              onEdit(node, edit);
            },
            onMouseEnter: (event: Konva.KonvaEventObject<MouseEvent>) => {
              event.target.getStage()!.container().style.cursor = "move";
            },
            onMouseLeave: (event: Konva.KonvaEventObject<MouseEvent>) => {
              event.target.getStage()!.container().style.cursor = "default";
            },
          };
    if (node.kind === "text") return <Text key={node.id} {...attrs} {...interactions} />;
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
    <Stage
      ref={stage}
      width={PAGE_WIDTH * zoom}
      height={PAGE_HEIGHT * zoom}
      scaleX={zoom}
      scaleY={zoom}
      onMouseDown={(event) => {
        if (editing && event.target === event.target.getStage()) onSelect(null);
      }}
      onTouchStart={(event) => {
        if (editing && event.target === event.target.getStage()) onSelect(null);
      }}
    >
      <Layer listening={false}>{page.nodes.filter((node) => node.locked).map(renderNode)}</Layer>
      <Layer>
        {page.nodes.filter((node) => !node.locked).map(renderNode)}
        <Transformer
          ref={transformer}
          rotateEnabled={false}
          flipEnabled={false}
          keepRatio
          enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
          anchorSize={10}
          borderStroke="#a16207"
          anchorStroke="#a16207"
          padding={1}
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
    </Stage>
  );
}

export default function BiodataEditor() {
  const store = useStore();
  const scene = useAtomValue(EditorSceneAtom);
  const template = useAtomValue(TemplateAtom).name;
  const layouts = useAtomValue(EditorLayoutsAtom);
  const editLayout = useSetAtom(EditLayoutAtom);
  const [selected, setSelected] = useAtom(SelectedLayerAtom);
  const [editing, setEditing] = useAtom(LayoutEditingAtom);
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
  const [assetState, setAssetState] = useState("Loading images…");
  const container = useRef<HTMLDivElement>(null);
  const sources = useMemo(
    () =>
      JSON.stringify([
        ...new Set(
          scene.pages.flatMap((page) => page.nodes.flatMap((node) => (node.src ? [node.src] : []))),
        ),
      ]),
    [scene],
  );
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
    setAssetState("Loading images…");
    loadSceneAssets(scene)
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
    // Geometry edits do not reload images.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sources]);
  const history = layouts[template];
  const selectedPage = scene.pages.find((page) => page.nodes.some((node) => node.id === selected));
  const selectedNode = selectedPage?.nodes.find((node) => node.id === selected);
  const onEdit = (node: SceneNode, edit: NodeEdit) => {
    if (node.locked || store.get(TemplateAtom).name !== template) return;
    const latest = store.get(EditorLayoutsAtom)[template]?.present[node.id];
    if (node.kind === "text" && edit.text !== undefined) {
      const measurement = new Konva.Text({
        text: edit.text,
        width: node.width,
        fontFamily: node.fontFamily,
        fontStyle: node.fontStyle,
        fontSize: node.fontSize,
        lineHeight: 1.3,
      });
      edit = { ...edit, height: Math.max(node.height, measurement.height()) };
      measurement.destroy();
    }
    const geometry = ["x", "y", "width", "height"].some((key) => key in edit);
    editLayout({
      type: "change",
      edits: {
        [node.id]: { ...latest, ...(geometry ? clampNode(node, edit) : edit) },
      },
    });
  };
  const addLayer = (kind: SceneNode["kind"], src?: string) => {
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
        ? { text: "New text", fontFamily: "Arial", fontSize: 22, fill: "#111827" }
        : kind === "image"
          ? { src, fit: "contain" }
          : { fill: "#fef08a" }),
    };
    editLayout({ type: "change", edits: { [id]: { addition: { pageId: page.id, node } } } });
    setSelected(id);
  };
  const togglePanel = (next: "layers" | "inspector") =>
    setPanel((current) => (current === next ? null : next));
  const fitZoom = Math.min(
    1,
    Math.max(0.1, (width - (width < 500 ? 24 : 64)) / PAGE_WIDTH),
    Math.max(0.1, (height - 72) / PAGE_HEIGHT),
  );
  const zoom = fitZoom * zoomLevel;
  const buttonClass =
    "flex h-8 items-center gap-1.5 rounded-none px-2.5 text-xs text-neutral-700 hover:bg-neutral-100 disabled:opacity-35";

  return (
    <div ref={container} className="relative flex h-full min-h-0 w-full" data-vaul-no-drag>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="z-10 flex shrink-0 flex-wrap items-center gap-1 border-b border-neutral-200 bg-white px-2 py-2 md:px-4">
          <button
            type="button"
            className={`${buttonClass} border border-yellow-300 bg-yellow-100 font-medium hover:bg-yellow-200`}
            onClick={() => {
              if (editing) {
                setSelected(null);
                setPanel(null);
              }
              setEditing(!editing);
            }}
          >
            {editing ? <Check size={14} /> : <Pencil size={14} />}
            {editing ? "Done" : "Edit layout"}
          </button>
          {editing && (
            <>
              <button
                type="button"
                className={buttonClass}
                disabled={!history?.past.length}
                onClick={() => editLayout({ type: "undo" })}
              >
                <Undo2 size={14} /> Undo
              </button>
              <button
                type="button"
                className={buttonClass}
                disabled={!history?.future.length}
                onClick={() => editLayout({ type: "redo" })}
              >
                <Redo2 size={14} /> Redo
              </button>
              <button
                type="button"
                aria-label="Reset layout"
                className={buttonClass}
                disabled={!Object.keys(history?.present || {}).length}
                onClick={() => editLayout({ type: "reset" })}
              >
                <RotateCcw size={13} /> <span className="hidden sm:inline">Reset layout</span>
                <span className="sm:hidden">Reset</span>
              </button>
            </>
          )}
          <label className="ml-auto flex items-center gap-2 text-xs text-neutral-600">
            Zoom
            <select
              aria-label="Canvas zoom"
              className="rounded-none border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-700"
              value={zoomLevel}
              onChange={(event) => setZoomLevel(Number(event.target.value))}
            >
              {![0.75, 1, 1.5, 2, 3].includes(zoomLevel) && (
                <option value={zoomLevel}>{Math.round(zoomLevel * 100)}% of fit</option>
              )}
              <option value={0.75}>75% of fit</option>
              <option value={1}>Fit</option>
              <option value={1.5}>150% of fit</option>
              <option value={2}>200% of fit</option>
              <option value={3}>300% of fit</option>
            </select>
          </label>
        </div>
        {editing && (
          <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-neutral-200 bg-white px-2 py-1.5 md:px-4">
            <button
              type="button"
              className={`${buttonClass} md:hidden`}
              aria-expanded={panel === "layers"}
              onClick={() => togglePanel("layers")}
            >
              <PanelsTopLeft size={14} /> Layers
            </button>
            <button type="button" className={buttonClass} onClick={() => addLayer("text")}>
              <Type size={14} /> Text
            </button>
            <button type="button" className={buttonClass} onClick={() => addLayer("rect")}>
              <SquarePlus size={14} /> Shape
            </button>
            <button type="button" className={buttonClass} onClick={() => upload.current?.click()}>
              <ImagePlus size={14} /> Image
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
                  toast.error("Could not read the image.");
                }
              }}
            />
            <button
              type="button"
              className={`${buttonClass} ml-auto lg:hidden`}
              aria-expanded={panel === "inspector"}
              onClick={() => togglePanel("inspector")}
            >
              <SlidersHorizontal size={14} /> Properties
            </button>
          </div>
        )}
        <div
          ref={viewport}
          className={`${styles.surface} biodata-canvas-surface min-h-0 flex-1 [touch-action:pan-x_pan-y] overflow-auto p-3 outline-none focus-visible:ring-1 focus-visible:ring-yellow-500 md:p-8`}
          tabIndex={0}
          role="region"
          aria-label="Biodata canvas editor"
          onKeyDown={(event) => {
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
          {scene.pages.map((page, index) => (
            <div key={page.id} className="mx-auto mb-8 w-fit last:mb-0">
              <div className="mb-2 flex items-center justify-between gap-2 text-xs text-neutral-600">
                <span className="font-medium">
                  {page.id === "photographs" ? `Page ${index + 1} · Photos` : `Page ${index + 1}`}
                </span>
                <span>210 × 297 mm</span>
              </div>
              <div
                data-zoom-page
                className="overflow-hidden bg-white ring-1 ring-neutral-200"
                style={{ width: PAGE_WIDTH * zoom, height: PAGE_HEIGHT * zoom }}
              >
                <CanvasPage
                  page={page}
                  zoom={zoom}
                  assets={assets}
                  editing={editing}
                  selected={editing ? selected : null}
                  onSelect={(id) => {
                    setSelected(id);
                    container.current
                      ?.querySelector<HTMLElement>('[aria-label="Biodata canvas editor"]')
                      ?.focus({ preventScroll: true });
                  }}
                  onEdit={onEdit}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-t border-neutral-200 bg-white px-3 text-xs text-neutral-600 md:px-4">
          <span role="status" className="truncate">
            {assetState ||
              `${scene.pages.length} ${scene.pages.length === 1 ? "page" : "pages"}${editing ? " · Drag to move, corners to resize" : ""}`}
          </span>
          <span className="hidden max-w-52 shrink-0 truncate sm:inline">
            {editing && selectedNode ? layerName(selectedNode) : "A4 portrait"}
          </span>
        </div>
      </div>
      {editing && panel === "layers" && (
        <div className="absolute inset-x-0 bottom-0 z-20 max-h-[65%] overflow-auto border-t border-neutral-300 bg-white shadow-xl md:hidden">
          <EditorLayers />
          <button
            type="button"
            className="sticky bottom-0 w-full border-t border-neutral-200 bg-white p-2 text-xs font-medium"
            onClick={() => setPanel(null)}
          >
            Close layers
          </button>
        </div>
      )}
      {editing && (
        <div
          className={`${panel === "inspector" ? "absolute inset-x-0 bottom-0 z-20 flex h-[65%] flex-col border-t border-neutral-300 shadow-xl" : "hidden"} lg:static lg:block lg:h-full lg:w-[264px] lg:shrink-0 lg:border-y-0 lg:border-l lg:border-neutral-200 lg:shadow-none`}
        >
          <div className="min-h-0 flex-1 lg:h-full">
            <EditorInspector
              node={selectedNode}
              onClear={() => setSelected(null)}
              onRemove={
                selectedNode && history?.present[selectedNode.id]?.addition
                  ? () => {
                      editLayout({ type: "change", edits: { [selectedNode.id]: {} } });
                      setSelected(null);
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
            className="shrink-0 border-t border-neutral-200 bg-white p-2 text-xs font-medium lg:hidden"
            onClick={() => setPanel(null)}
          >
            Close properties
          </button>
        </div>
      )}
    </div>
  );
}
