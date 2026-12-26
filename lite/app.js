/* KKAI Studio Lite • adapted from the local Lumen workbench. */
(() => {
  "use strict";
  const root = document.querySelector("#studio");
  const dialog = document.querySelector("#dialog");
  const file = document.querySelector("#project-file");
  const { esc, ids, themes, fx, diff, limits } = window.KKAIGameProject;
  const path = {
    grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    folder: "M3 19V6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11z",
    spark:
      "m12 2 2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3z M20 2v4 M18 4h4",
    box: "m12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10",
    laptop: "M4 4h16v13H4z M2 20h20",
    sliders: "M3 7h9m4 0h5M3 17h3m4 0h11 M12 4v6 M7 14v6",
    left: "m14 5-7 7 7 7",
    chev: "m9 5 7 7-7 7",
    plus: "M12 4v16 M4 12h16",
    play: "m7 4 13 8-13 8z",
    edit: "m4 16 12-12 4 4L8 20l-5 1z M13 7l4 4",
    layers: "m12 3 10 5-10 5L2 8z M3 12l9 5 9-5 M3 16l9 5 9-5",
    library: "M3 4h4v16H3z M10 4h4v16h-4z M16 6l3-1 4 14-3 1z",
    download: "M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5",
    upload: "M12 16V3m-5 5 5-5 5 5 M4 16v5h16v-5",
    menu: "M3 5h18 M3 12h18 M3 19h18",
    search: "M15 15l6 6 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
    code: "m8 6-6 6 6 6 M16 6l6 6-6 6",
    stop: "M5 5h14v14H5z",
    restore: "M3 10a9 9 0 1 1 1 7 M3 4v6h6",
    camera: "M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
    video: "M3 6h12v12H3z M15 10l6-3v10l-6-3",
    check: "m3 12 6 6L21 6",
    cube: "M6 3h12l4 7-10 11L2 10z M2 10h20 M6 3l6 18 6-18",
    info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6 M12 7v1",
    share: "M12 16V3m-5 5 5-5 5 5 M5 12H3v9h18v-9h-2",
    copy: "M8 8h12v13H8z M5 16H3V3h12v2",
    settings: "M4 5h16 M4 12h16 M4 19h16 M8 3v4 M16 10v4 M10 17v4",
  };
  function icon(name) {
    return (
      '<svg aria-hidden="true" class="ic" viewBox="0 0 24 24"><path d="' +
      (path[name] || path.box) +
      '"/></svg>'
    );
  }
  function btn(action, label, symbol, cls = "", data = "") {
    return (
      '<button type="button" class="btn ' +
      cls +
      '" data-do="' +
      action +
      '" ' +
      data +
      ">" +
      icon(symbol) +
      esc(label) +
      "</button>"
    );
  }
  function options(obj, selected, getLabel = (x) => x) {
    return Object.entries(obj)
      .map(
        ([key, value]) =>
          '<option value="' +
          esc(key) +
          '" ' +
          (key === selected ? "selected" : "") +
          ">" +
          esc(getLabel(value)) +
          "</option>",
      )
      .join("");
  }
  const prefix = "kkai.lite.v1.";
  const { KKShare: share, KKSamples: samples } = window;
  const web = ["https:", "http:"].includes(location.protocol);
  const hosted =
    web &&
    !/^(?:localhost|127(?:\.\d+){3}|\[::1\]|0\.0\.0\.0)$/.test(
      location.hostname,
    );
  const tea = samples.management;
  const sources = Object.fromEntries(
    [...document.querySelectorAll("script[data-source]")].map((node) => [
      node.dataset.source,
      node.textContent,
    ]),
  );
  let loaded = false;
  let preview = null;
  let saved = true,
    owner = "KKAI Studio",
    projects = [],
    current,
    view = "home",
    playing = false,
    selectedPlatform = 0;
  let mounts = [],
    stage,
    labPreview,
    recording,
    labKind = "rift",
    labIntensity = 70,
    labSpeed = 100,
    libraryQuery = "",
    importPending = false;
  let labPixel = "";
  function art(p) {
    const template = window.KKAI.entry(p.genre);
    if (template && template.id !== "platform")
      return window.LumenArtwork?.[template.id] || template.art;
    return (
      window.LumenArtwork?.[p.theme] || "art/" + themes[p.theme].art + ".png"
    );
  }
  function storage(fn, fallback) {
    try {
      return fn(localStorage);
    } catch {
      saved = false;
      warnStorage();
      return fallback;
    }
  }
  function validate(raw) {
    return window.KKAIGameProject.validate(raw, window.KKAI);
  }
  function warnStorage() {
    const banner = document.getElementById("unsaved");
    if (banner) banner.hidden = false;
    const state = document.querySelector(".topright");
    if (state) state.textContent = "未保存";
  }
  function storeProject(p) {
    if (!projects.includes(p)) projects.unshift(p);
    storage((s) =>
      s.setItem(
        prefix + "project." + p.id,
        JSON.stringify({ version: 1, project: p }),
      ),
    );
  }
  function fresh(raw) {
    return validate({
      ...raw,
      id: ids(),
      sample: false,
      created: Date.now(),
      updated: Date.now(),
    });
  }
  function adopt(raw) {
    const project = fresh(raw);
    storeProject(project);
    projectAction(project);
    toast(
      saved
        ? "已在此浏览器创建「" + project.name + "」"
        : "请先备份工程，再离开页面",
    );
  }
  function bootstrap() {
    owner = storage((s) => s.getItem(prefix + "owner"), null) || owner;
    const savedList = storage(
      (s) =>
        Object.keys(s)
          .filter((k) => k.startsWith(prefix + "project."))
          .map((k) => {
            try {
              const item = JSON.parse(s.getItem(k));
              if (
                item.version !== 1 ||
                k !== prefix + "project." + item.project?.id
              )
                return null;
              return validate(item.project);
            } catch {
              return null;
            }
          })
          .filter(Boolean),
      [],
    );
    projects = savedList;
    loaded = true;
    projects.sort((a, b) => b.updated - a.updated);
    current =
      projects.find(
        (p) => p.id === storage((s) => s.getItem(prefix + "current")),
      ) ||
      projects[0] ||
      fresh(tea);
  }
  function select(p) {
    current = p;
    storage((s) => s.setItem(prefix + "current", p.id));
  }
  function update(data) {
    Object.assign(current, data, { updated: Date.now(), sample: false });
    storeProject(current);
  }
  function envelope() {
    return JSON.parse(
      JSON.stringify({ format: "lumen-project", version: 1, project: current }),
    );
  }
  function toast(message) {
    const n = document.querySelector("#notice");
    n.textContent = message;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => (n.textContent = ""), 3400);
  }
  function saveFile(blob, name) {
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
  }
  function safeName() {
    return current.name.replace(/[<>:"/\\|?*\p{Cc}]/gu, "_") || "game";
  }
  async function gameHtml() {
    const project = share.project(current);
    const html = await window.KKAIGameProject.exportGame(
      project,
      window.KKAI.entry(project.genre),
      (name) => {
        if (!sources[name]) throw Error("游戏运行文件缺失，请重新打开工作台。");
        return sources[name];
      },
      (genre) => window.LumenArtwork?.[genre],
    );
    const credits =
      '<details style="margin:12px auto;max-width:1060px;padding:0 12px;font-size:12px;color:#bab9c8"><summary>KKAI Studio · 来源与许可</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">' +
      esc(window.KKCredits) +
      "</pre></details>";
    return html.replace("</html>", () => credits + "</html>");
  }
  function clean() {
    if (recording) {
      recording.stop();
      recording = null;
    }
    mounts.forEach((m) => m?.dispose());
    mounts = [];
    stage = null;
    labPreview = null;
  }
  const views = {
    home: "工作台",
    projects: "项目库",
    editor: "场景编辑器",
    lab: "特效实验室",
    guide: "使用指南",
  };
  function navigate(next) {
    if (!Object.hasOwn(views, next)) next = "home";
    if (view !== next) playing = false;
    if (next === "editor" && !projects.includes(current)) {
      newProject();
      return;
    }
    view = next;
    document.body.classList.remove("mobile-menu");
    render();
    window.scrollTo(0, 0);
  }
  function nav(id, ic, extra = "") {
    return (
      '<button class="nav ' +
      (view === id ? "active" : "") +
      '" data-nav="' +
      id +
      '" ' +
      (view === id ? 'aria-current="page"' : "") +
      ">" +
      icon(ic) +
      views[id] +
      extra +
      "</button>"
    );
  }
  function frame(content) {
    return (
      '<div class="shell"><aside class="side"><button class="brand" data-nav="home"><img src="' +
      (window.LumenArtwork?.mark || "mark.svg") +
      '" alt=""><span><b>' +
      esc(owner) +
      '</b><small>STUDIO LITE</small></span></button><div class="navtitle">工作空间</div>' +
      nav("home", "grid") +
      nav(
        "projects",
        "folder",
        '<span class="cnt">' + projects.length + "</span>",
      ) +
      nav("editor", "layers") +
      '<div class="navtitle tools">创作工具</div>' +
      nav("lab", "spark") +
      nav("guide", "info") +
      btn("read-code", "打开作品码", "code", "read-code") +
      '<button class="owner" data-do="profile"><span class="avatar">' +
      esc([...owner][0] || "K") +
      '</span><span><strong>个人工作空间</strong><small>工作室设置</small></span></button></aside><div class="maincol"><header class="topbar"><div class="crumb"><button id="mobile-menu" class="iconbtn" aria-label="打开导航" data-do="menu">' +
      icon("menu") +
      "</button>" +
      icon("box") +
      "<span>KKAI 轻量版</span><i>/</i><strong>" +
      views[view] +
      '</strong></div><div class="topright"><span class="save-dot"></span>' +
      (saved ? "仅存此浏览器" : "未保存") +
      '</div></header><div role="alert" id="unsaved" ' +
      (saved ? "hidden" : "") +
      ">浏览器无法保存，请在关闭前备份当前工程。" +
      btn("json", "备份工程", "download", "mini") +
      '</div><main id="main" class="workspace ' +
      (view === "home" ? "dashboard" : "") +
      '" tabindex="-1">' +
      content +
      "</main></div></div>"
    );
  }
  function head(title, desc, actions = "") {
    return (
      '<div class="heading"><div><h1>' +
      esc(title) +
      "</h1><p>" +
      esc(desc) +
      '</p></div><div class="actions">' +
      actions +
      "</div></div>"
    );
  }
  function section(title, link, target) {
    return (
      '<div class="section-head"><h2>' +
      title +
      '</h2><button class="textbtn" data-nav="' +
      target +
      '">' +
      link +
      icon("chev") +
      "</button></div>"
    );
  }
  function catalogEntry(id) {
    return (
      window.KKAI.catalog.find((entry) => entry.id === (id || "platform")) ||
      window.KKAI.catalog[0]
    );
  }
  function projectCard(p) {
    const entry = catalogEntry(p.genre);
    return `<button type="button" class="project-card" data-project="${esc(p.id)}">
      <div class="cover"><img src="${esc(art(p))}" alt="" loading="lazy">
        <span class="cover-type">${esc(entry.genre)}</span></div>
      <div class="card-info"><div><h3>${esc(p.name)}</h3>
        <small>${esc(p.genre && p.genre !== "platform" ? entry.style : themes[p.theme].name)} · ${p.sample ? "示例工程" : "个人工程"}</small></div>
        ${icon("chev")}</div></button>`;
  }
  function templateCard(name) {
    const p = samples[name],
      entry = catalogEntry(name);
    return `<button type="button" class="sample" data-sample="${name}" aria-label="试玩${esc(p.name)}">
      <img alt="" loading="lazy" src="${esc(art(p))}">
      <span class="sample-title"><span>${esc(entry.genre)}</span><strong>${esc(p.name)}</strong></span>
      <span class="sample-play">${icon("play")}</span></button>`;
  }
  function fxTile(k) {
    return (
      '<button class="fx-tile" data-fx="' +
      k +
      '"><canvas aria-hidden="true" data-thumbnail="' +
      k +
      '"></canvas><div><h3>' +
      fx[k][0] +
      "</h3><small>" +
      fx[k][1] +
      "</small></div>" +
      icon("chev") +
      "</button>"
    );
  }
  function officialTile(id) {
    const item = window.PixelFX?.catalog.find((e) => e.id === id);
    if (!item) return "";
    const category = window.PixelFX.categories.find(
      (c) => c.id === item.category,
    );
    return (
      '<button class="fx-tile" data-official="' +
      id +
      '"><canvas aria-hidden="true" data-pixel-thumb="' +
      id +
      '"></canvas><div><h3>' +
      esc(item.label) +
      "</h3><small>" +
      esc(category?.label || "PixelFX") +
      " · PixelFX</small></div>" +
      icon("chev") +
      "</button>"
    );
  }
  function home() {
    const recent = [...projects]
      .sort((a, b) => b.updated - a.updated)
      .slice(0, 3);
    return (
      head(
        "游戏工作台",
        "挑一个喜欢的玩法，改成自己的游戏，分享给朋友。",
        btn("import", "导入工程", "upload") +
          btn("new", "新建游戏", "plus", "primary"),
      ) +
      `<section class="hero"><img alt="" src="${esc(art(tea))}">
        <div class="hero-copy"><span class="eyebrow">推荐试玩　/　模拟经营</span>
          <h2>雨巷晚茶</h2><p>接下第一张茶笺，泡一盏桂花青茶。<br>在打烊前，让钱匣攒到 27 文。</p>
          <div class="actions">${btn("tea-play", "先玩一局", "play", "hero-btn")}${btn("tea-copy", "复制成我的游戏", "copy", "ghost")}</div>
        </div></section>` +
      (recent.length
        ? '<section class="section">' +
          section("继续创作", "全部工程", "projects") +
          '<div class="project-grid">' +
          recent.map(projectCard).join("") +
          "</div></section>"
        : "") +
      `<section class="section"><div class="section-head"><h2>更多玩法</h2>
          <button class="textbtn" data-do="read-code">${icon("code")}打开作品码</button></div>
        <div class="samples">${["racing", "platform", "tower", "puzzle", "tactics", "rhythm"].map(templateCard).join("")}</div>
      </section>` +
      '<section class="section">' +
      section("PixelFX 特效库", "浏览特效", "lab") +
      '<div class="fx-grid">' +
      ["arcane/portal", "fire/campfire", "ice/frost-nova"]
        .map(officialTile)
        .join("") +
      "</div></section>"
    );
  }
  function visibleProjects() {
    const query = libraryQuery.trim().toLowerCase();
    return [...projects]
      .sort((a, b) => b.updated - a.updated)
      .filter((p) => {
        const entry = catalogEntry(p.genre);
        return [
          p.name,
          entry.genre,
          entry.style,
          p.brief,
          p.notes,
          themes[p.theme]?.name,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      });
  }
  function cardsMarkup() {
    const list = visibleProjects();
    return list.length
      ? list.map(projectCard).join("")
      : '<div class="empty">没有匹配的工程，试试新建游戏或导入备份。</div>';
  }
  function library() {
    return (
      head(
        "项目库",
        "按名称、玩法或创作意图查找工程，也可以导入之前保存的项目。",
        btn("new", "新建项目", "plus", "primary"),
      ) +
      '<div class="library-tools"><label class="search">' +
      icon("search") +
      '<input id="project-search" aria-label="搜索项目" placeholder="搜索名称、玩法或创作意图" value="' +
      esc(libraryQuery) +
      '"></label>' +
      btn("import", "导入工程 JSON", "upload") +
      '</div><div class="project-grid" id="project-list">' +
      cardsMarkup() +
      "</div>"
    );
  }
  function pick(label, key, obj, selected, fn) {
    return (
      '<label class="field">' +
      label +
      '<select data-field="' +
      key +
      '">' +
      options(obj, selected, fn) +
      "</select></label>"
    );
  }
  function range(label, key, value, min, max) {
    return (
      '<label class="field">' +
      label +
      '<output id="out-' +
      key +
      '">' +
      value +
      '%</output><input type="range" data-range="' +
      key +
      '" value="' +
      value +
      '" min="' +
      min +
      '" max="' +
      max +
      '"></label>'
    );
  }
  function editor() {
    const p = current,
      template = window.KKAI.entry(p.genre);
    const platform = p.genre === "platform";
    const tuning = Object.fromEntries(
      [1, 2, 3, 4, 5].map((n) => [n, n + " / 5"]),
    );
    return (
      head(
        p.name,
        template.genre + " · " + template.style,
        btn("project-menu", "工程操作", "folder") +
          btn("share", "分享游戏", "share", "primary"),
      ) +
      '<div class="editor-grid"><div><div class="panel viewer"><header><span>' +
      icon("layers") +
      (playing ? "正在试玩" : "场景视图") +
      "</span>" +
      btn(
        playing ? "edit" : "play",
        playing ? "结束试玩" : "开始试玩",
        playing ? "stop" : "play",
        "primary mini",
      ) +
      '</header><canvas id="scene" class="scene" style="aspect-ratio:' +
      (platform ? "480/256" : "16/9") +
      '" aria-label="游戏场景"></canvas><footer><span id="score">' +
      (playing ? esc(template.goal) : "编辑预览") +
      '</span><div class="row-actions">' +
      btn("burst", "触发特效", "spark", "mini") +
      (playing ? btn("restart", "重试", "restore", "mini") : "") +
      "</div></footer></div>" +
      (platform
        ? '<div class="panel rpanel"><h2>关卡布局</h2><p>平台的位置按画布百分比设置。最左平台是起点，最右平台是出口。</p><div id="layout-controls"></div></div>'
        : "") +
      '<div class="panel"><h2>制作意图</h2><label class="field"><textarea rows="2" maxlength="2000" data-field="brief" aria-label="制作意图" placeholder="你希望玩家做什么？">' +
      esc(p.brief) +
      '</textarea></label></div><div class="panel"><h2>创作手记</h2><label class="field"><textarea rows="3" maxlength="4000" data-field="notes" aria-label="创作手记" placeholder="仅保留在草稿和工程备份中">' +
      esc(p.notes) +
      "</textarea></label></div></div>" +
      '<aside><div class="panel"><h2>场景参数</h2><div class="fields"><label class="field">项目名称<input required maxlength="60" data-field="name" value="' +
      esc(p.name) +
      '"></label>' +
      (platform
        ? pick("场景主题", "theme", themes, p.theme, (x) => x.name)
        : pick(template.tuningLabel, "tuning", tuning, String(p.tuning))) +
      pick(
        platform ? "跳跃难度" : "游戏难度",
        "difficulty",
        diff,
        p.difficulty,
      ) +
      '<label class="field">场景种子<input type="number" min="0" max="2147483647" step="1" data-field="seed" value="' +
      p.seed +
      '"></label>' +
      pick("环境特效", "effect", fx, p.effect, (x) => x[0]) +
      range("特效强度", "intensity", p.intensity, 0, 100) +
      range("播放速度", "speed", p.speed, 10, 200) +
      "</div>" +
      (p.pixelEffect
        ? '<div class="sep"></div><div class="hint">PixelFX · ' +
          esc(p.pixelEffect) +
          "</div>" +
          btn("clear-pixel", "移除 PixelFX", "restore", "mini")
        : "") +
      '</div><div class="panel"><h2>画面与导出</h2><p>游戏 HTML 给朋友玩，工程 JSON 留给自己继续编辑。</p><div class="row-actions">' +
      btn("html", "下载游戏 HTML", "download", "primary") +
      btn("json", "备份工程", "code") +
      btn("png", "截图 PNG", "camera") +
      (window.LumenCapture?.canRecord()
        ? btn("record", "录制画面", "video", "", 'id="rec"')
        : "") +
      '</div></div><div class="panel"><h2>试玩操作</h2><p>' +
      esc(template.goal) +
      "</p><p>" +
      esc(template.controls) +
      "</p></div></aside></div>"
    );
  }
  let labMode = "pixel";
  function lab() {
    const p = current;
    return (
      head(
        "特效实验室",
        "实时预览像素特效，调好后放进「" + p.name + "」的场景。",
      ) +
      '<div class="pills"><button class="pill ' +
      (labMode === "pixel" ? "on" : "") +
      '" data-do="official">PixelFX 资源库</button><button class="pill ' +
      (labMode === "studio" ? "on" : "") +
      '" data-do="original">工作室预设</button></div>' +
      (labMode === "pixel"
        ? '<div id="pixel-library"></div>'
        : '<div class="lab-grid"><div class="panel viewer"><header><span>' +
          icon("spark") +
          fx[labKind][0] +
          '</span><span>实时预览</span></header><canvas id="lab-canvas" class="lab-canvas" aria-label="特效实时预览"></canvas><footer><span>点击画面可触发爆发</span>' +
          btn("lab-burst", "重播特效", "restore", "mini") +
          '</footer></div><div class="panel"><h2>特效参数</h2><div class="fields">' +
          pick("选择预设", "labKind", fx, labKind, (x) => x[0]) +
          range("强度", "labIntensity", labIntensity, 0, 100) +
          range("播放速度", "labSpeed", labSpeed, 10, 200) +
          btn("apply-fx", "应用到当前项目", "check", "primary") +
          '</div></div></div><section class="section"><div class="fx-grid">' +
          Object.keys(fx).map(fxTile).join("") +
          "</div></section>")
    );
  }
  function guide() {
    return (
      head(
        "使用指南",
        "七款小游戏均可试玩和修改。所有创作都在当前浏览器里完成。",
      ) +
      `<section class="panel kit-panel">
        <h2>从第一局到第一款作品</h2>
        <p>在工作台打开《雨巷晚茶》，点一张茶笺，按配方选料，再按“冲泡”。等火候指针进入绿色区域，点一下出茶。点“复制成我的游戏”就能改店名、经营压力和难度。</p>
        <div class="row-actions">${btn("tea-play", "试玩雨巷晚茶", "play", "primary")}${btn("new", "查看七种玩法", "plus")}</div>
        <h3>保存和换设备</h3>
        <p>项目库只在当前浏览器中保存。隐私窗口、清理浏览器数据或移动离线文件都可能导致草稿丢失。请点“备份工程”下载 JSON，回来后选择“导入工程”。每次导入会保留原有工程。</p>
        <h3>分享给朋友</h3>
        <p>在编辑器点“分享游戏”。在线时发送试玩链接，离线时把作品码粘贴到另一份轻量版的“打开作品码”。也可以直接发送游戏 HTML 文件。作品码和链接会保留你分享时的设置，后续修改需要重新分享。任何拿到它的人都能转发或复制。</p>
        <p>工程 JSON 包含手记和制作意图，请留给自己。公开分享只保留标题、玩法及效果等游戏参数。创作意图用于本地关键词匹配，不会发送给模型。</p>
        <div class="row-actions">${btn("read-code", "打开作品码", "code")}${web ? '<a href="' + esc(location.pathname) + '" class="btn" download="KKAI-Studio-Lite.html">下载离线工作台</a>' : ""}</div>
        <details class="credits"><summary>项目来源与开源许可</summary><pre>${esc(window.KKCredits)}</pre></details>
      </section>`
    );
  }
  function mountStage() {
    if (stage) {
      stage.dispose();
      mounts = mounts.filter((m) => m !== stage);
    }
    const canvas = document.querySelector("#scene");
    if (!canvas) return;
    canvas.dataset.preview = String(!playing);
    stage = window.KKAI.mount(canvas, current, {
      play: playing,
      onStatus(s) {
        const node = document.querySelector("#score");
        if (node && playing)
          node.textContent =
            s.label ||
            (s.won
              ? "已通关 · 全部水晶已收集"
              : "水晶 " +
                s.collected +
                " / " +
                s.total +
                "　·　重生 " +
                s.deaths);
      },
    });
    mounts.push(stage);
    if (playing) canvas.focus({ preventScroll: true });
  }
  function layoutControls() {
    const panel = document.querySelector("#layout-controls");
    if (!panel || !stage) return;
    const layout = stage.getLayout();
    selectedPlatform = limits(selectedPlatform, 0, layout.length - 1);
    const selected = layout[selectedPlatform];
    panel.innerHTML =
      '<div class="platform-row"><label class="field">选择平台<select id="platform">' +
      layout
        .map(
          (_, i) =>
            '<option value="' +
            i +
            '" ' +
            (i === selectedPlatform ? "selected" : "") +
            ">" +
            ((i === 0 ? "起点" : i === layout.length - 1 ? "终点" : "平台") +
              " " +
              (i + 1)) +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      ["x", "y", "w"]
        .map(
          (k, i) =>
            '<label class="field">' +
            ["水平 %", "垂直 %", "宽度 %"][i] +
            '<input id="coord-' +
            k +
            '" type="number" step="0.1" value="' +
            (selected[k] * 100).toFixed(1) +
            '"></label>',
        )
        .join("") +
      '</div><div class="row-actions">' +
      btn("layout-save", "更新平台", "check", "mini") +
      btn("layout-add", "添加平台", "plus", "mini") +
      btn(
        "layout-remove",
        "移除平台",
        "layers",
        "mini",
        layout.length <= 2 ? "disabled" : "",
      ) +
      btn("layout-reset", "恢复预设", "restore", "mini") +
      "</div>";
  }
  function thumbs() {
    document.querySelectorAll("[data-pixel-thumb]").forEach((canvas) =>
      mounts.push(
        window.PixelFX.preview(canvas, canvas.dataset.pixelThumb, {
          seed: 2,
          speed: 90,
          intensity: 90,
        }),
      ),
    );
    document.querySelectorAll("[data-thumbnail]").forEach((canvas) =>
      mounts.push(
        window.LumenFX.preview(canvas, {
          kind: canvas.dataset.thumbnail,
          intensity: 70,
          speed: 75,
          seed: 2,
        }),
      ),
    );
  }
  function mountLab() {
    const c = document.querySelector("#lab-canvas");
    if (!c) return;
    if (labPreview) {
      labPreview.dispose();
      mounts = mounts.filter((m) => m !== labPreview);
    }
    labPreview = window.LumenFX.preview(c, {
      kind: labKind,
      intensity: labIntensity,
      speed: labSpeed,
      seed: current.seed,
    });
    mounts.push(labPreview);
  }
  function mountPixel() {
    const node = document.querySelector("#pixel-library");
    if (!node) return;
    if (!window.LumenLibrary || !window.PixelFX) {
      node.innerHTML =
        '<p class="empty">PixelFX 加载失败，请重新打开工作台。</p>';
      return;
    }
    mounts.push(
      window.LumenLibrary.mount(node, {
        selected: labPixel || current.pixelEffect,
        seed: current.seed,
        intensity: current.intensity,
        speed: current.speed,
        palette: current.pixelPalette,
        flip: current.pixelFlip,
        onApply(v) {
          labPixel = v.id;
          update({
            pixelEffect: v.id,
            pixelPalette: v.palette || undefined,
            pixelFlip: !!v.flip,
            intensity: v.intensity,
            speed: v.speed,
          });
          playing = false;
          navigate("editor");
          toast("已将 " + v.id + " 应用到场景");
        },
      }),
    );
  }
  function render() {
    clean();
    root.innerHTML = frame(
      { home, projects: library, editor, lab, guide }[view](),
    );
    thumbs();
    if (!saved) warnStorage();
    if (view === "editor") {
      mountStage();
      layoutControls();
    }
    if (view === "lab") {
      mountLab();
      mountPixel();
    }
    document.title = views[view] + " · " + owner;
  }
  function projectAction(project, play = false) {
    select(project);
    selectedPlatform = 0;
    openEditor(play);
  }
  function openEditor(play) {
    view = "editor";
    playing = play;
    document.body.classList.remove("mobile-menu");
    render();
    window.scrollTo(0, 0);
  }
  function modal(title, body, submit, callback) {
    dialog.setAttribute("aria-label", title);
    dialog.innerHTML =
      "<form><h2>" +
      esc(title) +
      "</h2>" +
      body +
      '<div class="actions">' +
      btn("close-dialog", "关闭", "left") +
      (submit
        ? '<button class="btn primary" type="submit">' +
          esc(submit) +
          "</button>"
        : "") +
      "</div></form>";
    const form = dialog.querySelector("form");
    form.onsubmit = (e) => {
      e.preventDefault();
      try {
        callback?.(new FormData(form));
        dialog.close();
      } catch (err) {
        toast(err.message);
      }
    };
    dialog.showModal();
  }
  function newProject(initialGenre, startPlaying = false) {
    if (dialog.open) return;
    const catalog = window.KKAI.catalog;
    const seed = Math.floor(Math.random() * 0x7fffffff);
    const id = ids();
    const listeners = new AbortController();
    let selected = catalogEntry(initialGenre);
    const settings = new Map();
    let showAll = true;
    let player;
    let tested;
    dialog.classList.add("concept-dialog");
    dialog.setAttribute("aria-label", "新建游戏项目");
    dialog.innerHTML = `<form class="concept-form">
      <header class="concept-header"><div><h2>新建游戏项目</h2><p>从可玩的原型开始，选好玩法再加入项目库。</p></div><button type="button" class="btn mini" data-choice="close">关闭</button></header>
      <div class="concept-layout"><div class="concept-picker">
        <label class="field">创作意图<textarea name="brief" rows="2" maxlength="2000" placeholder="例如：在雨夜经营一家茶铺，让客人喝到合口味的茶"></textarea></label>
        <div class="concept-tabs" role="group" aria-label="玩法筛选"><button type="button" data-choice="recommended">本地推荐</button><button type="button" data-choice="all">全部玩法</button></div>
        <p class="concept-summary" aria-live="polite"></p><div class="concept-options"></div>
      </div><section class="concept-detail" aria-label="候选玩法"></section></div>
      <footer class="concept-footer"><label class="field">项目名称<input name="name" maxlength="60" autocomplete="off"></label>
        <button type="submit" class="btn primary">${icon("plus")}采用并创建项目</button></footer></form>`;
    const form = dialog.querySelector("form");
    const brief = form.elements.namedItem("brief");
    const name = form.elements.namedItem("name");
    const detail = form.querySelector(".concept-detail");
    const optionsHost = form.querySelector(".concept-options");
    const summary = form.querySelector(".concept-summary");
    const listen = (target, type, fn) =>
      target.addEventListener(type, fn, { signal: listeners.signal });
    const stop = () => {
      player?.dispose();
      player = null;
      dialog.classList.remove("auditioning");
    };
    dialog.addEventListener(
      "close",
      () => {
        stop();
        listeners.abort();
        dialog.classList.remove("concept-dialog");
        dialog.removeAttribute("aria-label");
      },
      { once: true },
    );
    function selectedSettings() {
      if (!settings.has(selected.id))
        settings.set(selected.id, {
          theme: selected.theme,
          tuning: 3,
          difficulty: "normal",
        });
      return settings.get(selected.id);
    }
    function draft() {
      const fields = selectedSettings();
      return validate({
        id,
        name: name.value.trim() || selected.title,
        brief: brief.value,
        genre: selected.id,
        ...fields,
        seed,
        effect:
          { amethyst: "rift", ember: "embers", jade: "aurora" }[fields.theme] ||
          "rift",
      });
    }
    function refreshDetail() {
      stop();
      tested = null;
      name.placeholder = selected.title;
      const fields = selectedSettings();
      const customise =
        selected.id === "platform"
          ? `<label class="field">场景配色<select data-concept-setting="theme">${options(themes, fields.theme, (x) => x.name)}</select></label>`
          : `<label class="field">${esc(selected.tuningLabel)}<select data-concept-setting="tuning">${[1, 2, 3, 4, 5].map((level) => `<option value="${level}" ${level === fields.tuning ? "selected" : ""}>${level} / 5</option>`).join("")}</select></label>`;
      detail.innerHTML = `<div class="concept-art"><img src="${esc(art({ genre: selected.id, theme: fields.theme }))}" alt="${esc(selected.style)}"></div>
        <div class="concept-description"><span class="concept-genre">${esc(selected.genre)}</span><h3>${esc(selected.title)}</h3>
        <p class="concept-artstyle">${esc(selected.style)}</p><p>${esc(selected.goal)}</p>
        <div class="concept-settings">${customise}<label class="field">游戏难度<select data-concept-setting="difficulty">${options(diff, fields.difficulty)}</select></label></div>
        <button type="button" class="btn" data-choice="play">${icon("play")}试玩这个方案</button></div>`;
    }
    function choices(recommendFirst = false) {
      const text = brief.value.trim();
      const recommended = !showAll && Boolean(text);
      const entries = recommended
        ? window.KKAI.rank(text).slice(0, 3)
        : catalog;
      if (recommendFirst || !entries.some((entry) => entry.id === selected.id))
        selected = entries[0];
      const matched =
        recommended &&
        entries.some((entry) =>
          entry.keywords.some((word) =>
            text.toLowerCase().includes(word.toLowerCase()),
          ),
        );
      summary.textContent = !recommended
        ? "浏览 " + entries.length + " 种可玩原型"
        : matched
          ? "根据创作意图在本机匹配了 " + entries.length + " 种玩法"
          : "尚未匹配到关键词，先试试这三种玩法";
      const recButton = form.querySelector('[data-choice="recommended"]');
      recButton.disabled = !text;
      recButton.setAttribute("aria-pressed", String(recommended));
      form
        .querySelector('[data-choice="all"]')
        .setAttribute("aria-pressed", String(!recommended));
      optionsHost.innerHTML = entries
        .map(
          (entry) =>
            `<button type="button" class="concept-option" data-genre="${esc(entry.id)}" aria-pressed="${entry.id === selected.id}">
        <img alt="" src="${esc(art({ genre: entry.id, theme: entry.theme }))}"><span><strong>${esc(entry.genre)}</strong><small>${esc(entry.style)}</small></span>${icon(entry.id === selected.id ? "check" : "chev")}</button>`,
        )
        .join("");
      refreshDetail();
    }
    function audition() {
      stop();
      tested = draft();
      detail.innerHTML = `<div class="audition-heading"><div><span class="concept-genre">${esc(selected.genre)}</span><h3>${esc(tested.name)}</h3></div>
        <button type="button" class="btn mini" data-choice="back">返回选型</button></div>
        <canvas class="audition-canvas" tabindex="0" aria-label="${esc(selected.title)}试玩"></canvas>
        <div class="audition-info"><span>${esc(selected.controls)}</span><output aria-live="off"></output></div>`;
      dialog.classList.add("auditioning");
      const canvas = detail.querySelector("canvas");
      const output = detail.querySelector("output");
      try {
        player = window.KKAI.mount(canvas, tested, {
          play: true,
          onStatus: (state) => {
            output.textContent =
              state.label ||
              (state.won
                ? "通关"
                : state.total
                  ? "水晶 " + state.collected + " / " + state.total
                  : "");
          },
        });
        canvas.focus({ preventScroll: true });
      } catch (error) {
        refreshDetail();
        toast(error.message || "试玩载入失败，请重新选择。");
      }
    }
    listen(brief, "input", () => {
      showAll = !brief.value.trim();
      choices(!showAll);
    });
    // The playing canvas handles game keys, so the dialog owns Escape during capture.
    form.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape" && !event.isComposing) {
          event.preventDefault();
          event.stopPropagation();
          dialog.close();
        }
      },
      { capture: true, signal: listeners.signal },
    );
    listen(form, "change", ({ target }) => {
      const key = target.dataset.conceptSetting;
      if (!key) return;
      const fields = selectedSettings();
      if (key === "tuning") fields.tuning = Number(target.value);
      if (key === "difficulty") fields.difficulty = target.value;
      if (key === "theme") {
        fields.theme = target.value;
        detail.querySelector(".concept-art img").src = art({
          genre: selected.id,
          theme: fields.theme,
        });
      }
      tested = null;
    });
    listen(form, "click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.dataset.genre) {
        selected = catalogEntry(button.dataset.genre);
        choices();
        return;
      }
      switch (button.dataset.choice) {
        case "close":
          dialog.close();
          break;
        case "play":
          audition();
          break;
        case "back":
          refreshDetail();
          break;
        case "recommended":
          showAll = false;
          choices(true);
          break;
        case "all":
          showAll = true;
          choices();
          break;
      }
    });
    listen(form, "submit", (event) => {
      event.preventDefault();
      try {
        const project = tested
          ? { ...tested, name: name.value.trim() || selected.title }
          : draft();
        projects.unshift(project);
        storeProject(project);
        dialog.close();
        stop();
        projectAction(project);
        toast("已创建「" + project.name + "」");
      } catch (error) {
        toast(error.message || "无法创建项目。");
      }
    });
    choices();
    dialog.showModal();
    if (startPlaying) audition();
    else brief.focus({ preventScroll: true });
  }
  function doLayout(action) {
    const layout = stage.getLayout().map((v) => ({ ...v }));
    const v = layout[selectedPlatform];
    if (action === "layout-reset") {
      delete current.layout;
      selectedPlatform = 0;
      update({});
      mountStage();
      layoutControls();
      return;
    }
    if (action === "layout-remove") {
      if (layout.length <= 2) return;
      layout.splice(selectedPlatform, 1);
    }
    if (action === "layout-add") {
      if (layout.length >= 32) throw Error("每个场景最多支持 32 个平台。");
      const right = layout[selectedPlatform + 1];
      const x = right ? (v.x + v.w + right.x) / 2 : Math.max(0, v.x - 0.13);
      const item = {
        x: limits(x, 0, 0.9),
        y: limits(v.y - 0.04, 0.12, 0.95),
        w: 0.09,
      };
      layout.push(item);
      layout.sort((a, b) => a.x - b.x);
      selectedPlatform = layout.indexOf(item);
    }
    if (action === "layout-save") {
      const vals = ["x", "y", "w"].map(
        (k) => document.getElementById("coord-" + k).valueAsNumber / 100,
      );
      Object.assign(v, { x: vals[0], y: vals[1], w: vals[2] });
    }
    const p = validate({ ...current, layout });
    update({ layout: p.layout });
    mountStage();
    layoutControls();
    toast("关卡布局已保存");
  }
  function shareGame() {
    let code, url;
    try {
      code = share.encode(current);
      url = share.address(location, code);
    } catch (error) {
      modal(
        "分享游戏",
        "<p>" +
          esc(error.message) +
          "</p>" +
          btn("html", "下载游戏 HTML", "download"),
      );
      return;
    }
    const isLink = hosted && !!url;
    modal(
      "分享游戏",
      `<p class="share-title">${esc(current.name)}</p>
      <p>${isLink ? "朋友打开链接就能试玩当前版本。" : "请朋友在轻量版点“打开作品码”，粘贴下面的内容。也可以直接发游戏 HTML。"}</p>
      <label class="field" id="share-label"><span>${isLink ? "试玩链接" : "作品码"}</span>
        <textarea readonly id="share-value" rows="3" spellcheck="false">${esc(isLink ? url : code)}</textarea>
      </label>
      <div class="row-actions share-actions">
        ${btn("copy-share", isLink ? "复制试玩链接" : "复制作品码", "copy", "primary")}
        ${btn("html", "下载游戏", "download")}
      </div>
      <div id="copy-result" role="status"></div>
      <p class="hint">公开标题和游戏参数，不含创作手记与制作意图。已发出的版本可转发，不能单独撤回。</p>
      ${
        url
          ? '<a id="preview-link" class="ref-link" target="_blank" rel="noopener noreferrer" href="' +
            esc(url) +
            '">' +
            (isLink ? "在新窗口查看试玩页 ↗" : "仅在本机预览试玩链接 ↗") +
            "</a>"
          : ""
      }`,
    );
  }
  async function copyShare() {
    const input = document.getElementById("share-value");
    const result = document.getElementById("copy-result");
    input.focus();
    input.select();
    try {
      await navigator.clipboard.writeText(input.value);
      result.textContent = "已复制，可以发给朋友了。";
    } catch {
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {}
      result.textContent = ok
        ? "已复制，可以发给朋友了。"
        : "内容已选中，请手动复制。";
    }
  }
  function readCode() {
    modal(
      "打开作品码",
      `<label class="field">粘贴作品码或完整试玩链接
      <textarea id="code-input" maxlength="10000" rows="4" required spellcheck="false" placeholder="KK1.…"></textarea></label>
      <div id="code-error" role="alert"></div>`,
      "打开试玩",
    );
    dialog.querySelector("form").onsubmit = (event) => {
      event.preventDefault();
      try {
        const project = share.decode(
          document.getElementById("code-input").value,
        );
        dialog.close();
        showPlayer(project);
      } catch (error) {
        document.getElementById("code-error").textContent = error.message;
      }
    };
  }
  function showPlayer(p) {
    clean();
    preview = p;
    document.body.classList.remove("mobile-menu");
    const entry = catalogEntry(p.genre);
    document.title = p.name + " · KKAI Studio";
    root.innerHTML = `<main class="player" id="main" tabindex="-1"><header>
      ${btn("leave-player", "工作台", "left")}
      <div>${btn("restart", "重玩", "restore")}${btn("adopt", "复制成我的游戏", "copy", "primary")}</div></header>
      <div class="game-title"><h1>${esc(p.name)}</h1><span>${esc(entry.genre)}</span>
        <output id="score"></output>
      </div>
      <div class="play-screen" style="--ratio:${p.genre === "platform" ? "1.875" : "1.77777778"}">
        <canvas class="scene" id="scene" aria-label="游戏画面"></canvas>
        ${btn("exit-fullscreen", "退出全屏", "left", "mini")}
      </div>
      <footer><p>${esc(entry.controls)}</p>${btn("fullscreen", "全屏", "box", "mini")}</footer></main>`;
    const canvas = document.getElementById("scene");
    const score = document.getElementById("score");
    stage = window.KKAI.mount(canvas, p, {
      play: true,
      onStatus(s) {
        score.textContent =
          s.label ||
          (s.won ? "已通关" : "水晶 " + s.collected + " / " + s.total);
      },
    });
    mounts.push(stage);
    window.scrollTo(0, 0);
    canvas.focus({ preventScroll: true });
  }
  function enterWorkspace() {
    if (location.hash.startsWith("#play="))
      history.replaceState(null, "", location.href.split("#")[0]);
    if (!loaded) bootstrap();
    preview = null;
  }
  function route() {
    if (dialog.open) dialog.close();
    if (location.hash.startsWith("#play=")) {
      try {
        showPlayer(share.decode(location.hash));
      } catch (err) {
        clean();
        preview = null;
        document.title = "无法打开作品 · KKAI Studio";
        root.innerHTML = `<main id="main" class="player"><h1>无法打开作品</h1><p>${esc(err.message)}</p>${btn("leave-player", "返回工作台", "left", "primary")}</main>`;
      }
    } else {
      if (!loaded) bootstrap();
      preview = null;
      navigate("home");
    }
  }
  window.addEventListener("hashchange", (event) => {
    if (
      [event.oldURL, event.newURL].some((url) =>
        new URL(url).hash.startsWith("#play="),
      )
    )
      route();
  });

  async function handle(action) {
    switch (action) {
      case "tea-play":
        showPlayer(tea);
        return;
      case "tea-copy":
        adopt(tea);
        return;
      case "read-code":
        readCode();
        return;
      case "share":
        shareGame();
        return;
      case "copy-share":
        await copyShare();
        return;
      case "leave-player":
        enterWorkspace();
        navigate("home");
        return;
      case "adopt": {
        const p = preview;
        enterWorkspace();
        adopt(p);
        return;
      }
      case "fullscreen": {
        const scene = document.querySelector("#scene");
        try {
          await scene.parentElement.requestFullscreen();
          scene.focus();
        } catch {
          toast("浏览器未开启全屏，请横屏试玩。");
        }
        return;
      }
      case "exit-fullscreen":
        if (document.fullscreenElement) await document.exitFullscreen();
        document.querySelector("#scene")?.focus();
        return;
      case "new":
        newProject();
        return;
      case "profile":
        modal(
          "工作室设置",
          '<div class="fields"><label class="field">工作室名称<input name="owner" required maxlength="30" value="' +
            esc(owner) +
            '"></label></div><p class="hint">工程保存在当前浏览器。导出工程 JSON 可在其他设备或完整工作室中继续。</p>',
          "保存",
          (d) => {
            const name = String(d.get("owner")).trim();
            if (!name) throw Error("请输入工作室名称。");
            owner = name;
            storage((s) => s.setItem(prefix + "owner", name));
            render();
          },
        );
        return;
      case "project-menu":
        modal(
          "工程操作",
          '<div class="fields">' +
            btn("duplicate", "复制工程", "copy") +
            btn("json", "导出工程 JSON", "code") +
            btn("import", "导入其他工程", "upload") +
            btn("html", "导出可玩 HTML", "download") +
            "</div>",
        );
        return;
      case "duplicate": {
        const p = validate({
          ...current,
          id: ids(),
          name: current.name.slice(0, 56) + " · 副本",
          created: Date.now(),
          updated: Date.now(),
          sample: false,
        });
        projects.unshift(p);
        storeProject(p);
        if (dialog.open) dialog.close();
        projectAction(p);
        toast("已创建副本");
        return;
      }
      case "edit":
        openEditor(false);
        return;
      case "play":
        openEditor(true);
        return;
      case "burst":
        stage?.burst();
        return;
      case "restart":
        stage?.restart();
        document.querySelector("#scene")?.focus();
        return;
      case "png":
        await window.LumenCapture.snapshot(
          document.querySelector("#scene"),
          safeName(),
        );
        toast("已导出画面 PNG");
        return;
      case "record": {
        if (recording) {
          recording.stop();
          return;
        }
        const b = document.querySelector("#rec");
        const session = window.LumenCapture.record(
          document.querySelector("#scene"),
          safeName(),
          {
            onStop(result) {
              if (recording === session) recording = null;
              if (b.isConnected) b.innerHTML = icon("video") + "录制画面";
              toast(
                result.status === "saved"
                  ? "录屏已导出"
                  : result.error?.message || "录制已结束",
              );
            },
          },
        );
        recording = session;
        b.innerHTML = icon("stop") + "结束录制";
        document.querySelector("#scene")?.focus();
        toast("开始录制，最长 30 秒");
        return;
      }
      case "html": {
        const result = await gameHtml();
        if (dialog.open) dialog.close();
        saveFile(
          new Blob([result], { type: "text/html;charset=utf-8" }),
          safeName() + ".html",
        );
        toast("已导出可离线试玩的游戏");
        return;
      }
      case "json":
        saveFile(
          new Blob([JSON.stringify(envelope(), null, 2)], {
            type: "application/json",
          }),
          safeName() + ".lumen.json",
        );
        toast("工程 JSON 已导出");
        return;
      case "import":
        if (dialog.open) dialog.close();
        file.value = "";
        file.click();
        return;
      case "official":
        labMode = "pixel";
        render();
        return;
      case "original":
        labMode = "studio";
        render();
        return;
      case "lab-burst":
        labPreview?.burst();
        return;
      case "apply-fx":
        update({
          effect: labKind,
          customEffect: true,
          pixelEffect: undefined,
          pixelPalette: undefined,
          pixelFlip: false,
          intensity: labIntensity,
          speed: labSpeed,
        });
        navigate("editor");
        toast("工作室特效已应用");
        return;
      case "clear-pixel":
        update({
          pixelEffect: undefined,
          pixelPalette: undefined,
          pixelFlip: false,
        });
        render();
        return;
      case "menu":
        document.body.classList.toggle("mobile-menu");
        return;
      case "close-dialog":
        dialog.close();
        return;
      default:
        if (action.startsWith("layout-")) doLayout(action);
    }
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.nav) {
      if (b.dataset.nav === "lab") labMode = "pixel";
      navigate(b.dataset.nav);
      return;
    }
    if (b.dataset.sample) {
      showPlayer(samples[b.dataset.sample]);
      return;
    }
    if (b.dataset.official) {
      labPixel = b.dataset.official;
      labMode = "pixel";
      navigate("lab");
      return;
    }
    if (b.dataset.project) {
      const p = projects.find((p) => p.id === b.dataset.project);
      if (p) projectAction(p);
      return;
    }
    if (b.dataset.fx) {
      labKind = b.dataset.fx;
      labMode = "studio";
      navigate("lab");
      return;
    }
    if (b.dataset.do) {
      try {
        await handle(b.dataset.do);
      } catch (error) {
        toast(error.message || "操作未完成");
      }
    }
  });
  document.addEventListener("input", (e) => {
    const el = e.target;
    // Reloading a focused textarea does not necessarily fire a change event.
    const field = el.dataset.field;
    if (field === "brief" || field === "notes" || field === "name") {
      const value = field === "name" ? el.value.trim() : el.value;
      if (field === "name" && !value) return;
      if (value !== current[field]) update({ [field]: value });
      if (field === "name")
        document.querySelector(".heading h1").textContent = value;
      return;
    }
    if (el.id === "project-search") {
      libraryQuery = el.value;
      document.querySelector("#project-list").innerHTML = cardsMarkup();
      return;
    }
    if (el.dataset.range) {
      const o = document.getElementById("out-" + el.dataset.range);
      if (o) o.value = el.value + "%";
    }
  });
  document.addEventListener("change", (e) => {
    const el = e.target,
      k = el.dataset.field,
      r = el.dataset.range;
    if (el.id === "platform") {
      selectedPlatform = Number(el.value);
      layoutControls();
      return;
    }
    if (r) {
      const n = Number(el.value);
      if (r === "labIntensity") {
        labIntensity = n;
        mountLab();
      } else if (r === "labSpeed") {
        labSpeed = n;
        mountLab();
      } else {
        update({ [r]: n });
        mountStage();
      }
      return;
    }
    if (!k) return;
    if (k === "labKind") {
      labKind = el.value;
      render();
      return;
    }
    if (k === "name" && !el.value.trim()) {
      el.value = current.name;
      toast("请输入项目名称");
      return;
    }
    const data = { [k]: k === "name" ? el.value.trim() : el.value };
    if (k === "effect")
      Object.assign(data, {
        customEffect: true,
        pixelEffect: undefined,
        pixelPalette: undefined,
        pixelFlip: false,
      });
    if (k === "seed" || k === "tuning") {
      const value = Number(el.value);
      if (
        !el.value ||
        !Number.isInteger(value) ||
        value < (k === "seed" ? 0 : 1) ||
        value > (k === "seed" ? 2147483647 : 5)
      ) {
        el.value = current[k];
        toast("请输入范围内的整数");
        return;
      }
      data[k] = value;
    }
    update(data);
    if (k === "notes" || k === "brief") return;
    if (k === "name") {
      document.querySelector(".heading h1").textContent = current.name;
      mountStage();
      return;
    }
    render();
  });
  file.addEventListener("change", async () => {
    if (!file.files[0] || importPending) return;
    importPending = true;
    try {
      const f = file.files[0];
      if (f.size > 1024 * 1024) throw Error("工程文件超过 1 MB。");
      const data = JSON.parse(await f.text());
      if (data?.format !== "lumen-project" || data?.version !== 1)
        throw Error("请选择流明工作台导出的 v1 工程 JSON。");
      const p = validate(data.project);
      p.id = ids();
      p.sample = false;
      p.updated = Date.now();
      projects.unshift(p);
      storeProject(p);
      projectAction(p);
      toast("已作为新工程导入");
    } catch (error) {
      toast(
        error instanceof SyntaxError ? "文件不是有效的 JSON。" : error.message,
      );
    } finally {
      importPending = false;
      file.value = "";
    }
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    }
  });
  route();
})();
