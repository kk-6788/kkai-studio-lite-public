// Run against the actual single-file distribution with Node, without a browser.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script, runInNewContext } from "node:vm";

const page = readFileSync(new URL("site/index.html", import.meta.url), "utf8");
const blocks = [
  ...page.matchAll(/<script(?: data-source="([^"]+)")?>([\s\S]*?)<\/script>/g),
];
const scripts = Object.fromEntries(
  blocks.filter((m) => m[1]).map((m) => [m[1], m[2]]),
);
assert.equal(blocks.length, 14);
for (const [, , src] of blocks) new Script(src);
assert.doesNotMatch(
  page,
  /<script\s+src=|downloads\/KKAI|KKAI Studio\.cmd|[A-Z]:\\KKAI-Studio/i,
);
const w = {};
const ctx = { window: w, URL, TextEncoder, TextDecoder, atob, btoa };
for (const src of [
  blocks[0][2],
  scripts["genres.js"],
  scripts["game-project.js"],
  scripts["genre-art.js"],
  blocks.at(-2)[2],
])
  runInNewContext(src, ctx);
const {
  KKShare: share,
  KKSamples: samples,
  KKAIGameProject: lib,
  KKAI: catalog,
} = w;
const tea = samples.management;
assert.equal(catalog.catalog.length, 7);
assert.equal(tea.name, "雨巷晚茶");
assert.equal(tea.seed, 127);
assert.equal(tea.difficulty, "calm");
assert.equal(tea.tuning, 2);
for (const entry of catalog.catalog) {
  const raw = {
    ...samples[entry.id],
    id: "dummy-private-id",
    brief: "private-brief",
    notes: "private-notes",
    name: "新游戏 🍵 <晴天> & " + entry.genre,
  };
  const code = share.encode(raw);
  const link = share.address(
    new URL("https://example.org/kkai/?from=old#unused"),
    code,
  );
  assert.equal(link, "https://example.org/kkai/#play=" + code);
  assert.equal(share.address(new URL("file:///test.html"), code), "");
  const publicGame = share.decode(link);
  assert.equal(share.encode(publicGame), code);
  assert.equal(publicGame.name, raw.name);
  assert.equal(publicGame.genre, entry.id);
  assert(
    !("brief" in publicGame || "notes" in publicGame || "id" in publicGame),
  );
  const file = await lib.exportGame(
    publicGame,
    entry,
    (name) => scripts[name],
    (k) => w.LumenArtwork[k],
  );
  assert(file.includes("KKAI.mount(scene,") && file.includes("&lt;晴天&gt;"));
  assert.doesNotMatch(
    file,
    /private-brief|private-notes|dummy-private-id|<script src=/,
  );
  for (const m of file.matchAll(/<script>([\s\S]*?)<\/script>/g))
    new Script(m[1]);
  console.log(entry.genre, "share / restore / export OK", code.length, "chars");
}
const level = {
  ...samples.platform,
  layout: [
    { x: 0, y: 0.5, w: 0.2 },
    { x: 0.74, y: 0.2, w: 0.22 },
  ],
};
assert.equal(share.decode(share.encode(level)).layout.length, 2);
assert.throws(() => share.encode({ ...level, layout: [] }));
assert.throws(() => share.decode("KK1.____"));
assert.throws(() => share.decode("KK1." + "Z".repeat(7300)));
assert.throws(() => share.decode("KK2.ABC"));
for (const addon of [
  { brief: "test" },
  { genre: "noSuchGame" },
  { speed: 400 },
]) {
  const code =
    "KK1." +
    Buffer.from(JSON.stringify({ ...share.project(tea), ...addon })).toString(
      "base64url",
    );
  assert.throws(() => share.decode(code));
}
console.log("All Lite distribution checks passed");
