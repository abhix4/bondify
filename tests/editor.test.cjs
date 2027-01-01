const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const loadTs = require("./load-ts.cjs");

const artFile = (url) =>
  fs.existsSync(path.join("vault", url)) ? path.join("vault", url) : path.join("public", url);
const catalog = loadTs("lib/templates.ts");
const dependencies = {
  "./templates": catalog,
  "./biodata-import": loadTs("lib/biodata-import.ts"),
  "./page-metrics": loadTs("lib/page-metrics.ts"),
  "./print-text": loadTs("lib/print-text.ts"),
};
const model = loadTs("lib/editor-scene.ts", {
  ...dependencies,
  "./stationery": loadTs("lib/stationery.ts", dependencies),
});
const { buildScene, clampNode, PAGE_WIDTH, PAGE_HEIGHT } = model;
const empty = { personalDetails: [], familyDetails: [], contactDetails: [] };
const custom = {
  imageUrl: "",
  footerText: "Family biodata",
  font: "Helvetica",
  backgroundColor: "#fff5ed",
};

test("templates retain locked decorations, fonts, footer, and editable content", () => {
  for (const { name: template } of catalog.templates) {
    const scene = buildScene(empty, custom, template, []);
    const nodes = scene.pages[0].nodes;
    assert.equal(nodes.find((n) => n.id.endsWith(":background")).fill, "#fff5ed");
    assert.ok(nodes.find((n) => n.id.endsWith(":border")).locked);
    assert.equal(nodes.find((n) => n.id.endsWith(":footer")).text, "Family biodata");
    assert.equal(nodes.find((n) => n.id === "personalDetails:heading").fontFamily, "Arial");
    assert.equal(nodes.find((n) => n.id === "personalDetails:heading").locked, undefined);
  }
});

test("Heirloom uses an editable script title unless the family supplies a header", () => {
  const title = (text) =>
    buildScene(empty, { ...custom, headerText: text }, "heirloom", []).pages[0].nodes.filter(
      (node) => node.id === "header",
    );
  assert.equal(title("").length, 1);
  assert.equal(title("")[0].fontFamily, "Alex Brush");
  assert.equal(title("")[0].text, "Marriage Biodata");
  assert.equal(title("Our family")[0].text, "Our family");
  assert.equal(title("Our family")[0].fontFamily, "Arial");
});

test("Heirloom centres a single photograph without changing existing template layouts", () => {
  const photo = (template) =>
    buildScene(empty, custom, template, ["image"])
      .pages.at(-1)
      .nodes.find((node) => node.id === "photograph:0");
  const portrait = photo("heirloom");
  assert.equal(portrait.x + portrait.width / 2, PAGE_WIDTH / 2);
  assert.equal(portrait.y + portrait.height / 2, PAGE_HEIGHT / 2);
  assert.equal(photo("basic").x, 55);
});

test("filled-only mode omits empty rows and sections while keeping field IDs and blank forms", () => {
  const data = {
    ...empty,
    personalDetails: [
      { label: "Place of Birth", value: "  " },
      { label: "Education", value: "B.Arch." },
    ],
    contactDetails: [{ label: "Address", value: "" }],
  };
  const ids = (details, options) =>
    buildScene(details, options, "heirloom", []).pages[0].nodes.map((node) => node.id);
  const filled = { ...custom, emptyFields: "omit" };
  assert.ok(!ids(data, filled).includes("personalDetails:0:label"));
  assert.ok(ids(data, filled).includes("personalDetails:1:value"));
  assert.ok(!ids(data, filled).includes("contactDetails:heading"));
  assert.ok(ids(data, custom).includes("contactDetails:heading"));
  assert.ok(
    ids({ ...empty, contactDetails: data.contactDetails }, filled).includes(
      "contactDetails:0:label",
    ),
  );
});

test("layout edits survive form refresh while text values update", () => {
  const data = { ...empty, personalDetails: [{ label: "Name", value: "Before" }] };
  const edits = {
    "personalDetails:0:value": { x: 150, y: 200, width: 220, height: 40, fontSize: 24 },
  };
  const before = buildScene(data, custom, "basic", [], edits);
  const after = buildScene(
    { ...data, personalDetails: [{ label: "Name", value: "After" }] },
    custom,
    "basic",
    [],
    edits,
  );
  const find = (scene) => scene.pages[0].nodes.find((n) => n.id === "personalDetails:0:value");
  assert.equal(find(before).text, "Before");
  assert.equal(find(after).text, "After");
  assert.equal(find(after).x, 150);
  assert.equal(find(after).fontSize, 24);
});

