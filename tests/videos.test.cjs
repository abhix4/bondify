const test = require("node:test");
const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const loadTs = require("./load-ts.cjs");

const { stories, weddingCards, illustrated } = loadTs("lib/videos/stories.ts");
const groups = ["north", "south", "east", "west", "central", "hills"];
function groupsIn(folder) {
  return Object.fromEntries(
    groups.map((name) => ["./" + name, loadTs("lib/videos/" + folder + "/" + name + ".ts")]),
  );
}
const regionData = groupsIn("traditions");
const regional = loadTs("lib/videos/traditions/index.ts", regionData);
const { traditions } = regional;
const invitation = loadTs("lib/videos/invitation.ts", {
  "./traditions": regional,
  "./stories": { stories, weddingCards, illustrated },
});
const stationery = loadTs("lib/videos/stationery.ts");
const {
  templates,
  blankDetails,
  newEvent,
  sampleDetails,
  changeLanguage,
  milestoneText,
  invitationText,
  timeline,
  isStreet,
  gallerySample,
  posterTime,
  venueFor,
  occasions,
  supports,
  editorPath,
  width,
  height,
} = invitation;
// Fixed silhouette paths are drawn in browsers. Only the lettering and layer order matter here.
global.Path2D = class {};
test.after(() => delete global.Path2D);
const actors = Object.fromEntries(
  ["cavalcade", "motorcade", "flotilla", "rickshaw", "procession", "festivities"].map((name) => [
    "../" + name,
    loadTs("lib/videos/" + name + ".ts"),
  ]),
);
const programs = loadTs(
  "lib/videos/films/index.ts",
  Object.fromEntries(
    ["courts", "water", "travel", "festivals", "cards", "illustrated", "ceremonies"].map((name) => [
      "./" + name,
      loadTs("lib/videos/films/" + name + ".ts", {
        "../stationery": stationery,
        ...(name === "ceremonies" && {
          "../traditions": regional,
          "./accents": loadTs("lib/videos/films/accents.ts"),
          ...groupsIn("films"),
        }),
      }),
    ]),
  ),
);
const render = loadTs("lib/videos/render.ts", {
  "./invitation": invitation,
  "./films": programs,
  "./films/stage": loadTs("lib/videos/films/stage.ts", {
    ...actors,
    "./celebrations": loadTs("lib/videos/films/celebrations.ts", { "../stationery": stationery }),
  }),
  "./journey": loadTs("lib/videos/journey.ts", {
    "./rickshaw": actors["../rickshaw"],
    "./procession": actors["../procession"],
  }),
  "./festivities": actors["../festivities"],
  "./heritage": loadTs("lib/videos/heritage.ts"),
  "./scenic": loadTs("lib/videos/scenic.ts"),
  "./botanical": loadTs("lib/videos/botanical.ts"),
  "./ornament": loadTs("lib/videos/ornament.ts"),
});
const { recordingType, soundtrack } = loadTs("lib/videos/export.ts", {
  "./invitation": invitation,
  "./render": render,
});

function frame(template, details, time, photos = [], layers) {
  const text = [];
  const images = [];
  const gradient = { addColorStop() {} };
  const art = {
    layers,
    cover: { naturalWidth: 1080, naturalHeight: 720 },
    lake: { naturalWidth: 1051, naturalHeight: 1496 },
  };
  const pen = new Proxy(
    {
      canvas: { width, height },
      globalAlpha: 1,
      arc: (_x, _y, radius) => assert.ok(radius >= 0, template.id + " arc at " + time),
      ellipse: (_x, _y, rx, ry) =>
        assert.ok(rx >= 0 && ry >= 0, template.id + " ellipse at " + time),
      measureText: (s) => ({ width: s.length * 10 }),
      fillText: (value) => text.push(value),
      drawImage: (image) => images.push(image),
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
    },
    { get: (target, key) => target[key] ?? (() => {}) },
  );
  render.drawFrame(pen, { template, details, art, photos }, time);
  const { sceneSeconds } = timeline(details, photos.length, template);
  if (!template.story && time < sceneSeconds && template.id !== "mirror")
    assert.ok(images.includes(art.cover), template.id);
  const result = { text, photos: images.filter((i) => photos.includes(i)) };
  if (layers) result.foregrounds = images.filter((i) => Object.values(layers).includes(i));
  return result;
}

test("invitation dates and times preserve the entered wall time, including midnight", () => {
  const empty = blankDetails("Wedding");
  const text = invitationText({
    ...empty,
    events: [{ ...empty.events[0], date: "2028-02-29", time: "00:15" }, newEvent(1, "Dinner")],
  });
  assert.equal(text.events[0].date, "29 February 2028");
  assert.match(text.events[0].time, /^12:15\s*am$/i);
  assert.equal(text.events[1].time, "");
  assert.equal(text.events[1].date, "");
});

test("the video gallery only offers marriage-related occasions", () => {
  assert.deepEqual(occasions, [
    "Wedding",
    "Save the date",
    "Engagement",
    "Reception",
    "Anniversary",
  ]);
  for (const template of templates) {
    assert.ok(template.occasions.length > 0, template.id);
    assert.ok(
      template.occasions.every((occasion) => occasions.includes(occasion)),
      template.id,
    );
    assert.doesNotMatch(template.tags, /birthday|housewarming|griha pravesh/i);
  }
});

test("each occasion has compatible templates and links that reopen the chosen form", () => {
  assert.equal(new Set(templates.map((t) => t.id)).size, templates.length);
  for (const occasion of occasions) {
    const matches = templates.filter((t) => supports(t, occasion));
    assert.ok(matches.length >= 2, occasion);
    for (const template of matches) {
      const url = new URL(editorPath(template, occasion), "https://example.test");
      assert.equal(url.searchParams.get("template"), template.id);
      assert.equal(url.searchParams.get("occasion"), occasion);
      const sample = sampleDetails(occasion, "en", template);
      const result = frame(template, invitationText(sample), 2).text;
      assert.ok(result.includes(sample.first));
      assert.ok(result.includes("&"));
      assert.ok(result.includes(sample.second));
    }
  }
});

test("gallery examples have their own dates and venues and stay out of the blank form", () => {
  const venues = new Set();
  for (const template of templates) {
    const occasion = template.occasions[0];
    const sample = sampleDetails(occasion, "en", template);
    const event = invitationText(sample).events[0];
    assert.ok(event.date);
    assert.ok(event.venue);
    venues.add(event.venue);
    const blank = blankDetails(occasion);
    assert.equal(blank.first, "");
    assert.equal(blank.events[0].venue, "");
    assert.equal(blank.events[0].date, "");
  }
  assert.equal(venues.size, templates.length);
});

test("the closing seal follows name order and keeps Indic clusters intact", () => {
  const couple = { ...sampleDetails("Wedding"), first: "Mira", second: "आदित्य", reverse: true };
  assert.equal(
    frame(
      templates.find((t) => t.id === "palace"),
      invitationText(couple),
      12,
    ).text[0],
    "आM",
  );
});

