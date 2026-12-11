const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const ts = require("typescript");

function loadTs(file, aliases = {}) {
  const filename = path.resolve(file);
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = module.paths;
  const originalRequire = loaded.require.bind(loaded);
  loaded.require = (name) => aliases[name] || originalRequire(name);
  loaded._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2017,
        esModuleInterop: true,
      },
    }).outputText,
    filename,
  );
  return loaded.exports;
}
const model = loadTs("lib/editor-scene.ts");
const { buildScene, clampNode, PAGE_WIDTH, PAGE_HEIGHT } = model;
const empty = { personalDetails: [], familyDetails: [], contactDetails: [] };
const custom = {
  imageUrl: "",
  footerText: "Family biodata",
  font: "Helvetica",
  backgroundColor: "#fff5ed",
};

test("templates retain locked decorations, fonts, footer, and editable content", () => {
  for (const template of [
    "basic",
    "goth-border",
    "floral-border",
    "border3",
    "floral-lily",
    "floral-lily-2",
    "bottom-flower",
    "petals",
    "flowers-border",
    "flowers-border2",
    "christmas",
    "minimal-flower",
  ]) {
    const scene = buildScene(empty, custom, template, []);
    const nodes = scene.pages[0].nodes;
    assert.equal(nodes.find((n) => n.id.endsWith(":background")).fill, "#fff5ed");
    assert.ok(nodes.find((n) => n.id.endsWith(":border")).locked);
    assert.equal(nodes.find((n) => n.id.endsWith(":footer")).text, "Family biodata");
    assert.equal(nodes.find((n) => n.id === "personalDetails:heading").fontFamily, "Arial");
    assert.equal(nodes.find((n) => n.id === "personalDetails:heading").locked, undefined);
  }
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
