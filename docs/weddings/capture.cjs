// Use PLAYWRIGHT_PATH to point to a local Playwright installation if needed.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const fs = require("node:fs");
const sharp = require("sharp");
const keys = require("./designs.cjs");
const folder = __dirname + "/screens/";
const site = process.env.WEDDING_URL || "http://127.0.0.1:3144";
const fast = process.env.FAST;
const widths = fast ? [390, 1440] : [320, 375, 390, 430, 768, 1024, 1440];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function run() {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu", "--renderer-process-limit=2"],
  });
  const issues = [];
  try {
    const page = await browser.newPage({
      reducedMotion: "reduce",
      viewport: { width: 390, height: 844 },
    });
    let key;
    page.on("pageerror", (err) => issues.push([key, "page", err.message.slice(0, 250)]));
    page.on("console", (m) => {
      if (m.type() === "error") issues.push([key, "console", m.text().slice(-350)]);
    });
    page.on("response", (r) => {
      if (r.status() >= 400) issues.push([key, "response", r.url().slice(0, 128), r.status()]);
    });
    for (key of process.argv.length > 2 ? process.argv.slice(2) : keys) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(site + "/weddings/preview/" + key + "?view=invitation", {
        waitUntil: "load",
        timeout: 65000,
      });
      await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
      await page.waitForFunction(
        () =>
          document.querySelector("[data-layer=cover]") &&
          document.querySelector("[data-part=countdown] strong")?.textContent.trim() !== "–",
        null,
        { timeout: 15000 },
      );
      await page.evaluate(() => document.fonts.ready);
      const opening = page.locator("[data-locked=true] [data-kind] button").first();
      if (await opening.count()) {
        await page.screenshot({ path: folder + key + "-opening.jpg", quality: 87 });
        if (await page.locator("[data-arrival-view]").count()) {
          await page.setViewportSize({ width: 390, height: 580 });
          await page.evaluate(() => document.fonts.ready);
          const gate = await page.screenshot({ type: "png" });
          await sharp(gate)
            .webp({ quality: 86 })
            .toFile("public/weddings/previews/" + key + "-gate.webp");
          await page.setViewportSize({ width: 390, height: 844 });
        }
        await opening.click();
        await page.locator("[data-live=true]").waitFor();
      }
      await page.evaluate(async () => {
        await Promise.all(
          [...document.querySelectorAll("img")].map((img) => {
            img.loading = "eager";
            return img.decode().catch(() => {});
          }),
        );
        await document.fonts.ready;
      });
      for (const width of widths) {
        await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
        await sleep(90);
        await page.evaluate(() => document.fonts.ready);
        const geometry = await page.evaluate(() => {
          const frame = document.querySelector("[data-layer=cover]");
          const names = document.querySelector("[data-layer=names]");
          // The cover itself clips angled and masked artwork by design. Inspect the copy separately.
          const over = [
            ...document.querySelectorAll(
              "[data-layer]:not([data-layer=cover]),article,nav,form,section,nav button,article button",
            ),
          ]
            .filter((el) => el.scrollWidth > el.clientWidth + 3 && el.clientWidth)
            .map((el) => el.dataset.layer || el.tagName);
          // overflow-wrap can split the last letter without changing scrollWidth.
          // Check complete words in the sample headings at every target width.
          const split = [];
          for (const heading of document.querySelectorAll("h2,nav button,[data-clock] span")) {
            for (const node of heading.childNodes) {
              if (node.nodeType !== Node.TEXT_NODE) continue;
              for (const word of node.textContent.matchAll(/[\p{L}\p{M}]+/gu)) {
                const range = document.createRange();
                range.setStart(node, word.index);
                range.setEnd(node, word.index + word[0].length);
                if (range.getClientRects().length > 1) split.push(word[0]);
              }
            }
          }
          return {
            split,
            overflow: document.documentElement.scrollWidth > innerWidth,
            over,
            cover: frame.clientHeight,
            name: names.getBoundingClientRect().width,
            clipped:
              names.getBoundingClientRect().bottom > frame.getBoundingClientRect().bottom + 1,
          };
        });
        if (geometry.overflow || geometry.clipped || geometry.over.length || geometry.split.length)
          issues.push([key, width, geometry]);
        const fullPage = width === 390 || width === 1440;
        const path = folder + key + "-" + width + ".jpg";
        await page.screenshot({ path, quality: fullPage ? 83 : 72, fullPage });
      }
      console.log(key, "done", issues.filter((i) => i[0] === key).length);
    }
  } finally {
    await browser.close();
    fs.writeFileSync(__dirname + "/layout-checks.json", JSON.stringify(issues, null, 2));
    console.log(JSON.stringify(issues).slice(0, 1200));
    if (issues.length) process.exitCode = 1;
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