test("all templates render personal details and the optional portrait only in their scenes", () => {
  const empty = blankDetails("Wedding");
  const details = invitationText({
    ...empty,
    first: "  रीमा ",
    second: "Dev",
    events: [{ ...newEvent(0, "Sangeet"), date: "2030-01-09", venue: "Jaipur" }],
    message: "See you there",
  });
  const portrait = { naturalWidth: 640, naturalHeight: 480 };
  const date = details.events[0].date;
  assert.ok(existsSync("public" + soundtrack));
  assert.equal(timeline(details, 1).duration, 15);
  for (const template of templates) {
    assert.ok(existsSync("public" + render.artworkPath(template)));
    const { startAt, duration } = timeline(details, 1, template);
    const cover = frame(template, details, posterTime(template), [portrait]);
    assert.ok(cover.text.includes("रीमा"));
    assert.deepEqual(cover.photos, []);
    const event = frame(template, details, startAt(1) + 2, [portrait]);
    assert.deepEqual(event.text.sort(), ["Sangeet", date, "Jaipur"].sort(), template.id);
    assert.deepEqual(event.photos, []);
    assert.deepEqual(frame(template, details, startAt(2) + 2, [portrait]), {
      text: ["रीमा & Dev", "See you there"],
      photos: [portrait],
    });
    assert.deepEqual(frame(template, details, duration).text, [
      "रीD",
      "रीमा & Dev",
      "See you there",
      date.toUpperCase(),
    ]);
  }
});

test("event order, names, family, photos, and RSVP appear in the right scenes", () => {
  const template = templates.find((t) => t.id === "palace");
  const sample = sampleDetails("Wedding");
  const events = ["Haldi", "Mehndi", "Sangeet"].map((name, i) => newEvent(i + 1, name));
  const details = invitationText({
    ...sample,
    reverse: true,
    firstFamily: "Mira family",
    secondFamily: "Aditya family",
    events: [...events, sample.events[0], newEvent(4, "Reception")],
    rsvp: "RSVP to Riya",
  });
  const photos = Array.from({ length: 3 }, () => ({ naturalWidth: 400, naturalHeight: 640 }));
  const { duration } = timeline(details, photos.length);
  assert.equal(duration, 50);
  const at = (t) => frame(template, details, t, photos);
  assert.equal(at(2).text.at(-1), "12 FEBRUARY 2028");
  assert.deepEqual(at(7).text, ["Aditya", "Aditya family", "Mira", "Mira family"]);
  for (let i = 0; i < 5; i++) assert.equal(at(12 + 5 * i).text[0], details.events[i].event);
  for (let i = 0; i < 3; i++) assert.equal(at(37 + 5 * i).photos[0], photos[i]);
  assert.equal(at(duration).text.at(-1), "RSVP to Riya");
});

test("changing language updates the defaults and preserves custom names, events, and messages", () => {
  const sample = sampleDetails("Engagement");
  const hindi = changeLanguage(
    { ...sample, events: [...sample.events, newEvent(1, "Garden party")], message: "Come for tea" },
    "hi",
  );
  assert.equal(hindi.events[0].event, "सगाई");
  assert.equal(hindi.first, sample.first);
  const marathi = changeLanguage(hindi, "mr");
  assert.equal(marathi.greeting, "साखरपुडा समारंभ");
  assert.equal(marathi.events[1].event, "Garden party");
  assert.equal(marathi.message, "Come for tea");
  assert.equal(changeLanguage(marathi, "en").events[0].event, "Engagement");
});

test("wedding anniversary years use correct ordinal endings", () => {
  const sample = sampleDetails("Anniversary");
  for (const ordinal of ["1st", "2nd", "3rd", "11th", "12th", "13th", "21st", "102nd", "113th"]) {
    assert.equal(
      milestoneText({ ...sample, milestone: ordinal.slice(0, -2) }),
      ordinal + " Anniversary",
    );
  }
  assert.equal(milestoneText(sample), "25th Anniversary");
});

test("the recorder prefers MP4 and can fall back to WebM or report an unsupported browser", () => {
  assert.equal(recordingType(false), undefined);
  global.HTMLCanvasElement = class {
    captureStream() {}
  };
  global.MediaRecorder = { isTypeSupported: () => true };
  try {
    assert.match(recordingType(true), /^video\/mp4;.*mp4a/);
    assert.match(recordingType(false), /^video\/mp4;/);
    global.MediaRecorder.isTypeSupported = (type) => type.startsWith("video/webm");
    assert.match(recordingType(true), /^video\/webm;.*opus/);
    global.MediaRecorder.isTypeSupported = () => false;
    assert.equal(recordingType(false), undefined);
  } finally {
    delete global.HTMLCanvasElement;
    delete global.MediaRecorder;
  }
});

test("each street preview visits three events and returns to the couple while new forms start with one", () => {
  const stories = templates.filter((t) => isStreet(t) && !t.story);
  assert.deepEqual(
    stories.map((t) => t.id),
    ["jaipur", "jodhpur"],
  );
  for (const template of stories) {
    const sample = gallerySample(template, "Wedding");
    const { sceneSeconds, duration } = timeline(sample, 0, template);
    assert.equal(duration, 45);
    const own = blankDetails("Wedding");
    assert.equal(timeline(own, 0, template).duration, 27);
    assert.equal(own.events.length, 1);
    assert.deepEqual(sample.events.map(venueFor), [
      template.id === "jaipur" ? "mehndi" : "haldi",
      "sangeet",
      "vows",
    ]);
    const opening = frame(template, sample, posterTime(template)).text;
    assert.ok(opening.includes(sample.events[2].date.toUpperCase()));
    for (const [i, event] of sample.events.entries()) {
      const start = sceneSeconds * (i + 1);
      const full = frame(template, sample, start + 3).text;
      assert.equal(full[0], event.event);
      assert.deepEqual(frame(template, sample, start + 0.1).text, full);
      assert.deepEqual(frame(template, sample, start + 6.75).text, full);
    }
    assert.ok(frame(template, sample, duration).text.includes(sample.message));
  }
});
test("automatic and explicit event settings survive localisation and reordering", () => {
  for (const [title, expected] of [
    ["मेहंदी", "mehndi"],
    ["Haldi brunch", "haldi"],
    ["हळद", "haldi"],
    ["संगीत", "sangeet"],
    ["शुभविवाह", "vows"],
    ["Reception", "sangeet"],
  ]) {
    assert.equal(venueFor(newEvent(0, title)), expected);
  }
  const own = blankDetails("Wedding");
  own.events.unshift({ ...newEvent(1, "Mehndi"), setting: "sangeet" });
  const translated = changeLanguage(own, "mr");
  translated.events.reverse();
  assert.deepEqual(invitationText(translated).events.map(venueFor), ["vows", "sangeet"]);
  const street = templates.find(isStreet);
  assert.equal(timeline(translated, 0, street).venueAt(2), "sangeet");
  translated.events[1].setting = "original";
  assert.equal(timeline(translated, 0, street).venueAt(2), null);
  assert.ok(frame(street, translated, 21).text.includes(translated.events[1].event));
});
test("street timing accommodates family details, photos and RSVP together", () => {
  const template = templates.find((t) => t.id === "jodhpur");
  const details = {
    ...gallerySample(template, "Wedding"),
    firstFamily: "Daughter of V & R",
    rsvp: "Please reply by Friday",
  };
  const photos = [
    { naturalWidth: 500, naturalHeight: 700 },
    { naturalWidth: 720, naturalHeight: 1280 },
  ];
  const timing = timeline(details, photos.length, template);
  assert.equal(timing.duration, 63);
  assert.ok(frame(template, details, 12, photos).text.includes(details.firstFamily));
  assert.deepEqual(frame(template, details, 49, photos).photos, [photos[0]]);
  const last = frame(template, details, 60, photos);
  assert.deepEqual(last.photos, [photos[1]]);
  assert.ok(last.text.includes(details.rsvp));
});

