// Contact sheets of the actual rendered designs. Crop only the desktop screenshots to the first viewport.
const sharp = require("sharp");
const path = require("node:path");
const fs = require("node:fs");
const keys = require("./designs.cjs");
const order = [
  "phulkari",
  "chandni",
  "palmgrove",
  "rajwada",
  "editorial",
  "haldi",
  "sangeet",
  "mehfil",
  "goa",
  "muhurtham",
  "gulmohar",
  "letter",
  "mayil",
  "saanjh",
  "mandap",
  "kolkata",
  "filmy",
  "shikara",
  "kerala",
  "jaipur",
  "noor",
  "lotus",
  "shubh",
  "bollywood",
  "himalayan",
  "storybook",
  "gulab",
  "baraat",
  "pichwai",
  "pheras",
  "udaipur",
  "genda",
  "romance",
];
const screens = path.join(__dirname, "screens");
const names = {
  phulkari: "Phulkari",
  chandni: "Chandni",
  palmgrove: "Palm Grove",
  rajwada: "Rajwada",
  editorial: "The Wedding Editorial",
  haldi: "Haldi & Marigold",
  sangeet: "Blue Sangeet",
  mehfil: "Mehfil",
  goa: "Goa Calling",
  muhurtham: "Muhurtham",
  gulmohar: "Gulmohar",
  letter: "The Love Letter",
  mayil: "Mayil",
  saanjh: "Saanjh",
  mandap: "Modern Mandap",
  kolkata: "Kolkata",
  filmy: "Filmy Shaadi",
  shikara: "Kashmir Letters",
  kerala: "Kerala",
  jaipur: "Jaipur Nights",
  noor: "Noor",
  lotus: "Pichwai",
  shubh: "Shubh Vivah",
  bollywood: "The Bollywood Premiere",
  himalayan: "The Himalayan Wedding",
  storybook: "Our Story",
  gulab: "Gulab Mahal",
  baraat: "Shaadi Express",
  pichwai: "Pichwai Garden",
  pheras: "Saat Phere",
  udaipur: "Royal Udaipur",
  genda: "Genda",
  romance: "Modern Romance",
};
sharp.cache(false);
sharp.concurrency(1);
const bg = "#f3f0e8";
async function sheet(file, list, width, height, cols, src, crop = false) {
  const tiles = [];
  for (const [i, key] of list.entries()) {
    const left = 32 + (width + 24) * (i % cols),
      top = 31 + (height + 60) * Math.floor(i / cols);
    const plate = sharp(src(key));
    if (crop) plate.extract({ left: 0, top: 0, width: 1440, height: 960 });
    tiles.push({
      left,
      top,
      input: await plate.resize({ width, height, fit: "contain", background: bg }).png().toBuffer(),
    });
    const title = names[key].replaceAll("&", "&amp;");
    const label =
      '<svg width="' +
      width +
      '" height="36" xmlns="http://www.w3.org/2000/svg"><text x="50%" y="25" font-family="DejaVu Serif" font-size="17" fill="#193b32" text-anchor="middle">' +
      title +
      "</text></svg>";
    tiles.push({ left, top: top + height, input: Buffer.from(label) });
  }
  await sharp({
    create: {
      width: cols * (width + 24) + 40,
      height: Math.ceil(list.length / cols) * (height + 60) + 24,
      channels: 3,
      background: bg,
    },
  })
    .composite(tiles)
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(path.join(__dirname, file + ".jpg"));
}
(async () => {
  if (order.length !== keys.length || keys.some((key) => !order.includes(key)))
    throw Error("Update the contact sheet order");
  await sheet("phones", order, 270, 443, 6, (key) => "public/weddings/previews/" + key + ".webp");
  if (process.argv.includes("--covers")) return;
  const print = (key) => path.join(screens, "cards", key + ".jpg");
  if (order.every((key) => fs.existsSync(print(key))))
    await sheet("keepsakes", order, 264, 396, 6, print);
  await sheet("desktops", order, 465, 310, 5, (key) => path.join(screens, key + "-1440.jpg"), true);
  const opening = (key) => path.join(screens, key + "-opening.jpg");
  await sheet(
    "openings",
    order.filter((key) => fs.existsSync(opening(key))),
    234,
    506,
    6,
    opening,
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