test("long biodata paginates without losing rows or generating duplicate IDs", () => {
  const data = {
    ...empty,
    personalDetails: Array.from({ length: 90 }, (_, i) => ({
      label: `Field ${i}`,
      value: `Value ${i}`,
    })),
  };
  const scene = buildScene(data, custom, "floral-border", [
    "photo-a",
    "photo-b",
    "photo-c",
    "photo-d",
  ]);
  const nodes = scene.pages.flatMap((p) => p.nodes);
  assert.ok(scene.pages.length > 3);
  assert.equal(nodes.filter((n) => /^personalDetails:\d+:value$/.test(n.id)).length, 90);
  assert.equal(new Set(nodes.map((n) => n.id)).size, nodes.length);
  assert.equal(scene.pages.at(-1).id, "photographs");
  assert.equal(scene.pages.at(-1).nodes.filter((n) => n.id.startsWith("photograph:")).length, 4);
  for (const node of nodes) {
    assert.ok(node.y >= 0);
    assert.ok(node.y + node.height <= PAGE_HEIGHT);
  }
});

test("move and resize geometry is clamped to A4 bounds", () => {
  const node = { id: "test", kind: "text", x: 50, y: 50, width: 100, height: 20 };
  const tooLarge = clampNode(node, { x: -50, y: 900, width: 900, height: 1000 });
  assert.deepEqual(tooLarge, { x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT });
  const moved = clampNode(node, { x: 900, y: -10 });
  assert.equal(moved.x, PAGE_WIDTH - 100);
  assert.equal(moved.y, 0);
});

test("undo, redo, reset and template histories remain independent", () => {
  const { createStore } = require("jotai");
  const atoms = loadTs("atoms/user.ts", { "@/lib/editor-scene": model });
  const store = createStore();
  store.set(atoms.TemplateAtom, { name: "basic" });
  const edit = (x) => store.set(atoms.EditLayoutAtom, { type: "change", edits: { name: { x } } });
  const current = () => store.get(atoms.EditorLayoutsAtom)[store.get(atoms.TemplateAtom).name];
  edit(10);
  edit(20);
  store.set(atoms.EditLayoutAtom, { type: "undo" });
  assert.equal(current().present.name.x, 10);
  store.set(atoms.EditLayoutAtom, { type: "redo" });
  assert.equal(current().present.name.x, 20);
  store.set(atoms.EditLayoutAtom, { type: "reset" });
  assert.deepEqual(current().present, {});
  store.set(atoms.EditLayoutAtom, { type: "undo" });
  assert.equal(current().present.name.x, 20);
  store.set(atoms.TemplateAtom, { name: "petals" });
  edit(90);
  store.set(atoms.TemplateAtom, { name: "basic" });
  assert.equal(current().present.name.x, 20);
  store.set(atoms.EditLayoutAtom, { type: "undo" });
  edit(30);
  assert.equal(current().future.length, 0);
});

test("removing a field preserves the identity and layout of remaining fields", () => {
  const data = {
    ...empty,
    personalDetails: [
      { editorId: "name", label: "Name", value: "Alex" },
      { editorId: "height", label: "Height", value: "180 cm" },
    ],
  };
  const edits = { "personalDetails:height:value": { x: 200, y: 300 } };
  const after = buildScene(
    { ...data, personalDetails: data.personalDetails.slice(1) },
    custom,
    "basic",
    [],
    edits,
  );
  const node = after.pages[0].nodes.find((n) => n.id === "personalDetails:height:value");
  assert.equal(node.text, "180 cm");
  assert.equal(node.x, 200);
  assert.equal(node.y, 300);
});

test("added layers retain visual edits, visibility and stacking in the exported scene", () => {
  const node = { id: "custom:test", kind: "rect", x: 10, y: 20, width: 50, height: 40 };
  const edit = {
    addition: { pageId: "biodata:0", node },
    fill: "#abcdef",
    opacity: 0.5,
    hidden: true,
    order: -1,
  };
  const { nodes } = buildScene(empty, custom, "basic", [], { [node.id]: edit }).pages[0];
  const index = nodes.findIndex((item) => item.id === node.id);
  assert.ok(nodes.slice(0, index).every((item) => item.locked));
  assert.ok(nodes.slice(index + 1).every((item) => !item.locked));
  assert.equal(nodes[index].fill, "#abcdef");
  assert.equal(nodes[index].opacity, 0.5);
  assert.equal(nodes[index].hidden, true);
  assert.ok(
    !buildScene(empty, custom, "basic", [], { [node.id]: {} }).pages[0].nodes.some(
      (item) => item.id === node.id,
    ),
  );
});