test("explicit venue lines and long signatures survive each invitation layout", () => {
  for (const template of templates) {
    const sample = gallerySample(template, template.occasions[0]);
    const lines = ["Garden entrance", "Lake View Road"];
    const details = {
      ...sample,
      first: "Ananyalakshmi Venkataraman",
      second: "Krishnachandra Subramanian",
      events: sample.events.map((e) => ({ ...e, venue: lines.join("\n") })),
    };
    const timing = timeline(details, 0, template);
    const at = (i) => frame(template, details, timing.startAt(i) + timing.secondsAt(i) / 2).text;
    const venue = at(timing.eventsStart);
    assert.deepEqual(
      venue.filter((line) => lines.includes(line)),
      lines,
      template.id,
    );
    const closing = at(timing.closing);
    assert.ok(closing.includes(details.first), template.id);
    assert.ok(closing.includes("& " + details.second), template.id);
  }
});

test("each new invitation has its own director and every chapter is seekable", () => {
  const films = [...stories, ...traditions];
  const ids = films.map((s) => s.id).sort();
  assert.equal(stories.length, 30 + weddingCards.length + illustrated.length);
  assert.equal(traditions.length, 32);
  assert.equal(weddingCards.length, 12);
  assert.equal(templates.length, 16 + films.length);
  assert.deepEqual(Object.keys(programs.films).sort(), ids);
  assert.equal(new Set(Object.values(programs.films)).size, ids.length);
  assert.equal(new Set(films.map((t) => t.story.concept)).size, ids.length);
  assert.equal(templates.filter(isStreet).length, 2);
  const lengths = new Set();
  for (const template of stories) {
    assert.ok(templates.includes(template));
    const details = gallerySample(template, "Wedding");
    const timing = timeline(details, 0, template);
    lengths.add(timing.duration);
    assert.equal(timing.venueAt(1), template.story.start.toLowerCase());
    assert.equal(timing.celebrationAt(1), template.story.start.toLowerCase());
    assert.equal(timing.celebrationAt(2), "sangeet");
    assert.equal(timing.celebrationAt(3), undefined);
    assert.equal(timing.venueAt(2), "sangeet");
    assert.equal(timing.venueAt(3), "destination");
    const opening = frame(template, details, posterTime(template));
    assert.ok(
      opening.text.includes(details.first) && opening.text.includes(details.second),
      template.id,
    );
    for (let i = 0; i <= timing.closing; i++) {
      const start = timing.startAt(i);
      const end = start + timing.secondsAt(i);
      assert.equal(timing.indexAt(start), i);
      assert.equal(timing.indexAt(end - 0.01), i);
      assert.equal(timing.startAt(i + 1), end);
    }
    assert.equal(timing.indexAt(timing.duration), timing.closing);
    const event = frame(template, details, timing.startAt(3) + 3).text;
    assert.ok(event.includes(template.sample.venue), template.id);
    assert.ok(
      frame(template, details, timing.startAt(4) + 3).text.includes(details.message),
      template.id,
    );
    const extended = timeline({ ...details, firstFamily: "Family" }, 3, template);
    assert.equal(extended.duration, timing.duration + 7 + 12);
  }
  assert.ok(lengths.size > 5);
});

test("camera and layout choreography stay distinct without pictures, titles or cast", () => {
  const traces = new Set();
  for (const [id, film] of Object.entries(programs.films)) {
    const trace = [];
    const gradient = { addColorStop() {} };
    const p = new Proxy(
      {
        canvas: { width, height },
        globalAlpha: 1,
        createLinearGradient: () => gradient,
        createRadialGradient: () => gradient,
      },
      {
        get(target, key) {
          if (key in target) return target[key];
          return (...args) => {
            if (["translate", "rotate", "scale", "clip", "transform"].includes(key))
              trace.push([key, ...args]);
          };
        },
      },
    );
    for (const [i, kind, t] of [
      [0, "cover", 0.7],
      [0, "cover", 4],
      [1, "event", 3],
      [1, "event", 7.5],
      [2, "closing", 4],
    ]) {
      const mark =
        (k) =>
        (...args) =>
          trace.push([k, ...args.slice(0, 4).filter((n) => typeof n === "number")]);
      film({
        p,
        t,
        local: t,
        index: i,
        timing: { paintingAt: () => undefined, venueAt: () => null },
        kind,
        u: t / 8,
        enter: Math.min(1, t / 1.35),
        exit: t > 7 ? 0.55 : 0,
        picture: mark("picture"),
        text: mark("text"),
        venue: mark("venue"),
        ganapati() {},
        layer: mark("layer"),
        actor() {},
      });
    }
    const signature = JSON.stringify(trace);
    assert.ok(!traces.has(signature), id + " repeated an existing timeline");
    traces.add(signature);
  }
});

test("transitions draw safely when an iris opens or closes down to a point", () => {
  for (const template of [...stories, ...traditions]) {
    const details = gallerySample(template, "Wedding");
    const timing = timeline(details, 0, template);
    const change = timing.startAt(1);
    for (const offset of [-1.099, -0.55, -0.001, 0, 0.001, 0.75, 1.349]) {
      frame(template, details, change + offset);
    }
  }
});

test("the two chapters share a cut and can be sought in either direction", () => {
  for (const template of templates.filter((item) => !item.story && !isStreet(item))) {
    const details = gallerySample(template, template.occasions[0]);
    const cut = timeline(details, 0, template).startAt(1);
    const read = (offset) => frame(template, details, cut + offset).text;
    const first = read(-1);
    const second = read(1);
    assert.deepEqual(read(0), [...first, ...second], template.id);
    assert.deepEqual(read(-1), first);
    assert.deepEqual(read(1), second);
  }
});

