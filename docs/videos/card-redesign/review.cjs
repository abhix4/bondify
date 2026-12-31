// The two strips use the same sampled instant in each editable scene.
const { jsPDF } = require("jspdf");
const sharp = require("sharp");
const fs = require("node:fs");
const path = require("node:path");
const rows = require("./inventory.json");
const file = (...parts) => path.join(__dirname, ...parts);
const groups = {
  regional: "Traditions",
  cards: "Illustrated & wedding cards",
  travel: "Journeys",
  originals: "Original collection",
};
const films = rows.map(({ id, name, group, duration, occasion, details, scenes }) => ({
  id,
  name,
  group,
  duration,
  occasion,
  places: details.events.map((e) => e.venue),
  scenes: scenes.map(({ title, start, seconds }, i) => ({
    title: i === 0 ? "Opening" : i === scenes.length - 1 ? "Closing" : title,
    start,
    seconds,
  })),
}));

function gallery() {
  const data = JSON.stringify({ films, groups }).replaceAll("<", "\\u003c");
  const base = fs.readFileSync(file("index.html"), "utf8");
  const html = base.replace(
    /(<script id="data" type="application\/json">)[\s\S]*?(<\/script>)/,
    (_, start, end) => start + data + end,
  );
  if (!html.includes(data)) throw Error("Missing gallery data element");
  fs.writeFileSync(file("index.html"), html);
}
async function print() {
  sharp.cache(false);
  sharp.concurrency(1);
  const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const W = pdf.internal.pageSize.width,
    H = pdf.internal.pageSize.height;
  const claret = "#79263b",
    ink = "#193e39",
    muted = "#746250",
    gold = "#c19b60";
  pdf.setProperties({
    title: "Indian wedding invitations | Illustration review",
    subject: "Matching cover frames from each film",
  });
  const label = (value, x, y, size, color = ink, font = "helvetica", align = "left") => {
    pdf.setFont(font, "normal").setFontSize(size).setTextColor(color).text(value, x, y, { align });
  };
  const rule = (x, y, w) =>
    pdf
      .setDrawColor(gold)
      .setLineWidth(0.45)
      .line(x, y, x + w, y);
  for (const [i, film] of films.entries()) {
    if (i % 6 === 0) {
      if (i) pdf.addPage();
      pdf.setFillColor("#fffaf0").rect(0, 0, W, H, "F");
      label("M O T I O N    S T U D Y     /     I N D I A", 28, 25, 7.5, claret);
      label("Invitation illustrations", 28, 54, 25, claret, "times");
      label("BEFORE   +   AFTER", W - 28, 34, 8, ink, "helvetica", "right");
      label("Opening scene at its midpoint", W - 28, 49, 9.5, muted, "times", "right");
      rule(28, 67, W - 56);
      rule(28, H - 35, W - 56);
      label(
        "All " + films.length + " films in gallery order    /    720 × 1280    /    24 fps",
        28,
        H - 18,
        8,
        muted,
      );
      label(
        1 + i / 6 + "    /    " + Math.ceil(films.length / 6),
        W - 28,
        H - 18,
        9,
        ink,
        "helvetica",
        "right",
      );
    }
    const x = 28 + (i % 2) * 277,
      y = 80 + Math.floor((i % 6) / 2) * 241;
    label(String(i + 1).padStart(2, "0"), x, y + 10, 9, claret);
    label(film.name, x + 21, y + 11, 14.5, ink, "times");
    label(film.duration + " s", x + 258, y + 10, 9, muted, "helvetica", "right");
    label(groups[film.group] + "    /    " + film.id, x, y + 25, 8, muted);
    for (const [j, version] of ["before", "after"].entries()) {
      const folder = film.id === "kankotri" && !j ? "source" : version;
      const img = await sharp(file(folder, film.id + ".jpg"))
        .extract({ left: 0, top: 0, width: 270, height: 480 })
        .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
        .toBuffer();
      const u = x + j * 128 + 9;
      pdf.addImage(img, "JPEG", u, y + 33, 107.4375, 191);
      label(
        j ? "AFTER" : "BEFORE",
        u + 53.72,
        y + 234,
        7.5,
        j ? claret : muted,
        "helvetica",
        "center",
      );
    }
  }
  fs.writeFileSync(file("review.pdf"), new Uint8Array(pdf.output("arraybuffer")));
}
if (!process.argv.includes("--pdf")) gallery();
if (!process.argv.includes("--html"))
  print().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
