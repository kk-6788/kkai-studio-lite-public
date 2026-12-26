/* Windward Watch. All landscape geometry, tower sprites and animation are original. */
(() => {
  "use strict";
  const BASE = [
    [24, 275],
    [86, 235],
    [145, 239],
    [185, 213],
    [239, 217],
    [281, 180],
    [336, 167],
    [378, 126],
    [446, 115],
    [490, 101],
    [547, 94],
    [601, 110],
    [633, 122],
    [685, 125],
    [728, 116],
    [781, 133],
    [828, 144],
    [874, 137],
    [911, 150],
    [938, 177],
    [931, 207],
    [896, 226],
    [863, 230],
    [807, 255],
    [757, 256],
    [704, 281],
    [654, 279],
    [609, 303],
    [560, 294],
    [523, 308],
    [471, 322],
    [433, 315],
    [368, 344],
    [325, 336],
    [277, 349],
    [236, 337],
    [203, 345],
    [163, 331],
    [120, 341],
    [95, 322],
    [61, 321],
    [30, 296],
  ];
  const ROUTE = [
    [32, 274],
    [99, 259],
    [154, 267],
    [200, 286],
    [252, 285],
    [305, 259],
    [369, 270],
    [415, 253],
    [454, 224],
    [443, 204],
    [405, 190],
    [364, 170],
    [382, 150],
    [442, 143],
    [494, 147],
    [539, 169],
    [597, 190],
    [644, 186],
    [696, 169],
    [748, 179],
    [800, 201],
    [856, 189],
  ];
  const PAD_POSITIONS = [
    [213, 250],
    [369, 221],
    [501, 201],
    [612, 153],
    [725, 204],
  ];
  const TAU = Math.PI * 2;
  const limit = (v, min, max) => Math.max(min, Math.min(max, v));
  function path(c, points, close = false) {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++)
      c.lineTo(points[i][0], points[i][1]);
    if (close) c.closePath();
  }
  function poly(c, p, color) {
    path(c, p, true);
    c.fillStyle = color;
    c.fill();
  }
  function line(c, pts, color, width = 1) {
    path(c, pts);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.stroke();
  }
  function ellipse(c, x, y, rx, ry, color) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }
  function rect(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function panel(c, x, y, w, h, r, fill, outline) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (outline) {
      c.strokeStyle = outline;
      c.lineWidth = 1;
      c.stroke();
    }
  }
  function label(c, s, x, y, size, color, weight = 500, align = "left") {
    c.font =
      weight +
      " " +
      size +
      'px "Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif';
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.fillText(s, x, y);
  }
  function tree(c, x, y, s, col = "#477c68") {
    ellipse(c, x + 3 * s, y, s * 7, s * 2, "#526b591f");
    line(
      c,
      [
        [x, y],
        [x - s, y - 10 * s],
      ],
      "#71634d",
      1.7 * s,
    );
    for (let k = 0; k < 3; k++) {
      const yy = y - (k * 4 + 1) * s,
        ww = (7 - k * 1.6) * s;
      poly(
        c,
        [
          [x - ww, yy - 1 * s],
          [x - 2 * s, yy - 7 * s],
          [x, yy - 11 * s],
          [x + ww, yy],
          [x + 1 * s, yy - 1 * s],
        ],
        col,
      );
    }
    line(
      c,
      [
        [x - 3 * s, y - 9 * s],
        [x, y - 13 * s],
      ],
      "#c2ce8c",
      s * 0.8,
    );
  }
  function house(c, x, y, s, roof = "#a75436") {
    const p = (a) => a.map(([xx, yy]) => [x + xx * s, y + yy * s]);
    ellipse(c, x + 3 * s, y + 1 * s, 12 * s, 3 * s, "#445c4e42");
    poly(
      c,
      p([
        [-9, 0],
        [-9, -10],
        [1, -7],
        [1, 3],
      ]),
      "#e2c796",
    );
    poly(
      c,
      p([
        [1, 3],
        [1, -7],
        [10, -12],
        [10, -2],
      ]),
      "#b6a981",
    );
    poly(
      c,
      p([
        [-12, -9],
        [-4, -19],
        [6, -16],
        [1, -6],
      ]),
      roof,
    );
    poly(
      c,
      p([
        [1, -6],
        [6, -16],
        [13, -12],
        [11, -11],
      ]),
      "#924a35",
    );
    line(
      c,
      p([
        [-4, -19],
        [6, -16],
        [13, -12],
      ]),
      "#f4c388",
      1.2 * s,
    );
    rect(c, x - 6 * s, y - 7 * s, 2 * s, 3 * s, "#57675c");
    rect(c, x + 3 * s, y - 6 * s, 2 * s, 5 * s, "#687369");
    line(
      c,
      p([
        [8, -15],
        [8, -21],
      ]),
      "#7f6850",
      2 * s,
    );
  }
  function sail(c, x, y, size, phase, color = "#f5deb1") {
    c.save();
    c.translate(x, y);
    c.rotate(phase);
    for (let i = 0; i < 4; i++) {
      line(
        c,
        [
          [0, 1],
          [0, -size],
        ],
        "#755e42",
        Math.max(0.8, size * 0.072),
      );
      poly(
        c,
        [
          [1, -size * 0.28],
          [size * 0.19, -size * 0.41],
          [size * 0.24, -size * 0.91],
          [0.8, -size * 0.98],
        ],
        color,
      );
      for (let k = 0; k < 3; k++)
        line(
          c,
          [
            [1, -size * (0.42 + k * 0.17)],
            [size * 0.2, -size * (0.48 + k * 0.16)],
          ],
          "#ac916d",
          Math.max(0.5, size * 0.021),
        );
      c.rotate(Math.PI / 2);
    }
    ellipse(c, 0, 0, size * 0.095, size * 0.095, "#7e5940");
    c.restore();
  }
  function mill(c, x, y, s, phase) {
    const p = (a) => a.map(([xx, yy]) => [x + xx * s, y + yy * s]);
    ellipse(c, x + 4 * s, y + 1 * s, 16 * s, 4 * s, "#44645340");
    poly(
      c,
      p([
        [-10, 1],
        [-7, -31],
        [4, -35],
        [12, -30],
        [12, -1],
        [2, 4],
      ]),
      "#eddcb4",
    );
    poly(
      c,
      p([
        [4, -35],
        [12, -30],
        [12, -1],
        [2, 4],
      ]),
      "#b6a37a",
    );
    poly(
      c,
      p([
        [-12, -29],
        [-2, -44],
        [9, -41],
        [16, -30],
        [6, -31],
      ]),
      "#a25f41",
    );
    line(
      c,
      p([
        [-2, -44],
        [9, -41],
        [16, -30],
      ]),
      "#ecc394",
      1.2 * s,
    );
    poly(
      c,
      p([
        [-4, 1],
        [-4, -8],
        [-1, -10],
        [2, -7],
        [2, 3],
      ]),
      "#786c4f",
    );
    rect(c, x + 5 * s, y - 20 * s, 2 * s, 4 * s, "#76694e");
    sail(c, x - 1 * s, y - 29 * s, 23 * s, phase);
  }
  function distantIsland(c, x, y, s, variant) {
    const a = (p) => p.map(([xx, yy]) => [x + xx * s, y + yy * s]);
    poly(
      c,
      a([
        [-38, 0],
        [-18, -7],
        [4, -6],
        [19, -12],
        [36, -3],
        [41, 2],
        [20, 7],
        [-6, 10],
        [-29, 5],
      ]),
      "#9cbaa2",
    );
    poly(
      c,
      a([
        [-38, 0],
        [-29, 5],
        [-6, 10],
        [20, 7],
        [41, 2],
        [26, 14],
        [14, 14],
        [0, 36],
        [-10, 26],
        [-21, 23],
      ]),
      "#95aba1",
    );
    poly(
      c,
      a([
        [-6, 10],
        [13, 8],
        [0, 36],
        [-5, 23],
      ]),
      "#809c99",
    );
    for (let i = 0; i < 4; i++)
      tree(c, x + (i * 9 - 18) * s, y - (i % 2) * s, 0.34 * s, "#799987");
    if (variant) house(c, x + 6 * s, y - 5 * s, 0.62 * s, "#b39672");
  }
  function makeScenery(c, api, r) {
    let g = c.createLinearGradient(0, 0, 0, 465);
    g.addColorStop(0, "#89b8be");
    g.addColorStop(0.4, "#d0e1cf");
    g.addColorStop(0.73, "#eddfb9");
    g.addColorStop(1, "#b8d2c4");
    c.fillStyle = g;
    c.fillRect(0, 0, 960, 540);
    if (api.art?.naturalWidth) {
      c.save();
      c.globalAlpha = 0.17;
      c.drawImage(api.art, 0, 0, 960, 450);
      c.restore();
    }
    const sun = c.createRadialGradient(647, 89, 1, 647, 89, 142);
    sun.addColorStop(0, "#fff7cbdb");
    sun.addColorStop(1, "#fae9b100");
    c.fillStyle = sun;
    c.fillRect(494, 0, 305, 235);
    ellipse(c, 647, 89, 24, 24, "#fbebc4b3");
    for (let layer = 0; layer < 3; layer++) {
      const low = 116 + layer * 49,
        points = [];
      for (let i = -1; i <= 25; i++) {
        const x = i * 42,
          y =
            low +
            Math.sin(i * 0.7 + layer) * 17 +
            Math.cos(i * 1.68 + layer) * 12 -
            r() * 10;
        points.push([x, y]);
      }
      poly(
        c,
        [...points, [1000, 430], [-50, 430]],
        ["#a7c2b6", "#a9c6b6", "#a8c6af"][layer],
      );
      for (let i = 1; i < points.length - 1; i += 3) {
        let a = points[i];
        poly(
          c,
          [
            a,
            [a[0] + 10, a[1] + 13],
            [a[0] + 4, a[1] + 10],
            [a[0] - 18, a[1] + 21],
          ],
          "#e4dfbe52",
        );
      }
    }
    for (let i = 0; i < 53; i++) {
      const x = r() * 990 - 30,
        y = 65 + r() * 324,
        w = 10 + r() * 59;
      line(
        c,
        [
          [x, y],
          [x + w * 0.35, y - 2],
          [x + w, y],
        ],
        i % 2 ? "#f6efcf66" : "#e8eddb88",
        1 + r() * 3,
      );
    }
    distantIsland(c, 103, 154, 1.0, 1);
    distantIsland(c, 275, 116, 0.65, 0);
    distantIsland(c, 915, 91, 0.62, 1);
    distantIsland(c, 759, 315, 0.83, 0);
    distantIsland(c, 69, 386, 0.8, 0);
    // Individual near-facing cliff planes meet along the island's jagged lower rim.
    const front = BASE.slice(17);
    for (let i = 0; i < front.length - 1; i++) {
      const a = front[i],
        b = front[i + 1],
        depth = 40 + 22 * Math.sin(a[0] * 0.014) + 15 * Math.cos(a[0] * 0.03);
      const aBottom = [a[0] - 11, a[1] + depth],
        bBottom = [
          b[0] - 11,
          b[1] + 40 + 22 * Math.sin(b[0] * 0.014) + 15 * Math.cos(b[0] * 0.03),
        ];
      poly(
        c,
        [a, b, bBottom, aBottom],
        ["#7f8772", "#999779", "#687f70", "#7c8b76", "#a39a77"][i % 5],
      );
      const mid = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
      poly(
        c,
        [
          a,
          mid,
          [mid[0] - 1, mid[1] + depth * 0.31],
          [mid[0] - 8, mid[1] + depth * 0.55],
          aBottom,
        ],
        "#c6af803e",
      );
      for (let j = 0; j < 3; j++) {
        const f = r(),
          xx = a[0] + (b[0] - a[0]) * f,
          yy = a[1] + (b[1] - a[1]) * f + 3;
        line(
          c,
          [
            [xx, yy],
            [xx - 2, yy + depth * 0.18],
            [xx - 6, yy + depth * (0.24 + r() * 0.24)],
          ],
          "#596f6649",
          1.2,
        );
      }
    }
    const terrain = c.createLinearGradient(210, 111, 470, 350);
    terrain.addColorStop(0, "#b3c287");
    terrain.addColorStop(0.5, "#a5b67b");
    terrain.addColorStop(1, "#779a77");
    poly(c, BASE, terrain);
    c.save();
    path(c, BASE, true);
    c.clip();
    for (let i = 0; i < 39; i++) {
      const x = r() * 960,
        y = 100 + r() * 270,
        w = 12 + r() * 78,
        h = 2 + r() * 9;
      poly(
        c,
        [
          [x - w, y + 1],
          [x - w * 0.2, y - h],
          [x + w * 0.22, y - h * 0.8],
          [x + w, y],
          [x + w * 0.28, y + h * 0.5],
        ],
        i % 2 ? "#e1d79a46" : "#648f6e3a",
      );
    }
    for (let i = 0; i < 370; i++) {
      const x = r() * 960,
        y = 100 + r() * 260;
      line(
        c,
        [
          [x, y],
          [x + 1.5, y - 2],
        ],
        i % 4 === 0 ? "#f0db9c" : "#728e6c",
        0.8,
      );
      if (i % 9 === 0) ellipse(c, x + 2, y - 2, 0.9, 0.7, "#e8c58a");
    }
    c.restore();
    line(c, front, "#d5c894", 2);
    // Road: stone shoulders, sandy ruts, painted direction arrows and boundary posts.
    line(c, ROUTE, "#7e8667", 15);
    line(c, ROUTE, "#c6b587", 12);
    line(c, ROUTE, "#e0c99c", 8);
    c.save();
    c.setLineDash([3, 14]);
    line(c, ROUTE, "#fdf0c3", 1.5);
    c.restore();
    for (let i = 2; i < ROUTE.length - 1; i += 4) {
      const [x, y] = ROUTE[i],
        p = ROUTE[i - 1],
        angle = Math.atan2(y - p[1], x - p[0]);
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      line(
        c,
        [
          [-3, -2],
          [1, 0],
          [-3, 2],
        ],
        "#a98558",
        1.4,
      );
      c.restore();
    }
    const nearRoute = (x, y) =>
      ROUTE.some((p, i) => {
        if (!i) return false;
        const a = ROUTE[i - 1],
          dx = p[0] - a[0],
          dy = p[1] - a[1];
        const u = limit(
          ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy),
          0,
          1,
        );
        return Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u) < 12;
      });
    for (const [xx, yy, count] of [
      [141, 298, 12],
      [295, 215, 8],
      [334, 298, 9],
      [443, 118, 9],
      [551, 119, 12],
      [660, 224, 15],
      [780, 158, 10],
      [833, 227, 5],
    ]) {
      const grove = [];
      for (let j = 0; j < count; j++) {
        const x = xx + (r() - 0.5) * 45,
          y = yy + (r() - 0.5) * 17;
        if (
          !nearRoute(x, y) &&
          PAD_POSITIONS.every((p) => Math.hypot(x - p[0], y - p[1]) > 22)
        )
          grove.push([x, y, 0.48 + r() * 0.52]);
      }
      grove.sort((a, b) => a[1] - b[1]);
      for (const [x, y, s] of grove)
        tree(c, x, y, s, r() > 0.5 ? "#4a7967" : "#63866a");
    }
    for (const [x, y] of [
      [257, 316],
      [281, 305],
      [785, 229],
    ]) {
      poly(
        c,
        [
          [x - 11, y],
          [x + 2, y - 7],
          [x + 18, y - 3],
          [x + 4, y + 5],
        ],
        "#b7aa73",
      );
      for (let k = 0; k < 4; k++)
        line(
          c,
          [
            [x - 7 + k * 4, y + 1 + k * 0.65],
            [x + 4 + k * 4, y - 5 + k * 0.6],
          ],
          k % 2 ? "#817f55" : "#d7bd78",
          0.9,
        );
      line(
        c,
        [
          [x - 12, y - 1],
          [x - 12, y - 5],
          [x + 1, y - 10],
          [x + 1, y - 7],
        ],
        "#887551",
        1.1,
      );
    }
    for (const [x, y, s] of [
      [234, 318, 0.77],
      [275, 314, 0.77],
      [288, 199, 0.65],
      [316, 185, 0.58],
      [833, 179, 0.81],
      [884, 184, 0.89],
      [897, 200, 0.69],
      [874, 202, 0.62],
      [811, 172, 0.72],
    ])
      house(c, x, y, s);
    for (const [x, y] of [
      [307, 325],
      [464, 317],
      [607, 301],
    ]) {
      const w = 2 + r() * 4;
      const fall = c.createLinearGradient(0, y, 0, y + 82);
      fall.addColorStop(0, "#e1ece0dd");
      fall.addColorStop(0.4, "#a6d2c8aa");
      fall.addColorStop(1, "#deefe200");
      poly(
        c,
        [
          [x, y],
          [x + w, y],
          [x + w + 1, y + 40],
          [x + w - 6, y + 85],
          [x - 6, y + 82],
          [x - 1, y + 36],
        ],
        fall,
      );
    }
    // A small lighthouse and a marker identify the spawn point unobtrusively.
    line(
      c,
      [
        [45, 277],
        [45, 252],
      ],
      "#846f4d",
      2,
    );
    poly(
      c,
      [
        [45, 252],
        [59, 256],
        [45, 261],
      ],
      "#aa664d",
    );
    const haze = c.createLinearGradient(0, 358, 0, 460);
    haze.addColorStop(0, "#e4e6d100");
    haze.addColorStop(1, "#bad7cfc2");
    c.fillStyle = haze;
    c.fillRect(0, 360, 960, 100);
  }
  function tower(c, pad, level, t) {
    const x = pad.x,
      y = pad.y;
    ellipse(c, x + 4, y + 2, 18, 5, "#47675445");
    poly(
      c,
      [
        [x - 13, y - 2],
        [x, y - 8],
        [x + 13, y - 2],
        [x, y + 4],
      ],
      "#c9c8a5",
    );
    poly(
      c,
      [
        [x - 13, y - 2],
        [x, y + 4],
        [x, y + 7],
        [x - 13, y + 1],
      ],
      "#92977a",
    );
    poly(
      c,
      [
        [x, y + 4],
        [x + 13, y - 2],
        [x + 13, y + 1],
        [x, y + 7],
      ],
      "#76836c",
    );
    if (!level) return;
    const h = 22 + level * 4;
    poly(
      c,
      [
        [x - 9, y - 1],
        [x - 6, y - h],
        [x + 1, y - h - 3],
        [x + 1, y + 3],
      ],
      "#e4d2a5",
    );
    poly(
      c,
      [
        [x + 1, y + 3],
        [x + 1, y - h - 3],
        [x + 7, y - h],
        [x + 10, y - 1],
      ],
      "#ae9f75",
    );
    for (let a = 4; a < h - 2; a += 6) {
      line(
        c,
        [
          [x - 7, y - a],
          [x + 1, y - a + 2],
          [x + 8, y - a - 1],
        ],
        "#a397735c",
        1,
      );
    }
    poly(
      c,
      [
        [x - 11, y - h],
        [x - 2, y - h - 10],
        [x + 6, y - h - 9],
        [x + 11, y - h],
        [x, y - h + 4],
      ],
      level > 1 ? "#4d7c76" : "#975f45",
    );
    line(
      c,
      [
        [x - 2, y - h - 10],
        [x + 6, y - h - 9],
        [x + 11, y - h],
      ],
      "#ebcb91",
      1.4,
    );
    sail(
      c,
      x - 1,
      y - h + 1,
      12 + level * 2,
      t * (1.3 + level * 0.18) + pad.x * 0.01,
      "#f9deb0",
    );
    if (level > 1) {
      line(
        c,
        [
          [x + 5, y - h - 9],
          [x + 5, y - h - 17],
        ],
        "#766847",
        1,
      );
      poly(
        c,
        [
          [x + 5, y - h - 17],
          [x + 14, y - h - 15],
          [x + 5, y - h - 12],
        ],
        "#c38a42",
      );
    }
  }
  function raider(c, e, t) {
    const x = e.x,
      y = e.y,
      bob = Math.sin(t * 4 + e.number) * 1.4,
      h = e.heavy ? 1.2 : 1;
    ellipse(c, x + 2, y + 1, 7 * h, 2.3 * h, "#40584b4d");
    c.save();
    c.translate(x, y - 8 + bob);
    c.scale(h * (e.dx < 0 ? -1 : 1), h);
    poly(
      c,
      [
        [-9, 1],
        [-5, -3],
        [4, -3],
        [8, 0],
        [5, 3],
        [-4, 4],
      ],
      "#684a42",
    );
    poly(
      c,
      [
        [-6, 0],
        [2, 0],
        [5, 2],
        [-3, 3],
      ],
      "#b16c4e",
    );
    line(
      c,
      [
        [-2, -3],
        [-1, -12],
      ],
      "#685952",
      1.1,
    );
    poly(
      c,
      [
        [-1, -12],
        [7, -5],
        [0, -5],
      ],
      e.heavy ? "#b24439" : "#ce7858",
    );
    poly(
      c,
      [
        [-2, -11],
        [-8, -5],
        [-3, -6],
      ],
      "#edb787",
    );
    line(
      c,
      [
        [4, -1],
        [11, -4],
      ],
      "#ba8d62",
      1,
    );
    c.restore();
    if (e.hp < e.max) {
      rect(c, x - 8, y - 26, 16, 2, "#5f514a");
      rect(c, x - 8, y - 26, (16 * e.hp) / e.max, 2, "#e3b169");
    }
  }
  function init(api) {
    const c = api.ctx,
      tune = limit(Math.trunc(Number(api.project.tuning) || 3), 1, 5);
    const difficulty = api.project.difficulty || "normal",
      factor = { calm: 0.82, normal: 1, expert: 1.21 }[difficulty] || 1;
    let rState = (Number(api.project.seed) || 17) >>> 0;
    function rand() {
      rState = (Math.imul(rState, 1664525) + 1013904223) >>> 0;
      return rState / 4294967296;
    }
    const pads = PAD_POSITIONS.map(([x, y]) => ({ x, y, level: 0, cool: 0 }));
    const segments = [];
    let routeLength = 0;
    for (let i = 1; i < ROUTE.length; i++) {
      const a = ROUTE[i - 1],
        b = ROUTE[i],
        length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segments.push({ a, b, length, start: routeLength });
      routeLength += length;
    }
    let gold = 96,
      health = { calm: 8, normal: 6, expert: 5 }[difficulty] || 6,
      wave = 0,
      active = false,
      selected = 1;
    let waiting = 0,
      timer = 0,
      enemySeq = 0,
      won = false,
      lost = false;
    let message = "先选阵地建塔，再放行第一波风帆。";
    const enemies = [],
      bolts = [],
      sparks = [];
    let cached = null,
      cachedArt = null;
    const scenerySeed = rState;
    function report() {
      api.report({
        label: won
          ? "守望成功 · 三波风帆全部结束"
          : lost
            ? "山村失守 · 重新开始可调整布防"
            : "第 " + wave + " / 3 波　村庄 " + health + "　风币 " + gold,
        won,
        lost,
      });
    }
    const cost = (level) => [42, 36, 50][level] ?? Infinity;
    function construct() {
      if (won || lost) return;
      const p = pads[selected];
      if (p.level === 3) {
        message = "这座风塔已达三级。";
        return;
      }
      if (gold < cost(p.level)) {
        message = "风币不足，击落敌帆或守住一波可获风币。";
        return;
      }
      gold -= cost(p.level);
      p.level++;
      p.cool = 0;
      sparks.push({ x: p.x, y: p.y - 15, life: 0.55, build: true });
      message = "阵地 " + (selected + 1) + " · " + p.level + " 级风塔就绪。";
      report();
    }
    function sendWave() {
      if (active || won || lost) return;
      wave++;
      active = true;
      waiting = 4 + wave * 2 + (tune - 1);
      timer = 0.12;
      message = "风帆从左侧进入，可在交战中继续建塔。";
      report();
    }
    function spawn() {
      const heavy = wave > 1 && enemySeq % 4 === 2;
      const max = Math.round(
        (20 + wave * 8 + tune * 2) * (heavy ? 1.52 : 1) * factor,
      );
      enemies.push({
        number: enemySeq++,
        d: -4,
        x: ROUTE[0][0],
        y: ROUTE[0][1],
        dx: 1,
        hp: max,
        max,
        heavy,
        sp: (35 + wave * 3 + tune) * (heavy ? 0.79 : 1),
      });
    }
    function place(e) {
      const s =
        segments.find((v) => e.d <= v.start + v.length) || segments.at(-1);
      const f = limit((e.d - s.start) / s.length, 0, 1);
      e.dx = s.b[0] - s.a[0];
      e.x = s.a[0] + (s.b[0] - s.a[0]) * f;
      e.y = s.a[1] + (s.b[1] - s.a[1]) * f;
    }
    function step(dt) {
      if (won || lost) return;
      for (const list of [bolts, sparks])
        for (let i = list.length - 1; i >= 0; i--) {
          list[i].life -= dt;
          if (list[i].life <= 0) list.splice(i, 1);
        }
      if (!active) return;
      if (waiting && (timer -= dt) <= 0) {
        spawn();
        waiting--;
        timer = 1.25 - wave * 0.1;
      }
      for (const e of enemies) {
        e.d += e.sp * dt;
        place(e);
      }
      for (const pad of pads) {
        if (!pad.level) continue;
        pad.cool = Math.max(0, pad.cool - dt);
        if (pad.cool > 0) continue;
        const range = 61 + pad.level * 18;
        let target = null;
        for (const e of enemies)
          if (
            e.hp > 0 &&
            Math.hypot(e.x - pad.x, e.y - pad.y) < range &&
            (!target || e.d > target.d)
          )
            target = e;
        if (!target) continue;
        target.hp -= 5 + pad.level * 5;
        pad.cool = 0.94 - 0.09 * pad.level;
        bolts.push({
          x: pad.x,
          y: pad.y - 25 - pad.level * 3,
          tx: target.x,
          ty: target.y - 8,
          life: 0.2,
        });
      }
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (e.hp <= 0) {
          gold += e.heavy ? 8 : 6;
          sparks.push({ x: e.x, y: e.y - 9, life: 0.34 });
          enemies.splice(i, 1);
          report();
        } else if (e.d >= routeLength) {
          health = Math.max(0, health - 1);
          enemies.splice(i, 1);
          if (!health) {
            lost = true;
            active = false;
            message = "最后一盏风灯熄灭了。";
          }
          report();
        }
      }
      if (!lost && !waiting && !enemies.length) {
        active = false;
        if (wave === 3) {
          won = true;
          message = "飞帆散尽，山村的风车仍在转动。";
        } else {
          gold += 22;
          message = "这一波守住了！获得 22 风币，可继续布防。";
        }
        report();
      }
    }
    function pointer(x, y) {
      if (won || lost) return;
      if (y >= 455 && y <= 507) {
        if (x >= 538 && x <= 710) construct();
        else if (x >= 725 && x <= 929) sendWave();
        return;
      }
      let hit = -1,
        nearest = 30;
      for (let i = 0; i < pads.length; i++) {
        const p = pads[i];
        const n = Math.min(
          Math.hypot(x - p.x, (y - p.y) * 1.1),
          Math.hypot(x - p.x, y - p.y + (p.level ? 20 : 0)),
        );
        if (n < nearest) {
          nearest = n;
          hit = i;
        }
      }
      if (hit !== -1) {
        if (selected === hit) construct();
        else {
          selected = hit;
          message = "已选择阵地 " + (hit + 1) + "。";
        }
      }
    }
    function key(code, down = true) {
      if (!down || won || lost) return;
      if (/^Digit[1-5]$/.test(code)) {
        selected = Number(code.slice(-1)) - 1;
        message = "已选择阵地 " + (selected + 1) + "。";
      } else if (code === "KeyB" || code === "Enter") construct();
      else if (code === "Space") sendWave();
    }
    function draw(t) {
      if (!cached || cachedArt !== api.art) {
        cachedArt = api.art;
        rState = scenerySeed;
        const surface =
          typeof document !== "undefined"
            ? document.createElement("canvas")
            : typeof OffscreenCanvas !== "undefined"
              ? new OffscreenCanvas(960, 540)
              : null;
        if (surface) {
          surface.width = 960;
          surface.height = 540;
          makeScenery(surface.getContext("2d"), api, rand);
          cached = surface;
        }
      }
      c.save();
      if (cached) c.drawImage(cached, 0, 0);
      else makeScenery(c, api, rand);
      for (let i = 0; i < 5; i++) {
        const xx = ((t * (4 + i * 0.55) + i * 179) % 1100) - 50,
          yy = 86 + i * 37 + Math.sin(i + t * 0.15) * 2;
        line(
          c,
          [
            [xx, yy],
            [xx + 13, yy - 2],
            [xx + 21, yy - 1],
          ],
          "#fbf0d372",
          1.2,
        );
      }
      mill(c, 301, 194, 1.1, t * 0.68);
      mill(c, 858, 184, 1.08, t * 0.73);
      const selectedPad = pads[selected];
      if (!won && !lost) {
        c.save();
        c.setLineDash([3, 7]);
        ellipse(c, selectedPad.x, selectedPad.y, 18, 7, "#e8cc873b");
        c.strokeStyle = "#fff1b2";
        c.lineWidth = 1.1;
        c.stroke();
        c.setLineDash([3, 9]);
        c.beginPath();
        c.arc(
          selectedPad.x,
          selectedPad.y,
          selectedPad.level ? 61 + selectedPad.level * 18 : 79,
          0,
          TAU,
        );
        c.strokeStyle = "#fff3c452";
        c.stroke();
        c.restore();
      }
      const objects = [
        ...pads.map((p, i) => ({
          y: p.y,
          draw() {
            tower(c, p, p.level, t);
            const yy = p.y + 11;
            ellipse(
              c,
              p.x,
              yy,
              8.5,
              7.2,
              i === selected ? "#334d44" : "#ebdfbe",
            );
            label(
              c,
              String(i + 1),
              p.x,
              yy + 0.2,
              10,
              i === selected ? "#fce6af" : "#52634d",
              700,
              "center",
            );
          },
        })),
        ...enemies.map((e) => ({ y: e.y, draw: () => raider(c, e, t) })),
      ];
      objects.sort((a, b) => a.y - b.y);
      for (const o of objects) o.draw();
      for (const b of bolts) {
        c.globalAlpha = Math.min(1, b.life * 7);
        line(
          c,
          [
            [b.x, b.y],
            [b.x + (b.tx - b.x) * 0.55, b.y + (b.ty - b.y) * 0.4 - 4],
            [b.tx, b.ty],
          ],
          "#fcf0b3",
          2.3,
        );
        ellipse(c, b.tx, b.ty, 3, 2, "#fffbe0");
      }
      c.globalAlpha = 1;
      for (const a of sparks) {
        const k = 1 - a.life / (a.build ? 0.55 : 0.34);
        c.globalAlpha = 1 - k;
        for (let i = 0; i < 6; i++) {
          const angle = (i * TAU) / 6;
          line(
            c,
            [
              [
                a.x + Math.cos(angle) * (k * 10 + 2),
                a.y + Math.sin(angle) * (k * 10 + 2),
              ],
              [
                a.x + Math.cos(angle) * (k * 14 + 3),
                a.y + Math.sin(angle) * (k * 14 + 3),
              ],
            ],
            a.build ? "#f9edb9" : "#ffdca0",
            1.8,
          );
        }
      }
      c.globalAlpha = 1;
      panel(c, 19, 14, 923, 43, 11, "#253e38ee", "#c0c3a180");
      label(c, "风栖守望", 37, 36, 20, "#fae8bb", 700);
      line(
        c,
        [
          [153, 26],
          [153, 46],
        ],
        "#a6b39777",
      );
      label(c, "浮岛防线", 169, 36, 14, "#c7d6c2");
      label(c, "村庄耐久  " + health, 584, 36, 15, "#e3ead3", 600);
      label(c, "风币  " + gold, 712, 36, 15, "#f3d18a", 700);
      label(c, "波次  " + wave + " / 3", 831, 36, 15, "#e3ead3", 600);
      panel(c, 19, 440, 923, 82, 13, "#233d37f4", "#d9cfaa90");
      label(c, message, 37, 463, 15, "#ebddbd", 600);
      const level = selectedPad.level;
      label(
        c,
        "阵地 " +
          (selected + 1) +
          "  ·  " +
          (level ? level + " 级风塔" : "空地") +
          "      1–5 选位  /  B 建造  /  空格放行",
        37,
        493,
        13,
        "#bfd0bf",
      );
      const possible = level < 3 && gold >= cost(level) && !won && !lost;
      panel(c, 538, 456, 172, 49, 8, possible ? "#e8c785" : "#50625a");
      label(
        c,
        level === 3
          ? "已达最高等级"
          : (level ? "升级" : "建风塔") + "  ·  " + cost(level) + " 风币",
        624,
        481,
        15,
        possible ? "#33453a" : "#d1d8c8",
        600,
        "center",
      );
      panel(
        c,
        725,
        456,
        201,
        49,
        8,
        active ? "#617b70" : won || lost ? "#56685f" : "#abc6ad",
      );
      label(
        c,
        won
          ? "守望成功"
          : lost
            ? "山村失守"
            : active
              ? "交战中 · " + (waiting + enemies.length) + " 艘"
              : "放行第 " + (wave + 1) + " 波",
        825,
        481,
        16,
        active ? "#f1efdc" : "#2a4439",
        700,
        "center",
      );
      if (won || lost) {
        panel(c, 286, 174, 388, 91, 12, "#243e38ee", "#ece0b78a");
        label(
          c,
          won ? "守望成功" : "山村失守",
          480,
          202,
          24,
          "#f7e7b9",
          700,
          "center",
        );
        label(
          c,
          won
            ? "三波航线已清空，山村风灯仍亮。"
            : "请重新开始，尝试在回折处布塔。",
          480,
          239,
          15,
          "#d1ddc8",
          500,
          "center",
        );
      }
      c.restore();
    }
    report();
    return {
      draw,
      step,
      pointer,
      key,
      dispose() {
        cached = null;
      },
    };
  }
  window.KKAI.register("tower", { init });
})();
/* Ink Crossing. A turn-based escort on an original brush-painted mountain map. */
(() => {
  "use strict";
  const TAU = Math.PI * 2,
    cols = 7,
    rows = 5;
  const obstacles = [
    [0, 0],
    [2, 2],
    [3, 1],
    [5, 2],
    [3, 4],
  ];
  const stampPositions = [
      [1, 1],
      [4, 3],
    ],
    start = [0, 3],
    gate = [6, 1];
  const routes = [
    [
      [2, 1],
      [2, 0],
      [3, 0],
      [2, 0],
    ],
    [
      [4, 2],
      [4, 1],
      [5, 1],
      [4, 1],
    ],
    [
      [3, 3],
      [4, 3],
      [4, 4],
      [4, 3],
    ],
  ];
  const eq = (a, b) => a[0] === b[0] && a[1] === b[1];
  const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  const world = ([i, j]) => [101 + i * 91 + (4 - j) * 4, 129 + j * 59];
  function path(c, p, closed = false) {
    c.beginPath();
    c.moveTo(...p[0]);
    for (let i = 1; i < p.length; i++) c.lineTo(...p[i]);
    if (closed) c.closePath();
  }
  function line(c, p, ink, w = 1) {
    path(c, p);
    c.strokeStyle = ink;
    c.lineWidth = w;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.stroke();
  }
  function poly(c, p, fill) {
    path(c, p, true);
    c.fillStyle = fill;
    c.fill();
  }
  function oval(c, x, y, rx, ry, fill) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fillStyle = fill;
    c.fill();
  }
  function panel(c, x, y, w, h, r, fill, border) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = 1;
      c.stroke();
    }
  }
  function text(
    c,
    s,
    x,
    y,
    size,
    color,
    weight = 500,
    align = "left",
    book = false,
  ) {
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.font =
      weight +
      " " +
      size +
      "px " +
      (book
        ? '"Noto Serif CJK SC","Songti SC",SimSun,serif'
        : '"Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif');
    c.fillText(s, x, y);
  }
  function crag(c, x, y, s, color, rand) {
    const summit = [x + s * 0.06, y - s],
      left = [x - s * 0.54, y],
      right = [x + s * 0.64, y + s * 0.02];
    const ridge = [
      left,
      [x - s * 0.38, y - s * 0.16],
      [x - s * 0.33, y - s * 0.42],
      [x - s * 0.22, y - s * 0.49],
      [x - s * 0.16, y - s * 0.76],
      [x - s * 0.08, y - s * 0.81],
      summit,
      [x + s * 0.16, y - s * 0.92],
      [x + s * 0.22, y - s * 0.67],
      [x + s * 0.32, y - s * 0.55],
      [x + s * 0.36, y - s * 0.34],
      [x + s * 0.53, y - s * 0.2],
      right,
    ];
    const g = c.createLinearGradient(x, y - s, x, y);
    g.addColorStop(0, color);
    g.addColorStop(0.66, color);
    g.addColorStop(1, "#cccbc023");
    poly(c, ridge, g);
    c.save();
    path(c, ridge, true);
    c.clip();
    for (let i = 0; i < 12; i++) {
      const xx = summit[0] + (rand() - 0.42) * s * 0.5,
        h = rand() * 0.32 * s;
      line(
        c,
        [
          [xx, y - s + h],
          [xx - s * 0.05, y - s + h + s * 0.19],
          [xx - s * 0.04, y - s + h + s * 0.24],
          [xx - s * 0.16, y - s + h + s * 0.49],
          [xx - s * 0.15, y - s + h + s * 0.6],
        ],
        i % 3 ? "#535f5d2e" : "#ede9d94f",
        0.6 + rand() * 2,
      );
    }
    c.restore();
    line(c, ridge.slice(1, 8), "#59686355", Math.max(0.65, s * 0.009));
  }
  function pine(c, x, y, s) {
    const trunk = "#4c5348";
    line(
      c,
      [
        [x, y],
        [x - 1 * s, y - 8 * s],
        [x + 2 * s, y - 16 * s],
        [x + s, y - 24 * s],
      ],
      trunk,
      1.7 * s,
    );
    for (let k = 0; k < 3; k++) {
      const yy = y - (7 + k * 6) * s,
        dir = k % 2 ? -1 : 1;
      line(
        c,
        [
          [x, yy + 3 * s],
          [x + dir * 7 * s, yy],
          [x + dir * 10 * s, yy - 3 * s],
        ],
        trunk,
        s,
      );
      oval(
        c,
        x + dir * 7 * s,
        yy - 2 * s,
        (8 - k) * s,
        (2.7 - k * 0.3) * s,
        "#536157",
      );
      oval(c, x + dir * 10 * s, yy - 3 * s, 2.4 * s, 1.1 * s, "#798175");
    }
    oval(c, x + s, y - 23 * s, 4.5 * s, 1.8 * s, "#4f6158");
  }
  function seal(c, x, y, title, color, r = 13, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    panel(c, -r, -r, r * 2, r * 2, 2, color);
    c.strokeStyle = "#efe0bdc9";
    c.lineWidth = 0.8;
    c.strokeRect(-r + 2.2, -r + 2.2, r * 2 - 4.4, r * 2 - 4.4);
    text(c, title, 0, 0.7, r * 1.27, "#fbecd0", 700, "center", true);
    c.fillStyle = "#ead7af99";
    c.fillRect(r - 3, 1, 3, 1);
    c.fillRect(-r + 1, -r + 1, 3, 1);
    c.restore();
  }
  function pavilion(c, x, y, s) {
    const a = (p) => p.map(([xx, yy]) => [x + xx * s, y + yy * s]);
    oval(c, x + 2 * s, y + 2 * s, 19 * s, 5 * s, "#66695636");
    poly(
      c,
      a([
        [-17, 1],
        [-3, -4],
        [18, 0],
        [3, 6],
      ]),
      "#8a8975",
    );
    for (const xx of [-10, 10])
      line(
        c,
        a([
          [xx, -2],
          [xx, -17],
        ]),
        "#695a4c",
        2 * s,
      );
    poly(
      c,
      a([
        [-20, -15],
        [-10, -18],
        [-2, -24],
        [0, -27],
        [5, -22],
        [12, -18],
        [20, -16],
        [15, -14],
        [0, -16],
        [-13, -13],
      ]),
      "#414f4b",
    );
    line(
      c,
      a([
        [-19, -16],
        [-9, -19],
        [0, -26],
        [5, -22],
        [14, -17],
        [20, -16],
      ]),
      "#849185",
      1.2 * s,
    );
    line(
      c,
      a([
        [-12, -6],
        [10, -7],
      ]),
      "#726657",
      1.2 * s,
    );
  }
  function scenery(c, api, rand) {
    const back = c.createLinearGradient(0, 0, 920, 540);
    back.addColorStop(0, "#d4d3ba");
    back.addColorStop(0.48, "#ebe4cd");
    back.addColorStop(1, "#c5cbbb");
    c.fillStyle = back;
    c.fillRect(0, 0, 960, 540);
    if (api.art?.naturalWidth) {
      c.save();
      c.globalAlpha = 0.15;
      c.drawImage(api.art, 0, 0, 960, 540);
      c.restore();
    }
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < 14; i++) {
        const x = i * 83 - 42 + rand() * 31,
          y = 127 + layer * 39 + rand() * 22,
          s = 54 + rand() * 99;
        crag(c, x, y, s, layer ? "#94a39a9c" : "#aeb5a58a", rand);
      }
    }
    const fog = c.createLinearGradient(0, 98, 0, 231);
    fog.addColorStop(0, "#e8e6cf00");
    fog.addColorStop(0.56, "#ece8d1c4");
    fog.addColorStop(1, "#e3e2c500");
    c.fillStyle = fog;
    c.fillRect(0, 88, 960, 150);
    // Distant paper sun and a flock painted with two ink strokes apiece.
    oval(c, 644, 71, 18, 18, "#b5583d69");
    for (let i = 0; i < 7; i++) {
      const x = 414 + i * 13,
        y = 78 + (i % 3) * 4;
      line(
        c,
        [
          [x - 4, y - 1],
          [x, y + 1],
          [x + 3, y - 2],
        ],
        "#5d69616b",
        0.8,
      );
    }
    const water = [
      [16, 329],
      [57, 340],
      [78, 334],
      [130, 344],
      [176, 322],
      [217, 327],
      [258, 309],
      [301, 279],
      [348, 285],
      [389, 262],
      [436, 260],
      [483, 239],
      [542, 238],
      [592, 218],
      [642, 219],
      [687, 208],
      [729, 212],
      [794, 171],
      [869, 166],
      [964, 146],
    ];
    line(c, water, "#8daca053", 22);
    line(c, water, "#b8c6b353", 14);
    line(c, water, "#f1ebce75", 4);
    for (let i = 0; i < 400; i++) {
      const x = rand() * 960,
        y = rand() * 540,
        n = 1 + rand() * 6;
      line(
        c,
        [
          [x, y],
          [x + n, y + (rand() - 0.5) * 2],
        ],
        i % 3 ? "#725d3c12" : "#fff6d829",
        0.4 + rand(),
      );
    }
    for (const [x, y, s] of [
      [17, 325, 100],
      [55, 324, 79],
      [704, 404, 87],
      [693, 392, 57],
      [914, 424, 141],
      [944, 427, 105],
      [10, 463, 93],
      [37, 459, 63],
    ])
      crag(c, x, y, s, "#778679bd", rand);
    for (const [x, y, s] of [
      [26, 333, 0.92],
      [58, 344, 0.67],
      [670, 398, 0.64],
      [696, 426, 0.9],
      [924, 418, 1.1],
      [907, 425, 0.63],
      [38, 458, 0.85],
    ])
      pine(c, x, y, s);
    // Old map tracks deliberately break around the five rock obstacles.
    const blocked = (p) => obstacles.some((a) => eq(a, p));
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const p = [i, j],
          a = world(p);
        if (blocked(p)) continue;
        for (const q of [
          [i + 1, j],
          [i, j + 1],
        ]) {
          if (q[0] >= cols || q[1] >= rows || blocked(q)) continue;
          const b = world(q),
            m = [
              (a[0] + b[0]) / 2 + Math.sin(i * 3 + j) * 4,
              (a[1] + b[1]) / 2 + Math.cos(i + j * 2) * 3,
            ];
          line(c, [a, m, b], "#968b6f65", 3.6);
          line(c, [a, m, b], "#e7dfbfad", 1.45);
        }
      }
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const [x, y] = world([i, j]);
        if (blocked([i, j])) {
          crag(c, x, y + 7, 31 + (i % 2) * 9, "#7f8b7a", rand);
          pine(c, x + 9, y + 3, 0.32);
          continue;
        }
        const v = rand() * 3;
        poly(
          c,
          [
            [x - 19, y + 1],
            [x - 11, y - 6],
            [x + 5, y - 8],
            [x + 17, y - 4],
            [x + 21, y + 1],
            [x + 12, y + 6],
            [x - 5, y + 8],
            [x - 16, y + 5],
          ],
          "#bbb79c",
        );
        poly(
          c,
          [
            [x - 18, y],
            [x - 9, y - 6],
            [x + 5, y - 7],
            [x + 16, y - 4],
            [x + 18, y],
            [x + 10, y + 5],
            [x - 7, y + 5],
          ],
          "#e3ddbd",
        );
        line(
          c,
          [
            [x - 9, y + 2],
            [x - 3, y - 1],
            [x + v, y],
          ],
          "#a89e7d74",
          0.7,
        );
      }
    const [x, y] = world(gate);
    pavilion(c, x, y, 0.97);
    text(c, "渡口", x, y + 24, 12, "#67594b", 600, "center", true);
    const [sx, sy] = world(start);
    text(c, "起驿", sx, sy + 23, 12, "#606854", 600, "center", true);
  }
  function init(api) {
    const c = api.ctx,
      p = api.project,
      tune = Math.max(1, Math.min(5, Math.trunc(Number(p.tuning) || 3)));
    const difficulty = p.difficulty || "normal",
      cap = { calm: 25, normal: 20, expert: 17 }[difficulty] || 20;
    const maxLife = { calm: 3, normal: 2, expert: 1 }[difficulty] || 2;
    let seed = (Number(p.seed) || 17) >>> 0;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const guards = routes
      .slice(0, tune >= 4 || difficulty === "expert" ? 3 : 2)
      .map((r, i) => ({
        route: r,
        index: (Math.abs(Math.trunc(Number(p.seed) || 0)) + i * 2) % r.length,
        period: tune === 1 ? 3 : tune === 2 || (i === 2 && tune === 4) ? 2 : 1,
      }));
    let pos = [...start],
      turn = 0,
      life = maxLife,
      charges = difficulty === "calm" ? 3 : 2,
      armed = false,
      won = false,
      lost = false;
    let seals = [false, false],
      note = "先取两枚驿印，再将文书送达渡口。",
      cached = null,
      last = null,
      motion = 1;
    let flashes = [],
      cachedArt = null;
    const scenerySeed = seed;
    const total = () => Number(seals[0]) + Number(seals[1]);
    function report() {
      api.report({
        label: won
          ? "护送成功 · 双印抵达"
          : lost
            ? "护送中断 · 可重新开始"
            : "回合 " +
              turn +
              " / " +
              cap +
              "　驿印 " +
              total() +
              " / 2　体力 " +
              life,
        won,
        lost,
      });
    }
    const blocked = (a) => obstacles.some((v) => eq(a, v));
    const at = (g) => g.route[g.index];
    const forecast = (g) =>
      g.route[(g.index + Number((turn + 1) % g.period === 0)) % g.route.length];
    function arm() {
      if (won || lost) return;
      if (!charges) {
        note = "护符已用尽，留意巡卒的下一步。";
        return;
      }
      armed = !armed;
      note = armed ? "护符已备。下一回合相遇时抵消一次拦截。" : "已收回护符。";
    }
    function resolve(dest) {
      if (won || lost) return;
      if (
        dest[0] < 0 ||
        dest[0] >= cols ||
        dest[1] < 0 ||
        dest[1] >= rows ||
        dist(pos, dest) > 1 ||
        blocked(dest)
      ) {
        note = "沿驿路走向相邻石台，山岩无法通行。";
        return;
      }
      if (!eq(dest, pos) && guards.some((g) => eq(at(g), dest))) {
        note = "巡卒占据了这座石台，等它离开或绕行。";
        return;
      }
      last = pos;
      pos = [...dest];
      motion = 0;
      for (const g of guards)
        if ((turn + 1) % g.period === 0)
          g.index = (g.index + 1) % g.route.length;
      turn++;
      const hit = guards.some((g) => eq(at(g), pos));
      if (hit) {
        flashes.push({ p: [...pos], life: 0.45 });
        if (armed) {
          charges--;
          note = "护符在巡卒的围截中护住了文书。";
        } else {
          life--;
          if (life > 0) {
            pos = [...start];
            last = null;
            note = "遭遇巡卒，退回起驿；已取驿印仍在。";
          } else {
            lost = true;
            note = "文书被截，护送中断。";
          }
        }
      } else note = "朱色虚线标记巡卒下一回合会到的石台。";
      armed = false;
      if (!lost)
        for (let i = 0; i < stampPositions.length; i++)
          if (!seals[i] && eq(pos, stampPositions[i])) {
            seals[i] = true;
            note = "取得" + (i === 0 ? "云纹" : "水纹") + "驿印。";
          }
      if (!lost && eq(pos, gate)) {
        if (total() === 2) {
          won = true;
          note = "两枚驿印齐备，文书已交给渡口。";
        } else note = "渡口须核验两枚驿印后放行。";
      }
      if (!won && !lost && turn >= cap) {
        lost = true;
        note = "船期已过，未能按时送达。";
      }
      report();
    }
    function pointer(x, y) {
      if (won || lost) return;
      if (y >= 454 && y <= 506) {
        if (x >= 583 && x < 749) arm();
        else if (x >= 759 && x <= 928) resolve(pos);
        return;
      }
      let found = null,
        min = 33;
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const [xx, yy] = world([i, j]),
            d = Math.hypot(x - xx, (y - yy) * 1.22);
          if (d < min) {
            min = d;
            found = [i, j];
          }
        }
      if (found) resolve(found);
    }
    function key(code, down = true) {
      if (!down || won || lost) return;
      const deltas = {
        KeyA: [-1, 0],
        ArrowLeft: [-1, 0],
        KeyD: [1, 0],
        ArrowRight: [1, 0],
        KeyW: [0, -1],
        ArrowUp: [0, -1],
        KeyS: [0, 1],
        ArrowDown: [0, 1],
      };
      if (deltas[code]) {
        const d = deltas[code];
        resolve([pos[0] + d[0], pos[1] + d[1]]);
      } else if (code === "Space") resolve(pos);
      else if (code === "KeyQ") arm();
    }
    function step(dt) {
      motion = Math.min(1, motion + dt * 7.5);
      flashes = flashes.filter((f) => (f.life -= dt) > 0);
    }
    function draw(t) {
      if (!cached || cachedArt !== api.art) {
        cachedArt = api.art;
        seed = scenerySeed;
        const surface =
          typeof document !== "undefined"
            ? document.createElement("canvas")
            : typeof OffscreenCanvas !== "undefined"
              ? new OffscreenCanvas(960, 540)
              : null;
        if (surface) {
          surface.width = 960;
          surface.height = 540;
          scenery(surface.getContext("2d"), api, rand);
          cached = surface;
        }
      }
      c.save();
      if (cached) c.drawImage(cached, 0, 0);
      else scenery(c, api, rand);
      // Next destinations and reachable stepping stones occupy distinct visual layers.
      if (!won && !lost)
        for (const d of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ]) {
          const q = [pos[0] + d[0], pos[1] + d[1]];
          if (
            q[0] < 0 ||
            q[1] < 0 ||
            q[0] >= cols ||
            q[1] >= rows ||
            blocked(q) ||
            guards.some((g) => eq(at(g), q))
          )
            continue;
          const [x, y] = world(q);
          c.beginPath();
          c.ellipse(x, y, 23, 10, 0, 0, TAU);
          c.fillStyle = "#789a813d";
          c.fill();
          c.lineWidth = 1.8;
          c.strokeStyle = "#527962";
          c.stroke();
        }
      for (const g of guards) {
        const [gx, gy] = world(at(g)),
          q = forecast(g),
          [x, y] = world(q);
        c.save();
        c.setLineDash([4, 5]);
        if (!eq(at(g), q))
          line(
            c,
            [
              [gx, gy - 5],
              [(gx + x) / 2, (gy + y) / 2 - 7],
              [x, y - 4],
            ],
            "#9e4f41ac",
            1.3,
          );
        c.beginPath();
        c.ellipse(x, y, 24, 10, 0, 0, TAU);
        c.strokeStyle = "#ad5649b0";
        c.lineWidth = 1.25;
        c.stroke();
        c.restore();
      }
      for (let i = 0; i < 2; i++)
        if (!seals[i]) {
          const [x, y] = world(stampPositions[i]);
          oval(c, x, y + 1, 14, 4, "#8b673c39");
          seal(
            c,
            x,
            y - 8 + Math.sin(t * 1.6 + i),
            i === 0 ? "云" : "水",
            "#ac7940",
            10,
            -0.09 + i * 0.18,
          );
        }
      for (const g of guards) {
        const [x, y] = world(at(g));
        oval(c, x + 1, y + 2, 14, 5, "#5c4e453b");
        seal(c, x, y - 9, "巡", "#a34f40", 13, -0.05);
      }
      const home = world(pos),
        from = last ? world(last) : home,
        k = 1 - (1 - motion) ** 2;
      const x = from[0] + (home[0] - from[0]) * k,
        y = from[1] + (home[1] - from[1]) * k;
      oval(c, x, y + 3, 17, 5, "#3f514747");
      if (armed) {
        c.beginPath();
        c.arc(x, y - 10, 20 + Math.sin(t * 4), 0, TAU);
        c.strokeStyle = "#ba9651";
        c.lineWidth = 2;
        c.stroke();
      }
      seal(c, x, y - 10, "驿", "#315f52", 15, 0.04);
      for (const f of flashes) {
        const [xx, yy] = world(f.p);
        c.beginPath();
        c.arc(xx, yy - 8, 13 + (0.45 - f.life) * 22, 0, TAU);
        c.strokeStyle = "#b2594090";
        c.lineWidth = 1.6;
        c.stroke();
      }
      panel(c, 19, 14, 922, 43, 5, "#303f39ef", "#cccbb18c");
      text(c, "墨渡山河", 37, 36, 21, "#eee7ca", 700, "left", true);
      line(
        c,
        [
          [157, 25],
          [157, 46],
        ],
        "#8a97828c",
      );
      text(c, "山驿护送", 172, 36, 14, "#c2cbb7");
      text(c, "体力  " + life + " / " + maxLife, 568, 36, 15, "#e4e6ca", 600);
      text(c, "回合  " + turn + " / " + cap, 708, 36, 15, "#e4e6ca", 600);
      text(c, "驿印  " + total() + " / 2", 842, 36, 15, "#e9c898", 600);
      panel(c, 740, 106, 188, 270, 4, "#eee6cded", "#a29778");
      line(
        c,
        [
          [752, 118],
          [916, 118],
        ],
        "#a34c3a",
        2,
      );
      text(c, "驿路图记", 754, 143, 21, "#4b5043", 700, "left", true);
      text(c, "集齐双印，抵达渡口", 754, 173, 14, "#666a57");
      seal(c, 774, 211, "云", seals[0] ? "#a75741" : "#ae9d7a", 13, -0.04);
      text(c, seals[0] ? "云纹已取" : "云纹驿印", 800, 210, 14, "#575e50");
      seal(c, 774, 249, "水", seals[1] ? "#a75741" : "#ae9d7a", 13, 0.04);
      text(c, seals[1] ? "水纹已取" : "水纹驿印", 800, 248, 14, "#575e50");
      line(
        c,
        [
          [755, 273],
          [911, 273],
        ],
        "#b6af92",
      );
      text(c, "青圈  可走一步", 754, 296, 14, "#486e5b", 600);
      text(c, "朱线  巡卒下一步", 754, 322, 14, "#935749", 600);
      text(c, "岩峰  道路阻断", 754, 349, 14, "#6a6e5b");
      panel(c, 19, 439, 923, 83, 6, "#35443cef", "#c9c9aa");
      text(c, note, 38, 463, 15, "#efe8ca", 600);
      text(
        c,
        "点击青圈或用方向键走一格；静候会推进巡卒回合。",
        38,
        492,
        13,
        "#c1ccb7",
      );
      panel(
        c,
        583,
        455,
        167,
        50,
        5,
        armed ? "#c99e62" : charges ? "#dbcc9f" : "#6d7769",
      );
      text(
        c,
        armed ? "收回护符 [Q]" : "护符 ×" + charges + " [Q]",
        666,
        480,
        15,
        "#35483c",
        600,
        "center",
      );
      panel(c, 759, 455, 168, 50, 5, "#a8bea4");
      text(c, "静候一回合 [空格]", 843, 480, 15, "#35483c", 600, "center");
      if (won || lost) {
        panel(c, 226, 175, 388, 91, 5, "#34473ff0", "#d5cba5");
        text(
          c,
          won ? "文书已渡" : "护送中断",
          420,
          202,
          25,
          "#efe4c2",
          700,
          "center",
          true,
        );
        text(c, note, 420, 239, 14, "#d5ddc5", 500, "center");
      }
      c.restore();
    }
    report();
    return {
      draw,
      step,
      pointer,
      key,
      dispose() {
        cached = null;
      },
    };
  }
  window.KKAI.register("tactics", { init });
})();
