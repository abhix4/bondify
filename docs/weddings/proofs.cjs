// Capture the actual cover in its entirety, without the sticky nav or scroll cue.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const sharp = require("sharp");
const base = process.env.WEDDING_URL || "http://127.0.0.1:3144";
const keys = process.argv.length > 2 ? process.argv.slice(2) : require("./designs.cjs");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu", "--renderer-process-limit=2"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 720 },
      deviceScaleFactor: 1.5,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(18000);
    page.on("pageerror", (err) => console.error(err.message.slice(0, 140)));
    for (const key of keys) {
      const res = await page.goto(base + "/weddings/preview/" + key + "?view=invitation");
      if (!res.ok()) throw Error("Loading " + key + " returned " + res.status());
      await page.addStyleTag({
        content:
          "nextjs-portal, [data-layer=cover] button{display:none!important} [data-locked] nav{position:static!important}",
      });
      await page.waitForFunction(
        () =>
          document.querySelector("[data-part=countdown] strong")?.textContent.trim() !== "–" &&
          document.querySelector("[data-layer=cover]"),
      );
      const button = page.locator("[data-locked=true] [data-kind] button");
      if (await button.count()) {
        if (process.env.OPENINGS)
          await page.screenshot({ path: "/tmp/atelier/" + key + "-before.jpg", quality: 82 });
        await button.first().click();
      }
      await page.locator("[data-live=true]").waitFor();
      const frame = page.locator("[data-layer=cover]");
      await frame.evaluate(async (el) => {
        if (el.closest("[data-locked]")?.querySelector("nav button[aria-controls]")) {
          el.closest("[data-locked]").querySelector("nav").remove();
          el.querySelector("button")?.remove();
        }
        await Promise.all([
          document.fonts.ready,
          ...[...el.querySelectorAll("img")].map((n) => n.decode()),
        ]);
      });
      const image = await frame.screenshot({ animations: "disabled" });
      const info = await sharp(image)
        .webp({ quality: 88 })
        .toFile("public/weddings/previews/" + key + ".webp");
      console.log(key, info.height);
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
