import { readFile } from "node:fs/promises";
import path from "node:path";

const assets = {
  "worker.min.js": ["node_modules/tesseract.js/dist/worker.min.js", "text/javascript"],
  "tesseract-core-lstm.wasm.js": [
    "node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js",
    "text/javascript",
  ],
  "eng.traineddata.gz": [
    "node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
    "application/octet-stream",
  ],
} as const;

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(assets).map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!Object.hasOwn(assets, file)) return new Response(null, { status: 404 });

  const [filename, contentType] = assets[file as keyof typeof assets];
  const bytes = await readFile(path.join(process.cwd(), filename));
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": contentType } });
}
