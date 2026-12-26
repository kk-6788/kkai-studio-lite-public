// Public Lite build. Use the standalone samples, artwork, and bundled notices.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Script } from "node:vm";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { attachTeaPad } from "./tea-touch.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(process.argv[2] || join(here, ".."));
const src = join(root, "public", "lumen");
const sampleDir = join(root, "samples");
const require = createRequire(import.meta.url);
const catalog = require(join(src, "genres.js"));
const lib = require(join(src, "game-project.js"));
const text = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const output = join(here, "site");
const read = (name) => text(join(src, name));
const data = (name, type) =>
  "data:image/" +
  type +
  ";base64," +
  readFileSync(join(src, name)).toString("base64");
const samples = {};
for (const name of readdirSync(sampleDir, { recursive: true })) {
  if (!name.endsWith("lumen-project.json")) continue;
  const input = JSON.parse(text(join(sampleDir, name)));
  assert.equal(input.format, "lumen-project");
  assert.equal(input.version, 1);
  const p = lib.validate(input.project, catalog);
  assert(!samples[p.genre]);
  for (const key of ["id", "created", "updated", "notes", "brief", "sample"])
    delete p[key];
  samples[p.genre] = p;
}
assert.equal(Object.keys(samples).length, 7);
assert.equal(samples.management.name, "雨巷晚茶");
const art = { mark: data("mark.svg", "svg+xml") };
for (const [theme, item] of Object.entries(lib.themes))
  art[theme] = data("art/" + item.art + ".png", "png");
const credits = [
  "KKAI Studio Lite · 轻量版\n基于 KKAI Studio 与 OhMyGame 开发。轻量版调整了模板入口、草稿、分享与导出。保留原项目作者和特效作者署名。",
  text(join(root, "NOTICE")),
  text(join(root, "licenses", "OhMyGame-Apache-2.0.txt")),
  read("licenses/pixelfx-MIT.txt"),
  read("licenses/pixelfx-NOTICE.md"),
].join("\n\n");
function script(js, name = "") {
  const code = js.replace(/<\/script/gi, "<\\/script");
  new Script(code, { filename: name || "inline.js" });
  return (
    "<script" +
    (name ? ' data-source="' + name + '"' : "") +
    ">" +
    code +
    "</script>"
  );
}
const json = (obj) => JSON.stringify(obj).replaceAll("<", "\\u003c");
// Bind the mobile pad inside the existing tea game's closure at build time.
// Fail on upstream changes rather than patching a different game's controls.
function runtimeSource(name) {
  if (name === "genre-art.js") {
    const gallery = Object.fromEntries(
      ["management", "tower", "racing", "rhythm", "puzzle", "tactics", "racing-scene", "rhythm-scene"]
        .map((id) => [id, data("art/" + id + ".webp", "webp")]),
    );
    return "window.LumenArtwork=Object.assign(window.LumenArtwork||{}," + json(gallery) + ");";
  }
  const original = read(name);
  if (name !== "genres-craft.js") return original;
  const anchor = "return { draw, step: update, pointer, key };";
  assert.equal(
    original.split(anchor).length,
    2,
    "Check the tea game entry point before rebuilding",
  );
  const teaStart = original.indexOf("function registerTea()");
  assert(teaStart >= 0 && original.indexOf(anchor) > teaStart);
  return original.replace(
    anchor,
    () =>
      attachTeaPad.toString() +
      `
    return attachTeaPad({ draw, step: update, pointer, key }, api.canvas, () => ({
      stage, tip, choice, blend, stock, finished,
      offers: offers.map(index => {
        const recipe = recipes[index];
        return { label: recipe.name, price: recipe.price, want: details(recipe) };
      }),
      ready: !finished && stage === "brew" && Math.abs(brewing - recipes[offers[choice]].steep) <= tolerance()
    }));`,
  );
}
const scripts = [
  script(
    "window.LumenArtwork=" +
      json(art) +
      ";window.KKSamples=" +
      json(samples) +
      ";window.KKCredits=" +
      json(credits) +
      ";",
  ),
  ...[
    "fx.js",
    "runtime.js",
    "pixelfx-bridge.js",
    "pixel-library.js",
    "capture.js",
    "genre-art.js",
    "genres.js",
    "genres-craft.js",
    "genres-motion.js",
    "genres-strategy.js",
    "game-project.js",
  ].map((name) => script(runtimeSource(name), name)),
  script(text(join(here, "share.js"))),
  script(text(join(here, "app.js"))),
];
const css = [
  read("studio.css"),
  read("pixel-library.css"),
  text(join(here, "lite.css")),
].join("\n");
const index = [
  '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  '<meta name="theme-color" content="#111216"><meta name="referrer" content="no-referrer">',
  '<title>KKAI Studio · 轻量版</title><link rel="icon" href="' +
    art.mark +
    '">',
  "<style>" +
    css +
    '</style></head><body><a class="skip" href="#main">跳到工作区</a>',
  "<noscript>请用支持 JavaScript 的浏览器打开轻量工作台。</noscript>",
  '<div id="studio"></div><div id="notice" role="status" aria-live="polite"></div>',
  '<input type="file" id="project-file" accept=".json,application/json" hidden><dialog id="dialog"></dialog>',
  ...scripts,
  "</body></html>",
].join("\n");
mkdirSync(output, { recursive: true });
writeFileSync(join(output, "index.html"), index);
writeFileSync(join(output, "credits.txt"), credits);
console.log(
  "KKAI Lite",
  Object.keys(samples).length,
  "templates;",
  Buffer.byteLength(index),
  "bytes;",
  output,
);
