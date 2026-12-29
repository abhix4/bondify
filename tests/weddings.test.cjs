const test = require("node:test");
const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const { randomUUID } = require("node:crypto");
const loadTs = require("./load-ts.cjs");

const model = loadTs("lib/weddings/model.ts");
const server = loadTs("lib/weddings/server.ts", { "./model": model });
const aliases = { "@/lib/weddings/model": model, "@/lib/weddings/server": server };
const manage = loadTs("app/api/weddings/route.ts", aliases);
const guest = loadTs("app/api/weddings/rsvp/route.ts", aliases);
const site = loadTs("app/api/weddings/[id]/route.ts", aliases);

function invitation() {
  return { ...model.example("udaipur"), photos: [] };
}

test("every theme has a working sample and starts a separate empty draft", () => {
  for (const theme of model.themeList) {
    assert.ok(existsSync("public/weddings/" + theme + ".webp"));
    const empty = model.emptyInvitation(theme);
    assert.equal(empty.first, "");
    assert.equal(empty.cover, "");
    assert.deepEqual(empty.photos, []);
    assert.equal(model.invitationSchema.safeParse(empty).success, false);
    assert.equal(model.example(theme).theme, theme);
    const design = model.design(theme);
    const before = invitation();
    assert.equal(model.invitationSchema.parse({ ...before, ...design }).story, before.story);
  }
});

test("ceremony and events use IST even for guests abroad", () => {
  const data = invitation();
  assert.equal(model.instant(data.ceremony.time).toISOString(), "2028-02-12T12:00:00.000Z");
  assert.match(model.formatTime("2028-02-12T00:30", true), /12 February 2028.*IST/);
  assert.deepEqual(
    model.sortedEvents(data).map((item) => item.name),
    ["Mehendi", "Sangeet", "Wedding", "Reception"],
  );
  data.ceremony.time = "2029-02-29T16:00";
  assert.equal(model.invitationSchema.safeParse(data).success, false);
});

test("public payload excludes hidden details and gallery paths without changing the draft", () => {
  const data = { ...model.example("udaipur"), order: ["countdown", "rsvp"], cover: "a.webp" };
  const publicData = model.guestView(data);
  assert.equal(publicData.story, "");
  assert.equal(publicData.family, "");
  assert.deepEqual(publicData.events, []);
  assert.equal(publicData.ceremony.venue, "");
  assert.equal(publicData.ceremony.time, data.ceremony.time);
  assert.deepEqual(model.photoPaths(publicData), ["a.webp"]);
  assert.ok(data.story && data.family && data.events.length && data.photos.length);
  assert.deepEqual(model.replacePhotos({ ...data, cover: "" }, ["b.webp"]).photos, ["b.webp"]);
});

test("addresses, event details, section order and photo sources are validated", () => {
  const data = invitation();
  assert.equal(model.suggestedSlug(data), "ananya-and-aarav");
  const body = { id: randomUUID(), slug: "ananya-and-aarav", revision: null, invitation: data };
  assert.equal(model.publishSchema.safeParse(body).success, true);
  for (const slug of ["a", "a--b", "-abc", "a/b", "abc ", "Aaa", "a".repeat(61)]) {
    assert.equal(model.slugSchema.safeParse(slug).success, false);
  }
  for (const patch of [
    { order: ["events", "events"] },
    { order: ["extra"] },
    { first: "  " },
    { photos: ["https://other.example/a"] },
    { cover: "data:image/svg+xml;base64,AAAA" },
    { ceremony: { ...data.ceremony, venue: "" } },
  ]) {
    assert.equal(model.invitationSchema.safeParse({ ...data, ...patch }).success, false);
  }
});

test("invalid guest replies are rejected before opening a database connection", async () => {
  const valid = {
    name: "Anil",
    attending: true,
    guests: 2,
    message: "",
    website: "",
    slug: "abc",
    requestId: randomUUID(),
  };
  assert.equal(model.responseSchema.safeParse(valid).success, true);
  assert.equal(
    model.responseSchema.safeParse({ ...valid, attending: false, guests: 0 }).success,
    true,
  );
  for (const patch of [
    { name: " " },
    { website: "bot" },
    { guests: 21 },
    { guests: 0 },
    { attending: false },
    { guests: 1.9 },
    { message: "a".repeat(501) },
  ]) {
    const request = new Request("https://example.org/api/weddings/rsvp", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...valid, ...patch }),
    });
    assert.equal((await guest.POST(request)).status, 400);
  }
});

test("unauthenticated callers cannot list, publish, edit, read responses, unpublish or delete", async () => {
  const id = randomUUID();
  const request = new Request("https://example.org/api/weddings/" + id + "?responses");
  for (const handler of [manage.GET, manage.POST, site.GET, site.PATCH, site.DELETE]) {
    const result = await handler(request, { params: Promise.resolve({ id }) });
    assert.equal(result.status, 401);
  }
});

test("publishing a stale revision cannot overwrite another edit or upload its photos", async () => {
  const id = randomUUID();
  const user = randomUUID();
  const lookups = [];
  const db = {
    from: () => ({
      select() {
        return this;
      },
      eq(k, v) {
        lookups.push([k, v]);
        return this;
      },
      maybeSingle() {
        return { data: { revision: randomUUID(), slug: "abc" } };
      },
    }),
  };
  await assert.rejects(
    server.publish(
      { db, user },
      { id, slug: "abc", revision: randomUUID(), invitation: invitation() },
    ),
    { status: 409 },
  );
  assert.deepEqual(lookups, [
    ["owner_id", user],
    ["id", id],
  ]);
});

test("envelopes use short names for a long title, keeping the full names on the page", () => {
  const data = { ...invitation(), first: "Ambika Shrivastava", second: "Raveendra Ramachandran" };
  assert.equal(model.envelopeTitle(data), "Ambika & Raveendra");
  assert.equal(model.envelopeTitle({ ...data, first: "" }), "You’re invited");
  assert.equal(data.first, "Ambika Shrivastava");
});
