// Run from the repository root against a local production build.
// NODE_PATH=/path/to/node_modules node docs/weddings/performance.cjs
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const load = require("../../tests/load-ts.cjs");
const { themes } = load("lib/weddings/model.ts", {
  "./layout": load("lib/weddings/layout.ts"),
  "./details": load("lib/weddings/details.ts"),
  "./collection": load("lib/weddings/collection.ts"),
});

const origin = new URL(process.env.WEDDING_ORIGIN || "http://localhost:3144");
if (!["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname)) {
  throw new Error("This test is intended for a local server.");
}
const focused = process.argv.includes("--openings");
const retest = process.argv.includes("--outliers");
const reportName = retest
  ? "performance-followup"
  : focused
    ? "opening-performance"
    : "performance";
const metrics = path.join(__dirname, reportName + ".json");
const settings = {
  width: 390,
  height: 844,
  dpr: 2,
  latencyMs: 80,
  mbpsDown: 5,
  mbpsUp: 1,
  cpuSlowdown: 2,
};

// This function is serialized by Playwright and runs before the site's JS.
function instrument() {
  const stats = (window.invitationMetrics = {
    lcpMs: null,
    lcpElement: null,
    cls: 0,
    shifts: [],
    interactions: {},
    timing: [],
    longTasks: [],
  });
  const observe = (type, callback) => {
    if (!PerformanceObserver.supportedEntryTypes.includes(type)) {
      throw Error("Missing performance observer: " + type);
    }
    const observer = new PerformanceObserver((list) => list.getEntries().forEach(callback));
    observer.observe({
      type,
      buffered: true,
      ...(type === "event" ? { durationThreshold: 16 } : {}),
    });
  };
  const label = (el) =>
    el?.dataset?.layer || el?.closest?.("[data-layer]")?.dataset.layer || el?.tagName;
  observe("largest-contentful-paint", (entry) => {
    stats.lcpMs = Math.round(entry.startTime);
    stats.lcpElement = entry.url ? new URL(entry.url).pathname : label(entry.element);
  });
  let start = 0,
    last = 0,
    session = 0;
  observe("layout-shift", (entry) => {
    if (entry.hadRecentInput) return;
    if (!session || entry.startTime - last >= 1000 || entry.startTime - start >= 5000) {
      session = 0;
      start = entry.startTime;
    }
    session += entry.value;
    last = entry.startTime;
    stats.cls = Math.max(stats.cls, session);
    stats.shifts.push({
      at: Math.round(last),
      score: +entry.value.toFixed(5),
      moved: entry.sources.map((source) => label(source.node)),
    });
  });
  observe("event", (entry) => {
    if (!entry.interactionId) return;
    const group = stats.interactions;
    stats.timing.push({
      id: entry.interactionId,
      action: entry.target?.closest?.("[data-jump]")?.dataset.jump || label(entry.target),
      event: entry.name,
      wait: Math.round(entry.processingStart - entry.startTime),
      handler: Math.round(entry.processingEnd - entry.processingStart),
      untilPaint: Math.max(0, Math.round(entry.duration - entry.processingEnd + entry.startTime)),
    });
    group[entry.interactionId] = Math.max(group[entry.interactionId] || 0, entry.duration);
  });
  observe("longtask", (entry) => stats.longTasks.push(Math.round(entry.duration)));
}

async function sample(browser, key) {
  const ctx = await browser.newContext({
    viewport: { width: settings.width, height: settings.height },
    locale: "en-IN",
    timezoneId: "Asia/Kolkata",
    deviceScaleFactor: settings.dpr,
    hasTouch: true,
    isMobile: true,
    reducedMotion: "no-preference",
    serviceWorkers: "block",
  });
  const errors = [];
  try {
    const tab = await ctx.newPage();
    const cdp = await ctx.newCDPSession(tab);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: settings.latencyMs,
      downloadThroughput: settings.mbpsDown * 125000,
      uploadThroughput: settings.mbpsUp * 125000,
      connectionType: "cellular4g",
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: settings.cpuSlowdown });
    await tab.addInitScript(instrument);
    tab.setDefaultTimeout(9000);
    tab.on("pageerror", (e) => errors.push(e.message));
    tab.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.status() + " " + new URL(r.url()).pathname);
    });
    tab.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 200));
    });
    const route = "/weddings/preview/" + key + "?view=invitation";
    const response = await tab.goto(new URL(route, origin).href, {
      waitUntil: "load",
      timeout: 35000,
    });
    if (!response?.ok()) throw Error("Invitation route unavailable: " + response?.status());
    await tab.locator("[data-layer=cover]").waitFor({ state: "attached" });
    await tab.evaluate(() => document.fonts.ready);
    await tab.waitForTimeout(570);
    const cutoff = await tab.evaluate(() => performance.now());
    const opened = await tab.locator("[data-locked=true]").count();
    if (opened) {
      await tab.evaluate(() => {
        const opener = document.querySelector("[data-locked=true] [data-kind] button");
        opener.addEventListener(
          "click",
          () => {
            const stamps = [];
            function measure(t) {
              stamps.push(t);
              if (document.querySelector("[data-locked=true]")) requestAnimationFrame(measure);
              else if (stamps.length > 1) {
                const elapsed = stamps.at(-1) - stamps[0];
                window.invitationMetrics.openingMs = Math.round(elapsed);
                window.invitationMetrics.openingFps = +(
                  (1000 * (stamps.length - 1)) /
                  elapsed
                ).toFixed(1);
              }
            }
            requestAnimationFrame(measure);
          },
          { once: true },
        );
      });
      await tab.locator("[data-locked=true] [data-kind] button").first().tap();
      await tab.locator("[data-locked=false]").waitFor();
    }
    // Scroll on the main thread so missed callbacks under throttle remain visible.
    const frames = await tab.evaluate(
      () =>
        new Promise((resolve) => {
          const stamps = [];
          const tick = (t) => {
            stamps.push(t);
            const elapsed = t - stamps[0];
            window.scrollTo(0, Math.round(Math.min(1, elapsed / 1100) * innerHeight));
            if (elapsed < 1100) requestAnimationFrame(tick);
            else resolve(stamps);
          };
          requestAnimationFrame(tick);
        }),
    );
    await tab.locator('nav [data-jump="events"]').tap();
    const event = tab.locator('[data-part="events"] article button[aria-expanded="false"]').first();
    await tab.waitForTimeout(750);
    await event.tap();
    await tab.waitForTimeout(580);
    await tab.locator('nav [data-jump="rsvp"]').tap();
    await tab.waitForTimeout(810);
    const data = await tab.evaluate((cutoff) => {
      const stats = window.invitationMetrics;
      const nav = performance.getEntriesByType("navigation")[0];
      const resources = [nav, ...performance.getEntriesByType("resource")];
      const entries = resources.map((entry) => ({
        file: new URL(entry.name).pathname,
        bytes: entry.transferSize,
        end: Math.round(entry.responseEnd),
        initial: entry.startTime <= cutoff,
      }));
      const images = entries.filter((e) => /\.(svg|webp|jpg|png)$/i.test(e.file));
      const kb = (list) => Math.round(list.reduce((sum, e) => sum + e.bytes, 0) / 1024);
      return {
        ...stats,
        cls: +stats.cls.toFixed(5),
        fcpMs: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime),
        ttfbMs: Math.round(nav.responseStart),
        requests: entries.length,
        initialKiB: kb(entries.filter((e) => e.initial)),
        totalKiB: kb(entries),
        jsKiB: kb(entries.filter((e) => e.file.endsWith(".js"))),
        cssKiB: kb(entries.filter((e) => e.file.endsWith(".css"))),
        fontKiB: kb(entries.filter((e) => e.file.includes("woff"))),
        imageKiB: kb(images),
        images,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    }, cutoff);
    if (data.lcpMs === null) errors.push("Missing LCP entry");
    const gaps = frames
      .slice(1)
      .map((t, i) => t - frames[i])
      .sort((a, b) => a - b);
    return {
      key,
      opened: !!opened,
      ...data,
      worstInteractionMs: Math.max(...Object.values(data.interactions), 0) || null,
      scrollFps: +((1000 * gaps.length) / (frames.at(-1) - frames[0])).toFixed(1),
      p95FrameMs: +gaps[Math.ceil(gaps.length * 0.95) - 1].toFixed(1),
      errors,
    };
  } finally {
    await ctx.close();
  }
}

