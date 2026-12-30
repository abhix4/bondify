// Requires playwright, Chrome and axe-core in the test environment.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const axe = require("axe-core");
const fs = require("node:fs");
const site = process.env.WEDDING_URL || "http://127.0.0.1:3144";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu", "--renderer-process-limit=2"],
  });
  const report = { version: axe.version, date: new Date().toISOString(), checks: [] };
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    async function audit(key, view) {
      const result = await page.evaluate(async () => {
        const { violations, incomplete, passes } = await window.axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        });
        return {
          passes: passes.length,
          manual: incomplete.map((r) => r.id),
          violations: violations.map((r) => ({
            rule: r.id,
            impact: r.impact,
            nodes: r.nodes.map((n) => ({ target: n.target.join(" "), problem: n.failureSummary })),
          })),
        };
      });
      report.checks.push({ key, view, ...result });
      console.log(
        key,
        view,
        result.violations.map((v) => v.rule + " " + v.nodes.length),
      );
      if (result.violations.length) process.exitCode = 1;
    }
    for (const key of require("./designs.cjs")) {
      await page.goto(site + "/weddings/preview/" + key + "?view=invitation");
      await page.addScriptTag({ content: axe.source });
      await page.evaluate(() => document.fonts.ready);
      const button = page.locator("[data-kind] button");
      if (await button.count()) {
        await audit(key, "opening");
        await button.click();
        await page.locator("[data-live=true]").waitFor();
      }
      await audit(key, "invitation");
      if (["rajwada", "kolkata", "noor", "saanjh"].includes(key)) {
        await page.locator("[data-date-actions] [data-collect]").click();
        const print = page.locator("[data-keepsake] [data-turned]");
        await print.waitFor();
        await audit(key, "card");
        await print.click();
        await audit(key, "details");
      }
    }
  } finally {
    await browser.close();
    fs.writeFileSync(__dirname + "/accessibility.json", JSON.stringify(report, null, 2) + "\n");
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
