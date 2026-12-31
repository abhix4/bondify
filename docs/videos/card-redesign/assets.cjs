// List the exact image dependencies used by the editor, including shared ceremony artwork.
const fs = require("node:fs");
const loadTs = require("../../../tests/load-ts.cjs");
const { templates } = loadTs("lib/videos/invitation.ts");
const { loadArtwork } = loadTs("lib/videos/render.ts");
global.document = { fonts: { load: async () => [] } };
global.Image = class {
  async decode() {}
};
async function manifest() {
  const files = {};
  for (const t of templates) {
    const a = await loadArtwork(t);
    files[t.id] = [
      ...new Set(
        [a.cover, a.lake, a.detail, ...Object.values(a.layers), ...Object.values(a.inserts)]
          .filter(Boolean)
          .map((x) => x.src),
      ),
    ];
  }
  fs.writeFileSync(__dirname + "/images/manifest.json", JSON.stringify(files, null, 2) + "\n");
  const gallery = __dirname + "/images/index.html";
  const pairs = new Map();
  for (const t of templates) {
    for (const image of files[t.id]) {
      if (!pairs.has(image)) pairs.set(image, []);
      pairs.get(image).push([t.id, t.name]);
    }
  }
  const data = JSON.stringify([...pairs]).replaceAll("<", "\\u003c");
  const page = fs
    .readFileSync(gallery, "utf8")
    .replace(
      /(<script id="files" type="application\/json">)[\s\S]*?(<\/script>)/,
      (_, start, end) => start + data + end,
    );
  if (!page.includes(data)) throw Error("Image index is missing its data element");
  fs.writeFileSync(gallery, page);
  const ready = (src) => fs.existsSync("public" + src);
  const all = [...new Set(Object.values(files).flat())];
  console.log(
    all.length,
    "unique illustrations,",
    all.filter(ready).length,
    "on disk,",
    Object.values(files).filter((list) => list.every(ready)).length,
    "complete templates",
  );
  for (const src of all.filter((src) => !ready(src))) console.log(src);
}
manifest();
