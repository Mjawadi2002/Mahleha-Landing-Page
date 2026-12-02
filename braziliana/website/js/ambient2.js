// More live layers from the venue: the booth's maroon curtains, the foosball ball, the neon's reflection.
// Same rules as ambient.js: canvas 2D, paused off-screen, a still frame for reduced motion.
function layer(host, cls) {
  const c = document.createElement("canvas");
  c.className = `amb ${cls}`; c.setAttribute("aria-hidden", "true");
  host.prepend(c);
  const g = c.getContext("2d");
  const st = { c, g, w: 0, h: 0, dpr: Math.min(devicePixelRatio, 1.5), visible: false };
  const fit = () => { st.w = c.clientWidth; st.h = c.clientHeight; c.width = st.w * st.dpr; c.height = st.h * st.dpr; g.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); };
  fit(); addEventListener("resize", fit);
  new IntersectionObserver(([e]) => (st.visible = e.isIntersecting), { rootMargin: "120px" }).observe(c);
  return st;
}
function run(st, draw, reduced) {
  let t = 0, last = performance.now();
  if (reduced) { requestAnimationFrame(() => draw(2, 0)); return; }
  const loop = (now) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!st.visible) return;
    t += dt; draw(t, dt);
  };
  requestAnimationFrame(loop);
}

// BOOTH: maroon velvet curtains (the booth's own curtain colour) frame the section and move in a breeze
export function initCurtains(host, { reduced = false } = {}) {
  const st = layer(host, "amb--curtains");
  const panel = document.createElement("canvas"), pg = panel.getContext("2d");
  function buildPanel(pw, ph) {
    panel.width = Math.max(2, Math.round(pw)); panel.height = Math.max(2, Math.round(ph));
    const folds = 5, grd = pg.createLinearGradient(0, 0, panel.width, 0);
    for (let i = 0; i <= folds * 4; i++) {
      const k = i / (folds * 4), l = 0.5 + 0.5 * Math.sin(k * Math.PI * 2 * folds);
      grd.addColorStop(k, `rgb(${Math.round(60 + 90 * l)},${Math.round(10 + 22 * l)},${Math.round(28 + 34 * l)})`);
    }
    pg.fillStyle = grd; pg.fillRect(0, 0, panel.width, panel.height);
    const sh = pg.createLinearGradient(0, 0, 0, panel.height); // velvet darkens toward the floor
    sh.addColorStop(0, "rgba(0,0,0,0.15)"); sh.addColorStop(1, "rgba(0,0,0,0.45)");
    pg.fillStyle = sh; pg.fillRect(0, 0, panel.width, panel.height);
  }
  let built = "";
  run(st, (t) => {
    const { g, w, h } = st, pw = w < 700 ? w * 0.07 : w * 0.085;
    if (built !== `${pw}x${h}`) { buildPanel(pw, h); built = `${pw}x${h}`; }
    g.clearRect(0, 0, w, h);
    const bands = 48, bh = h / bands;
    for (const side of [0, 1]) {
      for (let i = 0; i < bands; i++) {
        const y = i * bh, k = y / h;
        // the hem moves most: a slow breeze plus a smaller flutter
        const sway = Math.pow(k, 1.6) * (Math.sin(t * 0.7 + side * 2.1 + k * 2.2) * pw * 0.28 + Math.sin(t * 1.9 + k * 6) * pw * 0.05);
        const x = side ? w - pw - sway * 0.9 : sway;
        g.drawImage(panel, 0, y, panel.width, bh + 1, x, y, pw, bh + 1);
        const ex = side ? x : x + pw - 12; // shadow on the inner edge
        const eg = g.createLinearGradient(ex, 0, ex + 12, 0);
        eg.addColorStop(side ? 1 : 0, "rgba(0,0,0,0)"); eg.addColorStop(side ? 0 : 1, "rgba(0,0,0,0.5)");
        g.fillStyle = eg; g.fillRect(ex, y, 12, bh + 1);
      }
    }
    g.fillStyle = "rgba(214,170,90,0.75)"; // brass rods
    g.fillRect(0, 0, pw * 1.2, 4); g.fillRect(w - pw * 1.2, 0, pw * 1.2, 4);
  }, reduced);
}