test("PDF import recognizes common labels, skips empty fields and preserves existing row IDs", () => {
  const { findBiodataFields, mergeBiodataFields } = loadTs("lib/biodata-import.ts");
  const fields = findBiodataFields([
    "Marriage biodata\nPersonal Details\nName  :  Asha Sharma\nDOB: 4 March 1999\nHeight :\nEducation: B.Sc.\nFamily Details\nFather’s Name: Ravi Sharma\nContact Details\nMobile: +91 9876543210",
    "Full Name: Duplicate name",
  ]);
  assert.deepEqual(
    fields.map(({ section, label, value }) => [section, label, value]),
    [
      ["personalDetails", "Full Name", "Asha Sharma"],
      ["personalDetails", "Date of Birth", "4 March 1999"],
      ["personalDetails", "Education", "B.Sc."],
      ["familyDetails", "Father Name", "Ravi Sharma"],
      ["contactDetails", "Phone Number", "+91 9876543210"],
    ],
  );
  const existing = {
    ...empty,
    personalDetails: [{ editorId: "name", label: "Name", value: "Before" }],
  };
  const merged = mergeBiodataFields(existing, fields.slice(0, 2), () => "new-field");
  assert.deepEqual(merged.personalDetails, [
    { editorId: "name", label: "Name", value: "Asha Sharma" },
    { editorId: "new-field", label: "Date of Birth", value: "4 March 1999" },
  ]);
  assert.equal(existing.personalDetails[0].value, "Before");
});

test("page alignment preserves dimensions and places each edge or center precisely", () => {
  const { alignNodeToPage } = loadTs("lib/editor-selection.ts", { "./editor-scene": model });
  const node = {
    id: "text",
    kind: "text",
    x: 37,
    y: 81,
    width: 180,
    height: 36,
    text: "A name",
    fontSize: 22,
  };
  const original = { ...node };
  const expectations = {
    left: { x: 0 },
    center: { x: (PAGE_WIDTH - node.width) / 2 },
    right: { x: PAGE_WIDTH - node.width },
    top: { y: 0 },
    middle: { y: (PAGE_HEIGHT - node.height) / 2 },
    bottom: { y: PAGE_HEIGHT - node.height },
  };
  for (const [alignment, expected] of Object.entries(expectations)) {
    const edit = alignNodeToPage(node, alignment);
    assert.deepEqual(edit, expected);
    const result = { ...node, ...clampNode(node, edit) };
    assert.ok(result.x >= 0 && result.x + result.width <= PAGE_WIDTH);
    assert.ok(result.y >= 0 && result.y + result.height <= PAGE_HEIGHT);
    assert.equal(result.fontSize, node.fontSize);
    assert.equal(result.text, node.text);
  }
  assert.deepEqual(node, original);
  assert.deepEqual(alignNodeToPage({ ...node, width: PAGE_WIDTH, height: PAGE_HEIGHT }, "center"), {
    x: 0,
  });
  assert.deepEqual(alignNodeToPage({ ...node, width: PAGE_WIDTH, height: PAGE_HEIGHT }, "middle"), {
    y: 0,
  });
});

test("a first-page portrait leaves room for long details and for the next section", () => {
  const data = {
    ...empty,
    personalDetails: [{ label: "Full Name", value: "Ananya Meenakshi Sharma" }],
    familyDetails: [{ label: "Mother Name", value: "Meera Sharma" }],
  };
  const scene = buildScene(data, model.defaultCustomization, "heirloom", ["portrait"]);
  assert.equal(scene.pages.length, 1);
  const nodes = scene.pages[0].nodes;
  const portrait = nodes.find((n) => n.id === "profile-photo");
  assert.equal(portrait.src, "portrait");
  assert.equal(portrait.fit, "cover");
  const value = nodes.find((n) => n.id === "personalDetails:0:value");
  assert.ok(value.x + value.width < portrait.x);
  assert.ok(value.height >= 2 * value.fontSize);
  assert.ok(nodes.find((n) => n.id === "familyDetails:heading").y > portrait.y + portrait.height);
});

