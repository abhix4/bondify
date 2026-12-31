// Exercise real gallery proofs, tab-local previews and the fresh-draft handoff.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const assert = require("node:assert/strict");
const designs = require("./designs.cjs");
const site = process.env.WEDDING_URL || "http://127.0.0.1:3144";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu", "--renderer-process-limit=2"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 320, height: 780 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(-500));
    });
    page.on("pageerror", (e) => errors.push(e.message.slice(-500)));
    page.on("request", (r) => {
      if (/Amol|Vidushi|2030-12-11/.test(r.url())) errors.push("Personal info in URL");
    });
    page.setDefaultTimeout(10000);
    const view = async (width) => {
      await page.setViewportSize({ width, height: width > 700 ? 980 : 844 });
      await page.waitForTimeout(130);
    };
    const button = (name) => page.getByRole("button", { name, exact: true });
    const link = (name) => page.getByRole("link", { name, exact: true });
    const fits = () =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          (!document.querySelector("header") ||
            document.querySelector("header").scrollWidth <= innerWidth),
      );
    await page.goto(site + "/weddings");
    await button("Try your names").click();
    const dialog = page.locator("dialog[open]");
    assert(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth));
    for (const [name, value] of Object.entries({
      first: "Vidushi",
      second: "Amol",
      city: "Lucknow",
      time: "2030-12-11T19:00",
    }))
      await dialog.locator("[name=" + name + "]").fill(value);
    await button("Preview with your names").click();
    // An offscreen card mounts its live proof only when it approaches the viewport.
    await button("Play Rajwada preview").scrollIntoViewIfNeeded();
    await page.locator("[data-proof=rajwada] [data-edit=first]").waitFor();
    await button("Play Rajwada preview").click();
    await page.locator("[data-proof=rajwada] [data-kind]").waitFor();
    await page.locator("[data-proof=rajwada] [data-live=true]").waitFor();
    await view(1440);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);
    await page.screenshot({ path: __dirname + "/screens/personalised-1440.jpg", quality: 86 });
    const cards = page.locator("main article");
    assert.equal(await cards.count(), designs.length);
    for (let i = 0; i < designs.length; i++) {
      const card = cards.nth(i);
      await card.scrollIntoViewIfNeeded();
      const proof = card.locator("[data-proof]");
      await proof.locator("[data-edit=first]").waitFor({ state: "attached" });
      await page.waitForTimeout(70);
      assert.equal(
        (await proof.locator("[data-edit=first]").first().textContent()).trim(),
        "Vidushi",
      );
      assert.equal(
        (await proof.locator("[data-edit=second]").first().textContent()).trim(),
        "Amol",
      );
      assert(
        await proof.evaluate((el) => {
          const { height, width } = el.getBoundingClientRect();
          return (
            height <= el.parentNode.clientHeight + 1 &&
            width <= el.parentNode.clientWidth + 1 &&
            height > 100
          );
        }),
        "Print size " + i,
      );
    }
    console.log(designs.length, "personalised gallery covers fit");
    await link("Preview Rajwada").click();
    await page.locator("[data-kind] button").click();
    await page.locator("[data-live=true]").waitFor();
    assert.equal(await page.locator("[data-edit=first]").first().textContent(), "Vidushi");
    await button("Replay invitation").click();
    await page.locator("[data-kind]").waitFor();
    for (const w of [320, 375, 390, 430, 768, 1024, 1440]) {
      await view(w);
      assert(await fits(), "Preview toolbar " + w);
    }
    await link("Next design").click();
    await page.waitForURL("**/preview/editorial");
    await page.locator("[data-theme=editorial] [data-edit=first]").first().waitFor();
    await page.keyboard.press("ArrowLeft");
    await page.waitForURL("**/preview/rajwada");
    await button("Mobile preview").click();
    const phone = page.frameLocator("iframe");
    await phone.locator("[data-kind] button").click();
    await phone.locator("[data-live=true]").waitFor();
    assert.equal(await phone.locator("[data-edit=first]").first().textContent(), "Vidushi");
    await phone.locator("[data-jump=rsvp]").click();
    await phone.locator('form button[aria-label^="+1"]').click();
    assert.equal(await phone.locator("[name=guests]").inputValue(), "2");
    await button("Desktop preview").click();
    await link("Use design").click();
    await page.waitForURL("**/create?theme=rajwada&personal=1");
    const draft = page.locator("[data-layer=cover]").first();
    await draft.waitFor();
    for (const value of ["Vidushi", "Amol", "Lucknow", "2030"])
      assert((await draft.textContent()).includes(value), value);
    assert.equal(await page.locator("[data-part=gallery]").count(), 0);
    await page.goto(site + "/weddings");
    await button("Edit your details").click();
    await button("Restore sample details").click();
    await button("Try your names").waitFor();
    assert.equal(await page.locator("[data-proof]").count(), 0);
    assert.deepEqual(errors, []);
    console.log("Replay, keyboard, phone, guest count, editor transfer and reset passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