function drawnImages(scene, time) {
  const gradient = { addColorStop() {} };
  const draws = [];
  const pen = new Proxy(
    {
      canvas: { width, height },
      globalAlpha: 1,
      drawImage(image, ...rect) {
        draws.push({ image, rect, opacity: this.globalAlpha });
      },
      measureText: (text) => ({ width: text.length * 10 }),
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
    },
    { get: (target, key) => target[key] ?? (() => {}) },
  );
  render.drawFrame(pen, scene, time);
  return draws;
}

test("Sikh pavilion uses animated figures by default and respects manual scene choices", () => {
  const template = traditions.find((item) => item.id === "sikh");
  const details = gallerySample(template, "Wedding");
  const cover = { naturalWidth: 1080, naturalHeight: 1080 };
  const detail = { ...cover };
  const scene = { template, details, art: { cover, detail, lake: cover } };
  const timing = timeline(details, 0, template);
  for (let i = 0; i <= timing.closing; i++) {
    assert.deepEqual(drawnImages(scene, timing.startAt(i) + 3), []);
  }
  const time = timing.startAt(1) + 3;
  for (const [setting, image] of [["original", cover], ["destination", detail]]) {
    details.events[0].setting = setting;
    assert.deepEqual(drawnImages(scene, time).map((draw) => draw.image), [image]);
  }
});

test("regional artwork dissolves on a change and holds the camera on a shared painting", () => {
  const template = traditions.find((item) => item.id === "bengali");
  const details = gallerySample(template, "Wedding");
  const cover = { naturalWidth: 1080, naturalHeight: 1080 };
  const detail = { ...cover };
  const scene = { template, details, art: { cover, detail, lake: cover } };
  const cut = timeline(details, 0, template).startAt(1);
  const at = (offset) => drawnImages(scene, cut + offset);
  const middle = at(0.34);
  assert.equal(middle.length, 2);
  assert.equal(middle[0].image, cover);
  assert.equal(middle[1].image, detail);
  assert.ok(Math.abs(middle[1].opacity - 0.5) < 1e-6);
  assert.deepEqual(at(0.8).map((draw) => draw.image), [detail]);
  assert.deepEqual(at(0.34), middle, "seeking backwards must reproduce the same blend");

  details.events[0].setting = "original";
  assert.equal(at(0.34).length, 1);
  const before = at(-0.001)[0].rect;
  const after = at(0.001)[0].rect;
  assert.ok(before.every((value, i) => Math.abs(value - after[i]) < 0.1));
});

test("Raj Kankotri opens once and turns to the correct illustrated ceremony", () => {
  const template = templates.find((item) => item.id === "kankotri");
  const details = gallerySample(template, "Wedding");
  const timing = timeline(details, 0, template);
  const plate = (name) => ({ name, naturalWidth: 720, naturalHeight: 720 });
  const layers = { rajDoors: plate("doors"), rajSwing: plate("swing") };
  const inserts = Object.fromEntries(
    Object.keys(template.story.inserts).map((key) => [key, plate(key)]),
  );
  const art = { cover: plate("garden"), lake: plate("vows"), layers, inserts };
  const at = (t) => drawnImages({ template, art, details }, t).map((d) => d.image.name);
  assert.equal(at(0).filter((name) => name === "doors").length, 2);
  const cover = ["garden", "ganapati", "swing"];
  assert.deepEqual(at(posterTime(template)), cover);
  for (const [index, ceremony] of ["mehndi", "sangeet", "wedding"].entries()) {
    const start = timing.startAt(index + 1);
    const page = ["garden", "ganapati", ceremony];
    assert.deepEqual(at(start + 2), page);
    assert.deepEqual(at(start - 0.5).slice(-3), page);
    assert.deepEqual(at(start), page);
  }
  assert.deepEqual(at(timing.duration), cover);
  details.events[0].event = "Haldi";
  assert.deepEqual(at(timing.startAt(1)), ["garden", "ganapati", "haldi"]);
  details.events[0].setting = "vows";
  assert.deepEqual(at(timing.startAt(1)), ["garden", "ganapati", "vows"]);
  details.events[0].setting = "original";
  assert.deepEqual(at(timing.startAt(1)), cover);
});

test("Goa Getaway tracks both venues behind one scooter through a change of scene", async () => {
  const template = templates.find((item) => item.id === "goa-scooter");
  const details = gallerySample(template, "Wedding");
  const timing = timeline(details, 0, template);
  const panorama = async (path) => {
    const meta = await require("sharp")("public" + path).metadata();
    assert.ok(Math.abs(meta.height - (meta.width * 9) / 16) <= 2, path);
    return { naturalWidth: meta.width, naturalHeight: meta.height };
  };
  const cover = await panorama(render.artworkPath(template));
  const inserts = {};
  for (const [key, file] of Object.entries(template.story.inserts))
    inserts[key] = await panorama("/videos/illustrated/videos/stories/" + file + ".webp");
  assert.equal(new Set(Object.values(template.story.inserts)).size, 4);
  const layers = { goaRiders: { ...cover }, goaPillar: { ...cover } };
  const scene = { template, details, art: { cover, inserts, layers } };
  const cut = timing.startAt(2);
  const positions = (t) => {
    const draws = drawnImages(scene, t);
    for (const layer of Object.values(layers))
      assert.equal(draws.filter((d) => d.image === layer).length, 1);
    return draws.filter((d) => d.image !== cover && d.rect.length === 8);
  };
  const after = positions(cut + 0.001);
  const before = positions(cut - 0.001);
  for (const pair of [before, after]) {
    assert.equal(pair.length, 2);
    assert.equal(pair[0].image, inserts.mehndi);
    assert.equal(pair[1].image, inserts.sangeet);
    assert.ok(Math.abs(pair[0].rect[4] + pair[0].rect[6] - pair[1].rect[4]) <= 1.01);
  }
  for (let i = 0; i < 2; i++) {
    const step = before[i].rect[4] - after[i].rect[4];
    assert.ok(step > 0 && step < 1, "Scenery must travel smoothly to the left");
  }
  details.events[0].event = "Haldi";
  assert.equal(positions(cut)[0].image, inserts.haldi);
  details.events[0].setting = "original";
  assert.equal(positions(cut).length, 1);
});

