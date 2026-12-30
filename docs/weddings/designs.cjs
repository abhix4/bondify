const load = require("../../tests/load-ts.cjs");
const collection = load("lib/weddings/collection.ts");
const model = load("lib/weddings/model.ts", {
  "./layout": load("lib/weddings/layout.ts"),
  "./details": load("lib/weddings/details.ts"),
  "./collection": collection,
});
module.exports = model.themeList;
