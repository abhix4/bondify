const test = require("node:test");
const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const { randomUUID } = require("node:crypto");
const loadTs = require("./load-ts.cjs");

const layout = loadTs("lib/weddings/layout.ts");
const details = loadTs("lib/weddings/details.ts");
const collection = loadTs("lib/weddings/collection.ts");
const { copy } = loadTs("lib/weddings/translations.ts");
const model = loadTs("lib/weddings/model.ts", {
  "./layout": layout,
  "./details": details,
  "./collection": collection,
});
const server = loadTs("lib/weddings/server.ts", { "./model": model });
const aliases = { "@/lib/weddings/model": model, "@/lib/weddings/server": server };
const manage = loadTs("app/api/weddings/route.ts", aliases);
const guest = loadTs("app/api/weddings/rsvp/route.ts", aliases);
const site = loadTs("app/api/weddings/[id]/route.ts", aliases);

function invitation() {
  return { ...model.example("udaipur"), photos: [] };
}

test("wedding artwork fits the wide, phone and framed portrait layouts", async () => {
  const sharp = require("sharp");
  const artwork = (src) => sharp("public" + src).metadata();
  // Goa's boarding pass has its own artwork, independent of the poster it opens.
  for (const [theme, path] of [
    ["goa", "/weddings/collection/goa.webp"],
    ["himalayan", model.themes.himalayan.art],
  ]) {
    const wide = await artwork(path);
    const phone = await artwork("/weddings/collection/" + theme + "-mobile.webp");
    assert.ok(wide.width > wide.height, theme + " panorama");
    assert.ok(phone.height > phone.width, theme + " portrait");
  }
  const plate = await artwork(model.themes.mandap.art);
  assert.equal(plate.width * 4, plate.height * 3);
});

test("every theme has a working sample and starts a separate empty draft", () => {
  for (const theme of model.themeList) {
    assert.ok(existsSync("public" + model.themes[theme].art), theme);
    assert.ok(layout.fontSchema.safeParse(model.themes[theme].heading).success);
    const empty = model.emptyInvitation(theme);
    assert.equal(empty.first, "");
    assert.equal(empty.cover, "");
    assert.deepEqual(empty.photos, []);
    assert.equal(model.invitationSchema.safeParse(empty).success, false);
    const sample = model.example(theme);
    assert.equal(sample.theme, theme);
    assert.ok(existsSync("public/weddings/previews/" + theme + ".webp"), theme);
    assert.ok(
      model.photoPaths(sample).every((src) => existsSync("public" + src)),
      theme,
    );
    const times = [sample.ceremony, ...sample.events].map((event) =>
      model.instant(event.time).getTime(),
    );
    assert.ok(times.every(Number.isFinite), theme);
    assert.ok(Math.min(...times) < times[0] && Math.max(...times) > times[0], theme);
    assert.equal(model.guestView(empty).photos.length, 0);
    const design = model.design(theme);
    const before = invitation();
    assert.equal(model.invitationSchema.parse({ ...before, ...design }).story, before.story);
  }
});

test("new invitations start with their own section order and no sample RSVP wording", () => {
  for (const key of model.themeList) {
    const draft = model.emptyInvitation(key);
    const sample = model.example(key);
    assert.deepEqual(draft.order, sample.order, key);
    assert.deepEqual([...draft.order].sort(), [...model.sections].sort(), key);
    assert.equal(draft.rsvpQuestion, undefined, key);
    draft.order.reverse();
    assert.deepEqual(model.emptyInvitation(key).order, sample.order, key);
  }
  assert.equal(model.emptyInvitation("phulkari").order[0], "family");
  assert.equal(model.emptyInvitation("chandni").order[0], "story");
  assert.equal(model.emptyInvitation("palmgrove").order[0], "events");
  assert.equal(model.emptyInvitation("noor").order[0], "gallery");
});

