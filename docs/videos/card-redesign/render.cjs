// Run from the repository root with Chrome and Playwright available.
const fs = require("node:fs"),
  path = require("node:path"),
  { spawnSync } = require("node:child_process");
const { chromium } = require("playwright"),
  ts = require("typescript");
const out = __dirname,
  mode = process.argv[2] || "after",
  picks = process.argv.slice(3);
if (!["before", "source", "after", "videos", "collection", "personal", "compare"].includes(mode))
  throw Error("Choose source, after, videos, collection, compare or personal");
if (mode === "before" && fs.existsSync(path.join(out, "inventory.json")))
  throw Error("The original scene sheets and programme are archived. Use after for new art.");
for (const dir of ["videos", "proof"]) fs.mkdirSync(path.join(out, dir), { recursive: true });
const defs = new Map();
function build(base) {
  const file = fs.existsSync(base + ".ts") ? base + ".ts" : base + "/index.ts";
  if (defs.has(file)) return file;
  defs.set(file, "");
  const src = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const js = src.replace(
    /require\("([^."]*\.[^"]+)"\)/g,
    (_, id) => "load(" + JSON.stringify(build(path.join(path.dirname(file), id))) + ")",
  );
  defs.set(file, JSON.stringify(file) + ": (exports)=>{" + js + "\n}");
  return file;
}
const entry = build("lib/videos/export");
const code = `const m={${[...defs.values()].join(",\n")}}, cache={}; function load(id){if (!cache[id])m[id](cache[id]={});return cache[id]}; const exporter=load('${entry}'), {loadArtwork,drawFrame,loadLettering}=load('lib/videos/render.ts'); const {gallerySample,timeline,posterTime,templates,width,height}=load('lib/videos/invitation.ts');
const info=templates.map(({id,name,occasions,art,story,style,tradition},i)=>{
const template=templates[i],occasion=occasions.includes("Wedding")?"Wedding":occasions[0],details=gallerySample(template,occasion),timing=timeline(details,0,template)
return {id,name,style,occasion,details,art,group:tradition?'regional':!story?'originals':style==='Story'?'travel':'cards',duration:timing.duration,scenes:[details.greeting,...details.events.map(e=>e.event),details.message].map((title,page)=>({title,start:timing.startAt(page),seconds:timing.secondsAt(page)}))}
})
async function setup(id) {
const template=templates.find(t=>t.id===id),meta=info.find(t=>t.id===id),details=meta.details
await loadLettering(details)
const art=await loadArtwork(template),scene={template,details,art},c=document.createElement('canvas')
c.width=width;c.height=height
const g=c.getContext('2d',{alpha:false})
function paint(t){drawFrame(g,scene,t);return c}
return {scene,c,g,paint,meta}
}
`;
const css = [
  "app/print-fonts.css",
  "components/videos/lettering.css",
  "components/weddings/scripts.module.css",
]
  .map((file) => fs.readFileSync(file, "utf8"))
  .join("\n");
async function open(b) {
  const p = await b.newPage();
  p.on("pageerror", (e) => console.error(e.message));
  await p.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/")
      return route.fulfill({
        body: "<!doctype html><style>" + css + "</style>",
        contentType: "text/html",
      });
    // Compare a registry revision with its own original images, keeping the archive intact.
    const asset =
      mode === "source"
        ? url.pathname
            .replace("/videos/illustrated/", "/")
            .replace("/videos/cake.webp", "/videos/cake.svg")
        : url.pathname;
    const file = path.resolve("public" + asset);
    return file.startsWith(path.resolve("public") + "/") && fs.existsSync(file)
      ? route.fulfill({ path: file })
      : route.abort();
  });
  await p.goto("http://localhost/");
  await p.addScriptTag({ content: code });
  return p;
}
async function sheets(pg, row) {
  const data = await pg.evaluate(
    async ({ id, mode }) => {
      const { scene, meta, c, paint } = await setup(id);
      const out = {};
      function sample(type, w, offsets) {
        const h = (w * 16) / 9,
          can = document.createElement("canvas");
        can.width = w * meta.scenes.length;
        can.height = h * offsets.length;
        const p = can.getContext("2d", { alpha: false });
        p.imageSmoothingQuality = "high";
        for (const [i, s] of meta.scenes.entries())
          for (const [j, f] of offsets.entries()) {
            const t = f < 0 ? s.start + s.seconds + f : s.start + s.seconds * f;
            p.drawImage(paint(t), w * i, h * j, w, h);
          }
        out[type] = can.toDataURL("image/jpeg", 0.94).split(",")[1];
      }
      sample(mode, 270, [0.5]);
      if (mode === "before" && id === "haldi-noon")
        out.original = paint(4).toDataURL("image/png").split(",")[1];
      if (mode === "after" || mode === "before")
        sample(mode + "-edges", 108, [0, 0.09, 0.5, 0.91, -1 / 24]);
      return out;
    },
    { id: row.id, mode: mode === "compare" || mode === "collection" ? "after" : mode },
  );
  for (const [key, encoded] of Object.entries(data)) {
    const dest = key === "original" ? "proof/original.png" : key + "/" + row.id + ".jpg";
    const actual = Buffer.from(encoded, "base64");
    if (mode === "compare") {
      const saved = fs.readFileSync(path.join(out, dest));
      if (!actual.equals(saved)) {
        console.error("Changed preview", dest);
        process.exitCode = 1;
      }
    } else {
      fs.mkdirSync(path.dirname(path.join(out, dest)), { recursive: true });
      fs.writeFileSync(path.join(out, dest), actual);
    }
  }
}
async function movie(pg, row) {
  const data = await pg.evaluate(
    async ({ id, custom }) => {
      const { scene, meta } = await setup(id);
      if (custom) {
        scene.details = {
          ...scene.details,
          first: "Ananyalakshmi Venkataraman",
          second: "Krishnachandra Subramanian",
          events: scene.details.events.map((e) => ({
            ...e,
            venue: "The Jasmine Pavilion, Garden Entrance Two\nLake View Road, Thiruvananthapuram",
          })),
        };
      }
      const blob = await exporter.recordInvitation(
        scene,
        undefined,
        new AbortController().signal,
        () => {},
      );
      if (blob.type !== "video/mp4") throw Error("Use Chrome with AVC support for this collection");
      const encoded = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = reject;
        r.readAsDataURL(blob);
      });
      const result = { video: encoded.split(",")[1] };
      if (custom) {
        const pen = document.createElement("canvas");
        pen.width = width;
        pen.height = height;
        for (const [i, s] of meta.scenes.entries()) {
          drawFrame(pen.getContext("2d"), scene, s.start + s.seconds * 0.5);
          result[i] = pen.toDataURL("image/jpeg", 0.96).split(",")[1];
        }
      }
      return result;
    },
    { id: row.id, custom: mode === "personal" },
  );
  const fname = mode === "personal" ? "proof/personalized.mp4" : "videos/" + row.id + ".mp4";
  for (const [key, encoded] of Object.entries(data))
    fs.writeFileSync(
      path.join(out, key === "video" ? fname : "proof/preview-" + key + ".jpg"),
      Buffer.from(encoded, "base64"),
    );
  if (!isComplete(row, fname)) throw Error(row.id + " failed the export check");
}
function isComplete(row, fname) {
  const file = path.join(out, fname);
  if (!fs.existsSync(file)) return false;
  const check = spawnSync("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "stream=width,height,nb_frames,duration,avg_frame_rate,codec_name",
    "-of",
    "json",
    file,
  ]);
  if (check.status !== 0) return false;
  const streams = JSON.parse(check.stdout).streams;
  const [v] = streams;
  return (
    streams.length === 1 &&
    v.codec_name === "h264" &&
    v.avg_frame_rate === "24/1" &&
    v.width === 720 &&
    v.height === 1280 &&
    +v.nb_frames === 24 * row.duration &&
    Math.abs(+v.duration - row.duration) < 0.001
  );
}

