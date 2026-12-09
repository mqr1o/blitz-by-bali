// Blitz by BALI effects engine: gold matrix numbers, clouds, lightning and the ridgeline wave.
// Shared by the new tab page and the Google homepage skin. Settings live in chrome.storage.sync.
(() => {
  if (window.BlitzFX) return;

  const DEFAULTS = {
    anim: true,        // master switch for all moving effects
    level: 1,          // 1 = LOW, 2 = STORM
    numbers: true, clouds: true, bolts: true, wave: true,
    saver: false,      // battery saver: 30 fps and fewer columns
    dark: false, darkSkip: [],
    google: true,
  };
  const GLYPHS = [...'アイウエオカキクケコサシスセソタチツテト0123456789BALI'];
  const CELL = 18;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const load = () => new Promise((ok) => chrome.storage.sync.get(DEFAULTS, ok));

  function start(host = document.body, { z = 0 } = {}) {
    let fx = { ...DEFAULTS };
    let W = 0, H = 0, ratio = 1, raf = 0, last = 0, wt = 1.7, mx = 0.5, my = 0;
    let streams = [], clouds = [], strike = null, cloudArt = null;

    const layer = (id) => {
      const c = document.createElement('canvas');
      c.id = id;
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = `position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:${z}`;
      host.prepend(c);
      return c;
    };
    const rain = layer('blitz-rain'), wave = layer('blitz-wave');
    const rx = rain.getContext('2d'), wx = wave.getContext('2d');

    const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
    const newStream = (i, anywhere) => ({
      x: i * CELL, y: anywhere ? Math.random() * H : -Math.random() * H * 0.5,
      speed: 40 + Math.random() * 90, chars: Array.from({ length: 6 + ((Math.random() * 16) | 0) }, pick),
    });
    const newCloud = (i) => ({ x: Math.random() * W, y: 20 + i * 55 + Math.random() * 40, speed: 6 + Math.random() * 10, scale: 0.6 + Math.random() * 0.7 });

    const buildCloud = () => {
      cloudArt = document.createElement('canvas');
      cloudArt.width = 170 * ratio; cloudArt.height = 110 * ratio;
      const c = cloudArt.getContext('2d');
      c.scale(ratio, ratio);
      const parts = [[50, 70, 32], [85, 52, 42], [122, 68, 32], [85, 80, 40]];
      c.shadowColor = '#d4af37'; c.shadowBlur = 14; c.fillStyle = '#d4af37';
      parts.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.fill(); });
      c.shadowBlur = 0; c.fillStyle = '#12100a';
      parts.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    };

    const size = () => {
      ratio = Math.min(devicePixelRatio || 1, fx.saver ? 1 : 2);
      W = innerWidth; H = innerHeight;
      for (const [cv, cx] of [[rain, rx], [wave, wx]]) {
        cv.width = W * ratio; cv.height = H * ratio;
        cx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      rx.font = `bold ${CELL - 4}px Menlo, "Hiragino Sans", monospace`;
      buildCloud();
      const cols = Math.ceil(W / CELL);
      streams = Array.from({ length: cols }, (_, i) => newStream(i, true)).filter((_, i) => !fx.saver || i % 2 === 0);
      clouds = [0, 1, 2, 3].map(newCloud);
    };

    const drawRain = (dt) => {
      const boost = fx.level === 2 ? 1.5 : 1, strength = fx.level === 2 ? 0.46 : 0.24;
      streams.forEach((s, i) => {
        s.y += s.speed * boost * dt;
        if (Math.random() < dt * 6) s.chars[(Math.random() * s.chars.length) | 0] = pick();
        if (s.y - s.chars.length * CELL > H) streams[i] = { ...newStream(0, false), x: s.x };
        for (let k = 0; k < s.chars.length; k++) {
          const y = s.y - k * CELL;
          if (y < -CELL || y > H) continue;
          rx.globalAlpha = strength * (1 - k / s.chars.length);
          rx.fillStyle = k === 0 ? '#ffecaa' : '#d4af37';
          rx.fillText(s.chars[k], s.x, y);
        }
      });
    };

    const drawClouds = (dt) => {
      rx.globalAlpha = fx.level === 2 ? 0.6 : 0.36;
      for (const c of clouds) {
        c.x += c.speed * dt;
        if (c.x > W) c.x = -170 * c.scale;
        rx.drawImage(cloudArt, c.x, c.y, 170 * c.scale, 110 * c.scale);
      }
    };

    const drawLightning = (dt) => {
      if (!strike && Math.random() < dt / (fx.level === 2 ? 5 : 22)) {
        const from = fx.clouds ? clouds.filter((c) => c.x > 0 && c.x < W - 170) : [];
        const src = from[(Math.random() * from.length) | 0];
        let px = src ? src.x + 85 * src.scale : 80 + Math.random() * Math.max(1, W - 160);
        let py = src ? src.y + 80 * src.scale : 0;
        const pts = [[px, py]];
        while (py < H * 0.65) { px += (Math.random() - 0.5) * 70; py += 28 + Math.random() * 42; pts.push([px, py]); }
        strike = { pts, life: 0.45 };
      }
      if (!strike) return;
      if (((strike.life * 20) | 0) % 3 !== 1) {
        rx.save();
        rx.globalAlpha = fx.level === 2 ? 0.7 : 0.45;
        rx.shadowColor = '#f0cf6a'; rx.shadowBlur = 22; rx.strokeStyle = '#fff1b0'; rx.lineWidth = 2.5;
        rx.beginPath();
        strike.pts.forEach(([a, b], i) => (i ? rx.lineTo(a, b) : rx.moveTo(a, b)));
        rx.stroke();
        rx.restore();
      }
      strike.life -= dt;
      if (strike.life <= 0) strike = null;
    };

    const peak = (x) => Math.exp(-(((x - 0.72) / 0.16) ** 2)) + Math.exp(-(((x - 0.38) / 0.12) ** 2)) * 0.7 +
      Math.exp(-(((x - 0.1) / 0.1) ** 2)) * 0.4;
    const drawWave = () => {
      wx.clearRect(0, 0, W, H);
      const rows = W < 700 || fx.saver ? 22 : 34, step = fx.saver ? 14 : 8;
      for (let i = 0; i < rows; i++) {
        const base = H * 0.28 + i * ((H * 0.72) / rows), amp = H * 0.26 * (1 - (i / rows) * 0.55), a = 0.07 + (i / rows) * 0.3;
        wx.beginPath();
        for (let x = 0; x <= W + step; x += step) {
          const u = x / W;
          const pull = Math.exp(-(((u - mx) / 0.18) ** 2)) * (0.5 - my / H) * 40;
          const n = Math.sin(u * 9 + wt * 0.6 + i * 0.5) * 0.08 + Math.sin(u * 23 - wt * 0.4 + i) * 0.03;
          const y = base - amp * (peak(u) + n) * (1 - (i / rows) * 0.4) - pull;
          x ? wx.lineTo(x, y) : wx.moveTo(x, y);
        }
        const g = wx.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, `rgba(138,109,28,${a})`);
        g.addColorStop(0.6, `rgba(212,175,55,${a * 1.2})`);
        g.addColorStop(1, `rgba(255,220,130,${a})`);
        wx.strokeStyle = g; wx.lineWidth = 1.2; wx.stroke();
      }
    };

    const frame = (dt) => {
      rx.clearRect(0, 0, W, H);
      if (fx.numbers) drawRain(dt);
      if (fx.clouds) drawClouds(dt);
      if (fx.bolts && dt) drawLightning(dt);
      rx.globalAlpha = 1;
      if (fx.wave) drawWave(); else wx.clearRect(0, 0, W, H);
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const minGap = fx.saver ? 1000 / 30 - 2 : 0;   // battery saver caps at 30 fps
      if (last && now - last < minGap) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      wt += dt * 0.72;
      frame(dt);
    };

    const run = () => {
      cancelAnimationFrame(raf); raf = 0; last = 0;
      const moving = fx.anim && !reducedMotion && !document.hidden;
      if (moving) raf = requestAnimationFrame(loop);
      else frame(0);   // still picture when animations are off, reduced motion is on, or the tab is hidden
    };

    addEventListener('resize', () => { size(); run(); });
    addEventListener('pointermove', (e) => { mx = e.clientX / W; my = e.clientY; });
    document.addEventListener('visibilitychange', run);   // pause in background tabs
    chrome.storage.onChanged.addListener(async (_, area) => {
      if (area !== 'sync') return;
      const saverWas = fx.saver;
      fx = await load();
      if (fx.saver !== saverWas) size();
      run();
    });

    load().then((s) => { fx = s; size(); run(); });
    return { stop: () => { cancelAnimationFrame(raf); rain.remove(); wave.remove(); } };
  }

  window.BlitzFX = { start, load, DEFAULTS };
})();