test("changing portrait placement keeps all photographs in order and separate layout edits intact", () => {
  const photos = ["first", "second", "third", "fourth"];
  const edits = { "photograph:0": { x: 88 } };
  for (const photoPlacement of ["profile", "separate"]) {
    const { pages } = buildScene(
      empty,
      { ...model.defaultCustomization, photoPlacement },
      "heirloom",
      photos,
      edits,
    );
    const onPage = pages.map((page) => page.nodes.filter((node) => photos.includes(node.src)));
    assert.deepEqual(
      onPage.flat().map((n) => n.src),
      photos,
    );
    assert.equal(onPage[0].length, photoPlacement === "profile" ? 1 : 0);
    assert.equal(onPage[1].length, photoPlacement === "profile" ? 3 : 4);
    if (photoPlacement === "separate") assert.equal(onPage[1][0].x, 88);
  }
});

test("opting into sample portraits keeps every design on one A4 page", () => {
  const { exampleScene } = loadTs("lib/example-biodata.ts", {
    "./editor-scene": model,
    "./templates": catalog,
  });
  for (const { name } of loadTs("lib/templates.ts").templates) {
    const { pages } = exampleScene(name, true);
    assert.equal(pages.length, 1, name);
    assert.ok(pages[0].nodes.find((n) => n.id === "profile-photo"));
    for (const n of pages[0].nodes) {
      assert.ok(
        n.x >= 0 && n.x + n.width <= PAGE_WIDTH && n.y >= 0 && n.y + n.height <= PAGE_HEIGHT,
        name,
      );
    }
  }
});

test("new photo pages keep extra portraits centered inside the frame", () => {
  for (const photoPlacement of ["profile", "separate"]) {
    const photos = photoPlacement === "profile" ? ["cover", "portrait"] : ["portrait"];
    const scene = buildScene(empty, { ...custom, photoPlacement }, "floral-border", photos);
    const photo = scene.pages.at(-1).nodes.find((n) => n.src === "portrait");
    assert.equal(photo.x + photo.width / 2, PAGE_WIDTH / 2);
    assert.equal(photo.y + photo.height / 2, PAGE_HEIGHT / 2);
  }
});

test("clearing contact details and replacing photos cannot resurrect overrides in other designs or history", () => {
  const { contentSnapshot, reconcileLayouts } = loadTs("atoms/user.ts", {
    "@/lib/editor-scene": model,
  });
  const data = { ...empty, contactDetails: [{ editorId: "home", label: "Phone", value: "111" }] };
  const before = contentSnapshot(data, ["first", "second"], custom);
  data.contactDetails[0].value = "";
  const after = contentSnapshot(data, ["second"], custom);
  const overrides = {
    "contactDetails:home:value": { x: 270, text: "old phone" },
    "contactDetails:home:label": { text: "Mobile" },
    "profile-photo": { src: "stale", fit: "cover" },
    "additional-photo:0": { src: "stale" },
    "photograph:1": { src: "stale" },
    "custom:photo": { src: "unrelated" },
  };
  const history = { present: overrides, past: [overrides], future: [overrides] };
  const layouts = { basic: history, heirloom: history };
  assert.equal(reconcileLayouts(layouts, before, before), layouts);
  const updated = reconcileLayouts(layouts, before, after);
  for (const item of Object.values(updated)) {
    for (const state of [item.present, ...item.past, ...item.future]) {
      assert.deepEqual(state, {
        "contactDetails:home:value": { x: 270 },
        "contactDetails:home:label": { text: "Mobile" },
        "profile-photo": { fit: "cover" },
        "custom:photo": { src: "unrelated" },
      });
    }
  }
  assert.equal(overrides["profile-photo"].src, "stale");
});

test("portrait crop follows the saved position and leaves extra photographs centered", () => {
  const original = buildScene(empty, model.defaultCustomization, "heirloom", ["first"]);
  const photo = (scene) => scene.pages[0].nodes.find((node) => node.id === "profile-photo");
  assert.equal(photo(original).photoPosition, 50);
  const changed = buildScene(
    empty,
    { ...model.defaultCustomization, photoPosition: "31" },
    "heirloom",
    ["first", "second"],
  );
  assert.equal(photo(changed).photoPosition, 31);
  assert.equal(changed.pages[1].nodes.find((n) => n.src === "second").photoPosition, undefined);
});

