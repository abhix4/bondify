const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const fs = require("node:fs");
const { editions, isWatercolour } = require("../../tests/load-ts.cjs")(
  "lib/weddings/collection.ts",
);
const designs = require("./designs.cjs");
const site = process.env.WEDDING_URL || "http://127.0.0.1:3144";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu", "--renderer-process-limit=2"],
  });
  const errors = [];
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 950 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto(site + "/weddings/preview/kolkata?view=invitation");
    for (const width of [1440, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 960 });
      await page.waitForTimeout(195);
      const crowns = await page.locator("[data-layer=cover] > svg").evaluateAll((nodes) =>
        nodes.map((el) => {
          const s = getComputedStyle(el),
            b = el.getBoundingClientRect();
          return {
            width: b.width,
            height: b.height,
            x: b.left,
            y: b.top,
            right: b.right,
            style: [s.top, s.left, s.right, s.translate, s.rotate, s.transform],
          };
        }),
      );
      console.log(
        "Kolkata",
        width,
        crowns.map((c) => [c.x, c.right]),
      );
      if (crowns[1].right < width - 24 || crowns[0].x > 24)
        errors.push("Kolkata art alignment " + width);
    }
    await page.goto(site + "/weddings");
    const cards = page.locator("main article");
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await cards.count(), designs.length);
    for (const width of [1440, 320, 390, 768, 1024]) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 990 });
      await page.waitForTimeout(200);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
        errors.push("gallery overflow " + width);
      if ([390, 1440].includes(width))
        await page.screenshot({
          path: __dirname + "/screens/collection-" + width + ".jpg",
          quality: 86,
        });
    }
    await page.getByRole("button", { name: "Save Rajwada" }).click();
    await page.reload();
    await page.getByRole("button", { name: "Save Rajwada", pressed: true }).waitFor();
    await page.getByRole("button", { name: "Saved designs" }).click();
    assert.equal(await cards.count(), 1);
    await page.getByRole("button", { name: "Save Rajwada" }).click();
    assert.equal(await cards.count(), 0);
    await page.getByRole("button", { name: "Browse designs" }).click();
    const filter = page.getByLabel("Filter wedding designs");
    await filter.selectOption("Watercolour");
    assert.equal(await cards.count(), editions.filter(isWatercolour).length);
    await filter.selectOption("New collection");
    assert.equal(await cards.count(), editions.length);
    await page.locator("main article img").evaluateAll((imgs) =>
      Promise.all(
        imgs.map((img) => {
          img.loading = "eager";
          return img.decode();
        }),
      ),
    );
    for (const key of editions) {
      assert.equal(await cards.locator('a[href="/weddings/create?theme=' + key + '"]').count(), 1);
      assert.equal(await cards.locator('a[href="/weddings/preview/' + key + '"]').count(), 1);
    }
    await filter.selectOption("Regional");
    assert.equal(await cards.count(), 3);
    await page.getByRole("link", { name: "Preview Kerala" }).click();
    await page.locator("[data-layer=cover]").waitFor();
    await page.getByRole("button", { name: "Mobile preview" }).click();
    const phone = page.frameLocator("iframe");
    await phone.locator("[data-theme=kerala] nav [data-jump=rsvp]").click();
    assert(await phone.locator("form").isVisible());
    await page.getByRole("button", { name: "Desktop preview" }).click();
    assert.equal(await page.locator("iframe").count(), 0);
    await page.getByRole("link", { name: "Use design" }).click();
    await page.waitForURL("**/weddings/create?theme=kerala");
    await page.locator("[data-layer=cover][data-theme=kerala]").first().waitFor();
    console.log("Gallery, regional filters, mobile preview, RSVP and selection", errors);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
