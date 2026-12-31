// Extract the Haldi study from the full export so the comparison always uses the delivered film.
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const sharp = require("sharp");
const file = (name) => path.join(__dirname, "proof", name);
const film = path.join(__dirname, "videos/haldi-noon.mp4");
function extract(time, ...args) {
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-xerror",
    "-y",
    "-threads",
    "1",
    "-ss",
    String(time),
    "-i",
    film,
    "-filter_threads",
    "1",
    ...args,
  ]);
}
async function run() {
  extract(4, "-frames:v", "1", file("redraw.png"));
  extract(
    2,
    "-t",
    "4",
    "-c:v",
    "libx264",
    "-threads",
    "2",
    "-crf",
    "15",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    file("haldi.mp4"),
  );
  const inputs = [file("original.png"), "Wedding-Style/reference/portrait.png", file("redraw.png")];
  const layers = [];
  for (const [index, input] of inputs.entries()) {
    const tile = await sharp(input)
      .resize(360, 640, { fit: "contain", background: "#fffaf0" })
      .png()
      .toBuffer();
    layers.push({ input: tile, top: 0, left: index * 365 });
  }
  await sharp({ create: { width: 1090, height: 640, channels: 3, background: "#fffaf0" } })
    .composite(layers)
    .jpeg({ quality: 95 })
    .toFile(file("compare.jpg"));
}
run();
