// What every page downloads (audit of 2026-12-22): the recipe catalogue (~280 kB) and its checks
// (~140 kB) must stay out of the pages that do not choose recipes. Static imports are followed from
// the entry points; import() and «import type» do not count.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const heavy = ["src/data/nutritionist-recipes.json", "src/data/recipe-cards/catalog-checks.json", "src/data/recipe-cards/catalog-recipes.json", "src/data/recipe-cards/catalog-tags.json"];

function resolveImport(from, target) {
  if (!target.startsWith("@/") && !target.startsWith(".")) return null;
  const base = target.startsWith("@/") ? path.join(root, "src", target.slice(2)) : path.resolve(path.dirname(from), target);
  const file = [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")].find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
  assert.ok(file, `${target} imported from ${path.relative(root, from)}`);
  return file;
}

function reachable(entry) {
  const seen = new Set();
  const queue = [path.join(root, entry)];
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    if (!/\.tsx?$/.test(file)) continue;
    for (const [, type, target] of fs.readFileSync(file, "utf8").matchAll(/^(?:import|export)\s+(type\s+)?(?:[^;"']*?\sfrom\s+)?["']([^"']+)["']/gm)) {
      if (type) continue;
      const next = resolveImport(file, target);
      if (next) queue.push(next);
    }
  }
  return new Set([...seen].map((file) => path.relative(root, file)));
}

test("the layout, the account pages and the week never import the recipe catalogue statically", () => {
  for (const entry of ["src/app/layout.tsx", "src/app/login/page.tsx", "src/app/signup/page.tsx", "src/app/profile/page.tsx", "src/app/week/page.tsx"]) {
    const files = reachable(entry);
    assert.ok(files.size > 3, `${entry}: imports are followed`);
    assert.deepEqual(heavy.filter((file) => files.has(file)), [], entry);
  }
  assert.ok(reachable("src/components/pages/CreateMenuPage.tsx").has(heavy[0]), "the check does find the catalogue where it is used");
});

test("catalog-identities.json is the nutritionist's part of the catalogue", () => {
  const catalog = require("../src/data/nutritionist-recipes.json").recipes.filter((recipe) => recipe.id.startsWith("nutri-"));
  assert.equal(catalog.length, 27);
  assert.deepEqual(require("../src/data/recipe-cards/catalog-identities.json").recipes, catalog.map(({id, name, slot}) => ({id, name, slot})));
});
