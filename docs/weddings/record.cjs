// A real mobile Chrome walkthrough. Keep wall clock timing even while a scene is stationary.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const site = process.env.WEDDING_URL || "http://127.0.0.1:3144";
const folder = path.join(__dirname, "motion");
fs.mkdirSync(folder, { recursive: true });
function encode(key, frames, end) {
  if (frames.length < 50) throw Error("Incomplete recording for " + key);
  const sample = [];
  let index = 0;
  for (let t = frames[0].time; t < end; t += 1 / 30) {
    while (frames[index + 1] && frames[index + 1].time <= t) index++;
    sample.push(frames[index].image);
  }
  const output = path.join(folder, key + ".mp4");
  const result = spawnSync(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-framerate",
      "30",
      "-vcodec",
      "mjpeg",
      "-i",
      "pipe:0",
      "-c:v",
      "libx264",
      "-crf",
      "24",
      "-threads",
      "2",
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      output,
    ],
    { input: Buffer.concat(sample) },
  );
  if (result.status !== 0) throw result.error || Error(result.stderr.toString());
  console.log(
    key,
    frames.length,
    "frames",
    (sample.length / 30).toFixed(2),
    "seconds",
    fs.statSync(output).size,
    "bytes",
  );
}

async function record(browser, key) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(8000);
  const frames = [];
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const cdp = await page.context().newCDPSession(page);
  cdp.on("Page.screencastFrame", (f) => {
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    if (frames.length && f.metadata.timestamp - frames.at(-1).time < 0.024) return;
    const image = Buffer.from(f.data, "base64");
    if (image.length > 6000 || frames.length) frames.push({ time: f.metadata.timestamp, image });
  });
  try {
    await cdp.send("Page.startScreencast", {
      format: "jpeg",
      quality: 85,
      maxWidth: 390,
      maxHeight: 844,
      everyNthFrame: 1,
    });
    await page.goto(site + "/weddings/preview/" + key + "?view=invitation", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(
      () => document.querySelector("[data-part=countdown] strong")?.textContent.trim() !== "–",
    );
    const opener = page.locator("[data-kind] button");
    const arrival = await page.locator("[data-arrival-view]").count();
    // Keep loading and font swaps out of the gesture demo.
    if (arrival || (await opener.count())) {
      await page.waitForTimeout(160);
      frames.splice(0, Math.max(0, frames.length - 1));
    }
    if (arrival || key === "shubh" || key === "letter") {
      await page.waitForTimeout(1370);
      await opener.tap();
    } else if (await opener.count()) {
      await page.waitForTimeout(785);
      const b = await opener.boundingBox();
      const start = b.x + 24,
        y = b.y + b.height / 2;
      await page.mouse.move(start, y);
      await page.mouse.down();
      for (let i = 1; i <= 22; i++) {
        await page.mouse.move(start + ((b.width - 48) * 0.83 * i) / 22, y);
        await page.waitForTimeout(21);
      }
      await page.mouse.up();
    }
    await page.locator("[data-live=true]").waitFor();
    await page.waitForTimeout(arrival ? 2340 : 1470);
    if (["saanjh", "editorial", "storybook"].includes(key)) {
      await page.locator("[data-layer=cover] button").first().tap();
      await page.waitForTimeout(1600);
    }
    if (["bollywood", "letter"].includes(key)) {
      await page.locator("[data-layer=cover] [data-collect]").tap();
      const card = page.locator("dialog[data-keepsake] [data-turned]");
      await card.waitFor();
      await page.waitForTimeout(1400);
      await card.tap();
      await page.waitForTimeout(1650);
      await page.locator("dialog[data-keepsake] button").first().tap();
      await page.waitForTimeout(510);
    }
    // Follow the native page at a steady pace, pausing to open the second celebration.
    async function scroll(toEvent) {
      await page.evaluate(
        (toEvent) =>
          new Promise((resolve) => {
            const dest = toEvent
              ? document.querySelector("[data-part=events]").getBoundingClientRect().top +
                scrollY -
                76
              : document.documentElement.scrollHeight - innerHeight;
            const start = scrollY;
            // Advance an actual print once as the story or the album reaches
            // the middle of the viewport. Leave native scroll uninterrupted.
            const turns = [
              document.querySelector("[data-framing] button:last-of-type"),
              document.querySelector('[data-part=gallery] button[data-photo-action="next"]'),
            ]
              .filter(Boolean)
              .map((button) => {
                const box = button.getBoundingClientRect();
                return { button, at: box.top + start + box.height / 2 - innerHeight * 0.58 };
              })
              .filter((turn) => turn.at >= start && turn.at < dest)
              .sort((a, b) => a.at - b.at);
            let begin;
            const frame = (now) => {
              begin ??= now;
              const t = Math.min(1, (now - begin) / Math.max(750, (dest - start) * 2.6));
              const u = t < 0.1 ? 5 * t * t : t > 0.9 ? 0.9 - 5 * (1 - t) ** 2 : t - 0.05;
              const top = start + ((dest - start) * u) / 0.9;
              scrollTo({ top, behavior: "instant" });
              if (turns.length && top >= turns[0].at) turns.shift().button.click();
              if (t < 1) requestAnimationFrame(frame);
              else resolve();
            };
            requestAnimationFrame(frame);
          }),
        toEvent,
      );
    }
    await scroll(true);
    await page.waitForTimeout(250);
    await page.locator("[data-part=events] article button").nth(1).tap();
    await page.waitForTimeout(820);
    await scroll(false);
    await page.locator("footer button").first().tap();
    await page.waitForTimeout(1500);
    const end = Date.now() / 1000;
    await cdp.send("Page.stopScreencast");
    if (errors.length) throw Error(errors.join(" "));
    encode(key, frames, end);
  } finally {
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-gpu", "--renderer-process-limit=3"],
  });
  try {
    const keys = process.argv.length > 2 ? process.argv.slice(2) : [...require("./designs.cjs")];
    const retry = [];
    async function worker() {
      while (keys.length) {
        const key = keys.shift();
        try {
          await record(browser, key);
        } catch (error) {
          console.error("Retrying", key, error.message.slice(0, 100));
          retry.push(key);
        }
      }
    }
    await Promise.all(Array.from({ length: Number(process.env.WORKERS || 1) }, worker));
    for (const key of retry) await record(browser, key);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
