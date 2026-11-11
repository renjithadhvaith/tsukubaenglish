/* 🔗 Does every relative import in src/ point at a file that really exists?
   Run:  bun scripts/check-imports.mjs      (CI runs this before the build)

   Why: a file can be uploaded while the file it imports is not, and the app then fails to build with
   "Could not resolve ./signin". The build catches it too, but this takes a second instead of a minute
   and says plainly which file is missing. */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || ".", "src");
/* how a bundler fills in the rest of a path */
const ENDINGS = [
  "",
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".css",
  "/index.ts",
  "/index.tsx",
  "/index.js",
];

const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
    );

const files = walk(root);
const code = files.filter((f) => /\.(ts|tsx|js|jsx|mjs)$/.test(f));
const missing = [];

for (const file of code) {
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(
    /(?:\bfrom|\bimport)\s*\(?\s*['"](\.[^'"]+)['"]/g,
  )) {
    const asked = m[1].split("?")[0]; /* vite allows "./styles.css?url" */
    const target = path.resolve(path.dirname(file), asked);
    const found = ENDINGS.some(
      (e) => fs.existsSync(target + e) && fs.statSync(target + e).isFile(),
    );
    if (!found)
      missing.push(
        `  ${path.relative(root, file)} imports "${m[1]}" — no such file`,
      );
  }
}

if (missing.length) {
  console.log(`Missing files, ${missing.length}:`);
  console.log(missing.join("\n"));
  console.log("\nUsually this means a file was left out of an upload.");
  process.exit(1);
}
console.log(`Every relative import resolves (${code.length} files checked).`);