function writeSummary(report) {
  const rows = report.results.filter((r) => r.scrollFps != null);
  if (!rows.length) return;
  const name = (row) => themes[row.key].name;
  const sorted = (field) => rows.slice().sort((a, b) => b[field] - a[field]);
  const heaviest = sorted("initialKiB")[0];
  const slowest = sorted("lcpMs")[0];
  const unstable = sorted("cls")[0];
  const delayed = rows.filter((row) => row.worstInteractionMs >= 200);
  const latencyRows = rows.filter((row) => row.worstInteractionMs !== null);
  const issues = report.results.filter((r) => r.errors.length > 0 || r.overflow);
  const minMax = (field) => {
    const values = sorted(field);
    const min = values.at(-1)[field],
      max = values[0][field];
    return min === max ? String(min) : min + "–" + max;
  };
  const lines = [
    "# Wedding invitation performance",
    "",
    ...(retest
      ? [
          "A separate cold run for samples outside the targets in the [full collection report](performance.md). The first measurements remain in that report. Times are from the same build. The raw timing entries split delay before and during the handler from the estimate of time until paint.",
          "",
        ]
      : []),
    "## Results",
    "",
    "One cold browser context per invitation, in sequence. Chrome " +
      report.browser +
      " ran headless on " +
      report.platform +
      " (" +
      report.cpu +
      "). The production build was `" +
      report.buildId +
      "`, measured " +
      report.measured +
      ".",
    "",
    "The run used a 390 × 844 mobile viewport at 2× device pixel ratio, touch input and full animation. Chrome emulated 5 Mbps down, 1 Mbps up, 80 ms network latency and a 2× CPU slowdown. The local production server, desktop GPU and shared host can differ considerably from an in-app browser on a phone.",
    "",
    "- " +
      rows.filter((r) => r.lcpMs !== null && r.lcpMs < 2500).length +
      " of " +
      rows.length +
      " samples recorded LCP under 2.5 seconds. The candidate on a closed invitation is the opening screen.",
    "- " +
      rows.filter((r) => r.cls < 0.1).length +
      " of " +
      rows.length +
      " samples recorded CLS under 0.1.",
    "- " +
      latencyRows.filter((r) => r.worstInteractionMs < 200).length +
      " of " +
      latencyRows.length +
      " samples with reported interactions stayed under 200 ms for the longest recorded input. This is a lab proxy. Establish field INP separately from visits across actual devices.",
    "- " +
      rows.filter((r) => r.scrollFps >= 55).length +
      " of " +
      rows.length +
      " scroll samples averaged at least 55 animation callbacks per second.",
    issues.length
      ? "- Check the JSON for errors or horizontal overflow in " + issues.map(name).join(", ") + "."
      : "- No HTTP errors, console errors, page exceptions or horizontal overflow were observed.",
    "",
    "| Invitation | LCP ms | CLS | Slowest tap ms | Opening fps | Scroll fps | p95 frame gap ms | Initial KiB | Total KiB |",
    "|---|---:|---:|---:|---:|---:|---:|---:|---:|",
    ...rows.map(
      (r) =>
        "| " +
        name(r) +
        " | " +
        [
          r.lcpMs ?? "—",
          r.cls.toFixed(4),
          r.worstInteractionMs ?? "—",
          r.openingFps ?? "—",
          r.scrollFps,
          r.p95FrameMs,
          r.initialKiB,
          r.totalKiB,
        ].join(" | ") +
        " |",
    ),
    "",
    "## What to investigate",
    "",
    "- " +
      name(heaviest) +
      " requested the largest initial payload, " +
      heaviest.initialKiB +
      " KiB. Its early images included " +
      heaviest.images
        .filter((x) => x.initial)
        .map((x) => "`" + path.basename(x.file) + "` (" + Math.round(x.bytes / 1024) + " KiB)")
        .join(", ") +
      ". Consider smaller sources for narrow screens and lower priority for art hidden by opening panels.",
    "- JavaScript transferred " +
      minMax("jsKiB") +
      " KiB across routes, with " +
      minMax("cssKiB") +
      " KiB of styles. Check the shared invitation bundle before assigning a slow paint to an individual design. Server-render the selected cover and defer gallery and response features where practical.",
    "- The latest reported LCP was " +
      name(slowest) +
      " at " +
      slowest.lcpMs +
      " ms. Chrome identified `" +
      slowest.lcpElement +
      "`.",
    "- The largest CLS was " +
      unstable.cls.toFixed(4) +
      " on " +
      name(unstable) +
      ". " +
      (unstable.shifts.length
        ? "Examine the element labels and timestamps under `shifts` to isolate font swaps and late image sizing."
        : "Preserve reserved artwork dimensions when changing assets."),
    ...delayed.map(
      (row) =>
        "- The " +
        name(row) +
        " session included an interaction above budget. Recorded durations were " +
        Object.values(row.interactions).join(", ") +
        " ms. The longest main-thread task in that visit was " +
        Math.max(0, ...row.longTasks) +
        " ms. Capture a trace on the first tap to separate input delay from paint cost before attributing the delay to any one task.",
    ),
    "- Frame callbacks averaged " +
      minMax("scrollFps") +
      " fps under emulation. Profile paint and script time on a physical phone before changing animation quality. Shared-host contention can also delay callbacks.",
    "",
    "## Method and reproduction",
    "",
    "The harness visits each preview with `?view=invitation` to remove the design toolbar. It waits for load, fonts and a 570 ms settle period, taps the opener where present, scrolls one viewport over 1.1 seconds, then taps the schedule, an event and RSVP. It sends no guest data.",
    "",
    "LCP is the last Largest Contentful Paint candidate. CLS uses the highest five-second session window, splitting at gaps of one second and excluding shifts marked as recent input. Event Timing groups entries by interaction ID and reports the slowest duration over the visit. The observer threshold is 16 ms. A dash means no qualifying entry. Frame rates measure requestAnimationFrame cadence during the opening and a scripted scroll and cannot prove how many frames the compositor displayed. Initial transfer counts requests started before interaction. Total covers completed resources through the last interaction, with approximate transfer sizes from Navigation and Resource Timing. See [raw measurements](" +
      reportName +
      ".json) for shifts, images, request counts, task durations, error details and interaction IDs.",
    "",
    "Run from the repository root using Node, Playwright and Chrome stable. Start the production server in another terminal after building.",
    "",
    "```sh",
    "npm run build",
    "npm run start -- -p 3144",
    "```",
    "",
    "```sh",
    "NODE_PATH=/path/to/node_modules node docs/weddings/performance.cjs" +
      (retest ? " --outliers" : focused ? " --openings" : ""),
    "```",
    "",
    "Replace the module path with the directory containing Playwright. Set `WEDDING_ORIGIN` to use a different local port. Rerunning overwrites both reports. Pass `--summary` to rebuild only this page from the saved JSON.",
    "",
  ];
  fs.writeFileSync(path.join(__dirname, reportName + ".md"), lines.join("\n"));
}

