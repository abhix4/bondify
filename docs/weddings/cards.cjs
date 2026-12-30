// Verify that each physical print can be opened, turned, downloaded and dismissed.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const dir = process.env.PRINT_OUTPUT || __dirname + "/screens/cards";
const site = process.env.WEDDING_URL || "http://127.0.0.1:3144";
fs.mkdirSync(dir, { recursive: true });
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu", "--renderer-process-limit=2"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
      hasTouch: true,
    });
    page.setDefaultTimeout(14000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(-250)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(-200));
    });
    for (const key of process.argv.length > 2 ? process.argv.slice(2) : require("./designs.cjs")) {
      console.log(key);
      await page.goto(site + "/weddings/preview/" + key + "?view=invitation");
      await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
      await page.waitForFunction(
        () => document.querySelector("[data-part=countdown] strong")?.textContent.trim() !== "–",
      );
      const gate = page.locator("[data-kind] button");
      if (await gate.count()) await gate.first().tap();
      await page.locator("[data-live=true]").waitFor();
      const extra = page.locator("[data-layer=cover] [data-collect]");
      if (key === "letter" || key === "bollywood") {
        await extra.tap();
        await page.locator("[data-keepsake] img").waitFor();
        await page.keyboard.press("Escape");
        await page.locator("[data-keepsake]").waitFor({ state: "detached" });
      }
      const optics = page.locator("[data-optics]");
      if (key === "saanjh" || key === "editorial") {
        await optics.tap();
        assert.equal(await optics.getAttribute("aria-pressed"), "true");
        if (key === "editorial")
          assert.equal(
            await optics.locator("img").evaluate((el) => getComputedStyle(el).filter),
            "none",
          );
        await page.screenshot({ path: dir + "/" + key + "-reveal.jpg", quality: 90 });
        await optics.press("Space");
        assert.equal(await optics.getAttribute("aria-pressed"), "false");
      }
      if (key === "storybook") {
        const change = page.locator("[data-layer=cover] button");
        const before = await change.textContent();
        await change.tap();
        assert.notEqual(await change.textContent(), before);
      }
      const trigger = page.locator("[data-date-actions] [data-collect]");
      await trigger.tap();
      const dial = page.locator("dialog[data-keepsake][open]");
      const image = dial.locator("img");
      await image.waitFor();
      await image.evaluate((el) => el.decode());
      const link = dial.locator("a[download]");
      const [file] = await Promise.all([page.waitForEvent("download"), link.click()]);
      const frame = sharp(await file.path());
      const { width, height } = await frame.metadata();
      assert.equal(width, 1200);
      assert.equal(height, 1800);
      await frame
        .resize(560)
        .jpeg({ quality: 88 })
        .toFile(path.join(dir, key + ".jpg"));
      if (["rajwada", "haldi", "sangeet", "shikara"].includes(key))
        await page.screenshot({ path: dir + "/" + key + "-stage.jpg", quality: 88 });
      const turn = dial.locator("button[data-turned]");
      await turn.tap();
      await dial.locator("a[target=_blank]").waitFor();
      if (key === "rajwada")
        await page.screenshot({ path: dir + "/" + key + "-back.jpg", quality: 88 });
      await page.keyboard.press("ArrowLeft");
      await link.waitFor();
      if (key === "rajwada") {
        const box = await turn.boundingBox();
        const cdp = await page.context().newCDPSession(page);
        const drag = (type, fraction) =>
          cdp.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: fraction
              ? [{ x: box.x + box.width * fraction, y: box.y + box.height * 0.43 }]
              : [],
          });
        await drag("touchStart", 0.82);
        for (let i = 0; i < 8; i++) await drag("touchMove", 0.82 - (i + 1) * 0.08);
        await drag("touchEnd");
        await cdp.detach();
        await dial.locator('button[data-turned="true"]').waitFor();
      }
      await page.keyboard.press("Escape");
      await page.locator("dialog[data-keepsake]").waitFor({ state: "detached" });
      assert(await trigger.evaluate((el) => el === document.activeElement));
    }
    assert.deepEqual(errors, []);
    console.log("Keepsakes verified");
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