test("automatic spacing saves a page without reducing type or dropping content or extra photos", () => {
  const { exampleBiodata: data } = loadTs("lib/example-biodata.ts", {
    "./editor-scene": model,
    "./templates": catalog,
  });
  data.contactDetails[1] = { label: "Resident Address", value: "Jaipur, Rajasthan\nIndia" };
  data.contactDetails[2] = { label: "Permanent Address", value: "Jaipur, Rajasthan" };
  const make = (spacing, edits = {}) =>
    buildScene(
      data,
      { ...model.defaultCustomization, sectionSize: "14", spacing },
      "heirloom",
      ["head", "extra"],
      edits,
    );
  const regular = make("regular");
  const compact = make("auto");
  assert.equal(regular.pages.length, 3);
  assert.deepEqual(
    compact.pages.map((p) => p.id),
    ["biodata:0", "photographs"],
  );
  const values = (scene) =>
    scene.pages.flatMap((p) =>
      p.nodes.filter((n) => n.id.endsWith(":value")).map((n) => [n.id, n.text, n.fontSize]),
    );
  assert.deepEqual(values(compact), values(regular));
  assert.ok(
    compact.pages[0].nodes
      .filter((n) => n.id.endsWith(":value"))
      .every((n) => n.y + n.height <= 740),
  );
  const withEdits = make("auto", {
    extra: {
      addition: { pageId: "biodata:1", node: { id: "extra", kind: "text", text: "Footnote" } },
    },
  });
  assert.ok(withEdits.pages[1].nodes.some((n) => n.text === "Footnote"));
});

test("new illustrated templates include printable artwork and respect a chosen heading colour", () => {
  const manual = "#94653c";
  for (const name of ["jharokha", "kamal", "genda"]) {
    const { artwork, border, ink } = catalog.templates.find((entry) => entry.name === name);
    const frame = artwork || border;
    assert.ok(fs.existsSync(artFile(frame)), name);
    const makePages = (headerColor) =>
      buildScene(empty, { ...model.defaultCustomization, headerColor }, name, ["portrait", "photo"])
        .pages;
    const [details, photos] = makePages();
    for (const page of [details, photos]) {
      assert.equal(page.nodes.find((n) => n.id.endsWith(":border")).src, frame);
      assert.equal(page.nodes.find((n) => n.id.endsWith(":heading")).fill, ink);
    }
    assert.equal(makePages(manual)[0].nodes.find((n) => n.id === "header").fill, manual);
  }
});

test("a restored draft keeps its original field anchors and uses the same settings for a backup", () => {
  const { parseDraft, hasDraftContent, draftSettings } = loadTs("lib/biodata-draft.ts", {
    "@/lib/templates": catalog,
    "@/lib/editor-scene": model,
  });
  const raw = {
    version: 1,
    template: "kamal",
    data: {
      ...empty,
      personalDetails: [
        { label: "Name", value: "" },
        { label: "Height", value: "", editorId: "height" },
      ],
    },
    photos: [],
    customization: { imageUrl: "" },
    layouts: {},
  };
  const draft = parseDraft(JSON.stringify(raw));
  assert.equal(hasDraftContent(draft), false);
  assert.deepEqual(
    draft.data.personalDetails.map((r) => r.editorId),
    ["0", "height"],
  );
  assert.equal(draftSettings(draft).emptyFields, "include");
  assert.equal(draftSettings(draft).spacing, "regular");
  draft.customization.spacing = "auto";
  assert.equal(draftSettings(draft).spacing, "auto");
  for (const extra of [
    { photos: ["portrait"] },
    { layouts: { kamal: { header: { text: "Title" } } } },
    { customization: { imageUrl: "", footerText: "A blessing" } },
  ]) {
    assert.equal(hasDraftContent({ ...draft, ...extra }), true);
  }
  assert.equal(parseDraft(JSON.stringify({ ...raw, template: "unknown" })), null);
});

const { exampleScene, exampleFor } = loadTs("lib/example-biodata.ts", {
  "./templates": catalog,
  "./editor-scene": model,
});
const stationery = model.defaultCustomization;

