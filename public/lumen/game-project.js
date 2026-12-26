/* Shared by the browser editor and the native studio MCP server. */
(() => {
  "use strict";
  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (ch) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[ch],
    );
  const ids = () =>
    globalThis.crypto?.randomUUID?.() ||
    "p" + Date.now().toString(36) + Math.random().toString(36).slice(2);
  const themes = {
    amethyst: { name: "紫晶暮色", art: "ruins" },
    ember: { name: "熔岩余烬", art: "forge" },
    jade: { name: "青玉森林", art: "grove" },
  };
  const fx = {
    rift: ["裂隙之门", "空间 · 传送"],
    embers: ["飞舞余烬", "火焰 · 环境"],
    aurora: ["极光帷幕", "光带 · 氛围"],
    nova: ["星芒爆发", "能量 · 爆发"],
    rain: ["流星雨", "天气 · 轨迹"],
    dust: ["星尘微光", "粒子 · 环境"],
  };
  const diff = { calm: "轻松", normal: "标准", expert: "挑战" };
  const limits = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  function validate(raw, catalog) {
    if (
      !raw ||
      typeof raw !== "object" ||
      typeof raw.name !== "string" ||
      !raw.name.trim()
    )
      throw Error("工程缺少有效的名称。");
    // Projects created before genres were introduced contain platform scenes.
    const template = catalog.entry(
      raw.genre === undefined ? "platform" : raw.genre,
    );
    if (!template) throw Error("当前工作台无法读取这种游戏类型。");
    if (template.id === "platform" && !Object.hasOwn(themes, raw.theme))
      throw Error("工程缺少有效的场景主题。");
    const finite = (key, def, min, max) =>
      Number.isFinite(raw[key]) ? limits(raw[key], min, max) : def;
    const time = Date.now();
    const p = {
      id:
        typeof raw.id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(raw.id)
          ? raw.id
          : ids(),
      name: raw.name.trim().slice(0, 60),
      theme: Object.hasOwn(themes, raw.theme) ? raw.theme : template.theme,
      genre: template.id,
      brief: typeof raw.brief === "string" ? raw.brief.slice(0, 2000) : "",
      tuning: Math.round(finite("tuning", 3, 1, 5)),
      customEffect: raw.customEffect === true,
      effect: Object.hasOwn(fx, raw.effect) ? raw.effect : "rift",
      intensity: finite("intensity", 70, 0, 100),
      speed: finite("speed", 100, 10, 200),
      difficulty: Object.hasOwn(diff, raw.difficulty)
        ? raw.difficulty
        : "normal",
      seed: Math.trunc(finite("seed", 1, 0, 2147483647)),
      notes: String(raw.notes || "").slice(0, 4000),
      created: finite("created", time, 0, time),
      updated: finite("updated", time, 0, time),
      sample: raw.sample === true,
    };
    if (raw.layout !== undefined) {
      if (
        !Array.isArray(raw.layout) ||
        raw.layout.length < 2 ||
        raw.layout.length > 32 ||
        !raw.layout.every(
          (v) =>
            v &&
            [v.x, v.y, v.w].every(Number.isFinite) &&
            v.x >= 0 &&
            v.x < 0.99 &&
            v.y >= 0.12 &&
            v.y <= 0.95 &&
            v.w >= 0.035 &&
            v.x + v.w <= 1.00001,
        )
      )
        throw Error("平台的位置或宽度超出画布。");
      p.layout = raw.layout
        .map((v) => ({ x: v.x, y: v.y, w: v.w }))
        .sort((a, b) => a.x - b.x);
    }
    if (
      typeof raw.pixelEffect === "string" &&
      /^[a-z0-9-]+\/[a-z0-9-]+$/.test(raw.pixelEffect)
    )
      p.pixelEffect = raw.pixelEffect;
    if (
      Array.isArray(raw.pixelPalette) &&
      raw.pixelPalette.length >= 2 &&
      raw.pixelPalette.length <= 16 &&
      raw.pixelPalette.every((c) => /^#([a-f\d]{3}|[a-f\d]{6})$/i.test(c))
    )
      p.pixelPalette = [...raw.pixelPalette];
    p.pixelFlip = raw.pixelFlip === true;
    return p;
  }
  function htmlScript(src) {
    return (
      "<script>" + src.replace(/<\/script/gi, "<\\/script") + ("</scr" + "ipt>")
    );
  }
  async function exportGame(p, template, source, artwork) {
    const title = esc(p.name);
    const platform = template.id === "platform";
    const files = ["fx.js"];
    if (p.pixelEffect) files.push("pixelfx-bridge.js");
    if (platform) files.push("runtime.js");
    files.push("genres.js");
    if (!platform) files.push(template.module);
    const scripts = await Promise.all(files.map(source));
    const inline = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
    if (!platform) {
      const artKey = template.sceneArt ? p.genre + "-scene" : p.genre;
      const illustration = await artwork(artKey);
      if (!illustration?.startsWith("data:image/"))
        throw Error("场景插画未载入，请重新打开工作台后导出。");
      scripts.unshift(
        "window.LumenArtwork=" + inline({ [artKey]: illustration }),
      );
    }
    const aspect = platform ? "480/256;image-rendering:pixelated" : "16/9";
    const launch =
      'const scene=document.querySelector("canvas"),score=document.querySelector("output");' +
      "const game=KKAI.mount(scene," +
      inline(p) +
      ',{play:true,onStatus:s=>{score.textContent=s.label||(s.won?"已通关！":"水晶 "+s.collected+" / "+s.total)}});' +
      'document.querySelector("button").onclick=()=>{game.restart();scene.focus()};scene.focus();';
    return (
      '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      title +
      "</title><style>*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;align-content:center;place-items:center;background:#101019;color:#f2edf9;font:16px/1.5 system-ui}main{width:min(100%,1060px);padding:10px}canvas{display:block;width:100%;aspect-ratio:" +
      aspect +
      ";touch-action:none}header,footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:8px 0}h1{font-size:1.3rem;margin:0}button{color:#211b30;background:#c7b4ff;border:0;border-radius:7px;padding:8px 12px;cursor:pointer}small{color:#c3bcd0}</style><main><header><h1>" +
      title +
      '</h1><button>重新开始</button></header><canvas id="scene" aria-label="游戏画面"></canvas><footer><small>' +
      esc(template.controls) +
      '</small><output aria-live="polite"></output></footer></main>' +
      scripts.map(htmlScript).join("") +
      htmlScript(launch) +
      "</html>"
    );
  }
  const projectTools = {
    ids,
    themes,
    fx,
    diff,
    limits,
    esc,
    validate,
    exportGame,
  };
  if (
    typeof module !== "undefined" &&
    module.exports &&
    typeof window === "undefined"
  )
    module.exports = projectTools;
  else window.KKAIGameProject = projectTools;
})();
