// Production guest route and form with an isolated local stand-in for the Supabase HTTP API.
// This never signs in to a real account, sends email or stores responses.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const { createServer } = require("node:http");
const { spawn } = require("node:child_process");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const fs = require("node:fs");
const load = require("../../tests/load-ts.cjs");
const collection = load("lib/weddings/collection.ts");
const model = load("lib/weddings/model.ts", {
  "./layout": load("lib/weddings/layout.ts"),
  "./details": load("lib/weddings/details.ts"),
  "./collection": collection,
});
const designs = model.themeList;
const replies = [];
const fixtures = Object.fromEntries(
  designs.map((key) => [
    key,
    {
      ...model.example(key),
      cover: "",
      photos: [],
      sharePreview: true,
      rsvpLimit: 2,
      rsvpEvents: true,
      envelope: false,
    },
  ]),
);
fixtures.private = { ...fixtures.rajwada, sharePreview: false };
const stub = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  res.setHeader("Content-Type", "application/json");
  if (url.pathname === "/rest/v1/weddings") {
    const slug = url.searchParams.get("slug").slice(3);
    const invitation = fixtures[slug];
    assert.equal(url.searchParams.get("published"), "eq.true");
    res.end(JSON.stringify(invitation ? [{ invitation }] : []));
  } else if (url.pathname === "/rest/v1/rpc/wedding_reply") {
    let text = "";
    for await (const chunk of req) text += chunk;
    const data = JSON.parse(text);
    replies.push(data);
    res.end(JSON.stringify(data.party > 2 ? "limit" : "ok"));
  } else {
    res.statusCode = 404;
    res.end("{}");
  }
});
async function run() {
  const address = "http://127.0.0.1";
  stub.listen(0, "127.0.0.1");
  await once(stub, "listening");
  const port = process.env.WEDDING_TEST_PORT || "3189";
  const url = address + ":" + port;
  const server = spawn(
    process.execPath,
    [require.resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", port],
    {
      env: {
        ...process.env,
        NEXT_PUBLIC_SUPABASE_URL: address + ":" + stub.address().port,
        SUPABASE_SECRET_KEY: "local-fixture",
        NEXT_PUBLIC_SITE_URL: url,
      },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  let browser;
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error("Server did not start")), 15000);
      server.stdout.on("data", (chunk) => {
        if (String(chunk).includes("Ready")) {
          clearTimeout(timer);
          resolve();
        }
      });
      server.on("exit", () => {
        clearTimeout(timer);
        reject(Error("Server exited"));
      });
    });
    browser = await chromium.launch({
      channel: "chrome",
      args: ["--disable-gpu", "--renderer-process-limit=2"],
    });
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    for (const key of designs) {
      const fixture = fixtures[key];
      const response = await page.goto(url + "/w/" + key);
      assert.equal(response.status(), 200);
      const title = await page.locator('[property="og:title"]').getAttribute("content");
      assert(title.includes(fixture.first) && title.includes(fixture.second));
      const card = await page.locator('[property="og:image"]').getAttribute("content");
      assert.equal(new URL(card).pathname, "/w/" + key + "/card");
      const jpeg = await fetch(url + "/w/" + key + "/card");
      assert.equal(jpeg.status, 200);
      assert.equal(jpeg.headers.get("content-type"), "image/jpeg");
      const buf = Buffer.from(await jpeg.arrayBuffer());
      assert(buf.length > 3000);
      if (["kolkata", "mandap", "rajwada"].includes(key))
        fs.writeFileSync(__dirname + "/screens/" + key + "-share.jpg", buf);
      await page.locator("nav [data-jump=rsvp]").tap();
      await page.locator("form [name=name]").fill("Guest " + key);
      await page.locator('form button[aria-label^="+1"]').tap();
      assert.equal(await page.locator("form [name=guests]").inputValue(), "2");
      await page.locator("form [name=occasions]").first().check();
      await page.locator("form textarea").fill("Arriving by train");
      await page.locator("form button[type=submit]").tap();
      await page.locator("[data-part=rsvp] [role=status]").waitFor();
      const reply = replies.at(-1);
      assert.equal(reply.site, key);
      assert.equal(reply.party, 2);
      assert(reply.coming);
      assert(
        reply.note.includes("Arriving by train") && reply.note.includes(fixture.events[0].name),
      );
      console.log(key, "OK");
    }
    await page.goto(url + "/w/private");
    assert.equal(await page.locator('[property="og:image"]').count(), 0);
    assert(!(await page.title()).includes(fixtures.private.first));
    assert.equal((await fetch(url + "/w/private/card")).status, 404);
    assert.equal((await fetch(url + "/w/unpublished")).status, 404);
    assert.equal(replies.length, designs.length);
    assert.deepEqual(errors, []);
    console.log("Private and unavailable invitation checks passed");
  } finally {
    await browser?.close();
    server.kill("SIGTERM");
    stub.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