test("minimal designs keep ornaments in the margins and honour custom headings", () => {
  for (const name of ["bagru", "kolam", "kantha", "kasavu"]) {
    const design = catalog.templates.find((entry) => entry.name === name);
    assert.equal(design.style, "Simple");
    const { data, photos } = exampleFor(name, true);
    const { nodes } = exampleScene(name, true).pages[0];
    assert.deepEqual(
      nodes.filter((n) => n.kind === "image" && n.locked).map((n) => n.src),
      [design.border],
      name,
    );
    assert.ok(!nodes.some((n) => n.id === "header"), name);
    for (const label of nodes.filter((n) => n.id.endsWith(":label")))
      assert.equal(label.printedText, label.text, name + " wraps " + label.text);

    const headerText = "With our blessings";
    const page = buildScene(data, { ...stationery, headerText }, name, photos).pages[0];
    assert.equal(page.nodes.find((n) => n.id === "header").text, headerText, name);
  }
});

test("every sample defaults to a centered name without a portrait", () => {
  assert.equal(new Set(catalog.templates.map((t) => t.name)).size, catalog.templates.length);
  for (const {
    name,
    artwork,
    border,
    bounds: [top, bottom],
  } of catalog.templates) {
    if (artwork || border) assert.ok(fs.existsSync(artFile(artwork || border)), name);
    assert.deepEqual(exampleFor(name).photos, []);
    const scene = exampleScene(name);
    assert.equal(scene.pages.length, 1, name);
    const { nodes } = scene.pages[0];
    assert.ok(!nodes.some((n) => n.id === "profile-photo"));
    const person = nodes.find((n) => n.id === "personalDetails:0:value");
    assert.ok(person.fontSize > 24);
    assert.equal(person.text, exampleFor(name).data.personalDetails[0].value);
    assert.ok(Math.abs(person.x + person.width / 2 - PAGE_WIDTH / 2) < 0.01);
    for (const node of nodes.filter((n) => n.kind === "text")) {
      assert.ok(node.y >= top && node.y + node.height <= bottom + 0.01, name + " " + node.id);
    }
  }
});

test("long details flow within every printable area and are preserved line for line", () => {
  const lines = Array.from({ length: 85 }, (_, i) => "Line " + (i + 1));
  const data = {
    ...empty,
    personalDetails: [
      { label: "Name", value: "Mira Joshi" },
      { label: "About me", value: lines.join("\n") },
      { label: "Education", value: "MSc" },
    ],
  };
  for (const {
    name,
    bounds: [top, bottom],
  } of catalog.templates) {
    for (const photos of [[], ["portrait"]]) {
      const scene = buildScene(data, stationery, name, photos);
      const nodes = scene.pages.flatMap((page) => page.nodes.filter((n) => n.kind === "text"));
      const paragraphs = nodes.filter((n) => n.id.startsWith("personalDetails:1:value"));
      assert.deepEqual(
        paragraphs.flatMap((n) => n.printedText.split("\n")),
        lines,
        name,
      );
      assert.equal(nodes.at(-1).text, "MSc");
      for (const n of nodes) {
        assert.ok(
          n.y >= top - 0.01 && n.y + n.height <= bottom + 0.01,
          name + " " + n.id + " " + (n.y + n.height),
        );
      }
    }
  }
});

test("growing one field reflows the next row, while a manual move stays local", () => {
  const data = {
    ...empty,
    personalDetails: [
      { label: "Full Name", value: "नीलम सिंह" },
      { label: "City", value: "North Delhi" },
      { label: "Height", value: "5 ft 6 in" },
    ],
  };
  const make = (edits) => buildScene(data, stationery, "heirloom", [], edits).pages[0].nodes;
  const original = make();
  assert.equal(original.find((n) => n.id === "personalDetails:0:value").fontFamily, "Eczar");
  const row = "personalDetails:1:value",
    next = "personalDetails:2:value";
  const edited = make({ [row]: { fontSize: 70, height: 10 } });
  const large = edited.find((n) => n.id === row);
  assert.ok(large.height > 150);
  assert.ok(edited.find((n) => n.id === next).y > large.y + large.height);
  const moved = make({ [row]: { x: 231, y: 198 } });
  assert.equal(moved.find((n) => n.id === row).y, 198);
  assert.equal(moved.find((n) => n.id === next).y, original.find((n) => n.id === next).y);
});

