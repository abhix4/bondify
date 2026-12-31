// Inspect decoded luma throughout each silent invitation. Report possible flashes
// and unplanned uniform frames for review against the original scene cuts.
const fs = require("node:fs"),
  path = require("node:path");
const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");
const rows = require("./inventory.json");
const root = __dirname;
const file = path.join(root, "continuity.json");
const partial = process.env.RESUME && fs.existsSync(file) ? require(file) : {};
const n = 54 * 96;
const examples = {
  kankotri: "raj-kankotri",
  "goa-scooter": "goa-getaway",
  "post-delivered": "post-delivered",
  "tulsi-aangan": "tulsi-aangan",
  "haldi-noon": "haldi-noon",
  "agni-pheras": "agni-pheras",
};
function source(row) {
  const name = row.group === "regional" ? "traditions/" + row.id : examples[row.id];
  if (!name) return;
  const source = path.resolve(root, "..", name + ".mp4");
  if (!fs.existsSync(source)) return;
  const { streams } = JSON.parse(
    execFileSync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "stream=codec_type,width,height,duration,avg_frame_rate",
      "-of",
      "json",
      source,
    ]),
  );
  const v = streams.find((s) => s.codec_type === "video");
  return {
    path: "../" + name + ".mp4",
    width: v.width,
    height: v.height,
    duration: Number(v.duration),
    fps: v.avg_frame_rate,
    audio: streams.some((s) => s.codec_type === "audio"),
  };
}
function inspect(row, video) {
  const total = row.duration * 24;
  const data = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-xerror",
      "-threads",
      "1",
      "-i",
      video,
      "-filter_threads",
      "1",
      "-vf",
      "scale=54:96:flags=area",
      "-fps_mode",
      "passthrough",
      "-pix_fmt",
      "gray",
      "-f",
      "rawvideo",
      "-",
    ],
    { maxBuffer: n * (total + 2) },
  );
  assert.equal(data.length, n * total, row.id);
  const cuts = row.scenes.slice(1).map((s) => s.start * 24);
  const flat = [],
    flashes = [];
  let maxChange = 0,
    maxFrame = 0;
  for (let i = 0; i < total; i++) {
    let min = 255,
      max = 0,
      prev = 0,
      next = 0,
      across = 0;
    for (let j = i * n; j < (i + 1) * n; j++) {
      const v = data[j];
      if (v > max) max = v;
      if (v < min) min = v;
      if (i) prev += Math.abs(data[j - n] - v);
      if (i && i + 1 < total) {
        next += Math.abs(data[j + n] - v);
        across += Math.abs(data[j - n] - data[j + n]);
      }
    }
    if (max - min < 5) flat.push(i);
    if (prev > maxChange) {
      maxChange = prev;
      maxFrame = i;
    }
    if (Math.min(prev, next) > 8 * n && across < Math.min(prev, next) * 0.5) flashes.push(i);
  }
  const uniformAwayFromCuts = flat.filter((i) => !cuts.some((cut) => Math.abs(i - cut) <= 12));
  return {
    frames: total,
    bytes: fs.statSync(video).size,
    maxChange: +(maxChange / n).toFixed(2),
    maxFrame,
    flashes,
    uniformFrames: flat.length,
    uniformAwayFromCuts,
    earlier: source(row),
  };
}
const report = {};
for (const row of rows) {
  const video = path.join(root, "videos", row.id + ".mp4");
  if (!fs.existsSync(video) && process.env.RESUME) continue;
  const prior = partial[row.id];
  if (prior && fs.statSync(video).size === prior.bytes && (!examples[row.id] || prior.earlier)) {
    report[row.id] = prior;
    continue;
  }
  const item = inspect(row, video);
  report[row.id] = item;
  console.log(
    row.id,
    item.frames,
    item.maxChange,
    "flashes",
    item.flashes.length,
    "other flat",
    item.uniformAwayFromCuts.length,
  );
  // Save incremental progress across long batches.
  fs.writeFileSync(file, JSON.stringify({ ...partial, ...report }, null, 2) + "\n");
}
fs.writeFileSync(file, JSON.stringify(report, null, 2) + "\n");
