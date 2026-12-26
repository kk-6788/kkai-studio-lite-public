/* KKAI Studio Lite • public snapshot format v1. Only gameplay fields travel. */
((host) => {
  "use strict";
  const fields = [
    "genre",
    "name",
    "theme",
    "difficulty",
    "tuning",
    "seed",
    "effect",
    "customEffect",
    "intensity",
    "speed",
    "layout",
    "pixelEffect",
    "pixelFlip",
    "pixelPalette",
  ];
  const maxLength = 7200;
  const invalid = () =>
    new Error("作品码不完整或格式不对，请重新复制，或向作者索取游戏 HTML。");
  function project(raw) {
    const clean = host.KKAIGameProject.validate(raw, host.KKAI);
    if (clean.pixelEffect && !host.PixelFX?.has(clean.pixelEffect)) {
      throw Error("当前版本没有这个特效，请先在编辑器中移除或更换特效。");
    }
    return Object.fromEntries(
      fields.filter((k) => clean[k] !== undefined).map((k) => [k, clean[k]]),
    );
  }
  function encode(raw) {
    const bytes = new TextEncoder().encode(JSON.stringify(project(raw)));
    if (bytes.length > maxLength * 0.75)
      throw Error("作品较大，请改为下载游戏 HTML 分享。");
    return (
      "KK1." +
      btoa(String.fromCharCode(...bytes))
        .replaceAll("+", "-")
        .replaceAll("/", "_")
        .replace(/=+$/, "")
    );
  }
  function decode(value) {
    const code = value.trim().split("#play=").pop();
    if (code.length > maxLength + 4 || !/^KK\d+\.[\w-]+$/.test(code))
      throw invalid();
    if (!code.startsWith("KK1."))
      throw Error("作品版本不匹配，请使用作者提供的新版轻量工作台。");
    let raw;
    try {
      const binary = atob(
        code.slice(4).replaceAll("-", "+").replaceAll("_", "/"),
      );
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      raw = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    } catch {
      throw invalid();
    }
    if (
      !raw ||
      !host.KKAI.entry(raw.genre) ||
      Object.keys(raw).some((k) => !fields.includes(k))
    )
      throw invalid();
    const result = project(raw);
    // Avoid silently playing different parameters after validation.
    if (
      fields.some((k) => JSON.stringify(result[k]) !== JSON.stringify(raw[k]))
    )
      throw invalid();
    return result;
  }
  function address(location, code) {
    if (!["https:", "http:"].includes(location.protocol)) return "";
    const url = new URL(location.pathname, location.origin);
    if (url.origin !== location.origin) return "";
    url.hash = "play=" + code;
    return url.href;
  }
  host.KKShare = Object.freeze({ project, encode, decode, address });
})(window);