for (const id of ["tulsi-aangan", "haldi-noon", "agni-pheras"]) {
  test(id + " keeps its portrait paintings intact across automatic scene changes", async () => {
    const template = templates.find((item) => item.id === id);
    const portrait = async (path) => {
      const { width: w, height: h } = await require("sharp")("public" + path).metadata();
      assert.ok(Math.abs(w / h - width / height) < 0.001, path);
      return { naturalWidth: w, naturalHeight: h };
    };
    const cover = await portrait(render.artworkPath(template));
    const details = gallerySample(template, "Wedding");
    const inserts = {};
    if (template.story.inserts) {
      const extraEvent = template.story.start === "Haldi" ? "Mehndi" : "Haldi";
      details.events.push({ ...details.events[0], id: 3, event: extraEvent });
      for (const [name, file] of Object.entries(template.story.inserts)) {
        inserts[name] =
          file === template.art
            ? cover
            : await portrait("/videos/illustrated/videos/stories/" + file + ".webp");
      }
    }
    const timing = timeline(details, 0, template);
    const transition = { naturalWidth: 100, naturalHeight: 100 };
    const layer = id === "agni-pheras" ? "palaceNight" : "dupatta";
    const scene = {
      template,
      details,
      art: { cover, lake: cover, inserts, layers: { [layer]: transition } },
    };
    const at = (page) => inserts[timing.paintingAt(page)] ?? cover;
    for (let page = 0; page <= timing.closing; page++) {
      const image = at(page);
      for (const offset of [0, 1, 4]) {
        const draws = drawnImages(scene, timing.startAt(page) + offset);
        const paintings = draws.filter((d) => d.image !== transition);
        assert.equal(paintings.length, 1);
        assert.equal(paintings[0].image, image);
        const [sx, sy, sw, sh, ...destination] = paintings[0].rect;
        // Rounding the painted aspect ratio may trim a fraction of a pixel on each edge.
        assert.ok(sx < 1 && sy < 1);
        assert.ok(image.naturalWidth - (sx + sw) < 1 && image.naturalHeight - (sy + sh) < 1);
        assert.deepEqual(destination, [0, 0, width, height]);
        if (!offset)
          assert.equal(
            draws.some((d) => d.image === transition),
            page > 0 && at(page - 1) !== image,
          );
      }
    }
  });
}

test("the mail slot, terrace and ceremony props appear in the intended shots", () => {
  const props = Object.fromEntries(
    [
      "letterbox",
      "rose",
      "balcony",
      "varmalaCouple",
      "pranamCouple",
      "kalashPot",
      "gardenia",
      "toran",
    ].map((name) => [name, { name, naturalWidth: 520, naturalHeight: 780 }]),
  );
  function shot(id, t) {
    const template = templates.find((item) => item.id === id);
    const details = gallerySample(template, "Wedding");
    const { foregrounds } = frame(template, details, t ?? posterTime(template), [], props);
    return foregrounds.map((plane) => plane.name);
  }
  assert.ok(shot("post-delivered", 0.72).includes("letterbox"));
  assert.ok(!shot("post-delivered").includes("letterbox"));
  const terrace = shot("varmala");
  assert.ok(terrace.includes("varmalaCouple"));
  assert.ok(terrace.indexOf("balcony") > terrace.indexOf("varmalaCouple"));
  assert.ok(terrace.lastIndexOf("rose") > terrace.indexOf("balcony"));
  assert.ok(shot("pranam").includes("pranamCouple"));
  assert.ok(shot("mangal-kalash").includes("kalashPot"));
  assert.ok(shot("vows").includes("gardenia"));
  assert.ok(shot("tulsi-aangan").includes("toran"));
});

test("venue controls override the default location and survive switching templates", () => {
  const details = invitationText(sampleDetails("Wedding"));
  const template = stories[0];
  const selected = () => timeline(details, 0, template).venueAt(1);
  assert.equal(selected(), "destination");
  for (const setting of ["vows", "mehndi", "sangeet", "haldi", "original", "destination"]) {
    details.events[0].setting = setting;
    assert.equal(selected(), setting === "original" ? null : setting);
    assert.equal(timeline(details, 0, template).celebrationAt(1), undefined);
  }
  assert.equal(
    timeline(
      details,
      0,
      templates.find((t) => t.id === "jaipur"),
    ).venueAt(1),
    "vows",
  );
  assert.equal(
    timeline(
      details,
      0,
      templates.find((t) => t.id === "garden"),
    ).venueAt(1),
    null,
  );
  assert.equal(selected(), "destination");
  const own = blankDetails("Wedding");
  assert.equal(own.events.length, 1);
  assert.equal(
    timeline(own, 0, template).duration,
    template.story.pace.reduce((a, b) => a + b, 0),
  );
});

test("wedding card artwork follows the event and yields to an explicit setting", () => {
  for (const template of weddingCards) {
    assert.equal(template.style, "Wedding cards");
    for (const file of Object.values(template.story.inserts ?? {}))
      assert.ok(existsSync("public/videos/illustrated/videos/stories/" + file + ".webp"), file);
  }
  const miniature = weddingCards.find((t) => t.id === "chitrakatha");
  const own = { ...gallerySample(miniature, "Wedding"), firstFamily: "Mehta family" };
  const timing = timeline(own, 2, miniature);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(timing.paintingAt), [
    undefined,
    undefined,
    "haldi",
    "sangeet",
    "wedding",
    undefined,
    undefined,
  ]);
  own.events[1].setting = "vows";
  own.events.reverse();
  const edited = timeline(own, 0, miniature);
  assert.equal(edited.paintingAt(2), "wedding");
  assert.equal(edited.paintingAt(3), undefined);
  assert.equal(edited.venueAt(3), "vows");
  assert.equal(edited.paintingAt(4), "haldi");
});

test("the illustrated collection has distinct covers and follows the chosen ceremony", () => {
  const { illustratedFilms } = loadTs("lib/videos/films/illustrated.ts", {
    "../stationery": stationery,
  });
  assert.deepEqual(illustrated.map((item) => item.id).sort(), Object.keys(illustratedFilms).sort());
  assert.equal(new Set(illustrated.map(render.artworkPath)).size, illustrated.length);
  assert.deepEqual(
    templates.filter((item) => item.style === "Illustrated"),
    illustrated,
  );
  for (const template of illustrated) {
    const details = gallerySample(template, "Wedding");
    const timing = timeline(details, 0, template);
    const inserts = template.story.inserts ?? {};
    const order = [template.story.start.toLowerCase(), "sangeet", "wedding"];
    for (const [index, ceremony] of order.entries()) {
      const name = inserts[ceremony];
      assert.equal(timing.paintingAt(index + 1), name ? ceremony : undefined, template.id);
      if (name)
        assert.ok(existsSync("public/videos/illustrated/videos/stories/" + name + ".webp"), name);
      details.events[index].setting = "original";
      assert.equal(timing.paintingAt(index + 1), undefined);
      assert.equal(timing.venueAt(index + 1), null);
    }
  }
});

test("illustrated events switch to the selected lake and back to their own scenery", () => {
  for (const template of illustrated) {
    const details = gallerySample(template, "Wedding");
    const cover = { naturalWidth: 1080, naturalHeight: 1440 };
    const lake = { ...cover };
    const scene = { template, details, art: { cover, lake } };
    const time = timeline(details, 0, template).startAt(1) + 3;
    const showsLake = () => drawnImages(scene, time).some((draw) => draw.image === lake);
    assert.equal(showsLake(), false, template.id);
    details.events[0].setting = "vows";
    assert.equal(showsLake(), true, template.id);
    details.events[0].setting = "auto";
    assert.equal(showsLake(), false, template.id);
  }
});

