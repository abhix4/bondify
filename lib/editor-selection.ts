import { PAGE_HEIGHT, PAGE_WIDTH, type NodeEdit, type SceneNode } from "./editor-scene";

export type PageAlignment = "left" | "center" | "right" | "top" | "middle" | "bottom";

export function alignNodeToPage(node: SceneNode, alignment: PageAlignment): NodeEdit {
  switch (alignment) {
    case "left":
      return { x: 0 };
    case "center":
      return { x: (PAGE_WIDTH - node.width) / 2 };
    case "right":
      return { x: PAGE_WIDTH - node.width };
    case "top":
      return { y: 0 };
    case "middle":
      return { y: (PAGE_HEIGHT - node.height) / 2 };
    case "bottom":
      return { y: PAGE_HEIGHT - node.height };
  }
}