async function run() {
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" }),
    args: [
      "--disable-gpu",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
    ],
  });
  try {
    const pg = await open(browser),
      data = await pg.evaluate(() => info);
    // The Kankotri director now uses the revised peacock doors and swing.
    // Its archived opening was painted on the lotus garden background.
    const timingAndContent = (row) =>
      row.id === "kankotri" && row.art === "lotusbagh" ? { ...row, art: "raj-bagh" } : row;
    // Keep comparing every archived invitation, even as new films join the gallery.
    const snapshot = mode === "before" ? data : require("./inventory.json");
    const archived = new Set(snapshot.map((row) => row.id));
    const original = data.filter((row) => archived.has(row.id));
    require("node:assert/strict").deepEqual(
      original.map(timingAndContent),
      snapshot.map(timingAndContent),
    );
    if (mode === "before")
      fs.writeFileSync(path.join(out, "inventory.json"), JSON.stringify(data, null, 2) + "\n");
    const candidates = mode === "compare" ? original : data;
    for (const choice of picks)
      if (!candidates.some((t) => t.id === choice || t.group === choice))
        throw Error("Unknown selection " + choice);
    const selected = candidates.filter(
      (t) => !picks.length || picks.includes(t.id) || picks.includes(t.group),
    );
    if (mode === "personal" && selected.length !== 1)
      throw Error("Select a single invitation for the personalisation check");
    const manifest = process.env.READY ? require("./images/manifest.json") : undefined;
    const todo = selected.filter((t) => {
      if (manifest?.[t.id] && !manifest[t.id].every((src) => fs.existsSync("public" + src)))
        return false;
      if (!process.env.RESUME || !["videos", "collection"].includes(mode)) return true;
      if (
        mode === "collection" &&
        !["after", "after-edges"].every((folder) =>
          fs.existsSync(path.join(out, folder, t.id + ".jpg")),
        )
      )
        return true;
      const video = "videos/" + t.id + ".mp4";
      const target = path.join(out, video);
      if (manifest?.[t.id] && fs.existsSync(target)) {
        const timestamp = fs.statSync(target).mtimeMs;
        if (manifest[t.id].some((src) => fs.statSync("public" + src).mtimeMs > timestamp))
          return true;
      }
      return !isComplete(t, video);
    });
    if (!todo.length) return;
    const jobs = Math.min(Number(process.env.JOBS || 1), process.env.READY ? 2 : Infinity);
    if (!Number.isInteger(jobs) || jobs < 1) throw Error("JOBS must be a positive integer");
    const pages = [pg];
    while (pages.length < Math.min(jobs, todo.length)) pages.push(await open(browser));
    await Promise.all(
      pages.map(async (p) => {
        while (todo.length) {
          const row = todo.shift();
          if (mode !== "videos" && mode !== "personal") await sheets(p, row);
          if (["videos", "personal", "collection"].includes(mode)) await movie(p, row);
          await p.requestGC();
          console.log(new Date().toISOString(), row.id);
        }
      }),
    );
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
