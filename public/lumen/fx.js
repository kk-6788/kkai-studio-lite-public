/* Lumen Studio · deterministic Canvas 2D effects. All distances are in logical pixels. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const value = (n, fallback) => typeof n === 'number' && Number.isFinite(n) ? n : fallback;
  const phase = n => n - Math.floor(n);

  function noise(seed, index) {
    let h = Math.imul(index + 1, 0x45d9f3b) ^ (seed | 0);
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function glow(c, x, y, r, color, level) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + color + ',' + level + ')');
    g.addColorStop(.4, 'rgba(' + color + ',' + level * .42 + ')');
    g.addColorStop(1, 'rgba(' + color + ',0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function ellipse(c, x, y, rx, ry, tilt, color, width, start = 0, end = TAU) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, tilt, start, end);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function line(c, x1, y1, x2, y2, color, width) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function star(c, x, y, radius, color) {
    c.beginPath();
    c.moveTo(x, y - radius);
    c.lineTo(x + radius * .19, y - radius * .2);
    c.lineTo(x + radius * .72, y);
    c.lineTo(x + radius * .19, y + radius * .2);
    c.lineTo(x, y + radius);
    c.lineTo(x - radius * .19, y + radius * .2);
    c.lineTo(x - radius * .72, y);
    c.lineTo(x - radius * .19, y - radius * .2);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }

  function rift(c, t, p, seed) {
    c.rotate(-.19);
    glow(c, 0, 0, 50, '114,53,250', .25 + p * .26);
    glow(c, 1, 0, 22, '230,107,255', .24);
    for (let i = 0; i < 3; i++) {
      const a = t * (.69 + i * .11) + i * 1.87;
      ellipse(c, 0, 0, 21 + i * 3.6, 39 - i * 1.1, i * .19 - .18,
        ['#c5adff', '#9752f0', '#f2beff'][i], .65 + p * .43, a, a + 4.22);
    }
    // Two uneven, animated banks frame the cut and leave a dark slit in its centre.
    for (const dir of [-1, 1]) {
      c.beginPath();
      for (let j = 0; j <= 16; j++) {
        const u = j / 16;
        const x = dir * Math.sin(Math.PI * u) * (3 + noise(seed, j + 31) * 7)
          + Math.sin(u * 11 + t * 2) * 1.7 + (u - .5) * -8;
        const y = (u - .5) * 69;
        if (!j) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.strokeStyle = '#8f49ed'; c.lineWidth = 3.2; c.stroke();
      c.strokeStyle = '#f4caff'; c.lineWidth = .95; c.stroke();
    }
    for (let i = 0; i < 10 + 11 * p; i++) {
      const u = phase(t * (.13 + noise(seed, i) * .12) + noise(seed, i + 54));
      const a = noise(seed, i + 12) * TAU + u * 1.7;
      const r = 21 + u * 25;
      const x = Math.cos(a) * r, y = Math.sin(a) * r * .98;
      const bright = Math.sin(u * Math.PI);
      star(c, x, y, (i % 4 === 0 ? 2.8 : 1.35) * bright, '#d9bdff');
    }
  }

  function embers(c, t, p, seed) {
    glow(c, 0, 19, 37, '249,83,28', .27 + .19 * p);
    const count = Math.round(14 + p * 23);
    for (let i = 0; i < count; i++) {
      const n = noise(seed, i);
      const u = phase(t * (.21 + n * .28) + noise(seed, i + 51));
      const s = Math.sin(Math.PI * u);
      const x = (noise(seed, i + 37) - .5) * (18 + u * 43)
        + Math.sin(t * 1.4 + u * 8 + n * TAU) * (2 + 5 * u);
      const y = 30 - u * (50 + 28 * n);
      const len = (1.6 + n * 4.6) * s;
      line(c, x - 1.1, y + len, x, y, 'rgba(255,122,42,' + (.14 + .76 * s) + ')', 1 + n * 1.2);
      if (i % 5 === 0) star(c, x, y, 2.4 * s, '#fff8ac');
      else {
        c.fillStyle = '#ffd481';
        c.fillRect(x - .5, y, .9 + n * s, .9 + n * s);
      }
    }
    for (let i = 0; i < 5; i++) {
      const f = Math.sin(t * 3.3 + i * 2.5);
      const x = (i - 2) * 4.9;
      const y = 2 + Math.abs(i - 2) * 5 + f * 4;
      c.beginPath();
      c.moveTo(x - 6.5, 28);
      c.quadraticCurveTo(x - 4, 16, x + 2 * f, y);
      c.quadraticCurveTo(x + 2.4, 14 + i, x + 6, 23);
      c.quadraticCurveTo(x + 7, 31, x - 6.5, 28);
      c.fillStyle = i % 2 ? '#ff812e' : '#ffb748'; c.fill();
    }
    glow(c, -1, 24, 15, '255,211,91', .82);
  }

  function aurora(c, t, p, seed) {
    glow(c, -5, -2, 49, '40,197,161', .19 + p * .16);
    const wave = (x, j) => Math.sin(x * .088 + t * .65 + j * .22) * 8
      + Math.sin(x * .044 - t * .43) * 9 + x * .09 - j * 2;
    for (let j = 0; j < 4; j++) {
      const rgb = ['92,255,182', '85,236,226', '89,172,244', '170,132,255'][j];
      const g = c.createLinearGradient(0, -35, 0, 18);
      g.addColorStop(0, 'rgba(' + rgb + ',0)');
      g.addColorStop(.68, 'rgba(' + rgb + ',.075)');
      g.addColorStop(1, 'rgba(' + rgb + ',.26)');
      c.beginPath();
      for (let x = -42; x <= 42; x += 2) {
        const y = wave(x, j);
        if (x === -42) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      for (let x = 42; x >= -42; x -= 2) {
        const k = Math.sin((x + 42) * Math.PI / 84);
        c.lineTo(x + k * 4, wave(x, j) - (12 + 11 * Math.sin(x * .066 + j)) * k);
      }
      c.closePath(); c.fillStyle = g; c.fill();
      for (let x = -40; x < 40; x += 2) {
        const a = Math.sin((x + 40) * Math.PI / 80);
        const y = wave(x, j);
        line(c, x, y, x + 2, wave(x + 2, j), 'rgba(' + rgb + ',' + a * .72 + ')', 1);
      }
    }
    for (let i = 0; i < 8 + p * 8; i++) {
      const x = (noise(seed, i + 2) - .5) * 77;
      const y = wave(x, 1) - 20 * noise(seed, i + 66) - 2;
      const pulse = .6 + .4 * Math.cos(t * 2 + i);
      star(c, x, y, pulse * 1.7, '#a9ffe0');
    }
  }

  function nova(c, t, p, seed) {
    const u = phase(t * .58);
    glow(c, 0, 0, 46 - u * 10, '255,162,47', .35 + .3 * (1 - u));
    for (let j = 0; j < 2; j++) {
      const z = phase(u + j * .5);
      ellipse(c, 0, 0, 4 + z * 39, 4 + z * 39, 0, 'rgba(255,190,89,' + (1 - z) * .65 + ')', 1.3 - z);
    }
    for (let i = 0; i < 16 + p * 13; i++) {
      const n = noise(seed, i + 11);
      const a = noise(seed, i + 90) * TAU;
      const z = phase(u + n * .28);
      const reach = 6 + z * (25 + n * 23);
      const from = Math.max(2, reach - (1 - z) * (8 + n * 18));
      const dx = Math.cos(a), dy = Math.sin(a);
      line(c, dx * from, dy * from, dx * reach, dy * reach, 'rgba(255,211,128,' + (1 - z) + ')', .6 + n * 1.25);
    }
    star(c, 0, 0, 14 + (1 - u) * 12, '#ffe396');
    c.save(); c.rotate(Math.PI / 4); star(c, 0, 0, 12 - u * 4, '#fff3af'); c.restore();
    glow(c, 0, 0, 8.5, '255,249,211', .94);
  }

  function rain(c, t, p, seed) {
    glow(c, 4, 8, 47, '77,152,255', .14 + p * .13);
    for (let i = 0; i < 18 + p * 27; i++) {
      const n = noise(seed, i + 22);
      const u = phase(t * (.65 + n * .66) + noise(seed, i + 75));
      const x = (noise(seed, i + 12) - .5) * 65 + (1 - u) * 13 - 5;
      const y = u * 67 - 39;
      const a = Math.sin(u * Math.PI) * (.32 + n * .66);
      const len = 2.6 + n * 9;
      line(c, x + len * .23, y - len, x, y, 'rgba(157,212,255,' + a + ')', .52 + n * .77);
    }
    for (let i = 0; i < 7; i++) {
      const u = phase(t * (.68 + noise(seed, i) * .46) + noise(seed, i + 82));
      const x = (noise(seed, i + 43) - .5) * 68;
      const y = 18 + noise(seed, i + 41) * 13;
      ellipse(c, x, y, 1 + u * 8, .34 + u * 1.9, 0, 'rgba(132,207,255,' + .65 * (1 - u) + ')', .6);
      if (u < .44) {
        const arc = Math.sin(u / .44 * Math.PI);
        line(c, x + u * 12, y - arc * 5, x + u * 12 + .8, y - arc * 5, '#c8f2ff', .9);
      }
    }
  }

  function dust(c, t, p, seed) {
    glow(c, 0, 4, 44, '221,162,78', .13 + p * .14);
    for (let i = 0; i < 19 + p * 25; i++) {
      const n = noise(seed, i + 23);
      const u = phase(t * (.06 + n * .15) + noise(seed, i + 12));
      const y = 34 - 73 * u;
      const x = (noise(seed, i + 62) - .5) * 54 + 9 * Math.sin(u * 6 + n * TAU);
      const a = Math.sin(u * Math.PI) * (.66 + .34 * Math.sin(t * 2.4 + i));
      const size = .6 + n * 1.6;
      if (i % 7 === 0) {
        glow(c, x, y, size * 3.6, '255,203,121', a * .4);
        star(c, x, y, size * 2.3, 'rgba(255,227,164,' + a + ')');
      } else {
        c.fillStyle = 'rgba(254,212,145,' + a + ')';
        c.fillRect(x, y, size, size);
      }
    }
  }

  const effects = Object.freeze({rift, embers, aurora, nova, rain, dust});
  const accents = Object.freeze({rift: '163,112,255', embers: '255,135,73', aurora: '106,249,203',
    nova: '255,201,115', rain: '127,202,255', dust: '239,200,140'});
  const knownKind = kind => Object.hasOwn(effects, kind) ? kind : 'rift';

  function draw(c, options = {}) {
    const strength = clamp(value(options.intensity, 68), 0, 100) / 100;
    const scale = clamp(value(options.scale, 1), 0, 128);
    if (!strength || !scale) return;
    const t = value(options.time, 0);
    c.save();
    try {
      c.translate(value(options.x, 0), value(options.y, 0));
      c.scale(scale, scale);
      c.globalAlpha *= Math.sqrt(strength);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      effects[knownKind(options.kind)](c, t, strength, value(options.seed, 41));
    } finally { c.restore(); }
  }

  function preview(canvas, options = {}) {
    const c = canvas.getContext('2d');
    if (!c) return {dispose() {}, burst() {}};
    const kind = knownKind(options.kind);
    const intensity = clamp(value(options.intensity, 68), 0, 100);
    const speed = clamp(value(options.speed, 100), 0, 500) / 100;
    const seed = value(options.seed, 41);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let width = 1, height = 1, density = 1;
    let clock = 2.6, burstAge = Infinity, last = 0, frame = 0;
    let visible = true, disposed = false;
    const color = accents[kind];
    const dots = Array.from({length: 35}, (_, i) => ({
      x: noise(seed, i + 111), y: noise(seed, i + 200), alpha: .1 + noise(seed, i) * .23
    }));
    function paint() {
      c.setTransform(density, 0, 0, density, 0, 0);
      c.clearRect(0, 0, width, height);
      c.fillStyle = '#0e0e17'; c.fillRect(0, 0, width, height);
      const cx = width / 2, cy = height * .51;
      const unit = Math.min(width, height) / 115;
      const light = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * .61);
      light.addColorStop(0, 'rgba(' + color + ',.10)');
      light.addColorStop(1, 'rgba(' + color + ',0)');
      c.fillStyle = light; c.fillRect(0, 0, width, height);
      for (const d of dots) {
        c.fillStyle = 'rgba(206,208,246,' + d.alpha + ')';
        c.fillRect(d.x * width, d.y * height, unit * .77 + .2, unit * .77 + .2);
      }
      draw(c, {x: cx, y: cy, kind, intensity, time: clock, scale: unit, seed});
      if (burstAge < .78 && intensity > 0) {
        const u = burstAge / .78, k = 1 - u;
        c.save(); c.translate(cx, cy); c.scale(unit, unit);
        c.globalAlpha = k * Math.sqrt(intensity / 100);
        const r = 8 + (1 - k * k) * 40;
        ellipse(c, 0, 0, r, r * .88, -.16, 'rgba(' + color + ',.86)', 1.5 * k + .2);
        glow(c, 0, 0, 24, color, k * .54);
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU + noise(seed, i + 41) * .28;
          const rr = r * (.64 + noise(seed, i) * .4);
          star(c, Math.cos(a) * rr, Math.sin(a) * rr, (1.3 + noise(seed, i + 7) * 2) * k, '#fff1df');
        }
        c.restore();
      }
    }
    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, bounds.width); height = Math.max(1, bounds.height);
      density = clamp(window.devicePixelRatio || 1, 1, 2);
      const w = Math.max(1, Math.round(width * density)), h = Math.max(1, Math.round(height * density));
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      paint();
    }
    function schedule() {
      if (!disposed && visible && !document.hidden && !frame &&
          ((!reduced?.matches && speed > 0) || burstAge < .78)) frame = requestAnimationFrame(tick);
    }
    function tick(now) {
      frame = 0;
      const dt = last ? clamp((now - last) / 1000, 0, .065) : 0;
      last = now;
      if (!reduced?.matches) clock += dt * speed;
      burstAge += dt;
      paint(); schedule();
    }
    function refresh() {
      cancelAnimationFrame(frame); frame = 0; last = 0;
      schedule();
    }
    function burst() {
      if (disposed) return;
      burstAge = reduced?.matches ? .48 : 0; paint(); schedule();
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting); refresh();
    }) : null;
    ro?.observe(canvas); io?.observe(canvas);
    if (!ro) window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', refresh);
    reduced?.addEventListener?.('change', refresh);
    canvas.addEventListener('pointerdown', burst);
    resize(); schedule();
    return {
      burst,
      dispose() {
        disposed = true; cancelAnimationFrame(frame);
        ro?.disconnect(); io?.disconnect();
        if (!ro) window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', refresh);
        reduced?.removeEventListener?.('change', refresh);
        canvas.removeEventListener('pointerdown', burst);
      }
    };
  }

  window.LumenFX = Object.freeze({draw, preview});
})();
