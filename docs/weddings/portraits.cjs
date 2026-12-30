// Exercise photo choice, re-indexing and persistence in an isolated editor draft.
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const origin = process.env.WEDDING_URL || "http://127.0.0.1:3144";
(async () => {
  const browser = await chromium.launch({ channel: "chrome", args: ["--disable-gpu"] });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 920 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const click = (name) => page.getByRole("button", { name, exact: true }).click();
    const open = async () => {
      await click("Preview");
      const preview = page.getByRole("dialog", { name: "Guest preview" });
      const button = preview.locator("[data-kind] button");
      assert.match(await button.innerText(), /M\s*&\s*A/i);
      await button.press("Space");
      await preview.locator("[data-live=true]").waitFor();
      return preview;
    };
    await page.goto(origin + "/weddings/create?theme=muhurtham");
    await click("Content");
    await click("Details");
    await page.getByLabel("First partner’s name").fill("Meera");
    await page.getByLabel("Second partner’s name").fill("Arjun");
    await click("Photos");
    await page
      .locator("input[type=file][multiple]")
      .setInputFiles(["public/weddings/arrival/meera.webp", "public/weddings/arrival/arjun.webp"]);
    await page.getByRole("button", { name: "Remove photograph 2" }).waitFor();
    await click("Details");
    await page.getByText("Personal message & introductions", { exact: true }).click();
    await page.getByLabel("First partner’s portrait").selectOption("0");
    await page.getByLabel("Second partner’s portrait").selectOption("1");
    const first = await open();
    const images = first.locator("[data-intro] img");
    assert.equal(await images.count(), 2);
    const secondSrc = await images.nth(1).getAttribute("src");
    assert.notEqual(secondSrc, await images.first().getAttribute("src"));
    await click("Edit");
    await click("Photos");
    await click("Remove photograph 1");
    await page
      .getByText("Saved on this device", { exact: true })
      .first()
      .waitFor({ state: "attached" });
    await page.reload();
    const reloaded = await open();
    assert.equal(await reloaded.locator("[data-intro=first]").count(), 0);
    assert.equal(await reloaded.locator("[data-intro=second] img").getAttribute("src"), secondSrc);
    assert.deepEqual(errors, []);
    console.log("Portrait upload, selection, Space, removal, reload and second portrait verified");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
