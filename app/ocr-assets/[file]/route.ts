import { readFile } from "node:fs/promises";
import path from "node:path";

// Keep each path literal so Next.js traces only the OCR files, not the whole project.
const assets = {
  "worker.min.js": {
    load: () => readFile(path.join(process.cwd(), "node_modules/tesseract.js/dist/worker.min.js")),
    contentType: "text/javascript",
  },
  "tesseract-core-lstm.wasm.js": {
    load: () =>
      readFile(
        path.join(process.cwd(), "node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js"),
      ),
    contentType: "text/javascript",
  },
  "eng.traineddata.gz": {
    load: () =>
      readFile(
        path.join(
          process.cwd(),
          "node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
        ),
      ),
    contentType: "application/octet-stream",
  },
} as const;

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(assets).map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!Object.hasOwn(assets, file)) return new Response(null, { status: 404 });

  const { load, contentType } = assets[file as keyof typeof assets];
  const bytes = await load();
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": contentType } });
}
