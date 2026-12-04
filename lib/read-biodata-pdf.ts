import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import type { Worker } from "tesseract.js";
import { findBiodataFields } from "./biodata-import";

type TextPosition = { text: string; x: number; y: number; end: number; height: number };

function toLines(items: TextPosition[]) {
  const rows: TextPosition[][] = [];
  for (const item of items.sort((a, b) => a.y - b.y || a.x - b.x)) {
    const row = rows.at(-1);
    if (row && Math.abs(item.y - row[0].y) <= Math.max(2, item.height * 0.45)) row.push(item);
    else rows.push([item]);
  }
  return rows
    .map((row) =>
      row
        .sort((a, b) => a.x - b.x)
        .map((item, index) => {
          const previous = row[index - 1];
          return (
            (previous ? (item.x - previous.end > item.height * 1.3 ? "  " : " ") : "") + item.text
          );
        })
        .join(""),
    )
    .join("\n");
}

export async function readBiodataPdf(
  file: File,
  signal: AbortSignal,
  progress: (message: string) => void,
) {
  if (file.size > 20 * 1024 * 1024) throw new Error("Choose a PDF smaller than 20 MB.");
  GlobalWorkerOptions.workerSrc ||= new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const data = await file.arrayBuffer();
  signal.throwIfAborted();
  const task = getDocument({ data, isEvalSupported: false });
  let ocr: Worker | undefined;
  let closing: Promise<unknown> | undefined;
  let interruptRecognition: (() => void) | undefined;
  const closePdf = () => (closing ??= task.destroy().catch(() => undefined));
  const onAbort = () => {
    interruptRecognition?.();
    void ocr?.terminate().catch(() => undefined);
    void closePdf();
  };
  signal.addEventListener("abort", onAbort, { once: true });
  try {
    signal.throwIfAborted();
    const pdf = await task.promise;
    if (pdf.numPages > 10) throw new Error("Choose a PDF with 10 pages or fewer.");

    const pages: string[] = [];
    for (let index = 1; index <= pdf.numPages; index++) {
      signal.throwIfAborted();
      progress(`Reading page ${index} of ${pdf.numPages}…`);
      const page = await pdf.getPage(index);
      const content = await page.getTextContent();
      const positions = content.items.flatMap((item) =>
        "str" in item && item.str.trim()
          ? [
              {
                text: item.str.trim(),
                x: item.transform[4],
                y: -item.transform[5],
                end: item.transform[4] + item.width,
                height: item.height,
              },
            ]
          : [],
      );
      const text = toLines(positions);
      if (text.replace(/\s/g, "").length >= 80 || findBiodataFields([text]).length > 0) {
        pages.push(text);
        continue;
      }

      progress(`Scanning page ${index} of ${pdf.numPages}…`);
      if (!ocr) {
        const { createWorker } = await import("tesseract.js");
        signal.throwIfAborted();
        const assetBase = `${location.origin}/ocr-assets`;
        ocr = await createWorker("eng", 1, {
          workerPath: `${assetBase}/worker.min.js`,
          corePath: `${assetBase}/tesseract-core-lstm.wasm.js`,
          langPath: assetBase,
          workerBlobURL: false,
        });
        signal.throwIfAborted();
      }

      const size = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({
        scale: Math.min(2.6, Math.sqrt(5_000_000 / (size.width * size.height))),
      });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      try {
        await page.render({ canvas, viewport }).promise;
        signal.throwIfAborted();
        const { data } = await Promise.race([
          ocr.recognize(canvas, {}, { blocks: true }),
          new Promise<never>((_, reject) => {
            interruptRecognition = () => reject(signal.reason);
          }),
        ]);
        const words = data.blocks?.flatMap((block) =>
          block.paragraphs.flatMap((paragraph) =>
            paragraph.lines.flatMap((line) =>
              line.words.map(({ text, bbox }) => ({
                text,
                x: bbox.x0,
                y: (bbox.y0 + bbox.y1) / 2,
                end: bbox.x1,
                height: bbox.y1 - bbox.y0,
              })),
            ),
          ),
        );
        pages.push(words?.length ? toLines(words) : data.text);
      } finally {
        interruptRecognition = undefined;
        canvas.width = 0;
        canvas.height = 0;
      }
    }
    return findBiodataFields(pages);
  } catch (error) {
    if (error instanceof Error && error.name === "PasswordException") {
      throw new Error("This PDF is password protected. Upload an unlocked copy.");
    }
    throw error;
  } finally {
    signal.removeEventListener("abort", onAbort);
    await Promise.allSettled([closePdf(), ocr?.terminate()]);
  }
}
