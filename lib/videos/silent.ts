// A single constant-rate AVC track. Frames are length-prefixed by WebCodecs.
// Baseline profile has no B-frames, so presentation and decode order coincide.
type Part = string | Uint8Array | number;
function bytes(...parts: Part[]) {
  const runs = parts.map((part) =>
    typeof part === "string"
      ? new TextEncoder().encode(part)
      : typeof part === "number"
        ? Uint8Array.of(part >>> 24, part >>> 16, part >>> 8, part)
        : part,
  );
  const joined = new Uint8Array(runs.reduce((n, run) => n + run.length, 0));
  let offset = 0;
  for (const run of runs) {
    joined.set(run, offset);
    offset += run.length;
  }
  return joined;
}
function box(name: string, ...fields: Part[]) {
  const data = bytes(name, ...fields);
  return bytes(data.length + 4, data);
}

function movie(
  width: number,
  height: number,
  fps: number,
  config: Uint8Array,
  frames: Uint8Array<ArrayBuffer>[],
  keys: number[],
) {
  const count = frames.length;
  const format = box("ftyp", "isom", 512, "isomiso2avc1mp41");
  const matrix = bytes(65536, 0, 0, 0, 65536, 0, 0, 0, 1 << 30);
  const movieHeader = box(
    "mvhd",
    0,
    0,
    0,
    fps,
    count,
    65536,
    0x01000000,
    0,
    0,
    matrix,
    new Uint8Array(24),
    2,
  );
  const track = box("tkhd", 7, 0, 0, 1, 0, count, 0, 0, 0, 0, matrix, width << 16, height << 16);
  const media = box("mdhd", 0, 0, 0, fps, count, 0x55c40000);
  const handler = box("hdlr", 0, 0, "vide", 0, 0, 0, "Video\0");
  const codec = box(
    "avc1",
    0,
    1,
    0,
    0,
    0,
    0,
    width * 65536 + height,
    0x480000,
    0x480000,
    0,
    Uint8Array.of(0, 1),
    new Uint8Array(32),
    0x0018ffff,
    box("avcC", config),
  );
  const samples = (offset: number) =>
    box(
      "stbl",
      box("stsd", 0, 1, codec),
      box("stts", 0, 1, count, 1),
      box("stss", 0, keys.length, ...keys),
      box("stsc", 0, 1, 1, count, 1),
      box("stsz", 0, 0, count, ...frames.map((f) => f.length)),
      box("stco", 0, 1, offset),
    );
  const location = box("dinf", box("dref", 0, 1, box("url ", 1)));
  const header = (offset: number) =>
    box(
      "moov",
      movieHeader,
      box(
        "trak",
        track,
        box("mdia", media, handler, box("minf", box("vmhd", 1, 0, 0), location, samples(offset))),
      ),
    );
  const meta = header(format.length + header(0).length + 8);
  return new Blob(
    [
      format,
      meta,
      bytes(
        frames.reduce((n, f) => n + f.length, 8),
        "mdat",
      ),
      ...frames,
    ],
    { type: "video/mp4" },
  );
}

// A slow device can spend more time drawing a scene without dropping a pose.
// The existing live recorder handles sound, WebM, and devices without AVC encoding.
export async function silentMovie(
  canvas: HTMLCanvasElement,
  draw: (time: number) => void,
  duration: number,
  signal: AbortSignal,
  progress: (value: number) => void,
) {
  if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") return;
  const { width, height } = canvas,
    fps = 24;
  const options: VideoEncoderConfig = {
    width,
    height,
    codec: "avc1.42E01F",
    avc: { format: "avc" },
    framerate: fps,
    bitrate: 3100000,
    latencyMode: "quality",
  };
  if (!(await VideoEncoder.isConfigSupported(options)).supported) return;
  const frames: Uint8Array<ArrayBuffer>[] = [],
    keys: number[] = [];
  let config: Uint8Array | undefined, error: DOMException | undefined;
  const encoder = new VideoEncoder({
    output(chunk, meta) {
      const raw = meta?.decoderConfig?.description;
      if (raw)
        config = ArrayBuffer.isView(raw)
          ? new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength).slice()
          : new Uint8Array(raw).slice();
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      frames.push(data);
      if (chunk.type === "key") keys.push(frames.length);
    },
    error(e) {
      error = e;
    },
  });
  try {
    encoder.configure(options);
    const total = Math.round(duration * fps);
    for (let i = 0; i < total; i++) {
      signal.throwIfAborted();
      if (error) throw error;
      draw(i / fps);
      const frame = new VideoFrame(canvas, {
        timestamp: Math.round((i * 1e6) / fps),
        duration: Math.round(1e6 / fps),
      });
      try {
        encoder.encode(frame, { keyFrame: i % (fps * 3) === 0 });
      } finally {
        frame.close();
      }
      if (encoder.encodeQueueSize >= 8)
        await new Promise<void>((resolve) =>
          encoder.addEventListener("dequeue", () => resolve(), { once: true }),
        );
      if (i === 0 || Math.floor((100 * i) / total) !== Math.floor((100 * (i - 1)) / total))
        progress(Math.floor((100 * i) / total));
    }
    await encoder.flush();
    signal.throwIfAborted();
    if (!config || frames.length !== total || keys[0] !== 1) return;
    return movie(width, height, fps, config, frames, keys);
  } finally {
    if (encoder.state !== "closed") encoder.close();
  }
}
