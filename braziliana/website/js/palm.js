// Palm fronds like the ones printed around Braziliana's menu, drawn procedurally:
// a curved rib with drooping leaflets. White on transparent, so callers can tint or mask it.
export function drawPalm(S = 1024, { blur = 0.0028, fronds = null } = {}) {
  const c = document.createElement("canvas"), g = c.getContext("2d");
  c.width = c.height = S;
  g.strokeStyle = "#fff"; g.lineCap = "round";
  const frond = (x0, y0, ang, len, bend) => {
    const cx = x0 + Math.cos(ang) * len * 0.5 + bend * S * 0.12, cy = y0 + Math.sin(ang) * len * 0.5 + S * 0.05;
    const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len + S * 0.12;
    g.lineWidth = S * 0.012; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
    for (let t = 0.08; t < 0.98; t += 0.032) {
      const u = 1 - t, px = u * u * x0 + 2 * u * t * cx + t * t * x1, py = u * u * y0 + 2 * u * t * cy + t * t * y1;
      const tx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), ty = 2 * u * (cy - y0) + 2 * t * (y1 - cy), tl = Math.hypot(tx, ty);
      const dx = tx / tl, dy = ty / tl, L = len * 0.3 * Math.sin(Math.PI * (0.12 + 0.88 * t)) * (1 - t * 0.35);
      for (const side of [-1, 1]) {
        const a = side * (1.05 - t * 0.35);
        let lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
        ly += 0.55; const ll = Math.hypot(lx, ly); lx /= ll; ly /= ll; // leaflets droop
        g.lineWidth = S * 0.011 * (1 - t * 0.5);
        g.beginPath(); g.moveTo(px, py);
        g.quadraticCurveTo(px + lx * L * 0.55 + side * dy * L * 0.08, py + ly * L * 0.45, px + lx * L, py + ly * L);
        g.stroke();
      }
    }
  };
  (fronds ?? [
    [1.02, -0.04, 0.82, 0.95, -0.6],
    [1.04, 0.02, 0.95, 0.8, 0.4],
    [0.98, -0.06, 0.66, 0.7, -0.2],
  ]).forEach(([x, y, a, l, b]) => frond(S * x, S * y, Math.PI * a, S * l, b));
  if (!blur) return c;
  const soft = document.createElement("canvas"); soft.width = soft.height = S;
  const sg = soft.getContext("2d"); sg.filter = `blur(${S * blur}px)`; sg.drawImage(c, 0, 0);
  return soft;
}