// FOOSBALL: a white ball rolls across a faint pitch, bounces off the walls, and lights up a goal
export function initFoosBall(host, { reduced = false } = {}) {
  const st = layer(host, "amb--ball");
  const b = { x: 0.3, y: 0.4, vx: 0.16, vy: 0.11, spin: 0 }, trail = [];
  let goal = 0, goalSide = 0;
  run(st, (t, dt) => {
    const { g, w, h } = st, r = w < 700 ? 7 : 10;
    g.clearRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,0.07)"; g.lineWidth = 2; // pitch markings
    g.strokeRect(w * 0.04, h * 0.12, w * 0.92, h * 0.76);
    g.beginPath(); g.moveTo(w / 2, h * 0.12); g.lineTo(w / 2, h * 0.88); g.stroke();
    g.beginPath(); g.arc(w / 2, h / 2, Math.min(w, h) * 0.13, 0, 6.283); g.stroke();
    g.strokeRect(w * 0.04, h * 0.36, w * 0.06, h * 0.28); g.strokeRect(w * 0.9, h * 0.36, w * 0.06, h * 0.28);
    if (!reduced) {
      const sc = 1 / Math.max(w, h);
      b.x += b.vx * dt * w * sc * 1.4; b.y += b.vy * dt * w * sc * 1.4 * (w / h);
      const L = 0.04 + r / w, R = 0.96 - r / w, T = 0.12 + r / h, B = 0.88 - r / h;
      if (b.y < T || b.y > B) { b.vy *= -1; b.y = Math.min(B, Math.max(T, b.y)); }
      if (b.x < L || b.x > R) {
        if (b.y > 0.36 && b.y < 0.64) { goal = 1; goalSide = b.x < 0.5 ? 0 : 1; } // straight into the goal
        b.vx *= -1; b.x = Math.min(R, Math.max(L, b.x));
        b.vy += (Math.random() - 0.5) * 0.05;
      }
      b.spin += Math.hypot(b.vx, b.vy) * dt * 40;
      trail.push([b.x, b.y]); if (trail.length > 18) trail.shift();
      goal = Math.max(0, goal - dt * 0.7);
    }
    if (goal > 0) {
      const gx = goalSide ? w * 0.96 : w * 0.04, rg = g.createRadialGradient(gx, h / 2, 0, gx, h / 2, h * 0.5 * (1.2 - goal));
      rg.addColorStop(0, `rgba(255,61,110,${0.35 * goal})`); rg.addColorStop(1, "rgba(255,61,110,0)");
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    }
    trail.forEach(([x, y], i) => { g.fillStyle = `rgba(255,255,255,${(i / trail.length) * 0.12})`; g.beginPath(); g.arc(x * w, y * h, r * (i / trail.length), 0, 6.283); g.fill(); });
    const bx = b.x * w, by = b.y * h;
    g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(bx + 3, by + r * 0.9, r, r * 0.35, 0, 0, 6.283); g.fill();
    const bg = g.createRadialGradient(bx - r * 0.35, by - r * 0.4, r * 0.1, bx, by, r);
    bg.addColorStop(0, "#ffffff"); bg.addColorStop(0.7, "#dfe3ee"); bg.addColorStop(1, "#9aa2b8");
    g.fillStyle = bg; g.beginPath(); g.arc(bx, by, r, 0, 6.283); g.fill();
    g.strokeStyle = "rgba(60,70,100,0.35)"; g.lineWidth = 1; g.beginPath(); g.arc(bx, by, r * 0.55, b.spin, b.spin + 2); g.stroke();
  }, reduced);
}

// FOOTER: the neon name reflected in the wet street below, rippling
export function initNeonReflection(host, { getText, reduced = false } = {}) {
  const c = document.createElement("canvas");
  c.className = "reflect"; c.setAttribute("aria-hidden", "true");
  host.after(c);
  const g = c.getContext("2d"), off = document.createElement("canvas"), og = off.getContext("2d");
  const dpr = Math.min(devicePixelRatio, 1.5);
  let w = 0, h = 0, visible = false;
  function build() {
    w = c.clientWidth; h = c.clientHeight; if (!w || !h) return;
    c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    off.width = w; off.height = h;
    const ar = document.documentElement.lang === "ar", size = Math.min(80, w / 6.2);
    og.clearRect(0, 0, w, h);
    og.font = `${ar ? 500 : 300} ${size}px ${ar ? "'IBM Plex Sans Arabic'" : "Comfortaa"}, sans-serif`;
    og.textAlign = "center"; og.textBaseline = "top";
    og.shadowColor = "#ff3d6e"; og.shadowBlur = 22; og.fillStyle = "#ffd6e1";
    og.save(); og.translate(0, h); og.scale(1, -1); // mirrored, as on a wet street
    og.fillText(getText(), w / 2, h - size * 1.05); og.restore();
  }
  document.fonts.ready.then(build); addEventListener("resize", build);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(c);
  let t = 0, last = performance.now(), drawn = false;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || (reduced && drawn)) return;
    if (!reduced) t += dt;
    g.clearRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const k = y / h, dx = Math.sin(y * 0.18 - t * 2.4) * (1 + k * 5) + Math.sin(y * 0.05 + t * 0.9) * k * 3;
      g.globalAlpha = 0.55 * (1 - k) * (0.85 + 0.15 * Math.sin(t * 3 + y * 0.3));
      g.drawImage(off, 0, y, w, 2, dx, y, w, 2);
    }
    g.globalAlpha = 1; drawn = true;
  }
  requestAnimationFrame(frame);
  return { localize: () => { build(); drawn = false; } };
}