test("custom notes survive shrinking the document and do not displace extra photo pages", () => {
  const note = {
    id: "note",
    kind: "text",
    text: "Family contact",
    x: 80,
    y: 100,
    width: 120,
    height: 35,
  };
  const data = { ...empty, personalDetails: [{ label: "Name", value: "Mira" }] };
  const { pages } = buildScene(data, stationery, "pichwai", ["portrait", "extra"], {
    note: { addition: { pageId: "biodata:1", node: note } },
  });
  assert.deepEqual(
    pages.map((p) => p.id),
    ["biodata:0", "biodata:1", "photographs"],
  );
  assert.equal(pages[1].nodes.at(-1).text, note.text);
  assert.equal(pages[1].nodes[1].src, pages[0].nodes[1].src);
});

test("legacy placed fields keep the original page when other designs upgrade", () => {
  const { draftSettings } = loadTs("lib/biodata-draft.ts", {
    "@/lib/templates": catalog,
    "@/lib/editor-scene": model,
  });
  const data = { ...empty, personalDetails: [{ label: "Full Name", value: "Renuka" }] };
  const edits = { "personalDetails:0:value": { y: 249 } };
  const settings = draftSettings({
    customization: { imageUrl: "", font: "Helvetica" },
    layouts: { heirloom: edits, kamal: {} },
  });
  const old = buildScene(data, settings, "heirloom", [], edits).pages[0].nodes;
  assert.equal(old.find((n) => n.id === "personalDetails:0:value").y, 249);
  assert.ok(old.some((n) => n.id === "personalDetails:0:label"));
  const next = buildScene(data, settings, "kamal", []).pages[0].nodes;
  assert.ok(next.find((n) => n.text === "Renuka").fontSize > 24);
});

test("automatic text and portraits stay separate across columns and page breaks", () => {
  const data = {
    ...exampleFor("heirloom").data,
    personalDetails: [
      { label: "Full Name", value: "Ananya Meenakshi Sharma" },
      { label: "Work\n".repeat(65), value: "Design\n".repeat(72) },
      { label: "Email", value: "a".repeat(130) + "@example.com" },
      { label: "Languages", value: "हिन्दी और अंग्रेज़ी" },
    ],
  };
  for (const {
    name,
    bounds: [top, bottom, margin],
  } of catalog.templates) {
    for (const photos of [[], ["portrait", "extra"]]) {
      const scene = buildScene(
        data,
        { ...stationery, footerText: "For family use", headerText: "With our blessings" },
        name,
        photos,
      );
      for (const { nodes, id } of scene.pages) {
        const content = nodes.filter((n) => n.kind === "text" || n.frame);
        for (const [i, a] of content.entries()) {
          const context = name + " " + id + " " + a.id;
          assert.ok(a.y >= top - 0.01 && a.y + a.height <= bottom + 0.01, context);
          assert.ok(a.x >= margin - 0.01 && a.x + a.width <= PAGE_WIDTH - margin + 0.01, context);
          for (const b of content.slice(i + 1)) {
            assert.ok(
              a.x + a.width <= b.x + 0.01 ||
                b.x + b.width <= a.x + 0.01 ||
                a.y + a.height <= b.y + 0.01 ||
                b.y + b.height <= a.y + 0.01,
              context + " overlaps " + b.id,
            );
          }
        }
      }
      for (const key of ["label", "value"]) {
        const parts = scene.pages.flatMap((p) =>
          p.nodes.filter((n) => n.id.startsWith("personalDetails:1:" + key)),
        );
        assert.equal(
          parts.map((n) => n.printedText).join("\n"),
          data.personalDetails[1][key],
          name,
        );
      }
    }
  }
});

test("border artwork leaves each template's printable rectangle clear", async () => {
  const sharp = require("sharp");
  const inset = 20;
  for (const {
    name,
    border,
    artwork,
    bounds: [top, bottom, margin],
  } of catalog.templates) {
    const src = artwork || border;
    if (!src) continue;
    const width = Math.round(PAGE_WIDTH) - 2 * inset;
    const height = Math.round(PAGE_HEIGHT) - 2 * inset;
    const pixels = await sharp(artFile(src))
      .resize(width, height, { fit: "fill" })
      .flatten({ background: "#fff" })
      .removeAlpha()
      .raw()
      .toBuffer();
    // Allow subtle paper texture, but keep saturated flowers and linework out.
    for (let y = top; y < bottom; y++) {
      for (let x = margin; x < Math.round(PAGE_WIDTH) - margin; x++) {
        const offset = 3 * ((y - inset) * width + x - inset);
        if (Math.min(pixels[offset], pixels[offset + 1], pixels[offset + 2]) < 200)
          assert.fail(name + " artwork enters the text area at " + x + ", " + y);
      }
    }
  }
});
