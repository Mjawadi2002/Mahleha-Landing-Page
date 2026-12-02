// Live background layers, each taken from something real at Braziliana:
//  - menu:   the green palm fronds printed around their menu, swaying in the corners
//  - events: a warm reading lamp for the book and poetry nights, swinging gently, dust in its beam
//  - visit:  bougainvillea bracts from outside the front windows, drifting down
// Canvas 2D, paused off-screen, one still frame for reduced motion.
import { drawPalm } from "./palm.js?v=1";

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

export function initMenuPalms(host, { reduced = false } = {}) {
  const st = layer(host, "amb--palms");
  const S = matchMedia("(max-width: 900px)").matches ? 512 : 900;
  // tint the fronds the deep green of the printed menu
  const src = drawPalm(S, { blur: 0.002 }), tint = document.createElement("canvas");
  tint.width = tint.height = S;
  const tg = tint.getContext("2d"); tg.drawImage(src, 0, 0);
  tg.globalCompositeOperation = "source-in"; tg.fillStyle = "#2f8f4e"; tg.fillRect(0, 0, S, S);
  run(st, (t) => {
    const { g, w, h } = st, size = Math.max(w, h) * (w < 700 ? 0.75 : 0.52);
    g.clearRect(0, 0, w, h);
    g.globalAlpha = 0.22;
    // top-right corner: frond base sits just off the corner, like the printed menu
    g.save(); g.translate(w + size * 0.02, -size * 0.04);
    g.rotate(Math.sin(t * 0.5) * 0.035 + Math.sin(t * 1.4) * 0.012);
    g.drawImage(tint, -size, 0, size, size); g.restore();
    // bottom-left corner, mirrored and slower
    g.save(); g.translate(-size * 0.02, h + size * 0.04);
    g.rotate(Math.PI + Math.sin(t * 0.42 + 2) * 0.03 + Math.sin(t * 1.1) * 0.01);
    g.drawImage(tint, -size, 0, size, size); g.restore();
    g.globalAlpha = 1;
  }, reduced);
}

export function initReadingLamp(host, { reduced = false } = {}) {
  const st = layer(host, "amb--lamp");
  const motes = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6, s: 0.004 + Math.random() * 0.01, ph: Math.random() * 6.28 }));
  run(st, (t, dt) => {
    const { g, w, h } = st;
    g.clearRect(0, 0, w, h);
    const sway = Math.sin(t * 0.55) * 0.06 + Math.sin(t * 1.3) * 0.015; // the lamp hangs on a cord
    const ox = w * 0.5 + Math.sin(t * 0.55) * w * 0.02, oy = -h * 0.04, len = h * 1.05, spread = 0.34;
    g.save(); g.translate(ox, oy); g.rotate(sway);
    g.globalCompositeOperation = "lighter";
    const cone = g.createLinearGradient(0, 0, 0, len);
    cone.addColorStop(0, "rgba(255,206,140,0.30)"); cone.addColorStop(0.55, "rgba(255,180,120,0.10)"); cone.addColorStop(1, "rgba(255,170,120,0)");
    g.fillStyle = cone;
    g.beginPath(); g.moveTo(-w * 0.03, 0); g.lineTo(w * 0.03, 0); g.lineTo(len * spread, len); g.lineTo(-len * spread, len); g.closePath(); g.fill();
    // the pool of light where the beam lands
    const pool = g.createRadialGradient(0, len * 0.82, 0, 0, len * 0.82, len * 0.42);
    pool.addColorStop(0, "rgba(255,190,130,0.12)"); pool.addColorStop(1, "rgba(255,190,130,0)");
    g.fillStyle = pool; g.fillRect(-len, 0, len * 2, len * 1.3);
    // dust that glows only inside the beam
    for (const m of motes) {
      if (!reduced) { m.y -= m.s * dt * 6; m.x += Math.sin(t * 0.6 + m.ph) * 0.0004; if (m.y < 0) { m.y = 1; m.x = Math.random(); } }
      const py = m.y * len, px = (m.x - 0.5) * 2 * py * spread;
      const a = (0.25 + 0.55 * (1 - m.y)) * (0.6 + 0.4 * Math.sin(t * 2 + m.ph));
      g.fillStyle = `rgba(255,232,200,${a})`; g.beginPath(); g.arc(px, py, m.r, 0, 6.283); g.fill();
    }
    g.restore();
    // the shade itself, a dark cone with a warm rim
    g.save(); g.translate(ox, oy); g.rotate(sway);
    g.fillStyle = "#070b22"; g.beginPath(); g.moveTo(-w * 0.03, 0); g.lineTo(w * 0.03, 0); g.lineTo(w * 0.045, h * 0.05); g.lineTo(-w * 0.045, h * 0.05); g.closePath(); g.fill();
    g.strokeStyle = "rgba(255,200,140,0.55)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-w * 0.045, h * 0.05); g.lineTo(w * 0.045, h * 0.05); g.stroke();
    g.restore();
  }, reduced);
}

export function initPetals(host, { reduced = false } = {}) {
  const st = layer(host, "amb--petals");
  const N = matchMedia("(max-width: 900px)").matches ? 16 : 30;
  const P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), z: 0.5 + Math.random() * 0.8, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 0.8, rot: Math.random() * 6.28 }));
  const hues = ["#e0378a", "#ff4f9a", "#c92a7a", "#ff6fae"];
  run(st, (t, dt) => {
    const { g, w, h } = st;
    g.clearRect(0, 0, w, h);
    P.forEach((p, i) => {
      if (!reduced) {
        p.y += dt * 0.035 * p.sp * p.z; p.x += (Math.sin(t * 0.4 + p.ph) * 0.02 + 0.008) * dt * p.z; p.rot += dt * 0.8 * p.sp;
        if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
        if (p.x > 1.05) p.x = -0.05;
      }
      const s = 9 * p.z, flip = Math.cos(t * 1.6 * p.sp + p.ph); // papery bracts tumble as they fall
      g.save(); g.translate(p.x * w, p.y * h); g.rotate(p.rot); g.scale(flip, 1);
      g.globalAlpha = 0.5 + 0.35 * p.z;
      g.fillStyle = hues[i % hues.length];
      // a bougainvillea bract: a rounded heart-shaped leaf with a fine vein
      g.beginPath(); g.moveTo(0, -s);
      g.bezierCurveTo(s * 0.95, -s * 0.9, s * 0.9, s * 0.5, 0, s);
      g.bezierCurveTo(-s * 0.9, s * 0.5, -s * 0.95, -s * 0.9, 0, -s);
      g.fill();
      g.strokeStyle = "rgba(255,220,235,0.45)"; g.lineWidth = 0.7; g.beginPath(); g.moveTo(0, -s * 0.8); g.lineTo(0, s * 0.85); g.stroke();
      g.restore();
    });
    g.globalAlpha = 1;
  }, reduced);
}
