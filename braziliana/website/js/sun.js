// Noon chapter: sunbeams from the front windows sweep across the long table as
// the day moves on (scroll), with dust drifting through them. Canvas 2D, screen-blended.
export function initSun(canvas, { getProgress = () => 0, reduced = false } = {}) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = Math.min(devicePixelRatio, 1.5);
  let W = 0, H = 0;
  const motes = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8,
    vx: (Math.random() - 0.5) * 0.00012, vy: -0.00005 - Math.random() * 0.00012, ph: Math.random() * 6.28,
  }));
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize(); addEventListener("resize", resize);

  // beams: where each shaft falls, as a fraction of the width, before the sweep
  const beams = [{ x: 0.12, w: 0.16, a: 0.34 }, { x: 0.36, w: 0.09, a: 0.22 }, { x: 0.55, w: 0.2, a: 0.28 }];
  function beamAt(b, p) { return { x: (b.x + p * 0.32) * W, w: b.w * W }; }
  const tilt = 0.42; // shafts slant down to the right

  let visible = false, t = 0;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    t += 1;
    const p = getProgress();
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const warmth = 0.7 + 0.3 * Math.sin(p * Math.PI);
    for (const b of beams) {
      const { x, w } = beamAt(b, p);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(255,214,150,${b.a * warmth})`);
      g.addColorStop(0.75, `rgba(255,190,140,${b.a * 0.35 * warmth})`);
      g.addColorStop(1, "rgba(255,180,140,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + w, 0);
      ctx.lineTo(x + w + H * tilt * 1.2, H); ctx.lineTo(x + H * tilt * 0.8, H);
      ctx.closePath(); ctx.fill();
    }
    // dust: bright inside a beam, nearly invisible outside
    for (const m of motes) {
      if (!reduced) {
        m.x += m.vx + Math.sin(t * 0.01 + m.ph) * 0.00008; m.y += m.vy;
        if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
        if (m.x < 0) m.x = 1; if (m.x > 1) m.x = 0;
      }
      const px = m.x * W, py = m.y * H;
      let lit = 0.08;
      for (const b of beams) {
        const { x, w } = beamAt(b, p);
        const off = py * tilt; // shaft edge at this height
        if (px > x + off && px < x + w + off * 1.3) lit = 0.85;
      }
      const tw = 0.6 + 0.4 * Math.sin(t * 0.05 + m.ph);
      ctx.fillStyle = `rgba(255,236,200,${lit * tw})`;
      ctx.beginPath(); ctx.arc(px, py, m.r, 0, 6.283); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }
  frame();
}
