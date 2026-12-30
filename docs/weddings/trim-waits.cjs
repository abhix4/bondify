// During parallel captures the recorder can stall while another movie is
// encoding. Cut only the centres of static holds. Do not retime motion.
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const folder = path.join(__dirname, "motion");
const keys = process.argv.length > 2 ? process.argv.slice(2) : require("./designs.cjs");
for (const key of keys) {
  const file = path.join(folder, key + ".mp4");
  const tmp = file + ".tmp.mp4";
  const run = (args) => {
    const r = spawnSync(
      "ffmpeg",
      [
        "-hide_banner",
        "-nostdin",
        "-nostats",
        "-threads",
        "1",
        "-filter_threads",
        "1",
        "-i",
        file,
        ...args,
      ],
      { encoding: "utf-8" },
    );
    if (r.status !== 0) throw new Error(r.stderr);
    return r.stderr;
  };
  const stats = run([
    "-vf",
    "scale=64:-2,format=gray,freezedetect=n=0.0007:d=1.5",
    "-f",
    "null",
    "-",
  ]);
  const cuts = [];
  let last;
  for (const [, event, time] of stats.matchAll(/freeze_(start|end): ([.\d]+)/g)) {
    if (event === "start") last = Number(time);
    else if (last !== undefined) {
      const keep = last < 2.5 ? 0.8 : 1.15;
      cuts.push("between(t," + (last + keep / 2) + "," + (Number(time) - keep / 2) + ")");
      last = undefined;
    }
  }
  if (last !== undefined) cuts.push("gte(t," + (last + 1.2) + ")");
  if (!cuts.length) continue;
  run([
    "-y",
    "-vf",
    "select='not(" + cuts.join("+") + ")',setpts=N/(30*TB)",
    "-an",
    "-c:v",
    "libx264",
    "-crf",
    "17",
    "-threads",
    "2",
    "-preset",
    "veryfast",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    tmp,
  ]);
  fs.renameSync(tmp, file);
  console.log(key, cuts.length);
}
