(() => {
  "use strict";
  function registerPuzzle() {
    const N = 1,
      E = 2,
      S = 4,
      W = 8;
    const exits = [
      [0, -1, N, S],
      [1, 0, E, W],
      [0, 1, S, N],
      [-1, 0, W, E],
    ];
    const tau = 2 * Math.PI;
    const directions = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ];
    function rotate(mask, n) {
      n = ((n % 4) + 4) % 4;
      return ((mask << n) | (mask >> (4 - n))) & 15;
    }

    window.KKAI.register("puzzle", {
      init(api) {
        const { ctx: c, project, random } = api;
        const tuning = Math.max(
          1,
          Math.min(5, Math.round(Number(project.tuning) || 3)),
        );
        const rows = tuning < 3 ? 4 : tuning < 5 ? 5 : 6,
          cols = rows + 1;
        const side = Math.min(80, Math.floor(342 / rows));
        const bx = Math.round(634 - (cols * side) / 2),
          by = Math.round(278 - (rows * side) / 2);
        const tiles = Array(rows * cols).fill(null),
          route = [];
        let y = Math.floor(random() * rows);
        const entryY = y;
        for (let x = 0; x < cols; x++) {
          route.push(y * cols + x);
          const magnitude = 1 + Math.floor(random() * (rows - 1));
          const nextY = (y + magnitude) % rows;
          const sign = Math.sign(nextY - y);
          while (y !== nextY) {
            y += sign;
            route.push(y * cols + x);
          }
        }
        const exitY = y,
          start = route[0],
          finish = route[route.length - 1];
        const xy = (id) => [id % cols, Math.floor(id / cols)];
        const direction = (a, b) =>
          b[0] > a[0] ? E : b[0] < a[0] ? W : b[1] > a[1] ? S : N;
        const density =
          { calm: 0.38, normal: 0.66, expert: 0.92 }[project.difficulty] ??
          0.66;
        const milestones = [1, 2, 3].map(
          (k) => route[Math.round((k * (route.length - 1)) / 4)],
        );
        for (let i = 0; i < route.length; i++) {
          const id = route[i],
            here = xy(id);
          const prev = i ? xy(route[i - 1]) : [-1, entryY];
          const next = i + 1 < route.length ? xy(route[i + 1]) : [cols, exitY];
          const mask = direction(here, prev) | direction(here, next);
          const q =
            random() < density || i === 0 || i === route.length - 1
              ? mask === (N | S) || mask === (E | W)
                ? 1
                : 1 + Math.floor(random() * 3)
              : 0;
          tiles[id] = {
            mask,
            q,
            angle: q,
            seal: milestones.indexOf(id),
            pulse: 0,
          };
        }
        const stars = Array.from({ length: 137 }, () => [
          random() * 960,
          random() * 540,
          0.35 + random() * 1.05,
          random() * tau,
        ]);
        const scratches = Array.from({ length: 67 }, () => [
          random() * 960,
          random() * 540,
          3 + random() * 19,
          random(),
        ]);
        let cursor = start,
          moves = 0,
          lit = new Set(),
          won = false,
          reached = 0,
          posted = "";
        function scan() {
          lit = new Set();
          const queue = [];
          if (rotate(tiles[start].mask, tiles[start].q) & W) {
            queue.push(start);
            lit.add(start);
          }
          for (let i = 0; i < queue.length; i++) {
            const id = queue[i],
              [x, y] = xy(id),
              ports = rotate(tiles[id].mask, tiles[id].q);
            for (const [dx, dy, port, reciprocal] of exits) {
              const nx = x + dx,
                ny = y + dy;
              if (
                !(ports & port) ||
                nx < 0 ||
                nx >= cols ||
                ny < 0 ||
                ny >= rows
              )
                continue;
              const n = ny * cols + nx,
                tile = tiles[n];
              if (
                tile &&
                !lit.has(n) &&
                rotate(tile.mask, tile.q) & reciprocal
              ) {
                lit.add(n);
                queue.push(n);
              }
            }
          }
          reached = milestones.filter((id) => lit.has(id)).length;
          won =
            reached === milestones.length &&
            lit.has(finish) &&
            !!(rotate(tiles[finish].mask, tiles[finish].q) & E);
          const label = won
            ? "星座复明 · " + moves + " 步修复"
            : "星标 " +
              reached +
              "/3 · 光路 " +
              lit.size +
              "/" +
              route.length +
              " · " +
              moves +
              " 步";
          if (posted !== label) {
            posted = label;
            api.report({ label, won });
          }
        }
        function turn(id, count = 1) {
          if (won || !tiles[id]) return;
          cursor = id;
          tiles[id].q += count;
          tiles[id].pulse = 1;
          moves++;
          scan();
        }
        function choose(dx, dy) {
          const [x, y] = xy(cursor);
          for (let d = 1; d <= (dx ? cols : rows); d++) {
            const nx = (x + dx * d + cols) % cols,
              ny = (y + dy * d + rows) % rows;
            const id = ny * cols + nx;
            if (tiles[id]) {
              cursor = id;
              break;
            }
          }
        }
        function line(x, y, X, Y, color, width = 1) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(X, Y);
          c.strokeStyle = color;
          c.lineWidth = width;
          c.stroke();
        }
        function circle(x, y, r, fill, stroke, width = 1) {
          c.beginPath();
          c.arc(x, y, r, 0, tau);
          if (fill) {
            c.fillStyle = fill;
            c.fill();
          }
          if (stroke) {
            c.strokeStyle = stroke;
            c.lineWidth = width;
            c.stroke();
          }
        }
        function box(x, y, w, h, r, fill, stroke, width = 1) {
          c.beginPath();
          c.roundRect(x, y, w, h, r);
          if (fill) {
            c.fillStyle = fill;
            c.fill();
          }
          if (stroke) {
            c.strokeStyle = stroke;
            c.lineWidth = width;
            c.stroke();
          }
        }
        function txt(
          s,
          x,
          y,
          size,
          color,
          align = "left",
          font = "system-ui, sans-serif",
          bold = false,
          maxWidth = 925,
        ) {
          c.textAlign = align;
          c.textBaseline = "middle";
          c.font = (bold ? "600 " : "") + size + "px " + font;
          c.fillStyle = color;
          c.fillText(s, x, y, maxWidth);
        }
        function linear(x0, y0, x1, y1, stops) {
          const g = c.createLinearGradient(x0, y0, x1, y1);
          stops.forEach(([p, color]) => g.addColorStop(p, color));
          return g;
        }
        function radial(x, y, r, stops) {
          const g = c.createRadialGradient(x, y, 0, x, y, r);
          stops.forEach(([p, color]) => g.addColorStop(p, color));
          return g;
        }
        function brass(x, y, len) {
          return linear(x, y, x + len * 0.6, y + len, [
            [0, "#f6dca3"],
            [0.18, "#986d39"],
            [0.37, "#e4c480"],
            [0.56, "#73502c"],
            [0.8, "#b08648"],
            [1, "#453322"],
          ]);
        }
        function diamond(x, y, size, color) {
          c.beginPath();
          c.moveTo(x, y - size);
          c.lineTo(x + size * 0.23, y - size * 0.21);
          c.lineTo(x + size, y);
          c.lineTo(x + size * 0.23, y + size * 0.21);
          c.lineTo(x, y + size);
          c.lineTo(x - size * 0.23, y + size * 0.21);
          c.lineTo(x - size, y);
          c.lineTo(x - size * 0.23, y - size * 0.21);
          c.closePath();
          c.fillStyle = color;
          c.fill();
        }
        function screw(x, y) {
          circle(x, y, 4.7, brass(x - 4, y - 4, 9), "#1a1514", 1.3);
          line(x - 2.1, y + 1.2, x + 2.1, y - 1.2, "#483a2c", 1.1);
        }
        function astrolabe(t) {
          const x = 161,
            y = 260,
            r = 107;
          // Suspended armature, turned brass, engraved degree scale and a midnight enamel face.
          box(x - 19, y + r - 8, 38, 22, 4, brass(x - 15, y + r, 25));
          box(x - 54, y + r + 10, 108, 7, 3, brass(x - 50, y + r + 4, 80));
          circle(x, y + 4, r + 3, "#050d15");
          circle(x, y, r + 3, brass(x - r, y - r, 2 * r), "#e0bb7b", 1);
          circle(x, y, r - 3, "#18262b", "#29221f", 2);
          circle(
            x,
            y,
            r - 8,
            radial(x - 30, y - 35, r * 1.6, [
              [0, "#244a58"],
              [0.55, "#112f42"],
              [1, "#091827"],
            ]),
            "#b79c69",
            1,
          );
          for (let i = 0; i < 96; i++) {
            const a = (i * tau) / 96 - Math.PI / 2,
              rr = r - (i % 8 === 0 ? 14 : i % 2 === 0 ? 10 : 8);
            line(
              x + rr * Math.cos(a),
              y + rr * Math.sin(a),
              x + (r - 4) * Math.cos(a),
              y + (r - 4) * Math.sin(a),
              i % 8 === 0 ? "#efd399" : "#937949",
              i % 8 === 0 ? 1.5 : 0.7,
            );
          }
          c.save();
          c.beginPath();
          c.arc(x, y, r - 15, 0, tau);
          c.clip();
          for (const [sx, sy, sz] of stars.slice(0, 64)) {
            const px = x - r + (sx / 960) * r * 2,
              py = y - r + (sy / 540) * r * 2;
            circle(px, py, sz * 0.65, "#d6d6b8");
          }
          for (let i = -2; i <= 2; i++) {
            c.beginPath();
            c.ellipse(
              x,
              y + 18 * i,
              r * 0.8,
              8 + Math.abs(i) * 3,
              -0.18,
              0,
              tau,
            );
            c.strokeStyle = "#94a59142";
            c.lineWidth = 0.8;
            c.stroke();
          }
          c.save();
          c.translate(x, y);
          c.rotate(-0.41);
          for (const w of [27, 60]) {
            c.beginPath();
            c.ellipse(0, 0, w, 92, 0, 0, tau);
            c.strokeStyle = "#cbaa6e69";
            c.lineWidth = 0.85;
            c.stroke();
          }
          c.restore();
          c.save();
          c.translate(x, y);
          c.rotate(0.55);
          c.beginPath();
          c.ellipse(0, 0, 91, 32, 0, 0, tau);
          c.strokeStyle = brass(-70, -10, 150);
          c.lineWidth = 4;
          c.stroke();
          c.restore();
          const pins = [
            [-66, 27],
            [-35, -17],
            [1, -5],
            [28, -41],
            [61, -20],
          ];
          for (let k = 1; k < pins.length; k++) {
            const from = pins[k - 1],
              to = pins[k];
            line(
              x + from[0],
              y + from[1],
              x + to[0],
              y + to[1],
              k <= reached + 1 ? "#e7dbab" : "#899d934f",
              1.3,
            );
          }
          pins.forEach(([dx, dy], i) =>
            diamond(
              x + dx,
              y + dy,
              (i === 0 || i === 4 ? 5 : 7) + Math.sin(t * 1.8 + i) * 0.6,
              i <= reached + 1 ? "#ffe5a4" : "#799395",
            ),
          );
          c.restore();
          const a = -1.05 + reached * 0.31 + Math.sin(t * 0.25) * 0.018;
          c.save();
          c.translate(x, y);
          c.rotate(a);
          c.beginPath();
          c.moveTo(77, 0);
          c.lineTo(-37, 4);
          c.lineTo(-26, -1);
          c.lineTo(-37, -4);
          c.closePath();
          c.fillStyle = brass(-48, -13, 90);
          c.fill();
          c.restore();
          circle(x, y, 7, "#97743e", "#f1d69c", 1.5);
          circle(x, y, 2.3, "#433321");
        }
        function portLamp(x, y, on, forward, t) {
          const d = forward ? 1 : -1;
          box(x - 8, y - 10, 16, 20, 3, "#554329", "#c3a273");
          line(x, y, x + d * 14, y, on ? "#ffe4a6" : "#655d4d", 4);
          circle(x - d * 11, y, 10, "#171e20", "#a98957", 2);
          c.save();
          if (on) {
            c.shadowColor = "#ffd180";
            c.shadowBlur = 8 + Math.sin(t * 3) * 2;
          }
          circle(x - d * 11, y, 5, on ? "#ffe6a0" : "#384044");
          c.restore();
        }
        function dial(id, t) {
          const [col, row] = xy(id),
            x = bx + (col + 0.5) * side,
            y = by + (row + 0.5) * side,
            tile = tiles[id],
            r = side * 0.405;
          if (!tile) {
            circle(x, y, r * 0.67, "#101e2a", "#2b3c48", 0.8);
            circle(x, y, r * 0.47, null, "#314450", 0.7);
            for (let k = 0; k < 4; k++) {
              const a = (k * tau) / 4 + 0.35;
              circle(
                x + Math.cos(a) * r * 0.58,
                y + Math.sin(a) * r * 0.58,
                0.95,
                "#6c7164",
              );
            }
            diamond(x, y, r * 0.12, "#516267");
            return;
          }
          const on = lit.has(id),
            marked = tile.seal >= 0;
          circle(x, y + 2, r + 2, "#06121c");
          circle(
            x,
            y,
            r + 1.5,
            brass(x - r, y - r, r * 2),
            on ? "#ceaf76" : "#77684d",
            0.8,
          );
          circle(
            x,
            y,
            r - 1.4,
            radial(x - r * 0.3, y - r * 0.6, r * 1.9, [
              [0, "#29414a"],
              [0.55, "#182b37"],
              [1, "#0e1b29"],
            ]),
            "#192332",
            1,
          );
          for (let k = 0; k < 24; k++) {
            const a = (k * tau) / 24;
            const len = k % 3 === 0 ? 3.4 : 1.6;
            line(
              x + Math.cos(a) * (r - 2),
              y + Math.sin(a) * (r - 2),
              x + Math.cos(a) * (r - 2 - len),
              y + Math.sin(a) * (r - 2 - len),
              "#ab96635c",
              0.75,
            );
          }
          const end = [];
          for (let i = 0; i < 4; i++)
            if (tile.mask & (1 << i)) end.push(directions[i]);
          c.save();
          c.translate(x, y);
          c.rotate((tile.angle * Math.PI) / 2);
          const [ax, ay] = end[0].map((v) => v * side * 0.505),
            [ex, ey] = end[1].map((v) => v * side * 0.505);
          c.beginPath();
          c.moveTo(ax, ay);
          c.quadraticCurveTo(0, 0, ex, ey);
          c.lineCap = "butt";
          c.strokeStyle = "#0c1920";
          c.lineWidth = side * 0.153;
          c.stroke();
          c.strokeStyle = on ? "#a08a54" : "#6c6250";
          c.lineWidth = side * 0.112;
          c.stroke();
          c.strokeStyle = on ? "#fff2ab" : "#263541";
          c.lineWidth = side * 0.062;
          c.stroke();
          if (on) {
            const u = (t * 0.58 + id * 0.218) % 1,
              v = 1 - u;
            circle(
              ax * v * v + ex * u * u,
              ay * v * v + ey * u * u,
              2.05,
              "#fffce2",
            );
          }
          c.restore();
          if (marked) {
            const mx = x + r * 0.5,
              my = y - r * 0.46;
            circle(
              mx,
              my,
              side * 0.089,
              "#292d32",
              on ? "#f7d795" : "#9f926f",
              1,
            );
            diamond(mx, my, side * 0.057, on ? "#fff2a8" : "#b1ab87");
          }
          if (cursor === id) {
            const d = side * 0.435,
              n = side * 0.115;
            for (const sx of [-1, 1])
              for (const sy of [-1, 1]) {
                const px = x + sx * d,
                  py = y + sy * d;
                line(px, py, px - sx * n, py, "#efc883", 1.8);
                line(px, py, px, py - sy * n, "#efc883", 1.8);
              }
          }
          if (tile.pulse > 0.02)
            circle(
              x,
              y,
              r * (1.04 + 0.16 * (1 - tile.pulse)),
              null,
              "rgba(255,224,158," + tile.pulse * 0.75 + ")",
              1.5,
            );
        }
        function draw(t = 0) {
          c.save();
          c.lineCap = "butt";
          c.lineJoin = "round";
          c.fillStyle = linear(0, 0, 960, 540, [
            [0, "#142837"],
            [0.32, "#101d2b"],
            [0.7, "#101827"],
            [1, "#070f1c"],
          ]);
          c.fillRect(0, 0, 960, 540);
          if (api.art?.naturalWidth) {
            // Keep the instrument engraving on the left plate and the light paths on clean enamel.
            const cover = api.art;
            c.save();
            c.drawImage(
              cover,
              Math.round(cover.width * 0.25),
              0,
              Math.round(cover.height * 0.66),
              cover.height,
              12,
              13,
              292,
              472,
            );
            c.fillStyle = linear(0, 13, 0, 485, [
              [0, "#0b1826ee"],
              [0.27, "#0b1826dd"],
              [0.42, "#0b182659"],
              [0.7, "#0b182665"],
              [0.83, "#0b1826dd"],
              [1, "#0b1826f5"],
            ]);
            c.fillRect(12, 13, 292, 472);
            c.restore();
          }
          for (const [x, y, r, a] of stars)
            circle(
              x,
              y,
              r,
              "rgba(198,223,207," + (0.28 + 0.14 * Math.sin(t * 0.5 + a)) + ")",
            );
          for (const [x, y, w, v] of scratches)
            line(
              x,
              y,
              x + w,
              y - 0.4,
              "rgba(201,185,143," + (0.024 + v * 0.023) + ")",
              0.7,
            );
          c.strokeStyle = "#78674db0";
          c.lineWidth = 1;
          c.strokeRect(12.5, 12.5, 935, 514);
          txt(
            "天文观测仪   /   ASTROLABE",
            36,
            48,
            13,
            "#c9b68a",
            "left",
            "ui-monospace, monospace",
          );
          txt(
            project.name || "星盘修复室",
            34,
            87,
            32,
            "#f5deb2",
            "left",
            "Georgia, serif",
            true,
            257,
          );
          txt("点亮三枚星标，将光引向出口", 36, 122, 17, "#a9c0bd");
          astrolabe(t);
          line(36, 398, 282, 398, "#725f47", 1);
          txt("接通星标", 37, 424, 15, "#b8c0af");
          for (let i = 0; i < 3; i++)
            diamond(146 + i * 24, 424, 7, i < reached ? "#ffe5a0" : "#586c73");
          txt("转动步数", 37, 455, 15, "#b8c0af");
          txt(
            String(moves).padStart(2, "0"),
            146,
            455,
            24,
            "#eed4a1",
            "left",
            "Georgia, serif",
          );
          box(314, 37, 611, 441, 13, "#080f18", "#66563b", 1.4);
          box(
            317,
            40,
            605,
            435,
            11,
            linear(317, 40, 910, 475, [
              [0, "#263a42"],
              [0.28, "#142633"],
              [0.8, "#172b37"],
              [1, "#172634"],
            ]),
            "#9c8357",
            1,
          );
          box(325, 48, 589, 419, 8, null, "#4d534a", 0.7);
          for (const x of [331, 908]) for (const y of [54, 462]) screw(x, y);
          txt(
            "光 路 校 准",
            347,
            71,
            16,
            "#ddc498",
            "left",
            "system-ui, sans-serif",
            true,
          );
          txt(
            cols + " × " + rows + "   /   " + (won ? "已接通" : "校准中"),
            892,
            71,
            13,
            "#b8c4b4",
            "right",
            "ui-monospace, monospace",
          );
          line(347, 87, 891, 87, "#74816d77");
          for (let col = 0; col < cols; col++)
            txt(
              String.fromCharCode(65 + col),
              bx + (col + 0.5) * side,
              by - 10,
              11,
              "#a39a7b",
              "center",
              "ui-monospace, monospace",
            );
          for (let row = 0; row < rows; row++)
            txt(
              String(row + 1),
              bx - 14,
              by + (row + 0.5) * side + side * 0.3,
              10,
              "#a39a7b",
              "right",
              "ui-monospace, monospace",
            );
          const srcY = by + (entryY + 0.5) * side,
            dstY = by + (exitY + 0.5) * side;
          portLamp(bx - 14, srcY, true, true, t);
          portLamp(bx + cols * side + 14, dstY, won, false, t);
          for (let id = 0; id < tiles.length; id++) dial(id, t);
          if (won) {
            box(383, 187, 501, 102, 10, "#102b34f4", "#dcb46f", 2);
            txt(
              "星 座 复 明",
              634,
              222,
              32,
              "#ffe4a7",
              "center",
              "Georgia, serif",
              true,
            );
            txt(
              "三枚星标已接通   ·   共转动 " + moves + " 步",
              634,
              264,
              17,
              "#c1d9ce",
              "center",
            );
          }
          box(32, 487, 896, 29, 5, "#101e28", "#485453", 0.8);
          txt(
            "点击铜芯旋转  ·  方向键选择  ·  空格 / Enter 顺转  ·  Q 逆转",
            480,
            502,
            15,
            "#cdd2bc",
            "center",
          );
          c.restore();
        }
        function step(dt) {
          const blend = 1 - Math.exp(-Math.max(0, dt) * 17);
          for (const tile of tiles)
            if (tile) {
              tile.angle += (tile.q - tile.angle) * blend;
              tile.pulse = Math.max(0, tile.pulse - dt * 2.6);
            }
        }
        scan();
        return {
          draw,
          step,
          pointer(x, y) {
            const cx = Math.floor((x - bx) / side),
              cy = Math.floor((y - by) / side);
            if (cx >= 0 && cx < cols && cy >= 0 && cy < rows)
              turn(cy * cols + cx);
          },
          key(code, down = true) {
            if (!down || won) return;
            if (code === "ArrowLeft" || code === "KeyA") choose(-1, 0);
            else if (code === "ArrowRight" || code === "KeyD") choose(1, 0);
            else if (code === "ArrowUp" || code === "KeyW") choose(0, -1);
            else if (code === "ArrowDown" || code === "KeyS") choose(0, 1);
            else if (code === "Space" || code === "Enter") turn(cursor, 1);
            else if (code === "KeyQ") turn(cursor, -1);
          },
        };
      },
    });
  }

  function registerTea() {
    window.KKAI.register("management", {
      init(api) {
        const { ctx: c, project = {}, report } = api;
        const rawTuning = Number(project.tuning);
        const pressure = Math.max(1, Math.min(5, Math.round(rawTuning || 3)));
        const difficulty =
          { calm: 0, normal: 1, expert: 2 }[project.difficulty] ?? 1;
        const duration = 75 - difficulty * 7 - pressure;
        const target = 24 + difficulty * 5 + (pressure - 1) * 3;
        const ingredients = ["青茶", "桂花", "陈皮"];
        const recipes = [
          {
            name: "桂雨青茗",
            want: [1, 1, 0],
            price: 8,
            steep: 2,
            ink: "#e2ae45",
            guest: "山路归客",
          },
          {
            name: "橘云春露",
            want: [1, 0, 1],
            price: 9,
            steep: 2.4,
            ink: "#cd7944",
            guest: "撑伞书生",
          },
          {
            name: "双芽听泉",
            want: [2, 0, 0],
            price: 7,
            steep: 1.6,
            ink: "#789768",
            guest: "送信人",
          },
          {
            name: "金桂暖盏",
            want: [1, 2, 0],
            price: 12,
            steep: 2.6,
            ink: "#d0a255",
            guest: "采药婆婆",
          },
          {
            name: "山橘清露",
            want: [1, 0, 2],
            price: 13,
            steep: 2.8,
            ink: "#c77250",
            guest: "行商",
          },
          {
            name: "花橘煎",
            want: [0, 1, 1],
            price: 8,
            steep: 1.8,
            ink: "#ce925d",
            guest: "补伞匠",
          },
        ];
        const orderSlots = [
          { x: 576, y: 118, w: 360, h: 84 },
          { x: 576, y: 221, w: 360, h: 84 },
        ];
        const controls = [
          { x: 22, w: 157 },
          { x: 188, w: 157 },
          { x: 354, w: 157 },
          { x: 520, w: 215 },
          { x: 744, w: 194 },
        ];
        const seed = Number(project.seed) >>> 0;
        function sequence() {
          let value = (seed ^ 0xc5b17851) >>> 0;
          return () => {
            value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
            return value / 4294967296;
          };
        }
        const decorRandom = sequence();
        const droplets = Array.from({ length: 64 }, () => [
          decorRandom(),
          decorRandom(),
          decorRandom(),
        ]);
        const grain = Array.from({ length: 50 }, () => [
          decorRandom(),
          decorRandom(),
          decorRandom(),
        ]);
        let rng;
        let left,
          cash,
          sales,
          stock,
          offers,
          choice,
          blend,
          stage,
          brewing,
          restock,
          tip,
          finished,
          orders,
          missed;
        function line(x1, y1, x2, y2, color, w = 1) {
          c.strokeStyle = color;
          c.lineWidth = w;
          c.beginPath();
          c.moveTo(x1, y1);
          c.lineTo(x2, y2);
          c.stroke();
        }
        function path(points, fill, stroke, width = 1) {
          c.beginPath();
          c.moveTo(points[0][0], points[0][1]);
          for (const p of points.slice(1)) c.lineTo(p[0], p[1]);
          c.closePath();
          if (fill) {
            c.fillStyle = fill;
            c.fill();
          }
          if (stroke) {
            c.strokeStyle = stroke;
            c.lineWidth = width;
            c.stroke();
          }
        }
        function oval(x, y, rx, ry, fill, stroke) {
          c.beginPath();
          c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
          if (fill) {
            c.fillStyle = fill;
            c.fill();
          }
          if (stroke) {
            c.strokeStyle = stroke;
            c.lineWidth = 1;
            c.stroke();
          }
        }
        function rect(x, y, w, h, fill) {
          c.fillStyle = fill;
          c.fillRect(x, y, w, h);
        }
        function grad(x, y, ex, ey, stops) {
          const g = c.createLinearGradient(x, y, ex, ey);
          stops.forEach(([s, v]) => g.addColorStop(s, v));
          return g;
        }
        function words(
          txt,
          x,
          y,
          size,
          color,
          weight = 500,
          align = "left",
          serif = false,
        ) {
          c.fillStyle = color;
          c.textAlign = align;
          c.textBaseline = "middle";
          c.font =
            weight +
            " " +
            size +
            "px " +
            (serif
              ? '"Noto Serif CJK SC","Songti SC",serif'
              : '"Noto Sans CJK SC","Microsoft YaHei",sans-serif');
          c.fillText(txt, x, y);
        }
        function nextOffer(avoid) {
          const step = 1 + Math.floor(rng() * (recipes.length - 1));
          return (avoid + step) % recipes.length;
        }
        function details(r) {
          return r.want
            .map((n, i) => (n ? ingredients[i] + "×" + n : ""))
            .filter(Boolean)
            .join("  ·  ");
        }
        function post() {
          const state = finished
            ? cash >= target
              ? "达成营业目标"
              : "打烊未达标"
            : stage === "browse"
              ? "候客"
              : stage === "mix"
                ? "配料"
                : "掌火";
          report({
            label:
              "钱匣 " +
              cash +
              " / " +
              target +
              " · 已售 " +
              orders +
              " 盏 · " +
              Math.ceil(left) +
              " 秒 · " +
              state,
            ...(finished
              ? cash >= target
                ? { won: true }
                : { lost: true }
              : {}),
          });
        }
        function reset() {
          rng = sequence();
          left = duration;
          cash = 7;
          sales = 0;
          orders = 0;
          missed = 0;
          stock = [4, 3, 3];
          offers = [0, nextOffer(0)];
          choice = -1;
          blend = [0, 0, 0];
          stage = "browse";
          brewing = 0;
          restock = 0;
          tip = "先挑一张茶笺，客人的配方写在笺上。";
          finished = false;
          post();
        }
        function outcome() {
          finished = true;
          tip = cash >= target ? "雨将停，茶香还在。" : "山雾渐沉，收炉打烊。";
          post();
        }
        function returnToShop(message) {
          if (choice >= 0) offers[choice] = nextOffer(offers[1 - choice]);
          stage = "browse";
          choice = -1;
          blend = [0, 0, 0];
          brewing = 0;
          tip = message;
          post();
        }
        function take(slot) {
          if (finished || stage !== "browse") return;
          choice = slot;
          blend = [0, 0, 0];
          stage = "mix";
          tip = "按茶笺投料。投错时按退格键或点「重配」。";
          post();
        }
        function add(i) {
          if (finished || stage !== "mix") return;
          if (stock[i] <= 0) {
            tip = ingredients[i] + "用完了，可进货或撤单。";
            return;
          }
          if (blend.reduce((a, b) => a + b, 0) >= 4) {
            tip = "茶斗已满，可重配后再投。";
            return;
          }
          stock[i]--;
          blend[i]++;
          tip = "已投 " + ingredients[i] + " · " + blend[i] + " 份";
        }
        function clearBlend() {
          if (stage !== "mix" || finished) return;
          blend.forEach((n, i) => (stock[i] += n));
          blend = [0, 0, 0];
          tip = "茶斗已清空，原料已放回。";
        }
        function cancel() {
          if (stage !== "mix" || finished) return;
          clearBlend();
          returnToShop("已退还原料，下一位客人正在等。");
        }
        function tolerance() {
          return Math.max(
            0.32,
            0.81 - 0.12 * difficulty - 0.06 * (pressure - 1),
          );
        }
        function brew() {
          if (finished || stage === "browse") return;
          const recipe = recipes[offers[choice]];
          if (stage === "mix") {
            if (!recipe.want.every((n, i) => blend[i] === n)) {
              tip = "原料还未配齐，请对照茶笺。";
              return;
            }
            stage = "brew";
            brewing = 0;
            tip = "看指针进入绿色区域，点「出杯」收款。";
            post();
            return;
          }
          if (brewing < recipe.steep - tolerance()) {
            tip = "茶味尚浅，再等指针走入绿色。";
            return;
          }
          if (brewing > recipe.steep + tolerance()) {
            missed++;
            returnToShop("茶汤过浓，这一壶未售出。");
            return;
          }
          const bonus =
            Math.abs(brewing - recipe.steep) < tolerance() * 0.44 ? 2 : 0;
          const income = recipe.price + bonus;
          cash += income;
          sales += income;
          orders++;
          if (cash >= target) {
            outcome();
            return;
          }
          returnToShop(
            "已售 " +
              recipe.name +
              "，收 " +
              income +
              " 文" +
              (bonus ? "（含好茶赏钱）" : "") +
              "。",
          );
        }
        function supply() {
          if (finished) return;
          if (restock > 0) {
            tip = "货担正在路上。";
            return;
          }
          if (cash < 4) {
            tip = "补货需要 4 文。";
            return;
          }
          if (stock.every((n) => n >= 8)) {
            tip = "料格都已装满。";
            return;
          }
          cash -= 4;
          restock = 2.4 + 0.3 * difficulty + 0.14 * pressure;
          tip = "已付 4 文，补货送到时三种原料各加 2。";
          post();
        }
        function update(dt) {
          if (finished || !Number.isFinite(dt) || dt <= 0) return;
          const before = Math.ceil(left);
          const elapsed = Math.min(dt, left);
          left = Math.max(0, left - elapsed);
          if (restock > 0) {
            restock = Math.max(0, restock - elapsed);
            if (!restock) {
              stock = stock.map((n) => Math.min(10, n + 2));
              tip = "货担已到：三种原料各补 2 份。";
            }
          }
          if (stage === "brew") {
            brewing += elapsed;
            if (brewing > recipes[offers[choice]].steep + tolerance()) {
              missed++;
              returnToShop("火候已过，弃去此壶。下次在绿色区域内出杯。");
            }
          }
          if (left <= 0) {
            outcome();
            return;
          }
          if (Math.ceil(left) !== before) post();
        }
        function mountain(base, amp, frequency, phase, color) {
          const pts = [
            [18, 294],
            [18, base],
          ];
          for (let x = 18; x <= 555; x += 5) {
            const y =
              base +
              amp *
                (0.54 * Math.sin(x * frequency + phase) +
                  0.28 * Math.sin(x * frequency * 2.47 + phase * 0.72) +
                  0.18 * Math.sin(x * 0.036 + phase));
            pts.push([x, y]);
          }
          pts.push([555, 294]);
          path(pts, color);
        }
        function lantern(x, y, size, t) {
          const glow = c.createRadialGradient(
            x,
            y + 15,
            3,
            x,
            y + 15,
            size * 2.1,
          );
          glow.addColorStop(0, "rgba(255,174,73,.53)");
          glow.addColorStop(0.58, "rgba(250,145,53,.19)");
          glow.addColorStop(1, "rgba(245,135,40,0)");
          rect(x - size * 2.15, y - size * 1.8, size * 4.3, size * 4.2, glow);
          c.save();
          c.translate(x, y);
          c.rotate(Math.sin(t * 1.15 + x) * 0.018);
          line(0, -65, 0, -size * 0.59, "#37251d", 2);
          const body = grad(-size * 0.48, 0, size * 0.48, 0, [
            [0, "#9e451f"],
            [0.23, "#e69b49"],
            [0.49, "#ffdf87"],
            [0.75, "#fbb65c"],
            [1, "#aa5b31"],
          ]);
          oval(0, 0, size * 0.47, size * 0.62, body, "#633720");
          for (const f of [-0.28, -0.13, 0.13, 0.28]) {
            c.strokeStyle = "#9d6033aa";
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(f * size * 0.55, -size * 0.56);
            c.quadraticCurveTo(
              f * size * 1.65,
              0,
              f * size * 0.55,
              size * 0.56,
            );
            c.stroke();
          }
          for (const f of [-0.45, -0.22, 0.18, 0.42])
            line(-size * 0.37, f * size, size * 0.37, f * size, "#77452577");
          rect(-size * 0.22, -size * 0.62, size * 0.44, 4, "#573323");
          rect(-size * 0.22, size * 0.52, size * 0.44, 5, "#573323");
          line(0, size * 0.63, 0, size * 0.91, "#8e4c32", 2);
          path(
            [
              [-2, size * 0.88],
              [2, size * 0.88],
              [4, size * 1.12],
              [-3, size * 1.1],
            ],
            "#c47a48",
          );
          c.restore();
        }
        function teapot(x, y, t) {
          c.save();
          c.translate(x, y);
          oval(4, 27, 83, 11, "#1c251e66");
          c.beginPath();
          c.moveTo(26, -15);
          c.bezierCurveTo(82, -86, 99, -8, 48, 8);
          c.strokeStyle = "#542f21";
          c.lineWidth = 13;
          c.stroke();
          c.strokeStyle = "#ba784a";
          c.lineWidth = 6;
          c.stroke();
          path(
            [
              [-33, -11],
              [-62, -24],
              [-73, -39],
              [-82, -41],
              [-68, -12],
              [-45, 7],
            ],
            grad(-75, -30, -35, 9, [
              [0, "#cc8261"],
              [1, "#91543a"],
            ]),
            "#55382d",
            2,
          );
          const body = grad(-40, -34, 26, 31, [
            [0, "#e2a16d"],
            [0.32, "#b96b47"],
            [0.66, "#935137"],
            [1, "#5f3c30"],
          ]);
          c.beginPath();
          c.moveTo(-33, -23);
          c.bezierCurveTo(-62, -12, -59, 16, -27, 26);
          c.bezierCurveTo(5, 34, 43, 21, 47, 6);
          c.bezierCurveTo(53, -12, 31, -29, 20, -29);
          c.closePath();
          c.fillStyle = body;
          c.fill();
          c.strokeStyle = "#67432e";
          c.lineWidth = 2;
          c.stroke();
          oval(-3, -26, 34, 8, "#bd8057", "#754a32");
          oval(-3, -30, 20, 6, "#d19a67", "#8b5c41");
          oval(-3, -37, 6, 5, "#9c6349");
          for (let i = 0; i < 11; i++) {
            const k = i / 10;
            line(
              -40 + 6 * k,
              10 + 8 * k,
              26 + 5 * k,
              12 + 6 * k,
              "rgba(85,48,33,.13)",
            );
          }
          c.strokeStyle = "#edba8655";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(-40, -10);
          c.quadraticCurveTo(-48, 0, -40, 9);
          c.stroke();
          for (let j = 0; j < 3; j++) {
            const f = (t * 0.32 + j / 3) % 1;
            const sy = -37 - f * 38;
            c.strokeStyle = "rgba(255,239,200," + 0.38 * (1 - f) + ")";
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(-2 + j * 4, sy);
            c.bezierCurveTo(
              -11 + j * 4,
              sy - 10,
              9 + j * 4,
              sy - 15,
              1 + j * 4,
              sy - 22,
            );
            c.stroke();
          }
          c.restore();
        }
        function teacup(x, y, s, tea) {
          c.save();
          c.translate(x, y);
          c.scale(s, s);
          oval(1, 17, 36, 6, "#452e2480");
          oval(0, 10, 33, 6, "#baaf81", "#655f4c");
          c.beginPath();
          c.moveTo(-25, -8);
          c.bezierCurveTo(-25, 13, -11, 17, 0, 17);
          c.bezierCurveTo(10, 18, 23, 10, 25, -8);
          c.closePath();
          c.fillStyle = grad(-22, -4, 23, 10, [
            [0, "#9caf9e"],
            [0.45, "#d6d6b4"],
            [1, "#829990"],
          ]);
          c.fill();
          c.strokeStyle = "#64786c";
          c.lineWidth = 1.5;
          c.stroke();
          oval(0, -8, 25, 6, "#dae1c2", "#7a8875");
          oval(0, -8, 19.7, 3.8, tea || "#a58145");
          c.strokeStyle = "#4b7975";
          c.lineWidth = 1.5;
          for (const dx of [-10, 1, 9]) {
            c.beginPath();
            c.moveTo(dx - 5, 4);
            c.quadraticCurveTo(dx - 1, -3, dx + 3, 3);
            c.stroke();
          }
          c.restore();
        }
        function ingredientIcon(i, x, y, s) {
          c.save();
          c.translate(x, y);
          c.scale(s, s);
          if (i === 0) {
            path(
              [
                [-17, 6],
                [-10, -2],
                [7, -12],
                [18, -11],
                [10, -2],
                [-3, 6],
              ],
              "#678664",
              "#405e50",
            );
            path(
              [
                [-11, 9],
                [-14, 2],
                [-11, -14],
                [-3, -6],
                [-2, 3],
              ],
              "#859b63",
              "#526d4e",
            );
            line(-14, 8, 14, -9, "#c8c890", 1);
            line(-9, 4, -11, -10, "#c4c68a", 1);
          } else if (i === 1) {
            for (const [ox, oy] of [
              [-8, -5],
              [7, -2],
              [-1, 8],
            ]) {
              for (let j = 0; j < 4; j++) {
                const a = (j * Math.PI) / 2;
                oval(
                  ox + Math.cos(a) * 4,
                  oy + Math.sin(a) * 4,
                  3.9,
                  3.1,
                  "#dfac48",
                  "#bb8d43",
                );
              }
              oval(ox, oy, 2, 2, "#8d6034");
            }
          } else {
            c.strokeStyle = "#a15b3b";
            c.lineWidth = 7;
            c.beginPath();
            c.moveTo(-16, 5);
            c.bezierCurveTo(-2, 18, 20, 5, 12, -4);
            c.bezierCurveTo(8, -12, 0, -4, 8, 0);
            c.stroke();
            c.strokeStyle = "#dfa56c";
            c.lineWidth = 2;
            c.stroke();
            path(
              [
                [-12, -5],
                [-6, -14],
                [3, -12],
                [-2, -3],
              ],
              "#c7884f",
              "#9b6540",
            );
          }
          c.restore();
        }
        function shopPainting(t) {
          const { art } = api;
          c.save();
          c.beginPath();
          c.rect(20, 80, 530, 274);
          c.clip();
          c.drawImage(art, 20, 80, 530, 274);
          // Rain stays beyond the open window. Steam rises from the cups on the counter.
          for (const [rx, ry, k] of droplets) {
            const x = 21 + ((((rx * 135 - t * 16) % 135) + 135) % 135),
              y = 79 + ((ry * 209 + t * (105 + 32 * k)) % 209);
            line(
              x,
              y,
              x - 2,
              y + 5 + 3 * k,
              "rgba(228,240,242," + (0.13 + 0.23 * k) + ")",
              0.9,
            );
          }
          c.lineCap = "round";
          for (let i = 0; i < 5; i++) {
            const phase = (t * 0.29 + i * 0.19) % 1,
              x = 283 + i * 6 + Math.sin(t * 1.35 + i) * 4,
              y = 263 - phase * 31;
            c.beginPath();
            c.moveTo(x, y);
            c.bezierCurveTo(x - 11, y - 12, x + 15, y - 20, x + 3, y - 34);
            c.lineWidth = 1.4 + (stage === "brew" ? 1.4 : 0);
            c.strokeStyle =
              "rgba(255,245,211," +
              (stage === "brew" ? 0.42 : 0.21) * Math.sin(phase * Math.PI) +
              ")";
            c.stroke();
          }
          c.restore();
          c.strokeStyle = "#62583e";
          c.lineWidth = 2;
          c.strokeRect(20, 80, 530, 274);
        }
        function scenery(t) {
          c.save();
          c.beginPath();
          c.rect(20, 80, 530, 274);
          c.clip();
          rect(
            20,
            80,
            530,
            274,
            grad(0, 80, 0, 350, [
              [0, "#557577"],
              [0.38, "#a6bdb2"],
              [0.72, "#b8c4aa"],
              [1, "#697d66"],
            ]),
          );
          mountain(158, 36, 0.02, 1, "#91aaa5");
          mountain(188, 36, 0.016, 3.4, "#789892");
          mountain(210, 30, 0.024, 1.6, "#557d76");
          rect(
            20,
            220,
            530,
            72,
            grad(0, 220, 0, 281, [
              [0, "#93a59b"],
              [1, "#b6bca5"],
            ]),
          );
          for (let k = 0; k < 21; k++) {
            const g = grain[k];
            line(
              28 + g[0] * 510,
              224 + g[1] * 58,
              36 + g[0] * 510 + g[2] * 14,
              224 + g[1] * 58,
              "#d0d8c066",
            );
          }
          for (let j = 0; j < 3; j++) {
            const x = 53 + j * 72,
              y = 223 + (j % 2) * 8;
            rect(x, y - 12, 40, 16, "#a7a995");
            rect(x + 8, y - 7, 6, 10, "#52685f");
            rect(x + 26, y - 8, 6, 6, "#697b6d");
            path(
              [
                [x - 7, y - 11],
                [x + 8, y - 22],
                [x + 35, y - 19],
                [x + 49, y - 9],
                [x + 38, y - 10],
              ],
              "#526b67",
            );
            line(x - 7, y - 11, x + 8, y - 22, "#899e90");
          }
          // An arched footbridge and its reflection anchor the distant river bank.
          c.lineCap = "round";
          c.strokeStyle = "#677d70";
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(361, 243);
          c.quadraticCurveTo(413, 209, 470, 237);
          c.stroke();
          c.strokeStyle = "#758a7d";
          c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(361, 237);
          c.quadraticCurveTo(413, 203, 470, 231);
          c.stroke();
          for (let i = 0; i < 8; i++) {
            const u = i / 7,
              x = 362 + 107 * u,
              y = (1 - u) * (1 - u) * 242 + 2 * u * (1 - u) * 209 + u * u * 237;
            line(x, y, x, y - 7, "#6a7d71", 1.6);
          }
          for (let i = 0; i < 9; i++) {
            const x = 377 + i * 10;
            line(
              x,
              244 + (i % 3) * 3,
              x + 5 + (i % 4) * 2,
              244 + (i % 3) * 3,
              "#80958a99",
            );
          }
          c.lineCap = "butt";
          for (const a of droplets) {
            const x =
              22 + ((((a[0] * 577 - t * (19 + 26 * a[2])) % 550) + 550) % 550);
            const y = 78 + ((a[1] * 300 + t * (132 + 92 * a[2])) % 211);
            line(
              x,
              y,
              x - 3 - a[2] * 3,
              y + 8 + a[2] * 9,
              "rgba(223,236,223," + (0.21 + a[2] * 0.28) + ")",
            );
          }
          for (const [x, w] of [
            [20, 18],
            [170, 6],
            [390, 6],
            [521, 27],
          ]) {
            rect(
              x,
              80,
              w,
              209,
              grad(x, 0, x + w, 0, [
                [0, "#342f27"],
                [0.45, "#736044"],
                [1, "#4b4131"],
              ]),
            );
            line(x + w * 0.63, 85, x + w * 0.63, 286, "#95805d88");
          }
          for (let j = 0; j < 39; j++) {
            const x = 18 + j * 14;
            path(
              [
                [x, 80],
                [x + 13, 80],
                [x + 11, 107 + (j % 3) * 2],
                [x, 110 + (j % 3)],
              ],
              j % 2 ? "#3f453a" : "#505448",
            );
          }
          rect(20, 79, 532, 8, "#3d392e");
          // Bamboo sways beyond the right post; the warm lantern remains inside the shop.
          c.save();
          c.translate(Math.sin(t * 0.55) * 1.2, 0);
          for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.moveTo(534 - i * 3, 225 + i * 7);
            c.quadraticCurveTo(
              511 - i * 13,
              154 + i * 12,
              438 - i * 10,
              116 + i * 7,
            );
            c.strokeStyle = i === 0 ? "#3e5544" : "#4b6552";
            c.lineWidth = 1.8;
            c.stroke();
            for (let j = 0; j < 6; j++) {
              const u = j / 6,
                x = 520 - i * 6 - u * (63 + i * 5),
                y = 190 + i * 8 - u * (60 + i * 2);
              path(
                [
                  [x, y],
                  [x - 16 - (j % 3) * 3, y - 1],
                  [x - 28, y - 11],
                  [x - 9, y - 7],
                ],
                j % 2 ? "#536d51" : "#62775a",
              );
              path(
                [
                  [x - 2, y - 2],
                  [x - 2, y - 13],
                  [x - 9, y - 25],
                  [x - 8, y - 9],
                ],
                "#49644f",
              );
            }
          }
          c.restore();
          lantern(90, 143, 43, t);
          lantern(465, 130, 31, t);
          rect(
            20,
            279,
            530,
            78,
            grad(0, 279, 0, 353, [
              [0, "#8d6548"],
              [0.18, "#a17b55"],
              [0.57, "#826044"],
              [1, "#644a38"],
            ]),
          );
          for (let k = 0; k < grain.length; k++) {
            const g = grain[k],
              y = 281 + g[1] * 75,
              x = 20 + g[0] * 530;
            line(
              x,
              y,
              x + 12 + g[2] * 77,
              y + g[2] * 1.7,
              "rgba(71,50,34," + (0.12 + g[2] * 0.3) + ")",
            );
          }
          path(
            [
              [72, 304],
              [350, 294],
              [413, 332],
              [109, 345],
            ],
            "#6b6148",
            "#4c4936",
            1,
          );
          for (let j = 0; j < 57; j++)
            line(
              75 + j * 4.8,
              304 - j * 0.17,
              109 + j * 5.2,
              343 - j * 0.19,
              j % 3 ? "#a0936988" : "#4b4b3899",
            );
          // Glazed storage jar, folded linen and a wooden tea scoop.
          path(
            [
              [28, 300],
              [57, 294],
              [88, 305],
              [54, 315],
            ],
            "#ad8c73",
            "#755b43",
          );
          line(32, 300, 54, 310, "#d5b196");
          line(45, 298, 69, 306, "#d5b196");
          c.beginPath();
          c.moveTo(47, 270);
          c.bezierCurveTo(39, 275, 38, 291, 44, 297);
          c.bezierCurveTo(51, 303, 69, 300, 71, 291);
          c.bezierCurveTo(73, 281, 68, 273, 63, 269);
          c.closePath();
          c.fillStyle = grad(39, 0, 73, 0, [
            [0, "#495b55"],
            [0.38, "#8e9b75"],
            [0.69, "#71846b"],
            [1, "#455649"],
          ]);
          c.fill();
          oval(55, 269, 13, 4, "#b2a588", "#675d4a");
          rect(45, 265, 20, 4, "#93795a");
          oval(55, 265, 10, 3, "#b49c75", "#766248");
          line(44, 282, 68, 282, "#b9b58b");
          line(44, 284, 69, 284, "#b9b58b");
          line(383, 328, 433, 321, "#4c3929", 5);
          line(383, 326, 433, 319, "#d1a66f", 2);
          oval(437, 319, 9, 4, "#b88954", "#775c3e");
          teapot(247, 290, t);
          teacup(339, 314, 0.76, stage === "brew" ? "#8d693f" : "#9e7840");
          teacup(377, 303, 0.57, "#b59a61");
          c.restore();
          c.strokeStyle = "#62583e";
          c.lineWidth = 2;
          c.strokeRect(20, 80, 530, 274);
        }
        function receipt(slot, selected = false) {
          const r = recipes[offers[slot]],
            q = orderSlots[slot];
          rect(q.x + 2, q.y + 4, q.w, q.h, "#a28d63aa");
          rect(
            q.x,
            q.y,
            q.w,
            q.h,
            grad(q.x, q.y, q.x + q.w, q.y + q.h, [
              [0, "#fff5d8"],
              [1, "#e8d9b8"],
            ]),
          );
          rect(q.x, q.y, 5, q.h, r.ink);
          for (let i = 0; i < 6; i++) {
            const k = grain[(i + slot * 11) % grain.length];
            line(
              q.x + 8 + k[0] * 275,
              q.y + 8 + k[1] * 66,
              q.x + 16 + k[0] * 275,
              q.y + 8 + k[1] * 66,
              "#b49c6a33",
            );
          }
          c.strokeStyle = "#907c5480";
          c.lineWidth = 1;
          c.strokeRect(q.x + 0.5, q.y + 0.5, q.w - 1, q.h - 1);
          words(
            selected ? "已接茶笺" : (slot ? "W" : "Q") + "  " + r.guest,
            q.x + 15,
            q.y + 17,
            13,
            "#786b54",
          );
          words(r.name, q.x + 15, q.y + 43, 24, "#3d4233", 700, "left", true);
          words(details(r), q.x + 15, q.y + 67, 14, "#5d614c");
          words(
            r.price + " 文",
            q.x + q.w - 16,
            q.y + 39,
            23,
            "#a55d3b",
            700,
            "right",
            true,
          );
        }
        function statusPanel() {
          rect(565, 80, 375, 321, "#e7d9b9");
          rect(565, 80, 375, 33, "#4c6255");
          words(
            stage === "browse"
              ? "客人的茶笺"
              : stage === "mix"
                ? "对笺配茶"
                : "掌火出杯",
            580,
            97,
            18,
            "#fbedd1",
            700,
            "left",
            true,
          );
          if (stage === "browse") {
            receipt(0);
            receipt(1);
            line(579, 329, 923, 329, "#ac9f7a");
            words("点选茶笺，或按 Q / W 接单", 579, 350, 16, "#465447");
            words("好茶赏钱 +2 文，进货需 4 文。", 579, 377, 14, "#766b55");
          } else {
            const r = recipes[offers[choice]];
            rect(578, 125, 349, 86, "#f3e9cf");
            rect(578, 125, 5, 86, r.ink);
            words(r.name, 593, 152, 26, "#3d4233", 700, "left", true);
            words(r.price + " 文", 910, 152, 20, "#96573d", 700, "right");
            words("配方  " + details(r), 593, 187, 16, "#5b614b");
            if (stage === "mix") {
              words("茶斗中的原料", 579, 239, 16, "#52624e", 700);
              for (let i = 0; i < 3; i++) {
                ingredientIcon(i, 601 + i * 110, 272, 0.68);
                words("× " + blend[i], 623 + i * 110, 272, 18, "#4e5142", 700);
              }
              rect(579, 312, 104, 36, "#cfbea0");
              rect(697, 312, 104, 36, "#cfbea0");
              words("重配  ⌫", 631, 330, 14, "#414b3c", 600, "center");
              words("撤单  Esc", 749, 330, 14, "#414b3c", 600, "center");
              words("配齐后按空格冲泡。", 579, 377, 14, "#766b55");
            } else {
              const hi = r.steep + tolerance(),
                lo = r.steep - tolerance(),
                max = hi + 0.35,
                x = 580,
                y = 280,
                w = 342;
              words("火候", 579, 240, 18, "#52624e", 700);
              words(
                brewing >= lo ? "正好，立即出杯" : "正在舒展茶叶…",
                919,
                240,
                16,
                brewing >= lo ? "#476646" : "#836a4c",
                600,
                "right",
              );
              rect(x, y, w, 16, "#b89d76");
              rect(x + (w * lo) / max, y, (w * (hi - lo)) / max, 16, "#709767");
              const px = x + w * Math.min(1, brewing / max);
              path(
                [
                  [px - 5, y - 10],
                  [px + 5, y - 10],
                  [px, y - 2],
                ],
                "#483b2e",
              );
              line(px, y - 1, px, y + 18, "#473b30", 2);
              words("淡", x, 314, 14, "#766b55");
              words(
                "适饮",
                x + (w * r.steep) / max,
                314,
                14,
                "#53704f",
                700,
                "center",
              );
              words("浓", x + w, 314, 14, "#766b55", 500, "right");
              words("指针在绿区时点出杯或按空格。", 579, 377, 14, "#766b55");
            }
          }
        }
        function buttonRow() {
          for (let i = 0; i < 5; i++) {
            const q = controls[i],
              y = 440,
              b = i === 3,
              enabled =
                i < 3 ? stage === "mix" : b ? stage !== "browse" : restock <= 0;
            const ground = b
              ? enabled
                ? "#536e56"
                : "#a2a68b"
              : enabled
                ? "#eadbb8"
                : "#ddd2b3";
            rect(q.x + 1, y + 3, q.w, 66, "#ac9a75");
            rect(q.x, y, q.w, 64, ground);
            c.strokeStyle = b ? "#596e52" : "#ac9b79";
            c.lineWidth = 1;
            c.strokeRect(q.x + 0.5, y + 0.5, q.w - 1, 63);
            if (i < 3) {
              ingredientIcon(i, q.x + 25, y + 29, 0.83);
              words(ingredients[i], q.x + 47, y + 23, 18, "#454e40", 700);
              words(
                "库存 " + stock[i] + "   ·   " + (i + 1),
                q.x + 47,
                y + 46,
                13,
                "#666752",
              );
            } else if (b) {
              words(
                stage === "brew" ? "出杯" : "冲泡",
                q.x + q.w / 2,
                y + 25,
                21,
                "#fff1d2",
                700,
                "center",
                true,
              );
              words(
                "空格",
                q.x + q.w / 2,
                y + 46,
                13,
                "#f3e8c9",
                500,
                "center",
              );
            } else {
              words(
                restock > 0
                  ? "货担在途 " + Math.ceil(restock) + "秒"
                  : "补货  ·  4 文",
                q.x + q.w / 2,
                y + 25,
                18,
                "#545844",
                700,
                "center",
              );
              words(
                "三料各 +2   ·   R",
                q.x + q.w / 2,
                y + 46,
                13,
                "#6e6954",
                500,
                "center",
              );
            }
          }
        }
        function draw(t) {
          c.save();
          rect(
            0,
            0,
            960,
            540,
            grad(0, 0, 0, 540, [
              [0, "#eadfbf"],
              [0.65, "#efe6ce"],
              [1, "#dbccaa"],
            ]),
          );
          for (const g of grain) {
            line(
              g[0] * 960,
              g[1] * 540,
              g[0] * 960 + 10 + g[2] * 50,
              g[1] * 540 + 0.4,
              "#9b835b16",
            );
          }
          rect(0, 0, 960, 64, "#354c47");
          rect(0, 60, 960, 4, "#ba9b67");
          rect(22, 16, 35, 31, "#b37450");
          words("茶", 39, 31, 20, "#f7e4ba", 700, "center", true);
          const heading = Array.from(String(project.name || "").trim() || "山雨茶铺");
          const title = heading.length > 14
            ? heading.slice(0, 13).join("") + "…"
            : heading.join("");
          words(title, 71, 32, 29, "#f9edce", 700, "left", true);
          words("剩余 " + Math.ceil(left) + " 秒", 598, 32, 19, "#f2e2bd", 600);
          words(
            "钱匣  " + cash + " / " + target + " 文",
            934,
            32,
            22,
            "#f5cb83",
            700,
            "right",
          );
          if (api.art?.naturalWidth) shopPainting(t || 0);
          else scenery(t || 0);
          statusPanel();
          words("山门茶肆", 22, 378, 17, "#586754", 700, "left", true);
          words(
            "已售 " + orders + " 盏   ·   茶款 " + sales + " 文",
            544,
            378,
            14,
            "#736e57",
            500,
            "right",
          );
          rect(20, 404, 920, 1, "#b8a681");
          words(tip, 23, 421, 15, "#5c624e");
          buttonRow();
          words(
            "接单 Q / W     投料 1 / 2 / 3     冲泡与出杯 空格     补货 R",
            22,
            524,
            13,
            "#625f4f",
          );
          if (finished) {
            rect(0, 0, 960, 540, "rgba(30,46,39,.69)");
            rect(282, 129, 396, 284, "#535a42");
            rect(276, 122, 396, 284, "#f1e4c2");
            rect(286, 132, 376, 264, "#e6d5ab");
            c.strokeStyle = "#9b8152";
            c.lineWidth = 1;
            c.strokeRect(292.5, 138.5, 363, 251);
            words(
              cash >= target ? "满堂茶香" : "雨夜打烊",
              474,
              181,
              37,
              "#4b5e4a",
              700,
              "center",
              true,
            );
            words(tip, 474, 223, 18, "#76664d", 500, "center");
            words(
              "钱匣 " +
                cash +
                " / " +
                target +
                " 文   ·   已售 " +
                orders +
                " 盏",
              474,
              268,
              17,
              "#535a44",
              600,
              "center",
            );
            words(
              "茶款 " + sales + " 文  ·  弃壶 " + missed + " 次",
              474,
              296,
              14,
              "#786b51",
              500,
              "center",
            );
            rect(371, 327, 206, 43, "#536e56");
            words("再开一局  ↵", 474, 349, 18, "#f6e9ca", 600, "center");
          }
          c.restore();
        }
        function pointer(x, y) {
          if (finished) {
            if (x >= 370 && x <= 578 && y >= 327 && y <= 370) reset();
            return;
          }
          if (y >= 440 && y <= 504) {
            const index = controls.findIndex((q) => x >= q.x && x <= q.x + q.w);
            if (index >= 0 && index < 3) add(index);
            else if (index === 3) brew();
            else if (index === 4) supply();
            return;
          }
          if (stage === "browse") {
            const slot = orderSlots.findIndex(
              (q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h,
            );
            if (slot >= 0) take(slot);
          } else if (stage === "mix" && y >= 312 && y <= 348) {
            if (x >= 579 && x <= 683) clearBlend();
            else if (x >= 697 && x <= 801) cancel();
          }
        }
        function key(code, down = true) {
          if (!down) return;
          if (finished) {
            if (code === "Enter") reset();
            return;
          }
          if (code === "KeyQ") take(0);
          else if (code === "KeyW") take(1);
          else if (code === "KeyR") supply();
          else if (code === "Space" || code === "Enter") brew();
          else if (code === "Backspace") clearBlend();
          else if (code === "Escape") cancel();
          else if (/^Digit[1-3]$/.test(code)) add(Number(code.slice(-1)) - 1);
        }
        reset();
        return { draw, step: update, pointer, key };
      },
    });
  }

  registerPuzzle();
  registerTea();
})();
