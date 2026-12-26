/* Runtime shared by the workbench, the template audition and the exported game. */
(() => {
  "use strict";
  const catalog = [
    {
      id: "platform",
      title: "暮光遗迹",
      genre: "平台闯关",
      style: "暮色像素遗迹",
      theme: "amethyst",
      art: "art/ruins.png",
      goal: "跨越断崖，收齐水晶后进入传送门。",
      controls:
        "A / D 或方向键移动，空格或 ↑ 跳跃。触屏使用画面内的方向与跳跃区。",
      tuningLabel: "地形",
      keywords: [
        "闯关",
        "跳跃",
        "横版",
        "平台",
        "酷跑",
        "跑酷",
        "跳台",
        "救援",
        "冒险",
        "跳",
        "遗迹",
        "platform",
        "jump",
      ],
    },
    {
      id: "management",
      title: "山雨茶铺",
      genre: "模拟经营",
      style: "暖灯雨巷 · 手绘茶铺",
      theme: "ember",
      art: "art/management.webp",
      module: "genres-craft.js",
      goal: "安排茶叶库存、完成客人的订单，让茶铺达到营业目标。",
      controls:
        "选一张茶笺，按配方添加原料，在合适的火候出茶；缺料时用营业款补货。",
      tuningLabel: "经营压力",
      keywords: [
        "经营",
        "管理",
        "店",
        "生意",
        "模拟",
        "茶",
        "农场",
        "种田",
        "餐厅",
        "种植",
        "贸易",
        "商",
        "库存",
        "订单",
        "management",
        "shop",
        "tycoon",
      ],
    },
    {
      id: "racing",
      title: "午夜回路",
      genre: "竞速赛车",
      style: "雨夜霓虹 · 复古未来",
      theme: "amethyst",
      art: "art/racing.webp",
      sceneArt: "art/racing-scene.webp",
      module: "genres-motion.js",
      goal: "在雨夜车流中变道避障，带着完好的车身冲过终点。",
      controls:
        "← / → 或 A / D 变道，空格或 ↑ 增压。触屏点车道变向，点右下仪表增压。",
      tuningLabel: "赛道长度与车速",
      keywords: [
        "赛车",
        "竞速",
        "速度",
        "极速",
        "漂移",
        "跑车",
        "车流",
        "公路",
        "驾驶",
        "追逐",
        "车",
        "rush",
        "racing",
        "drift",
      ],
    },
    {
      id: "tower",
      title: "风栖守望",
      genre: "策略塔防",
      style: "浮岛风车 · 低多边形",
      theme: "jade",
      art: "art/tower.webp",
      module: "genres-strategy.js",
      goal: "在风路沿线布置防御塔，守住风车村。",
      controls:
        "点选阵地后点建造或升级，点放行迎接下一波。键盘用 1–5 选阵地、B 建造、空格放行。",
      tuningLabel: "进攻强度",
      keywords: [
        "塔防",
        "守",
        "建塔",
        "防守",
        "波次",
        "阵地",
        "抵御",
        "战略",
        "建设",
        "tower",
        "defense",
      ],
    },
    {
      id: "puzzle",
      title: "星盘修复室",
      genre: "机关解谜",
      style: "深蓝黄铜 · 天文仪器",
      theme: "amethyst",
      art: "art/puzzle.webp",
      module: "genres-craft.js",
      goal: "旋转星盘上的光路部件，让星光接通终点。",
      controls: "点击铜芯顺时针旋转，或用方向键选择、空格顺转、Q 逆转。",
      tuningLabel: "机关复杂度",
      keywords: [
        "解谜",
        "益智",
        "推理",
        "机关",
        "旋转",
        "谜",
        "拼图",
        "逻辑",
        "星",
        "密室",
        "线路",
        "puzzle",
        "logic",
      ],
    },
    {
      id: "tactics",
      title: "墨渡山河",
      genre: "回合战棋",
      style: "宣纸群峰 · 水墨朱砂",
      theme: "jade",
      art: "art/tactics.webp",
      module: "genres-strategy.js",
      goal: "在渡船起航前，避开巡卒、取齐两枚驿印，把文书送到渡口。",
      controls: "点击相邻的青圈或用方向键移动，Q 开启护符，空格等候一回合。",
      tuningLabel: "敌方压力",
      keywords: [
        "回合",
        "战棋",
        "棋",
        "走格",
        "护送",
        "三国",
        "水墨",
        "策略",
        "布阵",
        "turn",
        "tactics",
        "chess",
      ],
    },
    {
      id: "rhythm",
      title: "潮汐乐章",
      genre: "音乐节奏",
      style: "荧光深海 · 生物插画",
      theme: "jade",
      art: "art/rhythm.webp",
      sceneArt: "art/rhythm-scene.webp",
      module: "genres-motion.js",
      goal: "跟随深海音符的节拍，在判定线命中乐句。",
      controls:
        "按空格或点画面开始四拍倒数。用 D / F / J / K 或点按四条轨道，在判定线上合拍。",
      tuningLabel: "乐曲速度",
      keywords: [
        "音乐",
        "节奏",
        "节拍",
        "旋律",
        "舞",
        "打歌",
        "音游",
        "水母",
        "乐",
        "演奏",
        "rhythm",
        "beat",
        "music",
      ],
    },
  ];
  const entries = new Map(catalog.map((item) => [item.id, item]));
  const games = new Map();
  function rank(brief) {
    const text = String(brief || "").toLowerCase();
    return catalog
      .map((item) => ({
        item,
        score: item.keywords.reduce(
          (sum, k) => sum + (text.includes(k) ? k.length + 2 : 0),
          0,
        ),
      }))
      .sort((a, b) => b.score - a.score)
      .map((row) => row.item);
  }
  function seeded(seed) {
    let state = Number(seed) >>> 0;
    return () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }
  function artUrl(item) {
    return (
      window.LumenArtwork?.[item.sceneArt ? item.id + "-scene" : item.id] ||
      item.sceneArt ||
      item.art
    );
  }
  function mount(canvas, project, { play = false, onStatus } = {}) {
    if (!project.genre || project.genre === "platform")
      return window.LumenGame.mount(canvas, project, { play, onStatus });
    const item = entries.get(project.genre),
      game = games.get(project.genre);
    if (!item || !game) throw new Error("此原型未能载入，请重新打开工作台。");
    const w = 960,
      h = 540;
    canvas.width = w;
    canvas.height = h;
    canvas.tabIndex = 0;
    canvas.style.imageRendering = "auto";
    canvas.style.touchAction = "none";
    canvas.setAttribute("aria-label", item.title + "。" + item.controls);
    const ctx = canvas.getContext("2d");
    const art = new Image();
    let active,
      time = 0,
      previous = null,
      raf = 0,
      disposed = false,
      ended = false,
      feedback = 0,
      effectPosition,
      effectClock = 0;
    let reportValue = { label: item.goal };
    const keys = new Set();
    const api = {
      ctx,
      canvas,
      w,
      h,
      project,
      art: null,
      random: seeded(project.seed),
      report(status) {
        reportValue = { ...status };
        ended = Boolean(status.won || status.lost);
        onStatus?.(reportValue);
      },
    };
    function draw() {
      if (disposed || !active) return;
      ctx.save();
      try {
        ctx.clearRect(0, 0, w, h);
        active.draw(time);
      } finally {
        ctx.restore();
      }
      if (feedback > 0 && project.intensity > 0) {
        const opt = {
          x: effectPosition.x,
          y: effectPosition.y,
          time: effectClock,
          scale: 1,
          intensity: project.intensity,
          seed: project.seed,
          flip: project.pixelFlip,
          palette: project.pixelPalette,
        };
        if (project.pixelEffect && window.PixelFX?.has(project.pixelEffect))
          window.PixelFX.draw(ctx, { ...opt, id: project.pixelEffect });
        else if (project.effect)
          window.LumenFX?.draw(ctx, { ...opt, kind: project.effect });
      }
    }
    function frame(now) {
      if (disposed) return;
      if (document.hidden) {
        previous = null;
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt =
        previous === null ? 0 : Math.min(0.05, (now - previous) / 1000);
      previous = now;
      time += dt;
      if (play && !ended) active.step?.(dt);
      effectClock += dt * ((project.speed || 100) / 100);
      feedback = Math.max(0, feedback - dt);
      draw();
      raf = requestAnimationFrame(frame);
    }
    function reset() {
      active?.dispose?.();
      keys.clear();
      time = 0;
      previous = null;
      ended = false;
      feedback = 0;
      api.random = seeded(project.seed);
      api.report({ label: item.goal });
      active = game.init(api);
      draw();
    }
    function burst(x = w * 0.5, y = h * 0.46) {
      feedback = 0.85;
      effectClock = 0.01;
      effectPosition = { x, y };
    }
    function pointer(e) {
      if (!play) return;
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = ((e.clientX - r.left) * w) / r.width,
        y = ((e.clientY - r.top) * h) / r.height;
      e.preventDefault();
      canvas.focus({ preventScroll: true });
      active.pointer?.(x, y);
      if (project.pixelEffect || project.customEffect) burst(x, y);
      draw();
    }
    function key(e) {
      if (!play || e.altKey || e.ctrlKey || e.metaKey || e.code === "Tab")
        return;
      const down = e.type === "keydown";
      if (
        !/^(Arrow(Up|Down|Left|Right)|Space|Enter|Backspace|Escape|Key[A-Z]|Digit[1-9])$/.test(
          e.code,
        )
      )
        return;
      e.preventDefault();
      if (down && keys.has(e.code)) return;
      if (down) keys.add(e.code);
      else keys.delete(e.code);
      active.key?.(e.code, down);
      if (down && (project.pixelEffect || project.customEffect)) burst();
      draw();
    }
    function clear() {
      for (const code of keys) active?.key?.(code, false);
      keys.clear();
      previous = null;
    }
    art.onload = () => {
      if (!disposed) {
        api.art = art;
        draw();
      }
    };
    art.src = artUrl(item);
    reset();
    canvas.addEventListener("pointerdown", pointer);
    canvas.addEventListener("keydown", key);
    canvas.addEventListener("keyup", key);
    canvas.addEventListener("blur", clear);
    window.addEventListener("blur", clear);
    // Offscreen tabs never advance timed games.
    document.addEventListener("visibilitychange", clear);
    raf = requestAnimationFrame(frame);
    return {
      restart: reset,
      burst,
      dispose() {
        disposed = true;
        cancelAnimationFrame(raf);
        art.onload = null;
        canvas.removeEventListener("pointerdown", pointer);
        canvas.removeEventListener("keydown", key);
        canvas.removeEventListener("keyup", key);
        canvas.removeEventListener("blur", clear);
        window.removeEventListener("blur", clear);
        document.removeEventListener("visibilitychange", clear);
        clear();
        active?.dispose?.();
      },
    };
  }
  const runtime = {
    catalog,
    rank,
    mount,
    entry: (id) => entries.get(id),
    register: (id, game) => games.set(id, game),
  };
  if (
    typeof module !== "undefined" &&
    module.exports &&
    typeof window === "undefined"
  )
    module.exports = runtime;
  else window.KKAI = runtime;
})();
