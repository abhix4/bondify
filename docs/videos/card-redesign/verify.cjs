// Decode the delivered bytes, including the frames on both sides of each cut.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const rows = require("./inventory.json");
const root = __dirname;
const filename = (dir, id, ext = "jpg") => path.join(root, dir, id + "." + ext);
sharp.concurrency(1);
sharp.cache(false);
function exec(command, args) {
  const r = spawnSync(command, args, { maxBuffer: 16 * 1024 * 1024 });
  if (r.status !== 0) throw Error(command + " " + r.stderr);
  return r.stdout;
}
const w = 108,
  h = 192,
  n = w * h * 3;
async function personal(id) {
  const row = rows.find((r) => r.id === id);
  assert(row, "Select the personalisation template");
  const width = 234,
    height = 416,
    len = width * height * 3;
  const filter = row.scenes
    .map((s) => "eq(n\\," + Math.round((s.start + s.seconds / 2) * 24) + ")")
    .join("+");
  const rgb = exec("ffmpeg", [
    "-v",
    "error",
    "-xerror",
    "-threads",
    "1",
    "-i",
    filename("proof", "personalized", "mp4"),
    "-filter_threads",
    "1",
    "-vf",
    "select=" + filter + ",scale=234:416:flags=area",
    "-fps_mode",
    "passthrough",
    "-pix_fmt",
    "rgb24",
    "-f",
    "rawvideo",
    "-",
  ]);
  assert.equal(rgb.length, row.scenes.length * len);
  const layers = [];
  for (const [i, scene] of row.scenes.entries()) {
    const preview = await sharp(filename("proof", "preview-" + i))
      .resize(width, height)
      .removeAlpha()
      .raw()
      .toBuffer();
    const encoded = rgb.subarray(i * len, (i + 1) * len);
    const mae = preview.reduce((sum, v, j) => sum + Math.abs(encoded[j] - v), 0) / len;
    console.log(scene.title, mae.toFixed(2));
    assert(mae < 10, "Personalised preview and export differ");
    for (const [j, input] of [preview, encoded].entries()) {
      layers.push({ input, raw: { width, height, channels: 3 }, left: i * width, top: j * height });
    }
  }
  await sharp({
    create: {
      width: width * row.scenes.length,
      height: height * 2,
      channels: 3,
      background: "#fff",
    },
  })
    .composite(layers)
    .jpeg({ quality: 96 })
    .toFile(filename("proof", "comparison"));
}
async function verify(row) {
  const { id, scenes, duration } = row;
  const file = filename("videos", id, "mp4");
  const { streams } = JSON.parse(
    exec("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "stream=width,height,nb_frames,duration,avg_frame_rate,codec_name",
      "-of",
      "json",
      file,
    ]),
  );
  const [v] = streams;
  assert.equal(streams.length, 1);
  assert.equal(v.codec_name, "h264");
  assert.equal(v.avg_frame_rate, "24/1");
  assert.equal(v.width, 720);
  assert.equal(v.height, 1280);
  assert.equal(+v.nb_frames, duration * 24);
  assert(Math.abs(+v.duration - duration) < 0.001);
  const samples = scenes.flatMap((s) =>
    [0, 0.09, 0.5, 0.91, -1 / 24].map((f) =>
      Math.round(24 * (s.start + (f < 0 ? s.seconds + f : s.seconds * f))),
    ),
  );
  const filter = samples.map((f) => "eq(n\\," + f + ")").join("+");
  const decoded = exec("ffmpeg", [
    "-v",
    "error",
    "-xerror",
    "-threads",
    "1",
    "-i",
    file,
    "-filter_threads",
    "1",
    "-vf",
    "select=" + filter + ",scale=108:192:flags=area",
    "-fps_mode",
    "passthrough",
    "-pix_fmt",
    "rgb24",
    "-f",
    "rawvideo",
    "-",
  ]);
  assert.equal(decoded.length, n * samples.length, id + " missing frame");
  const cols = scenes.length,
    raw = { width: w * cols, height: h * 5, channels: 3 };
  const expected = await sharp(filename("after-edges", id)).removeAlpha().raw().toBuffer();
  assert.equal(expected.length, decoded.length);
  const arranged = Buffer.alloc(decoded.length);
  const checks = [];
  for (const [i, frame] of samples.entries()) {
    const top = (i % 5) * h,
      left = Math.floor(i / 5) * w;
    let delta = 0,
      lum = 0,
      min = 255,
      max = 0;
    for (let r = 0; r < h; r++) {
      const dest = ((r + top) * w * cols + left) * 3,
        src = i * n + r * w * 3;
      decoded.copy(arranged, dest, src, src + w * 3);
      for (let j = 0; j < w * 3; j++) {
        const val = decoded[src + j];
        delta += Math.abs(val - expected[dest + j]);
        if (j % 3 === 1) {
          lum += val;
          min = Math.min(min, val);
          max = Math.max(max, val);
        }
      }
    }
    checks.push({
      frame,
      mae: +(delta / n).toFixed(2),
      range: max - min,
      greenMean: Math.round(lum / (w * h)),
    });
  }
  await sharp(arranged, { raw }).jpeg({ quality: 93 }).toFile(filename("check", id));
  const report = { id, duration, frames: +v.nb_frames, bytes: fs.statSync(file).size, checks };
  fs.writeFileSync(filename("check", id, "json"), JSON.stringify(report) + "\n");
  console.log(
    id,
    "max difference",
    Math.max(...checks.map((f) => f.mae)),
    "flat",
    checks.filter((f) => f.range < 8).map((f) => f.frame),
  );
}
async function run() {
  fs.mkdirSync(path.join(root, "check"), { recursive: true });
  const ids = process.argv.slice(2);
  if (ids[0] === "personal") return personal(ids[1]);
  for (const row of rows) {
    if (ids.length && !ids.includes(row.id) && !ids.includes(row.group)) continue;
    if (process.env.RESUME) {
      const dest = filename("check", row.id, "json");
      const files = [filename("videos", row.id, "mp4"), filename("after-edges", row.id)];
      if (!files.every((f) => fs.existsSync(f))) continue;
      if (
        fs.existsSync(dest) &&
        files.every((f) => fs.statSync(f).mtimeMs < fs.statSync(dest).mtimeMs)
      )
        continue;
    }
    await verify(row);
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
