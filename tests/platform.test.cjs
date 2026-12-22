// Audit of 2026-12-22: security headers, install manifest and the daily keepalive.
const {test, afterEach} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

process.env.NEXT_PUBLIC_SUPABASE_URL ??= "http://supabase.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??= "synthetic-anon-key";
const root = path.resolve(__dirname, "..");
const config = require("../next.config.ts");
const manifest = require("../src/app/manifest.ts").default();
const {GET} = require("../src/app/api/keepalive/route.ts");

const realFetch = globalThis.fetch;
const realError = console.error;
afterEach(() => { globalThis.fetch = realFetch; console.error = realError; });

test("every route sends the security headers", async () => {
  const [rule, ...rest] = await config.default.headers();
  assert.equal(rest.length, 0);
  assert.equal(rule.source, "/:path*");
  const headers = Object.fromEntries(rule.headers.map(({key, value}) => [key, value]));
  assert.match(headers["Content-Security-Policy"], /frame-ancestors 'none'/);
  assert.equal(headers["X-Frame-Options"], "DENY");
  assert.equal(headers["X-Content-Type-Options"], "nosniff");
  assert.equal(headers["Referrer-Policy"], "strict-origin-when-cross-origin");
  assert.equal(config.default.poweredByHeader, false);
});

test("the manifest opens the week, with icons that exist and the app's background", () => {
  assert.equal(manifest.start_url, "/week");
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(root, "public", icon.src)), icon.src);
  const hex = fs.readFileSync(path.join(root, "src/app/globals.css"), "utf8").match(/--background: #([0-9a-f]{6});/)[1];
  const rgb = [0, 2, 4].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(", ");
  assert.equal(manifest.background_color, `rgb(${rgb})`);
  assert.equal(manifest.theme_color, manifest.background_color);
});

test("keepalive: one read of the public catalogue, no data in the answer, cached for an hour", async () => {
  const calls = [];
  globalThis.fetch = async (input, init) => {
    calls.push({url: String(input.url ?? input), method: init?.method ?? "GET"});
    return Response.json([{id: "secret-row"}]);
  };
  const response = await GET();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {ok: true});
  assert.match(response.headers.get("cache-control"), /s-maxage=3600/);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "GET");
  assert.match(calls[0].url, /\/rest\/v1\/recipes\?select=id&limit=1$/);
  const {crons, regions} = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  assert.deepEqual(crons.map((cron) => cron.path), ["/api/keepalive"]);
  assert.match(crons[0].schedule, /^\d+ \d+ \* \* \*$/, "once a day (Hobby plan)");
  // Supabase production is in eu-west-1 (Dublin): the functions run next to it, not in Washington.
  assert.deepEqual(regions, ["dub1"]);
});

test("keepalive: the database does not answer -> 503, never cached", async () => {
  console.error = () => {};
  globalThis.fetch = async () => Response.json({message: "down"}, {status: 500});
  const response = await GET();
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store");
});
