// Reconcile the original registry, sheet dimensions, encoded bytes and QC records.
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const rows = require("./inventory.json");
const motion = require("./continuity.json");
const file = (...parts) => path.join(__dirname, ...parts);
const ids = rows.map((r) => r.id);
const listing = (dir, suffix) =>
  fs
    .readdirSync(file(dir))
    .filter((name) => name.endsWith(suffix))
    .map((name) => name.slice(0, -suffix.length))
    .sort();
function verifySets() {
  const sorted = [...ids].sort();
  const manifest = require("./images/manifest.json");
  assert.deepEqual(Object.keys(manifest).sort(), sorted);
  const images = [...new Set(Object.values(manifest).flat())];
  const edits = ["covers", "details", "scenery", "cards"].flatMap(
    (group) => require("./images/" + group + ".json").assets,
  );
  assert.deepEqual(
    edits.map((edit) => edit.output).sort(),
    images.map((src) => "public" + src).sort(),
  );
  for (const edit of edits) {
    assert(fs.existsSync(edit.source) && edit.prompt.length > 0, edit.source);
  }
  for (const [id, paths] of Object.entries(manifest)) {
    const timestamp = fs.statSync(file("videos", id + ".mp4")).mtimeMs;
    for (const src of paths)
      assert(
        fs.statSync("public" + src).mtimeMs <= timestamp,
        id + " requires a new export for " + src,
      );
  }
  assert.equal(new Set(ids).size, rows.length);
  assert.deepEqual(listing("videos", ".mp4"), sorted);
  for (const dir of ["before", "before-edges", "after", "after-edges", "check"])
    assert.deepEqual(listing(dir, ".jpg"), sorted);
  assert.deepEqual(listing("check", ".json"), sorted);
  assert.deepEqual(Object.keys(motion).sort(), sorted);
  const html = fs.readFileSync(file("index.html"), "utf8");
  const data = JSON.parse(
    html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1],
  );
  assert.deepEqual(
    data.films.map((f) => [f.id, f.name, f.duration, f.scenes.length]),
    rows.map((f) => [f.id, f.name, f.duration, f.scenes.length]),
  );
  for (const target of [
    "review.pdf",
    "proof/compare.jpg",
    "proof/personalized.mp4",
    "proof/comparison.jpg",
    "proof/telugu.jpg",
  ])
    assert.ok(fs.statSync(file(target)).size > 0, target);
}
async function main() {
  verifySets();
  let frames = 0,
    samples = 0,
    seconds = 0,
    scenes = 0,
    archives = 0,
    bytes = 0;
  const table = [],
    flags = [],
    peaks = [];
  for (const [i, row] of rows.entries()) {
    const { id, duration, name } = row,
      old = motion[id].earlier;
    const video = "videos/" + id + ".mp4",
      mp4 = fs.statSync(file(video));
    const data = require(file("check", id + ".json"));
    assert.equal(data.id, id);
    assert.equal(data.duration, duration, id);
    assert.equal(data.bytes, mp4.size, id);
    assert.equal(motion[id].bytes, mp4.size, id);
    assert.equal(data.frames, duration * 24, id);
    assert.equal(motion[id].frames, data.frames, id);
    assert.equal(data.checks.length, row.scenes.length * 5, id);
    const checkDate = fs.statSync(file("check", id + ".json")).mtimeMs;
    assert(
      checkDate >= mp4.mtimeMs &&
        checkDate >= fs.statSync(file("after-edges", id + ".jpg")).mtimeMs,
      id + " needs a new decode",
    );
    for (const dir of ["before", "before-edges", "after", "after-edges", "check"]) {
      const { width, height } = await sharp(file(dir, id + ".jpg")).metadata();
      const edges = dir.endsWith("-edges") || dir === "check";
      assert.equal(width, (edges ? 108 : 270) * row.scenes.length, id);
      assert.equal(height, edges ? 960 : 480, id);
    }
    assert(!motion[id].flashes.length, id + " possible isolated flash");
    if (motion[id].uniformAwayFromCuts.length) flags.push([id, motion[id].uniformAwayFromCuts]);
    const mae = Math.max(...data.checks.map((c) => c.mae));
    const mid = Math.max(...data.checks.filter((_, i) => i % 5 === 2).map((c) => c.mae));
    assert(
      data.checks.every(
        (c, j) =>
          c.frame >= 0 && c.frame < data.frames && c.range >= 0 && (j % 5 !== 2 || c.range > 8),
      ),
      id + " check the central frames",
    );
    peaks.push({ id, mid, mae });
    if (old) {
      archives++;
      assert.equal(old.audio, false, id + " audio in original");
      assert.equal(old.width, 720, id);
      assert.equal(old.height, 1280, id);
      if (id !== "post-delivered")
        assert(Math.abs(old.duration - duration) < 0.1, id + " different duration");
    }
    frames += data.frames;
    samples += data.checks.length;
    seconds += duration;
    scenes += row.scenes.length;
    bytes += mp4.size;
    const programme = row.scenes
      .map(
        (s, j) =>
          (j === 0 ? "Opening" : j === row.scenes.length - 1 ? "Closing" : s.title) +
          " (" +
          s.seconds +
          ")",
      )
      .join(" → ");
    const historic = old ? "[" + old.duration.toFixed(2) + " s](" + old.path + ")" : "—";
    table.push(
      "| " +
        (i + 1) +
        " | [" +
        name +
        "](" +
        video +
        ") | " +
        programme +
        " | " +
        duration +
        " s | " +
        data.frames +
        " | " +
        historic +
        " | [Before](before/" +
        id +
        ".jpg) · [After](after/" +
        id +
        ".jpg) · [MP4 frames](check/" +
        id +
        ".jpg) |",
    );
  }
  const summary =
    rows.length +
    " invitations cover " +
    scenes +
    " scenes and " +
    seconds.toLocaleString("en-US") +
    " seconds. Full decodes contain " +
    frames.toLocaleString("en-US") +
    " frames at 24 fps. The scene checks compare " +
    samples.toLocaleString("en-US") +
    " encoded frames with browser previews.";
  console.log(summary, { archives, bytes, flags });
  console.log("Largest sample differences", peaks.sort((a, b) => b.mae - a.mae).slice(0, 6));
  console.log("Largest midpoint differences", peaks.sort((a, b) => b.mid - a.mid).slice(0, 6));
  const intro = [
    "# Film register",
    "",
    summary,
    "",
    "Each title links to the full 720 × 1280 MP4. Numbers in brackets give each scene’s length in seconds. The earlier clip column links to " +
      archives +
      " archived single-film examples. The editable gallery timeline determines each film’s duration. See the [review guide](README.md) for differences and checks.",
    "",
    "| No. | Invitation | Sequence | Length | Frames | Earlier clip | Review |",
    "| ---: | --- | --- | ---: | ---: | ---: | --- |",
  ];
  fs.writeFileSync(file("films.md"), [...intro, ...table, ""].join("\n"));
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
