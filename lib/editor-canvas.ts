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

export function sceneAssets(scene: Scene) {
  const sources = [
    ...new Set(
      scene.pages.flatMap((page) => page.nodes.flatMap((node) => (node.src ? [node.src] : []))),
    ),
  ];
  const fonts = new Set<string>();
  for (const { nodes } of scene.pages) {
    for (const node of nodes) {
      if (node.kind === "text" && node.fontFamily) {
        fonts.add((node.fontStyle || "normal") + ' 18px "' + node.fontFamily + '"');
      }
    }
  }
  return { sources, fonts: Array.from(fonts).sort() };
}

export async function loadSceneAssets({ sources, fonts }: ReturnType<typeof sceneAssets>) {
  await Promise.all(fonts.map((font) => document.fonts.load(font)));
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
      text: node.printedText ?? node.text ?? "",
      letterSpacing: node.letterSpacing ?? 0,
      fontSize: node.fontSize,
      fontFamily: node.fontFamily,
      fontStyle: node.fontStyle,
      fill: node.fill,
      align: node.align || "left",
      lineHeight: 1.3,
      wrap: node.printedText === undefined ? "word" : "none",
    };
  return {
    ...common,
    image,
    globalCompositeOperation: node.tintPaper ? "multiply" : "source-over",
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
      if (node.frame === "circle" || node.frame === "oval") {
        context.ellipse(width / 2, height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
      } else if (node.frame === "arch") {
        const r = Math.min(width / 2, height);
        context.moveTo(0, height);
        context.lineTo(0, r);
        context.ellipse(width / 2, r, width / 2, r, 0, Math.PI, Math.PI * 2);
        context.lineTo(width, height);
        context.closePath();
      } else context.rect(0, 0, width, height);
      if (node.frame) {
        context.setAttr("strokeStyle", node.stroke);
        context.setAttr("lineWidth", 9);
        context.stroke();
        context.setAttr("strokeStyle", "#ffffff");
        context.setAttr("lineWidth", 6.8);
        context.stroke();
      }
      context.clip();
      const position = node.fit === "cover" ? (node.photoPosition ?? 50) / 100 : 0.5;
      context.drawImage(
        image,
        (width - drawWidth) * position,
        (height - drawHeight) * position,
        drawWidth,
        drawHeight,
      );
      context.restore();
    },
  };
}
