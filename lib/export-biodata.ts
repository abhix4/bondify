import Konva from "konva";
import { PAGE_HEIGHT, PAGE_WIDTH, type Scene } from "./editor-scene";
import { sceneAssets, loadSceneAssets, nodeAttributes } from "./editor-canvas";

export async function exportBiodata(scene: Scene): Promise<Blob> {
  const [{ jsPDF }, assets] = await Promise.all([
    import("jspdf"),
    loadSceneAssets(sceneAssets(scene)),
    document.fonts.ready,
  ]);
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: [PAGE_WIDTH, PAGE_HEIGHT],
    compress: true,
  });
  const container = document.createElement("div");
  const stage = new Konva.Stage({ container, width: PAGE_WIDTH, height: PAGE_HEIGHT });
  try {
    for (let index = 0; index < scene.pages.length; index++) {
      if (index) pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      const layer = new Konva.Layer({ listening: false });
      stage.add(layer);
      for (const node of scene.pages[index].nodes) {
        const attrs = nodeAttributes(node, node.src ? assets.get(node.src) : undefined);
        layer.add(
          node.kind === "text"
            ? new Konva.Text(attrs)
            : node.kind === "image"
              ? new Konva.Image(attrs as Konva.ImageConfig)
              : new Konva.Rect(attrs),
        );
      }
      layer.draw();
      // Full-page watercolours compress much better as high-quality JPEG.
      // Keep line art and flat-colour pages lossless.
      const painted = scene.pages[index].nodes.some((n) => n.tintPaper && n.src?.endsWith(".webp"));
      const image = stage.toDataURL({
        pixelRatio: 300 / 72,
        mimeType: painted ? "image/jpeg" : "image/png",
        quality: 0.96,
      });
      pdf.addImage(
        image,
        painted ? "JPEG" : "PNG",
        0,
        0,
        PAGE_WIDTH,
        PAGE_HEIGHT,
        undefined,
        "FAST",
      );
      layer.destroy();
      // Give the browser a chance to update the download progress between pages.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    return pdf.output("blob");
  } finally {
    stage.destroy();
  }
}

export async function downloadBiodata(
  scene: Scene,
  filename = "biodata.pdf",
  assets?: Record<string, string>,
) {
  // Resolve only this export's purchased originals, never mutate the local draft.
  const pages = assets
    ? scene.pages.map((page) => ({
        ...page,
        nodes: page.nodes.map((n) => (n.src && assets[n.src] ? { ...n, src: assets[n.src] } : n)),
      }))
    : scene.pages;
  const blob = await exportBiodata({ ...scene, pages });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