test("the illustrated invitation layers can be sought independently of playback", () => {
  const layers = Object.fromEntries(
    [
      "honeymoon",
      "stationCouple",
      "jadeCard",
      "camellias",
      "lavani0",
      "lavani1",
      "lavani2",
      "lavani3",
    ].map((name) => [name, { name, naturalWidth: 580, naturalHeight: 600 }]),
  );
  function shot(id, time) {
    const template = illustrated.find((item) => item.id === id);
    const details = gallerySample(template, "Wedding");
    return frame(template, details, time ?? posterTime(template), [], layers).foregrounds.map(
      (image) => image.name,
    );
  }
  assert.deepEqual(shot("rose-post"), ["jadeCard", "camellias"]);
  assert.deepEqual(shot("rose-post", 7.5), ["jadeCard"]);
  assert.ok(shot("hill-road").includes("honeymoon"));
  assert.deepEqual(shot("platform"), ["stationCouple"]);
  assert.deepEqual(shot("rangoli-dance"), ["lavani1"]);
  assert.deepEqual(
    [2.7, 0.6, 1.3, 0.1, 2.7].map((t) => shot("rangoli-dance", t)[0]),
    ["lavani2", "lavani0", "lavani1", "lavani3", "lavani2"],
  );
});

function mockImages(decoded) {
  global.document = { fonts: { load: async () => [] } };
  global.Image = class {
    async decode() {
      decoded.push(this.src);
    }
  };
}

test("all invitation images preserve the source dimensions and transparent layers", async () => {
  const decoded = [];
  mockImages(decoded);
  try {
    const sharp = require("sharp");
    const checked = new Set();
    for (const template of templates) {
      decoded.length = 0;
      const art = await render.loadArtwork(template);
      const expected = new Set(
        [
          art.cover,
          art.detail,
          art.lake,
          ...Object.values(art.layers),
          ...Object.values(art.inserts),
        ]
          .filter(Boolean)
          .map((image) => image.src),
      );
      assert.deepEqual(new Set(decoded), expected, template.id);
      for (const src of expected) {
        if (checked.has(src)) continue;
        checked.add(src);
        assert.ok(src.startsWith("/videos/illustrated/"), src);
        const original = src
          .replace("/videos/illustrated/", "public/")
          .replace("/cake.webp", "/cake.svg");
        const before = await sharp(original).metadata();
        const after = await sharp("public" + src).metadata();
        assert.equal(after.format, "webp", src);
        assert.equal(after.width, before.width, src);
        assert.equal(after.height, before.height, src);
        if (before.hasAlpha) assert.ok(after.hasAlpha, src);
      }
    }
    assert.equal(checked.size, 163);
  } finally {
    delete global.document;
    delete global.Image;
  }
});

test("gallery stills load their foregrounds and skip other ceremony paintings", async () => {
  const loaded = [];
  mockImages(loaded);
  try {
    const goa = stories.find((item) => item.id === "goa-scooter");
    for (const template of [...weddingCards, ...illustrated, goa]) {
      const crest = template.story.inserts?.ganapati;
      loaded.length = 0;
      const still = await render.loadArtwork(template, true);
      assert.equal(loaded.length, (crest ? 2 : 1) + Object.keys(still.layers).length);
      assert.equal(Boolean(still.inserts.ganapati), Boolean(crest));
      assert.ok(!still.layers.letterbox);
      assert.ok(!still.layers.dupatta);
      assert.ok(!still.layers.palaceNight);
      loaded.length = 0;
      const full = await render.loadArtwork(template);
      assert.equal(new Set(loaded).size, loaded.length, template.id);
      if (template.id === "rangoli-dance") {
        assert.deepEqual(Object.keys(still.layers), ["lavani1"]);
        assert.equal(Object.keys(full.layers).length, 4);
      }
      if (template.id === "post-delivered") assert.ok(full.layers.letterbox);
      if (template.id === "kankotri") {
        assert.deepEqual(Object.keys(still.layers), ["rajSwing"]);
        assert.ok(full.layers.rajDoors);
        assert.ok(full.inserts.wedding);
      }
      if (template === goa) {
        assert.deepEqual(Object.keys(still.layers).sort(), ["goaCanopy", "goaRiders"]);
        assert.ok(full.layers.goaPillar);
      }
      if (template.id === "agni-pheras") {
        assert.deepEqual(Object.keys(still.layers), ["floatingDiya"]);
        assert.ok(full.layers.palaceNight);
      }
      if (template.id === "haldi-noon") {
        assert.ok(full.layers.dupatta);
        assert.equal(full.inserts.haldi, full.cover);
      }
      if (weddingCards.includes(template)) assert.ok(Object.keys(full.layers).length, template.id);
      for (const image of Object.values(full.layers))
        assert.ok(existsSync("public" + image.src), image.src);
      for (const [key, name] of Object.entries(template.story.inserts ?? {}))
        assert.equal(full.inserts[key].src, "/videos/illustrated/videos/stories/" + name + ".webp");
    }
  } finally {
    delete global.document;
    delete global.Image;
  }
});

