/* Midnight Circuit and Tide Score — original playable Canvas 2D games. */
(() => {
  "use strict";

  const W = 960,
    H = 540,
    TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function poly(c, points, fill, edge) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = 1;
      c.stroke();
    }
  }
  function line(c, x, y, xx, yy, color, width = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(xx, yy);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function orb(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }
  function light(c, x, y, radius, rgb, alpha) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, "rgba(" + rgb + "," + alpha + ")");
    g.addColorStop(0.35, "rgba(" + rgb + "," + alpha * 0.48 + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    c.fillStyle = g;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function grad(c, y1, y2, stops) {
    const g = c.createLinearGradient(0, y1, 0, y2);
    stops.forEach(([pos, color]) => g.addColorStop(pos, color));
    return g;
  }
  function txt(
    c,
    s,
    x,
    y,
    size,
    color,
    align = "left",
    family = "sans-serif",
    weight = 600,
  ) {
    const fonts =
      family === "monospace"
        ? 'ui-monospace, "Noto Sans CJK SC", monospace'
        : '"Noto Sans CJK SC", "Microsoft YaHei", "PingFang SC", sans-serif';
    c.fillStyle = color;
    c.font = weight + " " + size + "px " + fonts;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillText(s, x, y);
  }
  function makeLayer(paint) {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    paint(canvas.getContext("2d"));
    return canvas;
  }
  // The host decodes illustrations asynchronously. Crop and mask each one once.
  function artwork(api, paint) {
    let source = null,
      panel = null;
    return () => {
      const image = api.art;
      if (
        image &&
        image !== source &&
        (image.naturalWidth || image.width) > 0
      ) {
        source = image;
        panel = makeLayer((c) =>
          paint(
            c,
            image,
            image.naturalWidth || image.width,
            image.naturalHeight || image.height,
          ),
        );
      }
      return panel;
    };
  }
  // Scenery consumes a separate seeded sequence, so drawing cannot change collision or note charts.
  function rand(seed) {
    let s = (Number(seed) || 1) >>> 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function tune(p) {
    return clamp(Math.round(Number(p.tuning) || 3), 1, 5);
  }
  function listenKeys(code, keys) {
    return keys.includes(code);
  }

  function city(seed) {
    const r = rand(seed);
    return makeLayer((c) => {
      c.fillStyle = grad(c, 0, H, [
        [0, "#071123"],
        [0.23, "#29234d"],
        [0.36, "#8c476a"],
        [0.51, "#392447"],
        [1, "#071323"],
      ]);
      c.fillRect(0, 0, W, H);
      light(c, 695, 93, 104, "220,122,157", 0.25);
      orb(c, 695, 92, 29, "#dcc4b8");
      for (let i = 0; i < 5; i++) {
        const y = 75 + i * 7;
        c.fillStyle = "rgba(88,68,99," + (i * 0.09 + 0.11) + ")";
        c.fillRect(664, y, 64, 1.6 + i * 0.4);
      }
      for (let i = 0; i < 86; i++) {
        const x = r() * W,
          y = 9 + r() * 104;
        c.fillStyle = "rgba(154,205,244," + r() * 0.38 + ")";
        c.fillRect(x, y, 1.2, 1.2);
      }
      for (let row = 0; row < 2; row++) {
        let x = -15;
        while (x < W + 30) {
          const w = 14 + r() * (row ? 38 : 26),
            b = 183 + row * 17;
          const h = 12 + r() * (row ? 96 : 66) + 14 * Math.sin(x / 100);
          const roof = b - h,
            tone = row ? "#151b32" : "#3c3454";
          c.fillStyle = tone;
          c.fillRect(x, roof, w, h);
          if (r() > 0.72) {
            c.fillRect(x + w * 0.2, roof - 5, w * 0.5, 5);
            line(
              c,
              x + w * 0.5,
              roof - 5,
              x + w * 0.5,
              roof - 15 - r() * 14,
              tone,
              1.5,
            );
          }
          if (row) {
            c.fillStyle = "#282a43";
            c.fillRect(x, roof, 3, h);
            if (r() > 0.78) {
              const color = r() > 0.45 ? "#8f69b5" : "#44a8ae";
              c.fillStyle = color;
              c.fillRect(x + w - 3, roof + 3, 1.5, 14 + r() * 37);
            }
          }
          for (let wy = roof + 5; wy < b - 2; wy += 7)
            for (let wx = x + 4; wx < x + w - 2; wx += 6)
              if (r() > 0.55) {
                c.fillStyle = (
                  row
                    ? ["#c58c95", "#5aa7ab", "#746185", "#35405f"]
                    : ["#837389", "#735c79"]
                )[Math.floor(r() * (row ? 4 : 2))];
                c.fillRect(wx, wy, row ? 2 : 1.7, row ? 2.5 : 2);
              }
          x += w + 1 + r() * 4;
        }
      }
      // A lit cable bridge gives the circuit a recognisable skyline.
      for (const px of [286, 709]) {
        poly(c, [px - 6, 180, px - 2, 70, px + 3, 70, px + 8, 180], "#1c213b");
        line(c, px + 1, 70, px + 1, 124, "#ae6c9f", 1.5);
        for (let k = -3; k <= 3; k++)
          if (k)
            line(c, px, 76 + Math.abs(k) * 5, px + k * 23, 151, "#6b5479", 1);
        orb(c, px + 0.5, 68, 1.3, "#ffa4a4");
      }
      line(c, 0, 156, W, 156, "#303047", 5);
      line(c, 0, 154, W, 154, "#a27a91", 1.5);
      for (let i = 0; i < 22; i++) orb(c, i * 47 + 5, 152, 1.5, "#baf0e7");
      c.fillStyle = grad(c, 153, 230, [
        [0, "rgba(50,64,93,0)"],
        [0.4, "#273349"],
        [1, "#11202d"],
      ]);
      c.fillRect(0, 153, W, 88);
    });
  }

  function sportscar(c, x, y, k, paint, hero, t, lean = 0) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.rotate(lean);
    const blue = hero ? "#57ddf1" : paint;
    c.fillStyle = "rgba(1,6,15,.6)";
    c.beginPath();
    c.ellipse(0, 14, 83, 12, 0, 0, TAU);
    c.fill();
    light(c, 0, 7, 57, hero ? "21,159,212" : "239,85,111", 0.22);
    for (const side of [-1, 1]) {
      c.fillStyle = "#050910";
      c.fillRect(side * 65 - 10, -5, 20, 22);
      c.fillStyle = "#161d2c";
      c.fillRect(side * 65 - 7, 7, 14, 8);
    }
    poly(
      c,
      [
        -72, 0, -64, -22, -45, -29, -32, -49, -21, -55, 26, -55, 43, -46, 53,
        -27, 69, -20, 76, -8, 75, 8, 58, 13, -59, 13, -73, 8,
      ],
      hero ? "#194557" : paint,
    );
    poly(
      c,
      [-44, -27, -28, -47, -18, -50, 22, -50, 39, -44, 49, -26],
      hero ? "#72c8d2" : "#a4b9c1",
    );
    poly(
      c,
      [-38, -29, -24, -45, -15, -47, 20, -47, 34, -42, 43, -29],
      "#111e32",
    );
    poly(c, [-34, -30, -20, -44, -13, -45, -21, -31], "#38576d");
    poly(c, [1, -46, 16, -46, 30, -42, 36, -31, 28, -32], "#243d56");
    for (let i = 0; i < 3; i++)
      line(
        c,
        -31 - i * 1.8,
        -34 + i * 2.3,
        38 + i,
        -34 + i * 2.3,
        "#517081",
        0.7,
      );
    poly(
      c,
      [-64, -20, -43, -27, 47, -27, 66, -19, 45, -12, -43, -12],
      hero ? "#367785" : "#66778b",
    );
    poly(
      c,
      [
        -71, -18, -52, -23, -41, -16, 40, -16, 54, -22, 70, -15, 75, -7, 55, 0,
        -56, 0, -74, -8,
      ],
      hero ? "#285769" : paint,
    );
    poly(
      c,
      [-71, -5, -49, 0, 49, 0, 72, -6, 69, 7, 52, 11, -51, 11, -68, 6],
      "#121a26",
    );
    poly(c, [-44, 2, 44, 2, 36, 9, -36, 9], "#070e18");
    for (let i = 0; i < 9; i++)
      line(c, -31 + i * 8, 4, -32 + i * 8, 9, "#304451", 1.7);
    line(c, -59, 12, 58, 12, blue, 1.8);
    // Continuous rear light strip, with two richer lenses and a raised spoiler.
    line(c, -65, -11, -38, -8, "#ff486b", 4.5);
    line(c, 38, -8, 65, -11, "#ff486b", 4.5);
    line(c, -62, -13, -38, -10, "#ffe0de", 1.5);
    line(c, 38, -10, 62, -13, "#ffe0de", 1.5);
    line(c, -38, -8, 38, -8, "#da445e", 1.2);
    c.fillStyle = "#8fa1a1";
    c.fillRect(-9, -3, 18, 5);
    c.fillStyle = "#233448";
    c.fillRect(-6, -2, 12, 2);
    for (const side of [-1, 1]) {
      line(c, side * 45, -22, side * 47, -29, "#0b1926", 3);
      poly(
        c,
        [side * 62, -30, side * 64, -34, side * 7, -32, side * 5, -28],
        "#13283a",
      );
      line(c, side * 8, -32, side * 62, -34, hero ? "#77bdc9" : "#9aa2b3", 1.5);
      c.fillStyle = "#8498a8";
      c.fillRect(side * 48 - 4, 8, 8, 3);
      c.fillStyle = "#07101a";
      c.fillRect(side * 48 - 3, 8.5, 6, 1.5);
      if (hero) {
        const pulse = 0.2 + 0.08 * Math.sin(t * 7);
        light(c, side * 58, -8, 12, "255,60,100", pulse);
      }
    }
    c.restore();
  }

  function racing(api) {
    const { ctx: c, project: p } = api,
      roller = rand((Number(p.seed) || 40) + 96),
      background = city((Number(p.seed) || 40) + 23);
    const skyline = artwork(api, (g, img, w, h) => {
      // The illustrated vehicle occupies the left half. Only the city across the bay appears here.
      g.drawImage(img, w * 0.558, h * 0.04, w * 0.438, h * 0.59, 0, 0, W, 164);
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = grad(g, 0, 164, [
        [0, "rgba(0,0,0,.92)"],
        [0.72, "rgba(0,0,0,.91)"],
        [1, "rgba(0,0,0,0)"],
      ]);
      g.fillRect(0, 0, W, 164);
    });
    const difficulty = p.difficulty || "normal",
      level = tune(p),
      expert = difficulty === "expert",
      calm = difficulty === "calm";
    const speed = 58 + level * 6,
      length = 1840 + level * 77,
      hpMax = calm ? 5 : expert ? 3 : 4;
    let distance = 0,
      lane = 0,
      lateral = 0,
      energy = 70,
      hp = hpMax,
      boost = 0,
      damage = 0,
      clock = 0,
      finish = "",
      picked = 0,
      notice = "",
      noticeT = 0;
    const traffic = [],
      drops = [],
      gap = expert ? 73 : calm ? 127 : 100;
    for (
      let index = 0, z = 110;
      z < length - 65;
      index++, z += gap + roller() * 35
    ) {
      const bad = Math.floor(roller() * 3) - 1;
      traffic.push({
        z,
        lane: bad,
        paint: ["#74628c", "#867a5b", "#545f83", "#a85a71"][index % 4],
        done: false,
      });
      const clear = [-1, 0, 1].filter((n) => n !== bad);
      if (!calm && index % 4 === 3)
        traffic.push({ z, lane: clear.shift(), paint: "#4e7791", done: false });
      if (index % 2 === 0 || index % 5 === 3)
        drops.push({
          z: z - 5,
          lane: clear[Math.floor(roller() * clear.length)],
          done: false,
        });
    }
    const rain = Array.from({ length: 69 }, () => [
      roller() * 1040,
      roller() * 580,
      0.55 + roller(),
    ]);
    const waterside = makeLayer((layer) => {
      layer.fillStyle = grad(layer, 148, H, [
        [0, "#524057"],
        [0.07, "#303750"],
        [0.32, "#182c41"],
        [1, "#0a1826"],
      ]);
      layer.fillRect(0, 148, W, H - 148);
      const r = rand((Number(p.seed) || 40) + 81);
      for (let i = 0; i < 58; i++) {
        const bx = r() * W,
          wide = 1 + r() * 8,
          depth = 6 + r() * 92,
          magenta = r() > 0.48;
        for (let j = 0; j < 12; j++) {
          const f = j / 12,
            yy = 162 + f * depth;
          layer.fillStyle =
            "rgba(" +
            (magenta ? "216,116,162" : "102,214,224") +
            "," +
            (1 - f) * 0.28 +
            ")";
          layer.fillRect(
            bx - wide * 0.5 + r() * 5,
            yy,
            wide * (0.4 + r()) + f * 7,
            0.7 + f * 1.4,
          );
        }
      }
      for (let i = 0; i < 140; i++) {
        const x = r() * W,
          y = 178 + r() * 350,
          w = 2 + r() * 22 * (y / 500);
        line(
          layer,
          x,
          y,
          x + w,
          y,
          "rgba(127,171,186," + (0.035 + r() * 0.095) + ")",
          1,
        );
      }
    });
    function projection(z) {
      const q = 1 / (1 + z / 92),
        bend =
          66 * Math.sin(distance * 0.0027) +
          35 * Math.sin(distance * 0.006 + 1.3);
      return { x: 480 + bend * (1 - q), y: 146 + q * 315, s: 19 + q * 324, q };
    }
    function strip(a, b, lo, hi, color) {
      poly(
        c,
        [
          a.x + a.s * lo,
          a.y,
          a.x + a.s * hi,
          a.y,
          b.x + b.s * hi,
          b.y,
          b.x + b.s * lo,
          b.y,
        ],
        color,
      );
    }
    function lamp(z, side) {
      const a = projection(z),
        s = a.q,
        px = a.x + side * a.s * 1.12,
        h = 112 * s;
      line(c, px, a.y, px, a.y - h, "#28354a", Math.max(1, 4 * s));
      line(
        c,
        px,
        a.y - h,
        px - side * 24 * s,
        a.y - h - 4 * s,
        "#374860",
        Math.max(1, 3 * s),
      );
      const xx = px - side * 23 * s,
        yy = a.y - h - 4 * s;
      light(
        c,
        xx,
        yy,
        Math.max(2, 20 * s),
        side < 0 ? "54,210,255" : "254,116,174",
        0.57,
      );
      line(
        c,
        xx - 3 * s,
        yy,
        xx + 3 * s,
        yy,
        side < 0 ? "#c7ffff" : "#ffe2ea",
        Math.max(1, 2 * s),
      );
    }
    function battery(z, n, t) {
      const a = projection(z),
        xx = a.x + n * a.s * 0.66,
        yy = a.y - 21 * a.q + Math.sin(t * 4 + z) * 2 * a.q,
        k = a.q;
      c.save();
      c.translate(xx, yy);
      c.scale(k, k);
      light(c, 0, 0, 38, "101,255,193", 0.52);
      poly(
        c,
        [0, -21, 14, -12, 14, 7, 0, 18, -14, 7, -14, -12],
        "#17625c",
        "#a9ffca",
      );
      poly(c, [1, -15, -7, 0, -1, 0, -4, 10, 8, -5, 2, -5], "#c6ffd6");
      c.restore();
    }
    function billboard(z, side, index) {
      const a = projection(z),
        s = a.q,
        width = (index % 2 ? 82 : 59) * s,
        height = (index % 2 ? 47 : 68) * s;
      const px = a.x + side * a.s * 1.43,
        base = a.y - 13 * s,
        top = base - height - 28 * s;
      if (px + width < 0 || px - width > W) return;
      line(c, px, base, px, top, "#334053", Math.max(1, 4 * s));
      const rgb = side < 0 ? "101,233,230" : "245,128,180",
        sign = side < 0 ? "#88e5df" : "#ed94bd";
      light(c, px, top + height * 0.37, Math.max(3, width * 0.93), rgb, 0.17);
      c.fillStyle = "#242d43";
      c.fillRect(px - width / 2, top, width, height);
      c.lineWidth = Math.max(0.4, 1.5 * s);
      c.strokeStyle = sign;
      c.strokeRect(px - width / 2, top, width, height);
      if (s > 0.18) {
        txt(
          c,
          index % 2 ? "湾  岸" : "電",
          px,
          top + height * 0.43,
          Math.max(5, (index % 2 ? 17 : 26) * s),
          sign,
          "center",
          "sans-serif",
          700,
        );
        for (let n = 0; n < 3; n++)
          line(
            c,
            px - width * 0.33,
            top + height * (0.73 + n * 0.065),
            px + width * (0.31 - n * 0.07),
            top + height * (0.73 + n * 0.065),
            sign,
            Math.max(0.4, s * 0.85),
          );
      }
    }
    function road(t) {
      const far = projection(2500),
        near = projection(-21);
      c.drawImage(waterside, 0, 0);
      strip(far, near, -1.12, 1.12, "#334059");
      strip(far, near, -1.045, 1.045, "#152839");
      const division = 21,
        first = Math.floor((distance - 22) / division),
        last = Math.ceil((distance + 2300) / division);
      for (let i = last; i >= first; i--) {
        const z1 = Math.max(-21, i * division - distance),
          z2 = (i + 1) * division - distance;
        if (z2 <= -21) continue;
        const a = projection(z1),
          b = projection(z2);
        strip(a, b, -1, 1, i % 2 ? "#1a2b3e" : "#1c2c3f");
        for (const side of [-1, 1]) {
          strip(
            a,
            b,
            side * 0.997,
            side * 1.016,
            i % 3 ? (side < 0 ? "#519ba8" : "#ad6682") : "#cad1c3",
          );
          strip(
            a,
            b,
            side * 0.88,
            side * 0.94,
            i % 5 === 2 ? (side < 0 ? "#25505d" : "#48384e") : "#223246",
          );
        }
        if (i % 2 === 0)
          for (const n of [-1 / 3, 1 / 3])
            strip(a, b, n - 0.007, n + 0.007, "#93a5a7");
        if (i % 4 === 0) {
          const xx = a.x + Math.sin(i * 71) * a.s * 0.85;
          line(
            c,
            xx,
            a.y,
            xx + Math.sin(i) * 31 * a.q,
            a.y + 0.3 * a.q,
            i % 3 ? "#315062" : "#553c55",
            Math.max(0.5, 1.6 * a.q),
          );
        }
      }
      // A low double rail and its travelling gantry markers place the road above the water.
      for (const side of [-1, 1]) {
        line(
          c,
          far.x + side * far.s * 1.04,
          far.y - 10 * far.q,
          near.x + side * near.s * 1.04,
          near.y - 10 * near.q,
          side < 0 ? "#76abb5" : "#ae859e",
          1.7,
        );
        line(
          c,
          far.x + side * far.s * 1.08,
          far.y - 12 * far.q,
          near.x + side * near.s * 1.08,
          near.y - 12 * near.q,
          "#859099",
          1.2,
        );
      }
      for (
        let i = Math.ceil((distance + 1000) / 216);
        i >= Math.ceil((distance + 8) / 216);
        i--
      )
        billboard(i * 216 - distance, i % 2 ? -1 : 1, i);
      for (let z = 17 * 72 - (distance % 72); z > 6; z -= 72) {
        lamp(z, -1);
        lamp(z, 1);
      }
      const finishZ = length - distance;
      if (finishZ < 860 && finishZ > -25) {
        const a = projection(finishZ);
        strip(a, projection(finishZ + 8), -1, 1, "#d6e6e2");
        for (let i = 0; i < 14; i += 2)
          strip(
            a,
            projection(finishZ + 8),
            -1 + i / 7,
            -1 + (i + 1) / 7,
            "#213549",
          );
        txt(
          c,
          "FINISH",
          a.x,
          a.y - 90 * a.q,
          Math.max(5, 22 * a.q),
          "#b6ffde",
          "center",
          "monospace",
          800,
        );
      }
      const visible = [
        ...traffic.map((o) => [o, false]),
        ...drops.map((o) => [o, true]),
      ].filter(
        ([o]) => !o.done && o.z - distance < 1350 && o.z - distance > -15,
      );
      visible.sort((u, v) => v[0].z - u[0].z);
      for (const [o, isCell] of visible) {
        const z = o.z - distance,
          a = projection(z);
        if (isCell) battery(z, o.lane, t);
        else
          sportscar(
            c,
            a.x + o.lane * a.s * 0.66,
            a.y,
            Math.max(0.035, a.q * 0.89),
            o.paint,
            false,
            t,
          );
      }
    }
    function signal(text) {
      notice = text;
      noticeT = 1.05;
    }
    function settle(lost) {
      if (finish) return;
      finish = lost ? "lost" : "won";
      api.report({
        label: lost
          ? "赛车受损，未能抵达终点"
          : "抵达终点 · 回收 " + picked + " 枚能量芯",
        won: !lost,
        lost,
      });
    }
    function step(dt) {
      if (finish) return;
      clock += dt;
      damage = Math.max(0, damage - dt);
      boost = Math.max(0, boost - dt);
      noticeT = Math.max(0, noticeT - dt);
      lateral += (lane - lateral) * (1 - Math.exp(-dt * 10));
      distance += dt * speed * (boost > 0 ? 1.55 : damage > 0.55 ? 0.68 : 1);
      energy = Math.max(0, energy - dt * (expert ? 0.78 : 0.58));
      for (const o of traffic)
        if (!o.done && o.z <= distance + 2) {
          o.done = true;
          if (Math.abs(lateral - o.lane) < 0.59 && damage < 0.18) {
            hp--;
            energy = Math.max(0, energy - 13);
            damage = 1.04;
            boost = 0;
            signal("碰撞 · 护甲受损");
          }
        }
      for (const o of drops)
        if (!o.done && o.z <= distance + 2) {
          o.done = true;
          if (Math.abs(lateral - o.lane) < 0.59) {
            picked++;
            energy = Math.min(100, energy + 21);
            signal("补能 +21");
          }
        }
      if (hp <= 0 || energy <= 0) settle(true);
      else if (distance >= length) settle(false);
    }
    function push() {
      if (!finish && !boost && energy >= 20) {
        energy -= 12;
        boost = 1.3;
        signal("增压启动");
      }
    }
    function key(code, down = true) {
      if (!down || finish) return;
      if (listenKeys(code, ["ArrowLeft", "KeyA"]))
        lane = Math.max(-1, lane - 1);
      if (listenKeys(code, ["ArrowRight", "KeyD"]))
        lane = Math.min(1, lane + 1);
      if (listenKeys(code, ["Space", "ArrowUp", "KeyW"])) push();
    }
    function pointer(x, y) {
      if (finish) return;
      if (x > 789 && y > 449) {
        push();
        return;
      }
      lane = clamp(Math.round((x - 480) / 214), -1, 1);
    }
    function draw(t) {
      c.save();
      c.drawImage(background, 0, 0);
      const illustration = skyline();
      if (illustration) c.drawImage(illustration, 0, 0);
      if (damage > 0.72)
        c.translate(
          Math.sin(t * 68) * 3 * damage,
          Math.cos(t * 53) * 1.5 * damage,
        );
      road(t);
      const a = projection(0),
        xx = a.x + lateral * a.s * 0.66,
        lean = (lane - lateral) * 0.057;
      if (boost) {
        light(c, xx, 474, 76, "67,219,255", 0.36);
        for (const side of [-1, 1])
          poly(
            c,
            [
              xx + side * 49 - 4,
              470,
              xx + side * 49 + 5,
              470,
              xx + side * 47,
              485 + 6 * Math.sin(t * 39),
            ],
            "#84ecff",
          );
      }
      sportscar(c, xx, 457 + Math.sin(t * 14), 1.12, "", true, t, lean);
      for (const [x, y, n] of rain) {
        const xx = ((x - ((t * (55 + 45 * n)) % 1100) + 1100) % 1100) - 60,
          yy = ((y + t * (210 + 95 * n)) % 607) - 30;
        line(
          c,
          xx,
          yy,
          xx - 4 * n,
          yy + 13 * n,
          "rgba(173,200,219," + (0.11 + n * 0.055) + ")",
          n * 0.8,
        );
      }
      if (damage > 0.89) {
        c.fillStyle = "rgba(244,70,99," + (damage - 0.89) * 1.2 + ")";
        c.fillRect(0, 0, W, H);
      }
      c.restore();
      c.fillStyle = grad(c, 0, 69, [
        [0, "rgba(6,13,25,.93)"],
        [1, "rgba(6,13,25,0)"],
      ]);
      c.fillRect(0, 0, W, 69);
      txt(
        c,
        "MIDNIGHT CIRCUIT",
        26,
        27,
        13,
        "#8cd7df",
        "left",
        "monospace",
        700,
      );
      txt(c, "午夜回路", 26, 51, 22, "#eff5f4");
      const km = Math.min(length, distance) / 1000;
      txt(
        c,
        km.toFixed(2) + " / " + (length / 1000).toFixed(2) + " km",
        W - 27,
        30,
        16,
        "#f3edee",
        "right",
        "monospace",
      );
      c.fillStyle = "#3f4055";
      c.fillRect(698, 49, 235, 3);
      c.fillStyle = "#85e6eb";
      c.fillRect(698, 49, 235 * Math.min(distance / length, 1), 3);
      c.fillStyle = "rgba(8,16,29,.82)";
      c.fillRect(16, 465, 162, 61);
      txt(c, "护甲", 27, 479, 12, "#c4cfda");
      for (let i = 0; i < hpMax; i++) {
        c.fillStyle = i < hp ? "#efadc3" : "#434050";
        c.fillRect(70 + i * 16, 475, 12, 6);
      }
      txt(c, "电量", 27, 503, 12, "#c4cfda");
      c.fillStyle = "#344855";
      c.fillRect(70, 499, 82, 6);
      c.fillStyle = energy > 24 ? "#7de8c0" : "#ffab82";
      c.fillRect(70, 499, (82 * energy) / 100, 6);
      c.fillStyle = boost ? "rgba(46,119,126,.94)" : "rgba(14,31,48,.85)";
      c.fillRect(801, 463, 142, 61);
      txt(
        c,
        Math.round(speed * (boost ? 1.55 : damage > 0.55 ? 0.68 : 1) * 2.7) +
          " km/h",
        930,
        482,
        18,
        "#dcfbff",
        "right",
        "monospace",
        700,
      );
      txt(c, "增压  ·  SPACE", 930, 506, 12, "#93c1cf", "right", "monospace");
      if (noticeT > 0) txt(c, notice, 480, 354, 16, "#f5f6dd", "center");
      if (finish) {
        c.fillStyle = "rgba(5,13,26,.74)";
        c.fillRect(260, 188, 440, 110);
        txt(
          c,
          finish === "won" ? "冲线成功" : "赛车退赛",
          480,
          226,
          33,
          "#f3f7ef",
          "center",
        );
        txt(
          c,
          "里程 " + km.toFixed(2) + " km  ·  回收 " + picked + " 枚能量芯",
          480,
          267,
          17,
          "#b9d9da",
          "center",
        );
      }
    }
    return { step, draw, key, pointer };
  }

  function reef(seed) {
    const r = rand(seed);
    return makeLayer((c) => {
      c.fillStyle = grad(c, 0, H, [
        [0, "#0b4d68"],
        [0.15, "#14596c"],
        [0.48, "#12394f"],
        [0.78, "#102e46"],
        [1, "#101c37"],
      ]);
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 24; i++) {
        const x = r() * 1120 - 70,
          w = 4 + r() * 25,
          tilt = 60 + r() * 150;
        const fog = grad(c, 0, 365, [
          [0, "rgba(118,239,213,.13)"],
          [1, "rgba(80,174,190,0)"],
        ]);
        poly(
          c,
          [x, 0, x + w, 0, x - tilt + w * 3, 400, x - tilt - w, 400],
          fog,
        );
      }
      for (let i = 0; i < 95; i++) {
        const x = r() * W,
          y = r() * 410;
        orb(
          c,
          x,
          y,
          0.45 + r() * 1.2,
          "rgba(160,245,226," + (0.09 + r() * 0.32) + ")",
        );
      }
      for (let i = 0; i < 26; i++) {
        const x = r() * W,
          y = 10 + r() * 53,
          s = 9 + r() * 33;
        c.beginPath();
        c.moveTo(x - s, y);
        c.quadraticCurveTo(x, y + 6, x + s, y - 1);
        c.strokeStyle = "rgba(142,255,230,.13)";
        c.lineWidth = 0.7 + r() * 1.3;
        c.stroke();
      }
      for (let layer = 0; layer < 3; layer++) {
        const pts = [0, H, 0, 392 + layer * 38];
        for (let x = 0; x <= W + 20; x += 15) {
          const y =
            363 +
            layer * 54 +
            Math.sin(x / 77 + layer * 2) * (20 + layer * 5) +
            r() * 14;
          pts.push(x, y);
        }
        pts.push(W, H);
        poly(c, pts, ["#12384a", "#142d43", "#101e36"][layer]);
      }
      function branch(x, y, size, angle, depth, color) {
        const x2 = x + Math.sin(angle) * size,
          y2 = y - Math.cos(angle) * size;
        line(c, x, y, x2, y2, color, Math.max(1, depth * 1.5));
        if (depth <= 1) {
          orb(c, x2, y2, 1.8, "#7faeb4");
          return;
        }
        branch(
          x2,
          y2,
          size * (0.59 + r() * 0.18),
          angle - 0.23 - r() * 0.36,
          depth - 1,
          color,
        );
        branch(
          x2,
          y2,
          size * (0.59 + r() * 0.19),
          angle + 0.22 + r() * 0.38,
          depth - 1,
          color,
        );
      }
      for (let i = 0; i < 13; i++) {
        const side = i < 6 ? -1 : 1,
          x = side < 0 ? r() * 196 : W - r() * 192,
          y = H - 10 - r() * 61;
        branch(
          x,
          y,
          16 + r() * 18,
          (r() - 0.5) * 0.45,
          3 + Math.floor(r() * 2),
          ["#286375", "#62516e", "#377a80"][i % 3],
        );
        for (let k = 0; k < 4; k++) {
          const xx = x + (r() - 0.5) * 35,
            sz = 15 + r() * 37;
          c.beginPath();
          c.moveTo(xx - 3, y);
          c.bezierCurveTo(
            xx - 13,
            y - sz * 0.65,
            xx + 8,
            y - sz * 0.62,
            xx + 4,
            y - sz,
          );
          c.bezierCurveTo(
            xx + 13,
            y - sz * 0.52,
            xx - 1,
            y - sz * 0.35,
            xx + 4,
            y,
          );
          c.fillStyle = i % 2 ? "#346b77" : "#285968";
          c.fill();
        }
      }
    });
  }
  function jelly(c, x, y, size, t, tint) {
    c.save();
    c.translate(x, y + Math.sin(t * 0.65 + x) * 3 * size);
    c.scale(size, size);
    const [rgb, edge] = tint;
    light(c, 0, 2, 62, rgb, 0.19);
    const pulse = 1 + Math.sin(t * 1.65 + x) * 0.034;
    for (let j = 0; j < 10; j++) {
      const root = (j - 4.5) * 5.2,
        len = 38 + ((j * 17) % 37);
      c.beginPath();
      c.moveTo(root, -1);
      for (let k = 1; k <= 13; k++) {
        const u = k / 13,
          xx =
            root * (1 - 0.25 * u) +
            Math.sin(u * 8 + t * 1.4 + j * 0.71) * u * (4 + (j % 3)) +
            u * u * 6;
        c.lineTo(xx, 2 + len * u);
      }
      c.strokeStyle = "rgba(" + rgb + "," + (j % 3 === 0 ? 0.7 : 0.38) + ")";
      c.lineWidth = j % 3 === 0 ? 1.7 : 0.85;
      c.stroke();
    }
    for (let j = 0; j < 3; j++) {
      const root = (j - 1) * 9;
      c.beginPath();
      c.moveTo(root - 3, 2);
      c.bezierCurveTo(root - 15, 15, root + 10, 23, root - 3, 41);
      c.bezierCurveTo(root + 8, 29, root - 2, 25, root + 4, 15);
      c.bezierCurveTo(root + 10, 9, root, 5, root + 5, 2);
      c.fillStyle = "rgba(" + rgb + ",.28)";
      c.fill();
    }
    c.scale(pulse, 1 / pulse);
    const bell = grad(c, -33, 9, [
      [0, "rgba(" + rgb + ",.92)"],
      [0.3, "rgba(" + rgb + ",.45)"],
      [0.8, "rgba(" + rgb + ",.27)"],
      [1, "rgba(" + rgb + ",.69)"],
    ]);
    c.beginPath();
    c.moveTo(-33, 3);
    c.bezierCurveTo(-34, -15, -18, -32, -1, -32);
    c.bezierCurveTo(18, -34, 32, -17, 34, 2);
    for (let i = 6; i >= 0; i--) {
      const bx = -33 + i * 9.55;
      c.quadraticCurveTo(bx + 5, 7 + (i % 2), bx, 2 + Math.sin(i) * 1.6);
    }
    c.closePath();
    c.fillStyle = bell;
    c.fill();
    c.strokeStyle = edge;
    c.lineWidth = 1.4;
    c.stroke();
    for (let j = -2; j <= 2; j++) {
      c.beginPath();
      c.moveTo(-1, -30);
      c.quadraticCurveTo(j * 11, -18, j * 12, 1);
      c.strokeStyle = "rgba(" + rgb + ",.54)";
      c.lineWidth = 0.9;
      c.stroke();
    }
    c.beginPath();
    c.ellipse(-10, -18, 7, 2.1, -0.6, 0, TAU);
    c.fillStyle = "rgba(236,255,243,.52)";
    c.fill();
    for (let i = 0; i < 6; i++)
      orb(c, -25 + i * 10, 1.3 + Math.sin(i) * 2, 1.25, edge);
    c.restore();
  }
  const jellyColors = [
    ["100,255,224", "#b8ffea"],
    ["233,144,215", "#ffd6f3"],
    ["133,190,255", "#d6eaff"],
    ["246,188,131", "#ffe7c4"],
  ];
  const trackColors = ["#82f4da", "#ffb5dc", "#97c8ff", "#ffce9d"];
  const noteKeys = ["D", "F", "J", "K"];

  function rhythm(api) {
    const { ctx: c, project: p } = api,
      level = tune(p),
      style = p.difficulty || "normal";
    const random = rand((Number(p.seed) || 31) + 2051);
    const bpm = 84 + level * 7 + (style === "expert" ? 5 : 0),
      beat = 60 / bpm,
      totalBeats = 32;
    const windowS =
      style === "calm" ? 0.19 : style === "expert" ? 0.105 : 0.145;
    const perfect = windowS * 0.43,
      threshold = style === "calm" ? 0.52 : style === "expert" ? 0.72 : 0.62;
    const lead = beat * 3.65,
      melody = [0, 4, 7, 9, 7, 4, 2, 4, 0, 5, 7, 12, 9, 7, 4, 2],
      roots = [50, 46, 53, 48];
    const floor = reef((Number(p.seed) || 31) + 711),
      notes = [];
    let previous = -1;
    const oceanArt = artwork(api, (g, img, w, h) => {
      const figureHeight = (W * h) / w;
      // Keep the bell proportions; a second sample of just the reef anchors the foreground.
      g.drawImage(img, 0, 0, w, h, 0, 26, W, figureHeight);
      const coralW = w * 0.115,
        coralH = h * 0.47;
      for (const right of [false, true]) {
        const strip = document.createElement("canvas");
        strip.width = 153;
        strip.height = 178;
        const reefCtx = strip.getContext("2d");
        reefCtx.drawImage(
          img,
          right ? w - coralW : 0,
          h - coralH,
          coralW,
          coralH,
          0,
          0,
          153,
          178,
        );
        reefCtx.globalCompositeOperation = "destination-in";
        const fade = reefCtx.createLinearGradient(
          right ? 153 : 0,
          0,
          right ? 0 : 153,
          0,
        );
        fade.addColorStop(0, "black");
        fade.addColorStop(0.64, "black");
        fade.addColorStop(1, "transparent");
        reefCtx.fillStyle = fade;
        reefCtx.fillRect(0, 0, 153, 178);
        g.drawImage(strip, right ? W - 153 : 0, H - 178);
      }
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = grad(g, 0, H, [
        [0, "rgba(0,0,0,0)"],
        [0.08, "rgba(0,0,0,.76)"],
        [0.26, "rgba(0,0,0,.8)"],
        [0.52, "rgba(0,0,0,.28)"],
        [0.57, "rgba(0,0,0,0)"],
        [0.68, "rgba(0,0,0,0)"],
        [0.82, "rgba(0,0,0,.58)"],
        [1, "rgba(0,0,0,.8)"],
      ]);
      g.fillRect(0, 0, W, H);
      const edge = g.createLinearGradient(0, 0, W, 0);
      for (const [pos, alpha] of [
        [0, 0.96],
        [0.1, 0.95],
        [0.16, 0.57],
        [0.25, 0.52],
        [0.48, 0.33],
        [0.64, 0.55],
        [0.83, 0.94],
        [1, 0.96],
      ])
        edge.addColorStop(pos, "rgba(0,0,0," + alpha + ")");
      g.fillStyle = edge;
      g.fillRect(0, 0, W, H);
    });
    function addNote(tick) {
      let lane = Math.floor(random() * 4);
      if (lane === previous) lane = (lane + 1 + Math.floor(random() * 3)) % 4;
      previous = lane;
      notes.push({ at: tick * beat, tick, lane, judged: false });
    }
    for (let b = 0; b < totalBeats; b++) {
      addNote(b);
      if (
        (style === "expert" && (b % 2 === 1 || b % 8 === 6)) ||
        (style === "normal" && b % 4 === 3)
      )
        addNote(b + 0.5);
    }
    const bubbles = Array.from({ length: 34 }, () => [
      random() * W,
      random() * H,
      0.8 + random() * 2.8,
      0.4 + random(),
    ]);
    const glints = Array.from({ length: 12 }, () => [
      random() * W,
      60 + random() * 100,
      0.5 + random(),
    ]);
    const flashes = [0, 0, 0, 0],
      lastTap = [-99, -99, -99, -99];
    let started = false,
      disposed = false,
      result = "",
      elapsed = -beat * 4,
      audio = null,
      gain = null,
      echo = null,
      feedback = null,
      epoch = 0;
    let nextBeat = -4,
      nextNote = 0,
      score = 0,
      combo = 0,
      peak = 0,
      hit = 0,
      pristine = 0,
      missed = 0,
      lastWord = "",
      wordUntil = -99;
    const active = new Set();
    function tone(at, hz, length, type, volume, slide, wet = false) {
      if (!audio || !gain || audio.state !== "running") return;
      const osc = audio.createOscillator(),
        env = audio.createGain(),
        start = Math.max(audio.currentTime + 0.002, at);
      osc.type = type;
      osc.frequency.setValueAtTime(hz, start);
      if (slide)
        osc.frequency.exponentialRampToValueAtTime(slide, start + length);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.exponentialRampToValueAtTime(
        volume,
        start + Math.min(0.015, length / 5),
      );
      env.gain.exponentialRampToValueAtTime(0.0001, start + length);
      osc.connect(env);
      env.connect(gain);
      if (wet && echo) env.connect(echo);
      osc.onended = () => {
        active.delete(osc);
        osc.disconnect();
        env.disconnect();
      };
      active.add(osc);
      osc.start(start);
      osc.stop(start + length + 0.025);
    }
    function scheduleAudio() {
      if (!audio || audio.state !== "running" || result) return;
      const until = audio.currentTime + 0.14;
      while (nextBeat < totalBeats && epoch + nextBeat * beat < until) {
        const b = nextBeat++,
          at = epoch + b * beat;
        if (at < audio.currentTime - 0.04) continue;
        if (b < 0) {
          tone(at, b === -1 ? 990 : 660, 0.065, "sine", 0.14);
          continue;
        }
        const root = roots[Math.floor(b / 4) % 4],
          hz = 440 * Math.pow(2, (root - 69) / 12);
        if (b % 2 === 0) tone(at, 80, 0.17, "sine", 0.3, 36);
        else {
          tone(at, 170, 0.098, "triangle", 0.092, 92);
          tone(at, 1230, 0.035, "sine", 0.045, 440);
        }
        if (b % 4 === 0) {
          for (const semis of [0, 7, 14])
            tone(
              at,
              hz * Math.pow(2, semis / 12),
              beat * 2.8,
              "sine",
              0.041,
              null,
              true,
            );
        }
        if (b % 2 === 0) tone(at, hz / 2, beat * 0.8, "triangle", 0.095);
        tone(at + beat * 0.5, 1500, 0.028, "triangle", 0.026, 830);
      }
      while (nextNote < notes.length && epoch + notes[nextNote].at < until) {
        const n = notes[nextNote++],
          at = epoch + n.at;
        if (at < audio.currentTime - 0.04) continue;
        const root = roots[Math.floor(n.tick / 4) % 4],
          pitch =
            root +
            12 +
            melody[
              (Math.floor(n.tick) * 2 + (n.tick % 1 ? 1 : 0)) % melody.length
            ];
        const hz = 440 * Math.pow(2, (pitch - 69) / 12);
        tone(at, hz, beat * 0.66, "sine", 0.137, null, true);
        tone(at, hz * 2, 0.077, "sine", 0.04);
      }
    }
    function openAudio() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try {
        audio = new Audio({ latencyHint: "interactive" });
        gain = audio.createGain();
        gain.gain.value = 0.57;
        gain.connect(audio.destination);
        echo = audio.createDelay(1);
        feedback = audio.createGain();
        echo.delayTime.value = beat * 0.75;
        feedback.gain.value = 0.16;
        echo.connect(feedback);
        feedback.connect(gain);
        feedback.connect(echo);
        epoch = audio.currentTime + 4 * beat + 0.08;
        const resumed = audio.resume();
        if (resumed?.then)
          resumed
            .then(() => {
              if (!disposed) scheduleAudio();
            })
            .catch(() => {});
      } catch {
        closeAudio();
      }
    }
    function closeAudio() {
      for (const osc of active) {
        try {
          osc.stop();
        } catch {}
      }
      active.clear();
      if (gain) gain.disconnect();
      if (echo) echo.disconnect();
      if (feedback) feedback.disconnect();
      if (audio && audio.state !== "closed") audio.close()?.catch?.(() => {});
      audio = gain = echo = feedback = null;
    }
    function syncVisibility() {
      if (!audio || disposed || result) return;
      if (document.hidden) audio.suspend()?.catch?.(() => {});
      else
        audio
          .resume()
          ?.then?.(scheduleAudio)
          .catch?.(() => {});
    }
    function start() {
      if (started) return;
      started = true;
      elapsed = -beat * 4;
      openAudio();
      scheduleAudio();
      document.addEventListener?.("visibilitychange", syncVisibility);
    }
    // Use the audible output clock for judgement; the silence-only fallback follows the game clock.
    function readTime() {
      if (!audio || audio.state !== "running") return elapsed;
      let now = audio.currentTime;
      if (typeof audio.getOutputTimestamp === "function") {
        const stamp = audio.getOutputTimestamp();
        if (stamp.contextTime > 0 && stamp.performanceTime > 0)
          now = Math.min(
            now,
            stamp.contextTime +
              Math.max(0, (performance.now() - stamp.performanceTime) / 1000),
          );
      } else now -= Math.min(0.12, Number(audio.outputLatency) || 0);
      return now - epoch;
    }
    function end() {
      if (result) return;
      const won = hit / notes.length >= threshold;
      result = won ? "won" : "lost";
      api.report({
        label:
          (won ? "合奏完成" : "乐章结束") +
          " · " +
          score +
          " 分 · 命中 " +
          hit +
          "/" +
          notes.length,
        won,
        lost: !won,
      });
      document.removeEventListener?.("visibilitychange", syncVisibility);
      closeAudio();
    }
    function step(dt) {
      if (!started || result) return;
      elapsed = audio?.state === "running" ? readTime() : elapsed + dt;
      scheduleAudio();
      for (const n of notes)
        if (!n.judged && elapsed > n.at + windowS) {
          n.judged = true;
          missed++;
          combo = 0;
          lastWord = "错过";
          wordUntil = elapsed + 0.23;
        }
      for (let i = 0; i < 4; i++) flashes[i] = Math.max(0, flashes[i] - dt);
      if (elapsed > totalBeats * beat + 0.35) end();
    }
    function tap(lane) {
      if (result || disposed) return;
      if (!started) {
        start();
        return;
      }
      const now = readTime();
      if (now < -windowS || now - lastTap[lane] < 0.065) return;
      lastTap[lane] = now;
      flashes[lane] = 0.22;
      let closest = null,
        error = Infinity;
      for (const n of notes)
        if (!n.judged && n.lane === lane && Math.abs(now - n.at) < error) {
          closest = n;
          error = Math.abs(now - n.at);
        }
      if (!closest || error > windowS) {
        combo = 0;
        score = Math.max(0, score - 8);
        lastWord = "空拍";
        wordUntil = now + 0.18;
        return;
      }
      closest.judged = true;
      hit++;
      combo++;
      peak = Math.max(peak, combo);
      const best = error <= perfect;
      if (best) pristine++;
      score += (best ? 110 : 70) + Math.min(combo, 24) * 2;
      lastWord = best ? "完美" : "命中";
      wordUntil = now + 0.31;
      if (audio?.state === "running")
        tone(
          audio.currentTime + 0.004,
          [587, 698, 784, 880][lane],
          0.079,
          "sine",
          0.055,
          null,
          true,
        );
    }
    function key(code, down = true) {
      if (!down) return;
      const lane = [
        ["KeyD", "Digit1", "ArrowLeft"],
        ["KeyF", "Digit2", "ArrowDown"],
        ["KeyJ", "Digit3", "ArrowUp"],
        ["KeyK", "Digit4", "ArrowRight"],
      ].findIndex((g) => g.includes(code));
      if (lane >= 0) tap(lane);
      else if (code === "Space" && !started) start();
    }
    function pointer(x) {
      tap(clamp(Math.floor((x - 180) / 150), 0, 3));
    }
    function pos(lane, u) {
      const v = Math.max(0, u),
        spread = 38 + (150 - 38) * v;
      return [480 + (lane - 1.5) * spread, 130 + v * 279];
    }
    function drawTrack(time, t) {
      for (let i = 0; i < 4; i++) {
        const [tx, ty] = pos(i, 0),
          [bx, by] = pos(i, 1);
        const tint = jellyColors[i][0];
        poly(
          c,
          [tx - 18, ty, tx + 18, ty, bx + 72, by + 14, bx - 72, by + 14],
          grad(c, ty, by, [
            [0, "rgba(" + tint + ",0)"],
            [0.74, "rgba(" + tint + ",.045)"],
            [1, "rgba(" + tint + ",.14)"],
          ]),
        );
        line(c, tx - 19, ty + 2, bx - 74, by, "rgba(" + tint + ",.22)", 1.15);
        if (i === 3)
          line(c, tx + 19, ty + 2, bx + 74, by, "rgba(" + tint + ",.25)", 1.15);
        const f = flashes[i] / 0.22;
        light(c, bx, by + 4, 32 + f * 24, tint, 0.24 + f * 0.48);
        c.beginPath();
        c.ellipse(bx, by, 34 + f * 7, 7 + f * 5, 0, 0, TAU);
        c.lineWidth = 2;
        c.strokeStyle = trackColors[i];
        c.stroke();
        c.beginPath();
        c.ellipse(bx, by, 20, 3.5, 0, 0, TAU);
        c.fillStyle = "rgba(" + tint + ",.39)";
        c.fill();
        txt(
          c,
          noteKeys[i],
          bx,
          by + 32,
          17,
          trackColors[i],
          "center",
          "monospace",
          700,
        );
      }
      const idx = Math.floor(time / beat),
        start = Math.max(-4, idx);
      for (let i = start; i < idx + 5; i++) {
        const u = 1 - (i * beat - time) / lead;
        if (u < 0 || u > 1) continue;
        const [x, y] = pos(-0.5, u),
          [xx] = pos(3.5, u);
        line(
          c,
          x,
          y,
          xx,
          y,
          "rgba(170,236,223," + (i % 4 === 0 ? 0.18 : 0.07) + ")",
          i % 4 === 0 ? 1.6 : 0.85,
        );
      }
      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i],
          u = 1 - (n.at - time) / lead;
        if (n.judged || u < 0.025 || u > 1.07) continue;
        const [x, y] = pos(n.lane, u),
          tint = jellyColors[n.lane][0],
          r = 3.5 + u * 9;
        light(c, x, y, r * 2.7, tint, 0.28 + u * 0.2);
        c.save();
        c.translate(x, y);
        c.scale(r, r);
        c.beginPath();
        c.moveTo(-1, 0);
        c.bezierCurveTo(-0.87, -0.99, 0.73, -1.12, 1, 0.01);
        c.quadraticCurveTo(0.5, 0.27, 0, 0.12);
        c.quadraticCurveTo(-0.49, 0.29, -1, 0);
        c.fillStyle = trackColors[n.lane];
        c.fill();
        c.strokeStyle = "#eafff3";
        c.lineWidth = 0.09;
        c.stroke();
        for (let j = -1; j <= 1; j++) {
          c.beginPath();
          c.moveTo(j * 0.42, 0.15);
          c.quadraticCurveTo(
            j * 0.45 + Math.sin(t * 3 + i) * 0.19,
            0.5,
            j * 0.43 - 0.1,
            0.8,
          );
          c.strokeStyle = trackColors[n.lane];
          c.lineWidth = 0.095;
          c.stroke();
        }
        c.restore();
      }
    }
    function draw(t) {
      c.drawImage(floor, 0, 0);
      const illustration = oceanArt();
      if (illustration) c.drawImage(illustration, 0, 0);
      for (const [x, y, k] of glints) {
        const xx = ((x + t * 7 * k) % 1020) - 25;
        poly(
          c,
          [xx - 4 * k, y, xx, y - 1.7 * k, xx + 5 * k, y, xx, y + 1.7 * k],
          "rgba(175,234,223,.29)",
        );
        poly(
          c,
          [xx - 3 * k, y, xx - 6 * k, y - 2 * k, xx - 6 * k, y + 2 * k],
          "rgba(175,234,223,.29)",
        );
      }
      for (const [x, y, r, k] of bubbles) {
        const yy = ((y - ((t * 12 * k) % 565) + 565) % 565) - 12,
          xx = x + Math.sin(t * 0.65 + y) * 5;
        c.beginPath();
        c.arc(xx, yy, r, 0, TAU);
        c.strokeStyle = "rgba(160,232,231,.24)";
        c.lineWidth = 0.8;
        c.stroke();
        if (r > 2)
          orb(c, xx - r * 0.36, yy - r * 0.4, 0.7, "rgba(219,255,240,.48)");
      }
      jelly(c, 150, 157, 1.12, t, jellyColors[0]);
      jelly(c, 784, 179, 0.81, t + 0.7, jellyColors[1]);
      jelly(c, 825, 122, 0.42, t + 2, jellyColors[2]);
      jelly(c, 94, 207, 0.37, t + 1.8, jellyColors[1]);
      const time = started ? elapsed : -beat * 0.7;
      drawTrack(time, t);
      c.fillStyle = grad(c, 0, 74, [
        [0, "rgba(5,27,42,.82)"],
        [1, "rgba(5,27,42,0)"],
      ]);
      c.fillRect(0, 0, W, 76);
      txt(c, "TIDE  /  SCORE", 25, 25, 13, "#a9eeea", "left", "monospace", 700);
      txt(c, "潮汐乐章", 25, 50, 24, "#ecfff4");
      txt(
        c,
        String(score).padStart(5, "0"),
        933,
        29,
        24,
        "#e3fff4",
        "right",
        "monospace",
        700,
      );
      txt(
        c,
        bpm + " BPM   ·   4/4",
        932,
        55,
        12,
        "#a6d4d9",
        "right",
        "monospace",
        700,
      );
      const beatIndex = ((Math.floor(time / beat) % 4) + 4) % 4;
      for (let b = 0; b < 4; b++)
        orb(
          c,
          447 + b * 22,
          49,
          b === beatIndex ? 4.6 : 2.4,
          b === beatIndex ? "#c9ffef" : "#51949a",
        );
      if (started && !result && elapsed < 0) {
        txt(
          c,
          String(Math.max(1, Math.ceil(-elapsed / beat))),
          480,
          219,
          48,
          "#d9fff1",
          "center",
          "monospace",
        );
        txt(c, "听四拍，准备进入", 480, 259, 16, "#c0e7e2", "center");
      }
      if (!started) {
        c.fillStyle = "rgba(10,39,55,.78)";
        c.beginPath();
        c.roundRect(283, 175, 394, 97, 12);
        c.fill();
        txt(c, "触碰任一音轨开始", 480, 207, 25, "#defff1", "center");
        txt(
          c,
          "让音符落到光圈时按 D  F  J  K",
          480,
          244,
          15,
          "#b5dedf",
          "center",
        );
      }
      if (started && elapsed >= 0 && !result && elapsed < wordUntil) {
        txt(
          c,
          lastWord,
          480,
          287,
          26,
          lastWord === "完美" ? "#fff0c6" : "#d3f8ee",
          "center",
        );
        if (combo > 1)
          txt(
            c,
            combo + " COMBO",
            480,
            318,
            13,
            "#aee8df",
            "center",
            "monospace",
          );
      }
      const fraction = clamp(elapsed / (totalBeats * beat), 0, 1);
      c.fillStyle = "rgba(7,27,44,.71)";
      c.fillRect(0, 486, W, 54);
      txt(c, "命中 " + hit + " / " + notes.length, 25, 509, 14, "#b8dfdf");
      c.fillStyle = "#354c61";
      c.fillRect(254, 508, 452, 3);
      c.fillStyle = "#84dcca";
      c.fillRect(254, 508, 452 * fraction, 3);
      txt(c, "最高连击 " + peak, 934, 509, 14, "#b8dfdf", "right");
      if (result) {
        c.fillStyle = "rgba(5,27,43,.85)";
        c.fillRect(249, 173, 462, 132);
        txt(
          c,
          result === "won" ? "合奏完成" : "乐章结束",
          480,
          208,
          32,
          "#d6fff3",
          "center",
        );
        txt(
          c,
          "命中 " +
            hit +
            " / " +
            notes.length +
            "  ·  完美 " +
            pristine +
            "  ·  错过 " +
            missed,
          480,
          248,
          17,
          "#b6e5e2",
          "center",
        );
        txt(
          c,
          "得分 " + score + "  ·  最高连击 " + peak,
          480,
          278,
          15,
          "#ffdfcc",
          "center",
        );
      }
    }
    function dispose() {
      disposed = true;
      document.removeEventListener?.("visibilitychange", syncVisibility);
      closeAudio();
    }
    return { draw, step, key, pointer, dispose };
  }

  window.KKAI.register("racing", { init: racing });
  window.KKAI.register("rhythm", { init: rhythm });
})();