test("watercolours include dedicated phone art and keep example itineraries out of drafts", () => {
  const keys = model.themeList.filter(collection.isWatercolour);
  assert.deepEqual(keys, ["phulkari", "chandni", "palmgrove"]);
  assert.ok(existsSync("public/weddings/collection/moments.webp"));
  for (const theme of keys) {
    const sample = model.example(theme);
    const blank = model.emptyInvitation(theme);
    assert.ok(existsSync("public/weddings/collection/" + theme + "-mobile.webp"));
    assert.equal(collection.collection[theme].gesture, "scroll");
    assert.equal(sample.rsvpEvents, true);
    assert.equal(model.sortedEvents(sample).length, 4);
    assert.equal(model.invitationSchema.safeParse({ ...sample, photos: [] }).success, true);
    assert.equal(blank.travel, undefined);
    assert.equal(blank.stay, undefined);
    assert.equal(blank.grandparents, undefined);
    assert.equal(blank.story, "");
    assert.equal(blank.family, "");
    assert.equal(blank.rsvpQuestion, undefined);
  }
});

test("illustrated invitations retain each couple's data when switching designs", () => {
  const before = { ...invitation(), envelope: false, order: ["events", "story"] };
  for (const theme of ["sangeet", "baraat", "muhurtham", "jaipur", "pichwai", "pheras"]) {
    const value = model.invitationSchema.parse({ ...before, ...model.design(theme) });
    const guest = model.guestView(value);
    assert.equal(guest.theme, theme);
    assert.equal(guest.envelope, false);
    assert.deepEqual(guest.order, before.order);
    assert.deepEqual(guest.events, before.events);
    assert.equal(guest.greeting, before.greeting);
    assert.equal(guest.first, before.first);
    assert.equal(guest.family, "");
    assert.equal(model.inverseSection(theme, "countdown"), !["sangeet", "baraat"].includes(theme));
    assert.equal(model.inverseSection(theme, "story"), false);
  }
  assert.ok(existsSync("public/weddings/sketches.webp"));
  assert.equal(model.invitationSchema.safeParse({ ...before, theme: "unknown" }).success, false);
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

test("interactive samples include local artwork and never populate a couple's draft photos", () => {
  const designs = ["gulab", "shikara", "filmy", "noor", "mayil", "goa"];
  assert.deepEqual(model.themeList.filter(model.isInteractive).sort(), designs.sort());
  for (const theme of designs) {
    const sample = model.example(theme);
    assert.equal(model.themes[theme].opening, "interactive");
    assert.ok(sample.photos.length > 1);
    assert.ok(model.photoPaths(sample).every((path) => existsSync("public" + path)));
    const draft = { ...invitation(), ...model.design(theme), envelope: false };
    assert.deepEqual(model.photoPaths(model.invitationSchema.parse(draft)), []);
    const hidden = model.guestView({
      ...sample,
      order: ["story"],
      looks: { portrait: { hidden: true } },
    });
    assert.deepEqual(model.photoPaths(hidden), []);
    assert.ok(hidden.story);
  }
});

test("each collection design has a complete preview and preserves a couple's own content", () => {
  const designs = [
    "phulkari",
    "chandni",
    "palmgrove",
    "rajwada",
    "gulmohar",
    "editorial",
    "shubh",
    "kerala",
    "kolkata",
    "mehfil",
    "bollywood",
    "letter",
    "haldi",
    "himalayan",
    "mandap",
    "lotus",
    "storybook",
    "saanjh",
  ];
  assert.deepEqual(model.themeList.filter(collection.isEdition).sort(), designs.sort());
  const personal = {
    ...invitation(),
    language: "ur",
    message: "آپ کو ہماری شادی میں شرکت کی دعوت ہے",
    firstIntro: "Writer",
    secondIntro: "Teacher",
    grandparents: "Farida and Rashid",
    travel: "Meet at the jetty",
    stay: "Rooms available",
    contact: "Call the family",
    hashtag: "#AtTheLake",
    milestones: [{ when: "2025", text: "At the lake" }],
    shubhHeading: false,
    music: "dawn",
    sharePreview: true,
    rsvpLimit: 3,
    rsvpQuestion: "Any dietary restrictions?",
    rsvpEvents: true,
  };
  for (const theme of designs) {
    const sample = model.example(theme);
    assert.ok(existsSync("public/weddings/previews/" + theme + ".webp"), theme);
    assert.ok(
      model.photoPaths(sample).every((path) => existsSync("public" + path)),
      theme,
    );
    assert.ok(sample.events.length >= 2, theme);
    for (const item of sample.milestones || []) {
      if (item.photo !== undefined) assert.ok(sample.photos[item.photo], theme);
    }
    const empty = model.emptyInvitation(theme);
    assert.deepEqual([...empty.order].sort(), [...model.sections].sort(), theme);
    assert.deepEqual(empty.events, [], theme);
    assert.equal(empty.milestones, undefined, theme);
    assert.equal(empty.music, undefined, theme);
    assert.equal(empty.sharePreview, undefined, theme);
    const changed = { ...personal, ...model.design(theme) };
    assert.deepEqual(model.invitationSchema.parse(changed), changed, theme);
  }
});

test("localized invitations have navigation, dates and RSVP copy in every supported language", () => {
  for (const language of ["en", "hi", "mr", "bn", "ta", "te", "ml", "gu", "pa", "ur"]) {
    const data = model.invitationSchema.parse({ ...invitation(), language });
    const labels = copy(data.language);
    for (const id of model.sections) {
      assert.ok(labels.nav[id].trim() && labels.headings[id].trim(), language + " " + id);
    }
    assert.ok(labels.send && labels.sent && labels.directions && labels.saveEvent, language);
    if (language !== "en") assert.notEqual(labels.send, copy().send, language);
    assert.match(model.formatTime(data.ceremony.time, true, language), / IST$/);
  }
  assert.match(copy("ur").directions, /\p{Script=Arabic}/u);
  assert.match(model.formatTime("2028-02-12T00:30", false, "bn"), /\p{Script=Bengali}/u);
  assert.deepEqual(copy(), copy("en"));
});

test("optional details validate language, audio, party limits and memory links", () => {
  const data = invitation();
  for (const patch of [
    { language: "unknown" },
    { music: "https://example.org/music.mp3" },
    { sharePreview: "true" },
    { rsvpLimit: 0 },
    { rsvpLimit: 21 },
    { rsvpLimit: 1.5 },
    { milestones: [{ when: "", text: "Day one", photo: 6 }] },
    { milestones: Array(details.maxMemories + 1).fill({ when: "", text: "Day one" }) },
  ]) {
    assert.equal(model.invitationSchema.safeParse({ ...data, ...patch }).success, false);
  }
  for (const rsvpLimit of [1, 20]) {
    assert.equal(model.invitationSchema.parse({ ...data, rsvpLimit }).rsvpLimit, rsvpLimit);
  }
});

test("hidden story, family, RSVP and gallery details never reach guests", () => {
  const data = {
    ...invitation(),
    grandparents: "Family names",
    photos: ["private.webp"],
    milestones: [
      { when: "2025", text: "Our first trip", photo: 0 },
      { when: "2026", text: "   " },
    ],
    rsvpEvents: true,
    rsvpLimit: 2,
    rsvpQuestion: "How are you arriving?",
  };
  const story = model.guestView({ ...data, order: ["story"] });
  assert.deepEqual(story.photos, []);
  assert.deepEqual(story.milestones, [{ when: "2025", text: "Our first trip", photo: undefined }]);
  for (const key of ["grandparents", "rsvpEvents", "rsvpLimit", "rsvpQuestion"]) {
    assert.equal(story[key], undefined, key);
  }
  const hidden = model.guestView({
    ...data,
    looks: { storyText: { hidden: true }, familyText: { hidden: true } },
  });
  assert.equal(hidden.milestones, undefined);
  assert.equal(hidden.grandparents, undefined);
  assert.equal(hidden.rsvpLimit, 2);
  assert.equal(model.guestView({ ...data, order: [] }).milestones, undefined);
  assert.equal(data.milestones[0].photo, 0);
});

test("arrival portraits follow their selected photos and respect hidden galleries", () => {
  const invitation = model.example("muhurtham");
  assert.equal(invitation.firstIntroPhoto, 0);
  assert.equal(invitation.secondIntroPhoto, 1);
  assert.equal(model.emptyInvitation("muhurtham").firstIntroPhoto, undefined);
  const after = details.removeGalleryPhoto(invitation, 0);
  assert.equal(after.firstIntroPhoto, undefined);
  assert.equal(after.secondIntroPhoto, 0);
  assert.equal(after.photos[after.secondIntroPhoto], invitation.photos[1]);
  const hidden = model.guestView({ ...invitation, order: ["events", "rsvp"] });
  assert.equal(hidden.firstIntroPhoto, undefined);
  assert.equal(hidden.secondIntroPhoto, undefined);
  assert.deepEqual(hidden.photos, []);
  assert.equal(
    model.invitationSchema.safeParse({ ...model.emptyInvitation("muhurtham"), firstIntroPhoto: 6 })
      .success,
    false,
  );
});

test("deleting a gallery photo preserves the pictures linked to later memories", () => {
  const original = {
    photos: ["first", "second", "third"],
    milestones: [0, 1, 2].map((photo) => ({ when: "", text: "Trip " + photo, photo })),
  };
  const changed = details.removeGalleryPhoto(original, 1);
  assert.deepEqual(changed.photos, ["first", "third"]);
  assert.deepEqual(
    changed.milestones.map((item) => item.photo),
    [0, undefined, 1],
  );
  assert.deepEqual(
    original.milestones.map((item) => item.photo),
    [0, 1, 2],
  );
});

test("calendar downloads use UTC, escape event fields and fold long UTF-8 lines", () => {
  const event = {
    ...invitation().ceremony,
    name: "Wedding, dinner; dancing",
    venue: "उदयपुर ".repeat(18),
    note: "Back\\door\r\nEND:VEVENT\nBEGIN:VEVENT",
  };
  const file = model.calendarFile(event, new Date("2026-12-29T10:11:12Z"), "example");
  assert.ok(file.endsWith("END:VCALENDAR\r\n"));
  assert.ok(file.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
  const lines = file.replaceAll("\r\n ", "").split("\r\n");
  assert.ok(lines.includes("DTSTART:20280212T120000Z"));
  assert.ok(lines.includes("DTSTAMP:20261229T101112Z"));
  assert.ok(lines.includes("SUMMARY:Wedding\\, dinner\\; dancing"));
  assert.ok(lines.includes("LOCATION:" + event.venue));
  assert.ok(lines.includes("DESCRIPTION:Back\\\\door\\nEND:VEVENT\\nBEGIN:VEVENT"));
  assert.equal(lines.filter((line) => line === "BEGIN:VEVENT").length, 1);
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

test("the RSVP endpoint handles a party limit from the RPC and forwards attendance choices", async () => {
  const fields = new FormData();
  fields.append("occasions", "Mehendi");
  fields.append("occasions", "Nikah");
  fields.append("message", "Vegetarian meal please");
  const note = details.attendanceNote(fields);
  assert.equal(note, "Attending Mehendi, Nikah\nVegetarian meal please");
  const calls = [];
  const db = {
    rpc(name, args) {
      calls.push({ name, args });
      return { data: args.party > 2 ? "limit" : "ok" };
    },
  };
  const route = loadTs("app/api/weddings/rsvp/route.ts", {
    ...aliases,
    "@/lib/weddings/server": { ...server, database: () => db },
  });
  const reply = (guests) =>
    route.POST(
      new Request("https://example.org/api/weddings/rsvp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Aisha",
          attending: true,
          guests,
          message: note,
          website: "",
          slug: "our-wedding",
          requestId: randomUUID(),
        }),
      }),
    );
  const over = await reply(3);
  assert.equal(over.status, 400);
  assert.match((await over.json()).error, /party exceeds the limit/i);
  assert.equal((await reply(2)).status, 200);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].name, "wedding_reply");
  assert.equal(calls[0].args.site, "our-wedding");
  assert.equal(calls[1].args.note, note);
});

