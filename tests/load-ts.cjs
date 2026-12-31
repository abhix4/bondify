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
  loaded.require = (name) => {
    if (aliases[name]) return aliases[name];
    if (name.startsWith(".")) {
      const local = path.resolve(path.dirname(filename), name);
      for (const source of [local + ".ts", path.join(local, "index.ts")]) {
        if (fs.existsSync(source)) return loadTs(source);
      }
    }
    return originalRequire(name);
  };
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
module.exports = loadTs;
