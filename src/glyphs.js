// Waterfall of verse in the traditional Mongolian script, which is itself written in vertical columns, top to bottom.
// Lines from "Түүхийн шүлэг" (Historical Poem) by Dashdorjiin Natsagdorj.
// Transcribed from the Cyrillic text into the classical script for this page; not checked by a native reader.
export function startGlyphs(readVoice, playing) {
  const LINES = [
    "        ",
    "       ",
    "       ",
    "       ",

    "        ",
    "      ",
    "      ",
    "       ",

    "        ",
    "      ",
    "       ",
    "       ",

    "       ",
    "        ",
    "       ",
    "       ",

    "       ",
    "      ",
    "       ",
    "      ",

    "      ",
    "      ",
    "      ",
    "     ",

    "         ",
    "       ",
    "          ",
    "           ",

    "         ",
    "        ",
    "       ",
    "       ",
  ];
  const cv = document.getElementById('glyphs'), g = cv.getContext('2d');
  if (!g) return () => {};
  const FAMILY = `"Onon Sonin Sans", "Noto Sans Mongolian", "Mongolian Baiti", serif`;
  // three depths: far lines are small, dim and slow; near lines are large, bright, few and glow like lit gold
  const LAYERS = [
    { size: 12, gap: 26, speed: [7, 13], alpha: [0.08, 0.16], glow: 0 },
    { size: 18, gap: 42, speed: [16, 30], alpha: [0.22, 0.42], glow: 0 },
    { size: 27, gap: 130, speed: [34, 52], alpha: [0.4, 0.62], glow: 14 },
  ].map((L) => ({ ...L, font: `${L.size}px ${FAMILY}` }));
  let w = 0, h = 0, cols = [], embers = [], next = 0, seed = 11, level = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lerp = ([a, b], t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function respawn(c, anywhere) {
    const L = c.layer;
    c.text = LINES[next++ % LINES.length];
    g.font = L.font; c.len = g.measureText(c.text).width;
    c.speed = lerp(L.speed, rnd()); c.alpha = lerp(L.alpha, rnd());
    c.end = 0.55 + rnd() * 0.3; // fraction of the screen height where this line dissolves
    // y is where the head (end of the line) is; on first layout start mid-fall so the screen is already full
    c.y = anywhere ? h * (0.15 + rnd() * (c.end - 0.2)) : -rnd() * h * 0.12;
    c.dust = Array.from({ length: 70 }, () => [rnd(), rnd() * 2 - 1, 1 + rnd() * 2.5, rnd()]); // erase specks: along, across, radius, when
  }
  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = []; embers = [];
    for (const L of LAYERS) // far layers first, so nearer lines draw over them
      for (let x = L.gap * (0.3 + rnd() * 0.5); x < w; x += L.gap) { const c = { layer: L, x: x + (rnd() - 0.5) * L.gap * 0.3 }; respawn(c, true); cols.push(c); }
  }
  function ember(x, y, big) {
    if (embers.length > 420) return;
    const life = 1.4 + rnd() * 2.2;
    embers.push({ x, y, vx: (rnd() - 0.5) * 10, vy: -(8 + rnd() * 22), r: (big ? 1.1 : 0.6) + rnd() * 1.1, life, max: life, ph: rnd() * 6.3 });
  }
  function draw(dt) {
    // the recitation, when playing, feeds its loudness in: the script brightens, quickens and sheds more embers with the voice
    level += (readVoice() - level) * 0.3;
    const boost = 1 + level * 1.2, pace = 1 + level * 0.8;
    g.clearRect(0, 0, w, h); g.textBaseline = 'middle';
    let font = '';
    for (const c of cols) {
      const L = c.layer;
      c.y += c.speed * pace * dt;
      const p = c.y / h, fadeIn = smooth(0, 0.12, p + c.len / h * 0.3), gone = smooth(c.end - 0.12, c.end + 0.08, p);
      if (gone >= 1) { respawn(c, false); continue; }
      if (font !== L.font) g.font = font = L.font;
      // rotate a quarter turn clockwise so the horizontally shaped line runs down the column
      g.save(); g.translate(c.x, c.y - c.len); g.rotate(Math.PI / 2);
      const pad = L.size + L.glow * 2;
      g.beginPath(); g.rect(-pad, -pad, c.len + pad * 2, pad * 2); g.clip();
      const a = Math.min(1, c.alpha * fadeIn * boost);
      const grd = g.createLinearGradient(0, 0, c.len, 0); // older words above are dimmer, the newest word below is brightest
      grd.addColorStop(0, `rgba(201,179,124,${a * 0.4})`);
      grd.addColorStop(0.8, `rgba(214,188,128,${a})`);
      grd.addColorStop(1, `rgba(250,218,138,${Math.min(1, a * 1.8)})`);
      if (L.glow) { g.shadowColor = `rgba(245,200,110,${0.55 + level * 0.45})`; g.shadowBlur = L.glow * (1 + level * 1.6); }
      g.globalAlpha = 1 - gone * 0.6; g.fillStyle = grd; g.fillText(c.text, 0, 0);
      g.shadowBlur = 0;
      if (gone > 0) { // dissolve: specks eat the line away while it breaks into rising gold embers
        g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.fillStyle = '#000';
        for (const [u, v, r, when] of c.dust) {
          const k = smooth(when * 0.7 + (1 - u) * 0.25, when * 0.7 + (1 - u) * 0.25 + 0.25, gone);
          if (k <= 0) continue;
          g.beginPath(); g.arc(u * c.len, v * L.size * 0.6, r * k * 3.2 * L.size / 18, 0, Math.PI * 2); g.fill();
        }
        g.globalCompositeOperation = 'source-over';
        const n = (6 + 26 * level) * dt * (L.size / 18) * (L === LAYERS[0] ? 0.3 : 1) * (1 - gone);
        const whole = Math.floor(n);
        const count = whole + Number(n > whole && rnd() < n - whole);
        for (let i = 0; i < count; i++) {
          ember(c.x + (rnd() - 0.5) * L.size * 0.5, c.y - rnd() * c.len, L.glow > 0);
        }
      }
      g.restore();
    }
    // embers: additive gold sparks that drift up and sway, then go out
    g.globalCompositeOperation = 'lighter';
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.life -= dt; if (e.life <= 0 || e.y < -10) { embers.splice(i, 1); continue; }
      e.vy -= 5 * dt; e.x += (e.vx + Math.sin(e.life * 3 + e.ph) * 9) * dt; e.y += e.vy * dt;
      const k = e.life / e.max, a = Math.min(1, k * 1.4) * (0.75 + level * 0.25);
      g.fillStyle = `rgba(255,196,96,${a * 0.14})`; g.beginPath(); g.arc(e.x, e.y, e.r * 3.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgba(255,226,150,${a * 0.85})`; g.beginPath(); g.arc(e.x, e.y, e.r, 0, Math.PI * 2); g.fill();
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  let last = 0, request = 0, ready = false;
  function loop(now) {
    if (now - last >= 1000 / 30) {
      draw(Math.min(now - last, 100) / 1000);
      last = now;
    }
    request = requestAnimationFrame(loop);
  }
  function setPlaying(value) {
    playing = value;
    if (request) cancelAnimationFrame(request);
    request = 0;
    if (ready && playing) {
      last = performance.now();
      request = requestAnimationFrame(loop);
    }
  }
  addEventListener('resize', () => {
    if (!ready) return;
    layout();
    draw(0);
  });
  document.fonts.load(LAYERS[1].font).catch(() => {}).finally(() => {
    ready = true;
    layout();
    draw(0);
    setPlaying(playing);
  });
  return setPlaying;
}