test("sharing cards require a published invitation and opt-in, and omit private details", async () => {
  const sharing = loadTs("lib/weddings/sharing.ts", { "./model": model });
  let published = null;
  const route = loadTs("app/w/[slug]/card/route.ts", {
    "@/lib/weddings/sharing": sharing,
    "@/lib/weddings/server": { publicInvitation: async () => published },
  });
  const request = () =>
    route.GET(new Request("https://example.org/w/our-day/card"), {
      params: Promise.resolve({ slug: "our-day" }),
    });
  assert.equal((await request()).status, 404);
  published = model.example("kolkata");
  assert.equal((await request()).status, 404);
  published = { ...published, sharePreview: true, first: "মেঘলা & <মেঘ>" };
  const response = await request();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "image/jpeg");
  assert.match(response.headers.get("cache-control"), /no-store/);
  const image = Buffer.from(await response.arrayBuffer());
  const { width, height, format } = await require("sharp")(image).metadata();
  assert.deepEqual([width, height, format], [1200, 630, "jpeg"]);
  const updated = await sharing.previewImage({
    ...published,
    family: "Secret",
    photos: ["private.webp"],
    cover: "private-cover.webp",
    ceremony: { ...published.ceremony, venue: "Private venue" },
  });
  assert.ok(image.equals(updated));
  assert.ok(!image.equals(await sharing.previewImage({ ...published, first: "তারা" })));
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

test("old invitations need no layout migration, custom styles and new layers survive publishing", () => {
  const original = invitation();
  const originalParsed = model.invitationSchema.parse(original);
  assert.deepEqual(originalParsed, original);
  const extra = {
    id: randomUUID(),
    parent: "cover",
    kind: "text",
    text: "Save the date",
    look: { x: 44, y: 30, size: 21, align: "left", rotation: -5, italic: true },
  };
  const customized = {
    ...original,
    ink: "#344e78",
    paper: "#fff7f1",
    envelope: false,
    extras: [extra],
    looks: {
      names: { font: "outfit", color: "#8a3f19", spacing: 40, bold: true },
      events: { title: "Our weekend", fill: "#112244" },
    },
  };
  const parsed = model.invitationSchema.parse(customized);
  assert.deepEqual(model.guestView(parsed), customized);
  assert.equal(layout.getLook(parsed, extra.id).size, 21);
  assert.equal(layout.parentOf(parsed, "storyText"), "story");
});

test("invalid CSS, unbounded dimensions, duplicate layers and unknown styles never publish", () => {
  const data = invitation();
  const item = { id: randomUUID(), kind: "heart", parent: "story", look: {} };
  for (const patch of [
    { ink: "red" },
    { paper: "url(https://example.org)" },
    { looks: { names: { color: "var(--foo)" } } },
    { looks: { names: { width: 105 } } },
    { looks: { names: { position: "fixed" } } },
    { extras: [item, item] },
    { extras: [{ ...item, look: { x: -1 } }] },
    { extras: [{ ...item, parent: "unknown" }] },
  ]) {
    assert.equal(model.invitationSchema.safeParse({ ...data, ...patch }).success, false);
  }
});

test("moving, restyling and reordering layers preserves earlier history snapshots", () => {
  const id = randomUUID();
  const data = {
    ...invitation(),
    extras: [{ id, parent: "cover", kind: "heart", look: { x: 40, y: 20, width: 12 } }],
  };
  const delta = layout.moved(layout.getLook(data, id), true, -60, 15);
  assert.deepEqual(delta, { x: 0, y: 35 });
  const moved = layout.placeExtra(data.extras, id, "story", delta);
  assert.equal(moved[0].parent, "story");
  assert.deepEqual(moved[0].look, { x: 0, y: 35, width: 12 });
  assert.deepEqual(data.extras[0].look, { x: 40, y: 20, width: 12 });
  assert.deepEqual(layout.moved({}, false, 10, -15), { x: 10, y: -15 });
  const styled = layout.patchLook(data, "names", { bold: true });
  assert.deepEqual(layout.patchLook(styled, "names", {}, true).looks.names, {});
  assert.equal(styled.looks.names.bold, true);
  assert.deepEqual(layout.reorder([1, 2, 3], 2, 0), [3, 1, 2]);
  assert.deepEqual(layout.reorder([1, 2, 3], 1, 3), [1, 2, 3]);
});

test("layer uploads share the photo budget, and hidden layers stay out of the guest payload", () => {
  const sample = "data:image/webp;base64,AAAA";
  const image = () => ({ id: randomUUID(), kind: "image", parent: "cover", look: {}, src: sample });
  const data = {
    ...invitation(),
    order: ["story"],
    cover: sample,
    photos: [sample],
    looks: {
      portrait: { hidden: true },
      storyText: { hidden: true },
      family: { title: "Private" },
    },
    extras: [image(), { ...image(), parent: "family" }, { ...image(), look: { hidden: true } }],
  };
  assert.equal(model.invitationSchema.safeParse(data).success, true);
  assert.equal(
    model.invitationSchema.safeParse({ ...data, extras: Array.from({ length: 6 }, image) }).success,
    false,
  );
  const stored = model.replacePhotos(data, ["cover", "gallery", "public", "private", "hidden"]);
  assert.deepEqual(model.photoPaths(stored), ["cover", "gallery", "public", "private", "hidden"]);
  const guestData = model.guestView(stored);
  assert.deepEqual(model.photoPaths(guestData), ["public"]);
  assert.equal(guestData.story, "");
  assert.equal(guestData.looks.family, undefined);
  assert.equal(guestData.extras.length, 1);
  assert.deepEqual(model.photoPaths(model.replacePhotos(guestData, ["signed"])), ["signed"]);
});

test("trying names preserves event days across a year boundary and carries only supplied fields into a new draft", () => {
  const { withDetails, createLink } = loadTs("lib/weddings/try-on.ts");
  const details = { first: "અવનિ", second: "Aditi", city: "Surat", time: "2029-01-01T16:10" };
  for (const theme of model.themeList) {
    const sample = model.example(theme);
    const preview = withDetails(sample, details);
    assert.equal(preview.ceremony.time, details.time);
    assert.equal(preview.first, details.first);
    assert.equal(preview.second, details.second);
    assert.equal(preview.city, details.city);
    for (const [i, event] of sample.events.entries()) {
      const adjusted = preview.events[i];
      assert.equal(adjusted.time.slice(11), event.time.slice(11));
      const day = (time) => Date.parse(time.slice(0, 10));
      assert.equal(
        day(adjusted.time) - day(details.time),
        day(event.time) - day(sample.ceremony.time),
      );
    }
    const blank = model.emptyInvitation(theme);
    const draft = withDetails(blank, details);
    assert.deepEqual(draft, {
      ...blank,
      first: details.first,
      second: details.second,
      city: details.city,
      ceremony: { ...blank.ceremony, time: details.time },
    });
    assert.equal(createLink(theme, details), "/weddings/create?theme=" + theme + "&personal=1");
    assert.equal(createLink(theme, null), "/weddings/create?theme=" + theme);
    assert.deepEqual(sample, model.example(theme));
  }
});
