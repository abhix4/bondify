const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const { createHmac } = require("node:crypto");
const load = require("./load-ts.cjs");
const { catalog, originals } = load("lib/store/catalog.ts");
const { active, editor } = load("lib/store/model.ts");
const { matches, validPayment, settle } = load("lib/store/gateway.ts");
const { proof, source } = load("lib/store/assets.ts");
const { access } = load("lib/store/checkout.ts");
const item = {
  id: "test",
  sku: "video:marathi",
  provider_order: "order_1",
  amount: 19900,
  refunded: 0,
  paid_at: "2027-01-01",
};
const charge = {
  id: "pay_ab",
  captured: true,
  status: "captured",
  order_id: "order_1",
  currency: "INR",
  amount: 19900,
  amount_refunded: 0,
};

test("catalog maps every eligible download to a unique nonpublic original", () => {
  const migration = fs.readFileSync("supabase/migrations/202612310001_store.sql", "utf8");
  assert.equal(new Set(catalog.map((p) => p.key)).size, catalog.length);
  assert.equal(originals.size, catalog.flatMap((p) => p.assets).length);
  for (const p of catalog) {
    assert.ok(migration.includes("('" + p.key + "')"), p.key);
    if (p.group === "Community videos") assert.ok(p.assets.length >= 4);
    if (p.eligible && !p.key.startsWith("website:")) assert.ok(p.assets.length);
    let bytes = 0;
    for (const path of p.assets) {
      assert.ok(!fs.existsSync("public" + path), path);
      bytes += fs.statSync("vault" + path).size;
    }
    assert.ok((bytes * 4) / 3 < 4000000, "response exceeds host limit for " + p.key);
  }
  assert.notEqual(editor("website:jaipur"), editor("video:jaipur"));
});
test("previews are marked and the file reader rejects paths outside the catalog", async () => {
  for (const url of [
    "/invitation/atelier/bagru.svg",
    "/videos/portraits/stage/pair-marathi.webp",
  ]) {
    const original = await source(url);
    const preview = await proof(original);
    assert.notDeepEqual(preview, original);
    const info = await require("sharp")(preview).metadata();
    assert.ok(info.width <= 420 && info.height <= 620);
  }
  await assert.rejects(source("/../.env"));
});
test("signature uses raw bytes and the correct endpoint secret", () => {
  const raw = Buffer.from('{"a": 1}');
  const sig = createHmac("sha256", "webhook").update(raw).digest("hex");
  assert.ok(matches(raw, sig, "webhook"));
  for (const bad of [null, "", sig.slice(2), sig + "ab", "z".repeat(64)])
    assert.equal(matches(raw, bad, "webhook"), false);
  assert.equal(matches('{"a":1}', sig, "webhook"), false);
  assert.equal(matches(raw, sig, "checkout"), false);
});
test("only the expected captured INR payment can settle an order", async () => {
  assert.ok(validPayment(item, charge));
  for (const change of [
    { id: "wrong" },
    { amount: 1 },
    { currency: "USD" },
    { order_id: "order_2" },
    { captured: false },
    { status: "authorized" },
    { amount_refunded: -1 },
    { amount_refunded: 30000 },
  ]) {
    assert.equal(validPayment(item, { ...charge, ...change }), false);
    await assert.rejects(settle({}, item, { ...charge, ...change }), /match/);
  }
  assert.equal(active({ ...item, paid_at: null }), false);
  assert.equal(active({ ...item, refunded: 19900 }), false);
  assert.equal(active({ ...item, expires_at: "2020-01-01" }), false);
  assert.ok(active(item));
});
test("guest order access follows the browser secret or a verified email, scoped to this design", async () => {
  const row = { ...item, guest_hash: "a", email: "buyer@example.org" };
  let reads = 0;
  const db = {
    storage: {
      from(bucket) {
        assert.equal(bucket, "template-editions");
        return {
          download: async (path) => {
            reads++;
            assert.equal(path, "private-id.webp");
            return { data: new Blob(["replacement"]) };
          },
        };
      },
    },
    from(table) {
      let list =
        table === "store_prices"
          ? [
              { sku: item.sku, amount: 19900 },
              { sku: "video:sikh", amount: 19900 },
              { sku: "video:mirror", amount: 19900, edition: "private-id" },
            ]
          : [row];
      return {
        select() {
          return this;
        },
        is() {
          return this;
        },
        not() {
          return this;
        },
        eq(k, v) {
          list = list.filter((o) => o[k] === v);
          return this;
        },
        single() {
          return { data: list[0] };
        },
        order() {
          return { data: list };
        },
      };
    },
  };
  const scope = { key: item.sku };
  assert.ok((await access(db, { guest: "a" }, scope)).assets);
  assert.ok(!(await access(db, { guest: "b" }, scope)).ready);
  assert.ok(
    !(await access(db, { guest: "a", user: "other", email: "someone@example.org" }, scope)).ready,
  );
  assert.ok((await access(db, { guest: "", user: "owner", email: row.email }, scope)).ready);
  assert.ok(!(await access(db, { guest: "a" }, { key: "video:sikh" })).ready);
  await assert.rejects(access(db, { guest: "a" }, { ...scope, site: "wrong" }));
  row.sku = "video:mirror";
  const privateScope = { key: row.sku };
  assert.equal((await access(db, { guest: "b" }, privateScope)).ready, false);
  assert.equal(reads, 0);
  const owned = await access(db, { guest: "a" }, privateScope);
  assert.equal(reads, 1);
  assert.deepEqual(owned.assets, {
    "/videos/illustrated/videos/vows.webp":
      "data:image/webp;base64," + Buffer.from("replacement").toString("base64"),
  });
  row.sku = item.sku;
  row.refunded = row.amount;
  assert.ok(!(await access(db, { guest: "a" }, scope)).ready);
});
