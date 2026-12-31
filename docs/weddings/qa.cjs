// From the repository root with the production server running on port 3144.
// NODE_PATH can point to a standalone Playwright installation.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const load = require("../../tests/load-ts.cjs");
const layout = load("lib/weddings/layout.ts");
const details = load("lib/weddings/details.ts");
const collection = load("lib/weddings/collection.ts");
const model = load("lib/weddings/model.ts", {
  "./layout": layout,
  "./details": details,
  "./collection": collection,
});
const origin = process.env.WEDDING_URL || "http://127.0.0.1:3144";
const previewKeys = model.themeList;
const themes = process.argv.length > 2 ? process.argv.slice(2) : previewKeys;
const scripts = [
  ["hi", "अनन्या श्रीवास्तव"],
  ["bn", "সায়ন্তনী মুখোপাধ্যায়"],
  ["ta", "மீனாட்சி சுப்பிரமணியன்"],
  ["te", "శ్రీవిద్య వెంకటేశ్వర్లు"],
  ["ml", "ലക്ഷ്മി ബാലകൃഷ്ണൻ"],
  ["gu", "પ્રિયંકા જિગ્નેશ દેસાઈ"],
  ["pa", "ਗੁਰਪ੍ਰੀਤ ਕੌਰ ਸੰਧੂ"],
  ["ur", "فاطمہ نور فریدی"],
  ["mr", "शर्वरी भास्कर देशमुख"],
];
const report = { date: new Date().toISOString(), results: [] };
let page;
const app = "[data-locked]";
const record = (output) => {
  fs.writeFileSync(path.join(__dirname, "qa.json"), JSON.stringify(output, null, 2) + "\n");
};
const at = (sub) => page.locator(app + " " + sub);
const waitPaint = () =>
  page.evaluate(
    () =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
async function go(route) {
  const response = await page.goto(origin + "/weddings/" + route, { waitUntil: "load" });
  assert.equal(response.status(), 200, route);
}
async function openGesture(result) {
  const opener = at("[data-kind] button");
  const transforms = () =>
    at("[data-kind]").evaluate((el) =>
      [...el.querySelectorAll("[style]")].map((n) => n.style.transform).join("|"),
    );
  const before = await transforms();
  const box = await opener.boundingBox();
  const x = box.x + 24,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + box.width * 0.21, y, { steps: 4 });
  await waitPaint();
  const changed = before !== (await transforms());
  await page.mouse.up();
  assert(changed, "Missing partial drag response");
  await waitPaint();
  assert.equal(
    await page.locator(app).getAttribute("data-locked"),
    "true",
    "Short drag should cancel",
  );
  await opener.press("Enter");
  await page.locator(app + '[data-locked="false"]').waitFor();
  result.opening = "Partial drag, cancel and Enter";
}
async function jump(id) {
  const link = at('[data-jump="' + id + '"]');
  if (!(await link.isVisible())) await at("nav button[aria-controls]").click();
  await link.click();
  assert.equal(await page.evaluate(() => document.activeElement.dataset.part), id, "Section focus");
}
async function sample(key, result) {
  const sample = model.example(key);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await go("preview/" + key + "?view=invitation");
  await page.waitForFunction(
    () =>
      document.querySelector('[data-design=collection] [style*="--travel"]') ||
      (document.querySelector("[data-kind] button") &&
        document.querySelector("[data-part=countdown] strong")?.textContent.trim() !== "–"),
    null,
    { timeout: 15000 },
  );
  if (collection.collection[key]?.gesture !== "scroll") await openGesture(result);
  await page.evaluate(() => window.scrollTo(0, 225));
  await page.waitForFunction(
    () =>
      parseFloat(
        getComputedStyle(document.querySelector("[data-layer=cover]")).getPropertyValue("--travel"),
      ) > 0.05,
  );
  await waitPaint();
  const effects = await page.evaluate(() => ({
    animation: [...new Set(window.coverAnimations)],
    distance: Number(
      getComputedStyle(document.querySelector("[data-layer=cover]")).getPropertyValue("--travel"),
    ).toFixed(2),
    transforms: [...document.querySelectorAll("[data-layer=cover] *")].filter(
      (el) => el.style.length === 0 && getComputedStyle(el).transform !== "none",
    ).length,
  }));
  result.motion = effects;
  assert(
    effects.animation.length || result.opening || effects.transforms,
    "No hero animation found",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (key === "shikara" || key === "noor") {
    const exposure = at("[data-layer=cover] button[data-optics]");
    await exposure.press("Enter");
    assert.equal(await exposure.getAttribute("aria-pressed"), "true");
    await exposure.press("Enter");
    assert.equal(await exposure.getAttribute("aria-pressed"), "false");
    result.coverSwitch = true;
  }
  const calendar = at("[data-part=countdown] a[download]");
  if (await calendar.count()) {
    const [file] = await Promise.all([page.waitForEvent("download"), calendar.click()]);
    const text = fs.readFileSync(await file.path(), "utf8");
    assert(text.includes("SUMMARY:" + sample.ceremony.name));
    result.countdownCalendar = true;
  }
  await jump("story");
  const story = at("[data-part=story] [data-framing]");
  result.framing = await story.getAttribute("data-framing");
  const turns = story.locator("button");
  if (await turns.count()) {
    const front = story.locator('[data-slot="front"] img');
    const start = await front.getAttribute("src");
    await turns.last().click();
    assert.notEqual(await front.getAttribute("src"), start);
    await turns.last().press("ArrowLeft");
    assert.equal(await front.getAttribute("src"), start);
    result.storyNavigation = true;
  }
  await jump("events");
  const events = at("[data-part=events] article");
  assert.equal(await events.count(), sample.events.length + 1);
  const event = events.filter({ hasText: sample.ceremony.name }).first();
  if (collection.isWatercolour(key)) {
    assert.equal(await event.locator("button").getAttribute("aria-expanded"), "true");
    await event.locator("button").click();
    assert.equal(await event.locator("button").getAttribute("aria-expanded"), "false");
  }
  await event.locator("button").click();
  assert.equal(await event.locator("button").getAttribute("aria-expanded"), "true");
  if (!collection.isEdition(key)) {
    const print = at("[data-part=events] header time");
    assert.equal(await print.getAttribute("datetime"), sample.ceremony.time + ":00+05:30");
    result.programme = true;
  }
  const maps = new URL(await event.locator("a[target=_blank]").getAttribute("href"));
  assert.equal(maps.searchParams.get("query"), sample.ceremony.venue);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    event.locator("a[download]").click(),
  ]);
  const ics = fs.readFileSync(await download.path(), "utf8");
  assert(ics.includes("SUMMARY:" + sample.ceremony.name));
  assert(
    ics.includes(
      "DTSTART:" +
        model.instant(sample.ceremony.time).toISOString().replace(/[-:]/g, "").slice(0, 15) +
        "Z",
    ),
  );
  await at("[data-part=events] button[aria-pressed]").nth(1).click();
  const firstDay = sample.events[0].time.slice(0, 10);
  const count = [...sample.events, sample.ceremony].filter((e) =>
    e.time.startsWith(firstDay),
  ).length;
  await page.waitForFunction(
    (count) => document.querySelectorAll("[data-part=events] article").length === count,
    count,
  );
  assert((await events.first().textContent()).includes(sample.events[0].name));
  if (!collection.isEdition(key)) {
    const print = at("[data-part=events] header time");
    assert.equal(await print.getAttribute("datetime"), sample.events[0].time + ":00+05:30");
  }
  result.events = true;
  await jump("gallery");
  const gallery = at("[data-part=gallery]");
  if (key !== "editorial" && key !== "bollywood")
    await gallery.locator("button[data-photo-action=next]").first().click();
  const photo = gallery.locator('button[data-enlarge="2"]');
  await photo.click();
  const modal = gallery.locator("dialog[open]");
  await modal.waitFor();
  await page.keyboard.press("ArrowRight");
  await modal.locator("img").evaluate((image) => image.decode());
  assert.equal(await modal.locator("img").getAttribute("src"), sample.photos[2]);
  await modal.locator("button[data-photo-action=previous]").click();
  assert.equal(await modal.locator("img").getAttribute("src"), sample.photos[1]);
  await page.keyboard.press("Escape");
  await modal.waitFor({ state: "detached" });
  assert(await photo.evaluate((el) => el === document.activeElement), "Restore album focus");
  result.album = true;
  await jump("rsvp");
  const form = at("form");
  assert.equal(await form.evaluate((f) => f.checkValidity()), false);
  await form.locator("[name=name]").fill("Wedding QA");
  await form.locator("[name=guests]").fill("2");
  await form.locator("textarea").fill("We will take the bus.");
  assert.equal(await form.evaluate((f) => f.checkValidity()), true);
  await form.locator("[name=attendance]").last().check();
  assert.equal(await form.locator("[name=guests]").count(), 0);
  assert(await form.locator("button").last().isDisabled());
  result.rsvp = true;
  result.navigation = true;
  if (model.isArrival(key)) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await at("footer button").last().click();
    const entry = at("[data-kind] button");
    await entry.waitFor();
    await entry.tap();
    await page.waitForTimeout(290);
    assert.equal(await page.locator(app).getAttribute("data-locked"), "true");
    await entry.tap();
    await page.locator(app + '[data-locked="false"]').waitFor({ timeout: 950 });
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    result.replayAndSkip = true;
    if (key === "muhurtham") {
      await at("[data-layer=cover] button").click();
      await at("[data-intro=first][data-seen=true]").waitFor();
      await at("[data-intro=second]").scrollIntoViewIfNeeded();
      await at("[data-intro=second][data-seen=true]").waitFor();
      assert.deepEqual(
        await at("[data-intro] img").evaluateAll((imgs) =>
          imgs.map((img) => img.getAttribute("src")),
        ),
        sample.photos.slice(0, 2),
      );
      result.introductions = true;
    }
  }
}
async function fixture(key, extra, result) {
  const [language, first] = scripts[previewKeys.indexOf(key) % scripts.length];
  const sample = model.example(key);
  const invitation = model.invitationSchema.parse({
    ...model.emptyInvitation(key),
    first,
    language,
    second: "Siddhartha Krishnamurthy Banerjee",
    ceremony: sample.ceremony,
    events: sample.events,
    greeting: "",
    closing: "",
    ...(extra
      ? {
          music: "dawn",
          cover:
            "data:image/webp;base64," + fs.readFileSync("public/weddings/hands.webp", "base64"),
          city: "Thiruvananthapuram, Kerala",
          greeting:
            "With joy and the blessings of our families, we invite you to celebrate with us.",
          firstIntro: "An architect.",
          secondIntro: "A teacher.",
          message: "Welcome to our home.",
          grandparents: "Amma and Dada",
          travel: "Meet at the jetty.",
          stay: "Rooms at the grand hotel.",
          hashtag: "RainOrShine",
          contact: "qa@example.com",
          milestones: [{ when: "2021", text: "Our first trek." }],
          rsvpQuestion: "Will you take the bus?",
          rsvpLimit: 3,
          rsvpEvents: true,
          envelope: false,
        }
      : { order: ["story", "gallery", "family", "events", "rsvp"] }),
  });
  const id = randomUUID();
  await page.evaluate(
    (draft) =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open("bondify-weddings", 1);
        open.onupgradeneeded = () => open.result.createObjectStore("drafts", { keyPath: "id" });
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction("drafts", "readwrite");
          tx.objectStore("drafts").put(draft);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onabort = () => reject(tx.error);
        };
        open.onerror = () => reject(open.error);
      }),
    { id, revision: null, slug: "", invitation },
  );
  await go("create?id=" + id);
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  const preview = page.getByRole("dialog", { name: "Guest preview" });
  const scope = preview.locator(app);
  await scope.waitFor();
  if (!extra && collection.collection[key]?.gesture !== "scroll") {
    await scope.locator("[data-kind] button").tap();
    await scope.locator("[data-kind]").waitFor({ state: "detached" });
  }
  assert.equal(await scope.getAttribute("data-locked"), "false");
  await page.evaluate(() => document.fonts.ready);
  const audit = await scope.evaluate((root, first) => {
    const cover = root.querySelector("[data-layer=cover]");
    const bounds = cover.getBoundingClientRect();
    const names = [...cover.querySelectorAll("[data-edit=first],[data-edit=second]")];
    const edges = names.map((n) => {
      const range = document.createRange();
      range.selectNodeContents(n);
      const box = range.getBoundingClientRect();
      return Math.ceil(
        Math.max(
          0,
          bounds.left - box.left,
          box.right - bounds.right,
          bounds.top - box.top,
          box.bottom - bounds.bottom,
        ),
      );
    });
    const fonts = document.fonts.check('20px "Wedding Scripts"', first);
    return {
      lang: root.lang,
      dir: root.dir,
      fonts,
      edges,
      names: names.map((el) => el.textContent),
      overflow: root.scrollWidth - root.clientWidth,
      effects: cover.getAnimations({ subtree: true }).filter((a) => a.playState === "running")
        .length,
    };
  }, first);
  assert.equal(audit.lang, language);
  assert.equal(audit.dir, language === "ur" ? "rtl" : "ltr");
  assert.deepEqual(audit.names, [first, invitation.second]);
  assert.equal(audit.effects, 0);
  assert(audit.fonts, "Script font did not finish loading");
  if (audit.overflow > 2 || Math.max(...audit.edges) > 2)
    result.layout.push({ language, extra, overflow: audit.overflow, clippedBy: audit.edges });
  assert.equal(await scope.locator("[data-part=gallery],[data-jump=gallery]").count(), 0);
  assert.equal(await scope.locator("[data-layer=portrait]").count(), extra ? 1 : 0);
  if (extra) {
    const portrait = scope.locator("[data-layer=portrait]");
    await portrait.evaluate((el) => el.decode());
    const fits = await scope.locator("[data-layer=cover]").evaluate((el) => {
      const frame = el.getBoundingClientRect();
      return ["portrait", "date", "city", "greeting"].every((layer) => {
        const b = el.querySelector('[data-layer="' + layer + '"]').getBoundingClientRect();
        return (
          b.width > 0 &&
          b.height > 0 &&
          b.left >= frame.left - 2 &&
          b.right <= frame.right + 2 &&
          b.top >= frame.top - 2 &&
          b.bottom <= frame.bottom + 2
        );
      });
    });
    assert(fits, "A portrait, city, date or greeting fell outside the cover");
    result.portrait = true;
    if (process.env.TEST_DRAFT_CARDS) {
      const trigger = scope.locator("[data-date-actions] [data-collect]");
      await trigger.tap();
      const print = scope.locator("[data-keepsake]");
      const image = print.locator("img");
      await image.waitFor();
      await image.evaluate((el) => el.decode());
      assert((await image.getAttribute("alt")).includes(first));
      const fits = () =>
        print.evaluate((el) => {
          const rect = el.querySelector("[data-turned]").getBoundingClientRect();
          const actions = el.querySelector("a").getBoundingClientRect();
          return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.right <= innerWidth &&
            actions.bottom <= innerHeight &&
            actions.left >= 0 &&
            actions.right <= innerWidth
          );
        });
      assert(await fits(), "Print overflows the screen");
      await print.locator("[data-turned]").tap();
      await print.locator("a[target=_blank]").waitFor();
      assert(await fits(), "Reverse overflows the screen");
      await print.locator("button").first().click();
      await print.waitFor({ state: "detached" });
      assert(await preview.isVisible(), "Closing the card also closed the preview");
      await scope
        .locator("[data-layer=cover]")
        .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    }
    if (process.env.CAPTURE_DRAFTS)
      await page.screenshot({
        path: path.join(__dirname, "screens", key + "-draft.jpg"),
        quality: 85,
      });
  }
  if (!extra) {
    assert.equal(
      await scope
        .locator(
          "[data-part=story],[data-part=family],[data-jump=story],[data-part=guide],[data-part=welcome],audio,[data-layer=greeting],[data-layer=closing]",
        )
        .count(),
      0,
    );
    result.minimal = true;
    result.reduced = true;
    result.language = language;
  } else {
    assert.equal(await scope.locator("[data-guide]").count(), 3);
    assert.equal(await scope.locator("[data-part=welcome] dd").count(), 2);
    assert.equal(await scope.locator("[data-milestones] li").count(), 1);
    assert.equal(await scope.locator("[data-grandparents]").count(), 1);
    assert.equal(await scope.locator('a[href="mailto:qa@example.com"]').count(), 1);
    assert((await scope.locator("footer").textContent()).includes("#RainOrShine"));
    assert(await scope.locator("audio").evaluate((el) => el.paused && !el.autoplay));
    if (key === collection.editions[0]) {
      await scope.locator("nav [aria-pressed=false][title]").click();
      await scope.locator("nav [aria-pressed=true][title]").click();
      await scope.locator("nav [aria-pressed=false][title]").waitFor();
      result.musicToggle = true;
    }
    const form = scope.locator("form");
    assert((await form.textContent()).includes(invitation.rsvpQuestion));
    assert.equal(await form.locator("[name=occasions]").count(), invitation.events.length + 1);
    await form.locator("[name=occasions]").first().check();
    await form.locator("[name=guests]").fill("4");
    assert.equal(await form.locator("[name=guests]").evaluate((el) => el.checkValidity()), false);
    result.optional = true;
  }
}
async function run() {
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || "chrome",
    args: ["--disable-gpu", "--renderer-process-limit=2"],
  });
  try {
    report.browser = browser.version();
    page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      acceptDownloads: true,
    });
    page.setDefaultTimeout(12000);
    page.setDefaultNavigationTimeout(30000);
    await page.addInitScript(() => {
      window.coverAnimations = [];
      document.addEventListener("animationstart", (e) => {
        if (e.target.closest("[data-layer=cover]"))
          window.coverAnimations.push(e.animationName.split("__").at(-1));
      });
    });
    let current;
    page.on("pageerror", (e) => current.errors.push(e.message.slice(0, 280)));
    page.on("console", (m) => {
      if (m.type() === "error") current.errors.push(m.text().slice(0, 280));
    });
    page.on("response", (r) => {
      if (r.status() >= 400) current.errors.push([r.status(), r.url().slice(0, 160)]);
    });
    for (const key of themes) {
      current = { key, errors: [], layout: [] };
      report.results.push(current);
      try {
        await sample(key, current);
      } catch (e) {
        current.errors.push("Sample " + e.message.slice(0, 480));
      }
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 320, height: 720 });
      for (const extra of [false, true]) {
        try {
          await fixture(key, extra, current);
        } catch (e) {
          current.errors.push((extra ? "Optional " : "Minimal ") + e.message.slice(0, 480));
        }
      }
      current.ok = !(current.errors.length || current.layout.length);
      console.log(key, current.ok ? "OK" : JSON.stringify(current));
      if (process.argv.length === 2) record(report);
    }
    if (report.results.some((r) => !r.ok)) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
