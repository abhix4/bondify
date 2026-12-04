import Konva from "konva";
import type { Scene, SceneNode } from "./editor-scene";

const imageCache = new Map<string, Promise<HTMLImageElement>>();
export function loadImage(src: string): Promise<HTMLImageElement> {
  let pending = imageCache.get(src);
  if (!pending) {
    pending = new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new window.Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve(image);
      image.onerror = () => {
        imageCache.delete(src);
        reject(new Error("A photo or template image could not be loaded. Please upload it again."));
      };
      image.src = src;
    });
    imageCache.set(src, pending);
  }
  return pending;
}

export async function loadSceneAssets(scene: Scene) {
  const sources = [
    ...new Set(
      scene.pages.flatMap((page) => page.nodes.flatMap((node) => (node.src ? [node.src] : []))),
    ),
  ];
  return new Map(
    await Promise.all(sources.map(async (src) => [src, await loadImage(src)] as const)),
  );
}

// Both renderers use these exact drawing attributes, including image fitting.
export function nodeAttributes(node: SceneNode, image?: HTMLImageElement): Konva.NodeConfig {
  const common = {
    id: node.id,
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
    opacity: node.opacity ?? 1,
    visible: !node.hidden,
  };
  if (node.kind === "rect")
    return {
      ...common,
      fill: node.fill,
      stroke: node.stroke,
      strokeWidth: node.stroke ? (node.strokeWidth ?? 1) : 0,
      listening: !node.locked,
    };
  if (node.kind === "text")
    return {
      ...common,
      text: node.text || "",
      fontSize: node.fontSize,
      fontFamily: node.fontFamily,
      fontStyle: node.fontStyle,
      fill: node.fill,
      align: node.align || "left",
      lineHeight: 1.3,
      wrap: "word",
    };
  return {
    ...common,
    image,
    sceneFunc: (context: Konva.Context, shape: Konva.Shape) => {
      if (!image) return;
      const width = shape.width(),
        height = shape.height();
      if (node.fit === "stretch") {
        context.drawImage(image, 0, 0, width, height);
        return;
      }
      const ratio = (node.fit === "cover" ? Math.max : Math.min)(
        width / image.naturalWidth,
        height / image.naturalHeight,
      );
      const drawWidth = image.naturalWidth * ratio,
        drawHeight = image.naturalHeight * ratio;
      context.save();
      context.beginPath();
      context.rect(0, 0, width, height);
      context.clip();
      context.drawImage(
        image,
        (width - drawWidth) / 2,
        (height - drawHeight) / 2,
        drawWidth,
        drawHeight,
      );
      context.restore();
    },
  };
}