test("regional programmes keep their own rituals, relative dates, artwork and wedding date", () => {
  const entries = Object.entries(regionData).flatMap(([key, data]) => data[key.slice(2)]);
  assert.deepEqual(entries.map((item) => item.id).sort(), traditions.map((t) => t.id).sort());
  assert.equal(new Set(entries.map((item) => item.region)).size, 6);
  assert.equal(new Set(entries.map((item) => item.label)).size, entries.length);
  for (const template of traditions) {
    const { id, tradition } = template;
    assert.ok(templates.includes(template));
    const details = gallerySample(template, "Wedding");
    const timing = timeline(details, 0, template);
    assert.equal(timing.closing, 4);
    assert.equal(tradition.programme.filter((item) => item.main).length, 1);
    const main = details.events.find((event) => event.id === 0);
    assert.equal(main.venue, template.sample.venue);
    assert.ok(
      frame(template, details, posterTime(template)).text.includes(main.date.toUpperCase()),
      id,
    );
    let previous = -Infinity;
    for (const [index, entry] of tradition.programme.entries()) {
      const i = timing.eventsStart + index;
      const event = details.events[index];
      const date = new Date(template.sample.date + "T" + entry.time + ":00Z");
      date.setUTCDate(date.getUTCDate() + entry.day);
      assert.ok(date.getTime() > previous, id);
      previous = date.getTime();
      if (entry.main) assert.equal(entry.day, 0);
      assert.equal(
        event.date,
        date.toLocaleDateString("en-IN", {
          timeZone: "UTC",
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      );
      assert.equal(event.event, entry.event);
      const cover = entry.artwork ? entry.artwork === "cover" : entry.main;
      assert.equal(timing.venueAt(i), cover ? null : "destination");
      assert.equal(timing.celebrationAt(i), undefined);
      assert.equal(timing.indexAt(timing.startAt(i)), i);
      const titles = frame(template, details, timing.startAt(i) + 3).text;
      assert.ok(titles.includes(entry.event) && titles.includes(event.venue), id);
    }
    assert.ok(frame(template, details, timing.duration).text.includes(details.message), id);
  }
});

test("the Jaipur pithi, procession and pheras have separate scenes and respect manual settings", () => {
  const template = traditions.find((item) => item.id === "rajasthani");
  const details = gallerySample(template, "Wedding");
  const timing = timeline(details, 0, template);
  assert.deepEqual([1, 2, 3].map(timing.paintingAt), ["haldi", undefined, undefined]);
  assert.equal(timing.venueAt(2), null);
  assert.equal(timing.venueAt(3), "destination");
  details.events[0].setting = "original";
  assert.equal(timing.paintingAt(1), undefined);
  assert.equal(timing.venueAt(1), null);
  details.events[0] = newEvent(4, "Lunch");
  assert.equal(timing.paintingAt(1), undefined);
});

test("regional editor suggestions add only headings and preserve entered wedding details", () => {
  for (const template of traditions) {
    const own = blankDetails("Wedding");
    const wedding = { ...own.events[0], date: "2030-12-25", time: "10:00", venue: "Our courtyard" };
    const events = invitation.applyProgramme(template.tradition, wedding, 6);
    assert.deepEqual(
      events.map((e) => e.event),
      invitation.eventSuggestions(template, own),
    );
    assert.deepEqual(events.map((e) => e.id).sort(), [0, 6, 7]);
    for (const item of events) {
      if (item.id === 0) assert.deepEqual(item, { ...wedding, event: item.event });
      else assert.deepEqual(item, newEvent(item.id, item.event));
    }
    const edited = { ...own, events: events.reverse(), firstFamily: "Rao" };
    events[0].setting = "original";
    events[1].setting = "destination";
    events[2].setting = "vows";
    const timing = timeline(edited, 2, template);
    assert.equal(timing.venueAt(2), null);
    assert.equal(timing.venueAt(3), "destination");
    assert.notEqual(timing.venueAt(4), "vows");
    assert.equal(timing.celebrationAt(4), undefined);
  }
});

test("regional posters load only the regional cover, and each full film has a unique pair of paintings", async () => {
  const assets = new Set();
  const decoded = [];
  mockImages(decoded);
  try {
    for (const template of traditions) {
      decoded.length = 0;
      await render.loadArtwork(template, true);
      assert.deepEqual(decoded, [render.artworkPath(template)]);
      assert.ok(existsSync("public/videos/illustrated/videos/layers/pavilion.webp"));
      decoded.length = 0;
      const art = await render.loadArtwork(template);
      const pair = [art.cover.src, art.detail.src];
      const inserts = Object.entries(template.story.inserts ?? {})
        .filter(([key]) => key !== "sky")
        .map(([, name]) => "/videos/illustrated/videos/stories/" + name + ".webp");
      assert.deepEqual(decoded.sort(), [...pair, ...inserts].sort());
      for (const file of inserts) assert.ok(existsSync("public" + file), file);
      assert.equal(art.lake, art.cover);
      for (const file of pair) {
        assert.ok(!assets.has(file), file);
        assets.add(file);
        const { width, height } = await require("sharp")("public" + file).metadata();
        assert.ok(width >= 720 && Math.abs(width / height - 1) < 0.03, file);
      }
    }
  } finally {
    delete global.document;
    delete global.Image;
  }
});

test("community image scenes keep editable copy and assets when seeking without a drawing context", () => {
  const { imageFilm } = loadTs("lib/videos/image-film.ts", { "./invitation": invitation });
  for (const template of traditions) {
    const details = gallerySample(template, "Wedding");
    details.first = "A & <B>";
    const art = {
      cover: { src: "cover.webp" },
      detail: { src: "detail.webp" },
      inserts: { sky: { src: "sky.webp" } },
    };
    const frameAt = imageFilm({ template, details, art });
    const timing = timeline(details, 0, template);
    const cover = frameAt(4);
    assert.match(cover, /A &amp; &lt;B&gt;/);

    assert.ok(cover.includes("/portraits/stage/pair-" + template.id + ".webp"));
    assert.doesNotMatch(cover, /pavilion|<mask|sky.webp/);
    assert.notEqual(frameAt(1), cover);
    const withPhoto = imageFilm({ template, details, art, photos: [{ src: "photo.webp" }] });
    const closing = withPhoto(timing.startAt(timing.closing) + 3);
    assert.match(closing, /photo.webp/);
    assert.doesNotMatch(closing, /cover.webp|pavilion-cast.webp|stage\/pair-/);
    assert.doesNotMatch(cover, /<canvas|NaN|undefined/);
    for (const [i, event] of details.events.entries()) {
      const shot = frameAt(timing.startAt(i + 1) + 3);

      const key =
        template.id === "sikh"
          ? "stage/milni" + (i + 1)
          : template.id === "tamil" && i === 0
            ? "swing"
            : template.id + (i + 1);
      assert.ok(shot.includes("/portraits/" + key + ".webp"), key);
      assert.doesNotMatch(shot, /pavilion|<mask|NaN|undefined/);
      if (template.id !== "sikh") assert.match(shot, /clip-path="url\(#scallop\)"/);
      assert.ok(shot.includes(event.date));
      assert.ok(shot.includes(event.time));
    }
    assert.equal(frameAt(4), cover);
  }
});

test("portrait artwork follows the ceremony after reordering and respects venue overrides", async () => {
  const { imageFilm } = loadTs("lib/videos/image-film.ts", { "./invitation": invitation });
  const { portraitAssets } = loadTs("lib/videos/portrait-scenes.ts");
  for (const template of traditions) {
    const { id } = template;

    const details = gallerySample(template, "Wedding");
    details.events.reverse();
    const timing = timeline(details, 0, template);
    const shot = () => imageFilm({ template, details, art: {} })(timing.startAt(1) + 3);
    assert.ok(shot().includes(id === "sikh" ? "milni3.webp" : id + "3.webp"));
    for (const url of portraitAssets(id)) {
      const metadata = await require("sharp")("public" + url).metadata();
      assert.equal(metadata.format, "webp");
      if (url.startsWith("/videos/portraits/" + id))
        assert.ok(Math.abs(metadata.width / metadata.height - 9 / 16) < 0.02);
    }
    details.events[0].setting = "original";
    assert.ok(shot().includes(id === "sikh" ? "/traditions/sikh.webp" : id + "0.webp"));
    details.events[0].setting = "destination";
    assert.ok(shot().includes(id === "sikh" ? "/traditions/sikh-detail.webp" : id + "1.webp"));
  }
});

test("community posters need only the cover and full playback declares every image", async () => {
  const { imageFilm } = loadTs("lib/videos/image-film.ts", { "./invitation": invitation });
  const { loadPortraitArtwork, portraitAssets } = loadTs("lib/videos/portrait-scenes.ts");
  const { stages } = loadTs("lib/videos/community-stage.ts");
  assert.deepEqual(new Set(Object.keys(stages)), new Set(traditions.map((t) => t.id)));
  const decoded = [];
  mockImages(decoded);
  try {
    for (const id of Object.keys(stages)) {
      const template = traditions.find((item) => item.id === id);
      const details = gallerySample(template, "Wedding");
      decoded.length = 0;
      const poster = await loadPortraitArtwork(id, true);
      const cover = imageFilm({ template, details, art: poster })(posterTime(template));
      assert.deepEqual(decoded, portraitAssets(id, true));
      assert.ok(decoded.length <= 8);
      assert.ok(decoded.includes("/videos/portraits/stage/pair-" + id + ".webp"));
      assert.deepEqual(
        new Set([...cover.matchAll(/href="([^"]+)"/g)].map((m) => m[1])),
        new Set(decoded),
        id,
      );
      decoded.length = 0;
      const art = await loadPortraitArtwork(id, false);
      assert.deepEqual(decoded, portraitAssets(id));
      const frame = imageFilm({ template, details, art });
      const timing = timeline(details, 0, template);
      const used = new Set();
      for (let page = 0; page <= timing.closing; page++) {
        for (const t of [0, 0.4, 2, 4, timing.secondsAt(page) - 0.18]) {
          const markup = frame(timing.startAt(page) + t);
          for (const [, src] of markup.matchAll(/href="([^"#]+)"/g)) used.add(src);
          assert.doesNotMatch(markup, /NaN|undefined|pavilion|<canvas/);
        }
      }
      for (const setting of ["original", "destination"]) {
        details.events[0].setting = setting;
        const markup = frame(timing.startAt(1) + 2);
        for (const [, src] of markup.matchAll(/href="([^"#]+)"/g)) used.add(src);
      }
      assert.deepEqual(used, new Set(decoded), id);
    }
  } finally {
    delete global.document;
    delete global.Image;
  }
});

test("each community pop-up opens, folds and reveals the next page on the same clock", () => {
  const { imageFilm } = loadTs("lib/videos/image-film.ts", { "./invitation": invitation });
  for (const template of traditions) {
    const details = gallerySample(template, "Wedding");
    details.firstFamily = "Prakash & Anjali";
    const photos = [{ src: "one.jpg" }, { src: "two.jpg" }];
    const timing = timeline(details, photos.length, template);
    const frame = imageFilm({ template, details, art: {}, photos });
    const family = timing.startAt(1);
    const reveal = frame(family);
    assert.match(reveal, /popDoors.webp|#bloom/);
    assert.doesNotMatch(frame(family + 1.5), /popDoors.webp|#bloom/);
    assert.match(frame(family + 2), /Prakash &amp; Anjali/);
    assert.match(frame(timing.startAt(timing.photosStart) + 2), /one.jpg/);
    assert.match(frame(timing.duration), /two.jpg/);
    assert.equal(frame(family), reveal);
  }
});

test("community downloads embed all layers, fonts and uploaded photos in the SVG", async (t) => {
  const { embeddedFilm } = loadTs("lib/videos/image-film.ts", { "./invitation": invitation });
  const before = global.FileReader;
  t.after(() => {
    if (before) global.FileReader = before;
    else delete global.FileReader;
  });
  global.FileReader = class {
    readAsDataURL(blob) {
      this.result = "data:" + blob.type + ";base64,AAAA";
      this.onload();
    }
  };
  t.mock.method(global, "fetch", async (url) => {
    if (url !== "blob:wedding") assert.ok(existsSync("public" + url), url);
    return {
      ok: true,
      blob: async () => ({ type: url.endsWith(".woff2") ? "font/woff2" : "image/webp" }),
    };
  });
  for (const template of traditions) {
    const details = gallerySample(template, "Wedding");
    details.first = "वसुंधरा";
    const timing = timeline(details, 1, template);
    const frame = await embeddedFilm(
      { template, details, art: {}, photos: [{ src: "blob:wedding" }] },
      new AbortController().signal,
    );
    for (let page = 0; page <= timing.closing; page++) {
      for (const offset of [0, 2]) {
        const svg = frame(timing.startAt(page) + offset);
        assert.match(svg, /data:font\/woff2/);
        assert.match(svg, /data:image\/webp/);
        assert.doesNotMatch(svg, /href="(?!data:|#)|NaN|undefined/);
      }
    }
  }
});

test("the default Wedding slot uses the main ceremony until renamed", () => {
  const { imageFilm } = loadTs("lib/videos/image-film.ts", { "./invitation": invitation });
  const template = traditions.find((item) => item.id === "awadhi");
  for (const language of ["en", "hi", "mr"]) {
    const details = blankDetails("Wedding", language);
    const timing = timeline(details, 0, template);
    const shot = () => imageFilm({ template, details, art: {} })(timing.startAt(1) + 3);
    assert.match(shot(), /awadhi2.webp/);
    details.events[0].event = "A family gathering";
    assert.match(shot(), /awadhi0.webp/);
  }
});

test("preview frames follow the display clock without timer drift or catch-up bursts", (t) => {
  const { playPreview } = loadTs("lib/videos/preview.ts");
  t.mock.method(performance, "now", () => 1000);
  let next;
  global.requestAnimationFrame = (tick) => {
    assert.equal(next, undefined);
    next = tick;
    return 1;
  };
  global.cancelAnimationFrame = () => {
    next = undefined;
  };
  t.after(() => {
    delete global.requestAnimationFrame;
    delete global.cancelAnimationFrame;
  });
  function refresh(ms) {
    const tick = next;
    next = undefined;
    tick(1000 + ms);
  }
  for (const [hz, fps] of [[60, 60], [120, 60], [60, 30], [60, 24]]) {
    const frames = [];
    const stop = playPreview({ duration: 20, fps }, (time) => frames.push(time));
    for (let i = 0; i < hz * 10; i++) refresh((1000 * i) / hz);
    assert.ok(Math.abs(frames.length - 10 * fps) <= 1, hz + " Hz at " + fps + " fps");
    stop();
    assert.equal(next, undefined);
  }

  const frames = [];
  playPreview({ duration: 6, from: 4, fps: 60 }, (time) => frames.push(time));
  for (const ms of [0, 1, 750, 1500, 2200]) refresh(ms);
  assert.deepEqual(frames, [4, 4.75, 5.5, 6]);
  assert.equal(next, undefined);
});

test("live preview text stays literal and only the exported XML escapes it", () => {
  const { imageFilm, imageLayers } = loadTs("lib/videos/image-film.ts", { "./invitation": invitation });
  const template = traditions.find((item) => item.id === "awadhi");
  const details = gallerySample(template, "Wedding");
  details.first = 'A & <B> "C"';
  const scene = { template, details, art: {} };
  const live = imageLayers(scene);
  const download = imageFilm(scene);
  const cover = live(3);
  assert.equal(cover.at(-1).children[1].children, details.first);
  assert.match(download(3), /A &amp; &lt;B&gt; &quot;C&quot;/);
  assert.notEqual(cover[1].attrs.transform, live(4)[1].attrs.transform);
  assert.deepEqual(cover, live(3));
});
