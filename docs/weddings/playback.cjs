const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const editions = require("./designs.cjs");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu", "--renderer-process-limit=2"],
  });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(-250));
  });
  page.on("pageerror", (err) => errors.push(err.message));
  page.setDefaultTimeout(5000);
  try {
    for (const key of editions.filter((theme) => !["editorial", "bollywood"].includes(theme))) {
      await page.goto(
        (process.env.WEDDING_URL || "http://127.0.0.1:3144") +
          "/weddings/preview/" +
          key +
          "?view=invitation",
      );
      const opener = page.locator("[data-kind] button");
      if (await opener.count()) await opener.tap();
      await page.locator("nav [data-jump=gallery]").tap();
      const album = page.locator("[data-part=gallery]");
      const front = album.locator('button[data-enlarge="1"]');
      await front.scrollIntoViewIfNeeded();
      const b = await front.boundingBox();
      const session = await page.context().newCDPSession(page);
      const y = b.y + b.height / 2,
        x = b.x + b.width * 0.8;
      const send = (type, p) =>
        session.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p, y }] : [] });
      await send("touchStart", x);
      for (let i = 1; i <= 8; i++) {
        await send("touchMove", x - i * 14);
        await page.waitForTimeout(15);
      }
      await send("touchEnd");
      await session.detach();
      await album.locator('[data-enlarge="2"]').waitFor({ state: "visible" });
      assert.equal(await album.locator("dialog[open]").count(), 0);
      console.log("Swipe", key, "OK");
    }
    await page.setViewportSize({ width: 1350, height: 920 });
    await page.goto(pathToFileURL(process.cwd() + "/docs/weddings/review.html").href);
    await page.waitForFunction(() => document.querySelector("video")?.readyState > 0);
    await page.screenshot({ path: __dirname + "/screens/review.jpg" });
    for (const key of editions) {
      await page.locator("select").selectOption(key);
      await page.waitForFunction(() => document.querySelector("video")?.readyState > 0);
      const length = await page.locator("video").evaluate(async (v) => {
        v.muted = true;
        await v.play();
        v.pause();
        return v.duration;
      });
      assert(length > 8 && length < 26);
      console.log(key, "movie OK", length);
    }
    for (const type of ["390", "1440", "draft", "card"]) {
      await page.locator('button[data-view="' + type + '"]').click();
      await page.locator("section img").evaluate((img) => img.decode());
    }
    console.log("Errors", errors);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.log(e);
  process.exitCode = 1;
});