async function main() {
  if (process.argv.includes("--summary"))
    return writeSummary(JSON.parse(fs.readFileSync(metrics, "utf8")));
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const report = {
      measured: new Date().toISOString(),
      browser: browser.version(),
      platform: os.platform(),
      cpu: os.cpus()[0].model,
      settings,
      buildId: fs.readFileSync(".next/BUILD_ID", "utf8").trim(),
      results: [],
    };
    if (process.argv.includes("--resume") && fs.existsSync(metrics)) {
      const saved = JSON.parse(fs.readFileSync(metrics, "utf8"));
      if (
        saved.buildId !== report.buildId ||
        saved.browser !== report.browser ||
        JSON.stringify(saved.settings) !== JSON.stringify(settings)
      ) {
        throw Error("Resume requires the same production build, browser and network profile");
      }
      report.measured = saved.measured;
      report.results = saved.results;
    }
    let keys = focused
      ? ["muhurtham", "rajwada", "jaipur", "letter", "shubh"]
      : require("./designs.cjs");
    if (retest) {
      const original = JSON.parse(
        fs.readFileSync(path.join(__dirname, "performance.json"), "utf8"),
      );
      if (original.buildId !== report.buildId) throw Error("Retest requires the same build");
      keys = original.results
        .filter(
          (r) =>
            r.worstInteractionMs >= 200 ||
            r.lcpMs >= 2500 ||
            r.cls >= 0.1 ||
            r.scrollFps < 55 ||
            r.errors.length,
        )
        .map((r) => r.key);
    }
    for (const key of keys) {
      if (report.results.some((row) => row.key === key)) continue;
      let row;
      try {
        row = await sample(browser, key);
      } catch (error) {
        row = { key, errors: [error.message] };
      }
      report.results.push(row);
      console.log(
        key,
        row.lcpMs,
        row.cls,
        row.worstInteractionMs,
        row.scrollFps,
        row.initialKiB,
        row.errors,
      );
      if (row.errors.length || row.overflow) process.exitCode = 1;
      fs.writeFileSync(metrics, JSON.stringify(report, null, 2) + "\n");
    }
    writeSummary(report);
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
