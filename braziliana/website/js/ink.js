// Evenings: "Λέξεις από λάσπη" (Words from mud) was the latest night at Braziliana.
// A real-time ink simulation (incompressible fluid: advection, vorticity, pressure projection)
// in the bar's neon pink and cobalt. Words for the evenings condense out of the ink as you
// scroll, then dissolve back into it. Cursor or finger stirs the fluid.

const WORDS = {
  el: ["Ποίηση", "Βιβλία", "Ιστορίες"],
  en: ["Poetry", "Books", "Stories"],
  fr: ["Poésie", "Livres", "Histoires"],
  es: ["Poesía", "Libros", "Cuentos"],
  ar: ["شعر", "كتب", "حكايات"],
};

export function initInk(canvas, { getProgress, getLang, reduced = false }) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) { canvas.classList.add("is-fallback"); return null; }
  gl.getExtension("OES_texture_float_linear");
  const mobile = matchMedia("(max-width: 900px)").matches;
  const SIM = mobile ? 96 : 128, DYE = mobile ? 384 : 640;

  // ---------- shaders ----------
  const VS = `#version 300 es
  in vec2 aPos; uniform vec2 texel; out vec2 vUv, vL, vR, vT, vB;
  void main(){ vUv = aPos*.5+.5; vL = vUv-vec2(texel.x,0.); vR = vUv+vec2(texel.x,0.); vT = vUv+vec2(0.,texel.y); vB = vUv-vec2(0.,texel.y); gl_Position = vec4(aPos,0.,1.); }`;
  const H = `#version 300 es
  precision highp float; precision highp sampler2D; in vec2 vUv, vL, vR, vT, vB; out vec4 o;`;
  const FS = {
    splat: `${H} uniform sampler2D uTarget; uniform float aspect, radius; uniform vec3 color; uniform vec2 point;
      void main(){ vec2 p = vUv-point; p.x *= aspect; vec3 s = exp(-dot(p,p)/radius)*color; o = vec4(texture(uTarget,vUv).xyz+s,1.); }`,
    advect: `${H} uniform sampler2D uVelocity, uSource; uniform vec2 simTexel; uniform float dt, dissipation;
      void main(){ vec2 c = vUv - dt*texture(uVelocity,vUv).xy*simTexel; o = vec4(dissipation*texture(uSource,c).xyz,1.); }`,
    divergence: `${H} uniform sampler2D uVelocity;
      void main(){ float L=texture(uVelocity,vL).x, R=texture(uVelocity,vR).x, T=texture(uVelocity,vT).y, B=texture(uVelocity,vB).y;
        vec2 C = texture(uVelocity,vUv).xy; if(vL.x<0.)L=-C.x; if(vR.x>1.)R=-C.x; if(vT.y>1.)T=-C.y; if(vB.y<0.)B=-C.y;
        o = vec4(.5*(R-L+T-B),0.,0.,1.); }`,
    curl: `${H} uniform sampler2D uVelocity;
      void main(){ float L=texture(uVelocity,vL).y, R=texture(uVelocity,vR).y, T=texture(uVelocity,vT).x, B=texture(uVelocity,vB).x; o = vec4(.5*(R-L-T+B),0.,0.,1.); }`,
    vorticity: `${H} uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
      void main(){ float L=texture(uCurl,vL).x, R=texture(uCurl,vR).x, T=texture(uCurl,vT).x, B=texture(uCurl,vB).x, C=texture(uCurl,vUv).x;
        vec2 f = .5*vec2(abs(T)-abs(B), abs(R)-abs(L)); f /= length(f)+1e-4; f *= curl*C; f.y *= -1.;
        o = vec4(clamp(texture(uVelocity,vUv).xy+f*dt,-1000.,1000.),0.,1.); }`,
    pressure: `${H} uniform sampler2D uPressure, uDivergence;
      void main(){ float L=texture(uPressure,vL).x, R=texture(uPressure,vR).x, T=texture(uPressure,vT).x, B=texture(uPressure,vB).x;
        o = vec4((L+R+B+T-texture(uDivergence,vUv).x)*.25,0.,0.,1.); }`,
    gradient: `${H} uniform sampler2D uPressure, uVelocity;
      void main(){ float L=texture(uPressure,vL).x, R=texture(uPressure,vR).x, T=texture(uPressure,vT).x, B=texture(uPressure,vB).x;
        o = vec4(texture(uVelocity,vUv).xy-vec2(R-L,T-B),0.,1.); }`,
    scale: `${H} uniform sampler2D uTexture; uniform float value; void main(){ o = value*texture(uTexture,vUv); }`,
    // ink gathers where the word is, so letters condense out of the flow
    inject: `${H} uniform sampler2D uTarget, uMask; uniform vec3 color; uniform float amt;
      void main(){ float m = texture(uMask,vUv).r; vec3 d = texture(uTarget,vUv).rgb; o = vec4(mix(d,color,clamp(m*amt,0.,1.)),1.); }`,
    display: `${H} uniform sampler2D uDye; uniform vec3 bg; uniform vec2 dyeTexel;
      void main(){
        vec3 c = texture(uDye,vUv).rgb;
        // light from the top-left gives the ink some body
        float hL = length(texture(uDye,vUv-vec2(dyeTexel.x,0.)).rgb), hT = length(texture(uDye,vUv+vec2(0.,dyeTexel.y)).rgb);
        float shade = clamp(1.+ (length(c)-hL)*3. + (hT-length(c))*3., .7, 1.35);
        vec3 col = bg + c*shade;
        col = 1.-exp(-col*1.6);                 // soft tone map, keeps the neon from clipping
        float v = smoothstep(1.25,.25,length(vUv-.5)*1.6);
        o = vec4(col*mix(.75,1.,v),1.); }`,
  };

  function compile(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  const vs = compile(gl.VERTEX_SHADER, VS);
  const P = {};
  for (const [k, src] of Object.entries(FS)) {
    const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, src));
    gl.bindAttribLocation(p, 0, "aPos"); gl.linkProgram(p);
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    P[k] = { p, u };
  }
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function fbo(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fb, w, h };
  }
  const dbl = (w, h) => { let a = fbo(w, h), b = fbo(w, h); return { get read() { return a; }, get write() { return b; }, swap() { [a, b] = [b, a]; }, w, h }; };

  let vel, dye, pres, div, curlT, sw = 0, sh = 0, dw = 0, dh = 0, aspect = 1;
  const maskCanvas = document.createElement("canvas"), mctx = maskCanvas.getContext("2d");
  const maskTex = gl.createTexture();
  let maskWord = "";

  function sizes() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio, mobile ? 1.25 : 1.5);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    aspect = w / h;
    const r = (base) => aspect >= 1 ? [Math.round(base * aspect), base] : [base, Math.round(base / aspect)];
    [sw, sh] = r(SIM); [dw, dh] = r(DYE);
    vel = dbl(sw, sh); dye = dbl(dw, dh); pres = dbl(sw, sh); div = fbo(sw, sh); curlT = fbo(sw, sh);
    maskCanvas.width = dw; maskCanvas.height = dh; maskWord = "";
  }

  function drawMask(word, lang) {
    if (word === maskWord) return;
    maskWord = word;
    mctx.clearRect(0, 0, dw, dh);
    mctx.fillStyle = "#fff"; mctx.textAlign = "center"; mctx.textBaseline = "middle";
    const family = lang === "ar" ? `"IBM Plex Sans Arabic", sans-serif` : `"Noto Serif Display", Georgia, serif`;
    const style = lang === "ar" ? "700" : "italic 500";
    let size = dh * (aspect >= 1 ? 0.34 : 0.17);
    mctx.font = `${style} ${size}px ${family}`;
    const maxW = dw * 0.82, mw = mctx.measureText(word).width;
    if (mw > maxW) { size *= maxW / mw; mctx.font = `${style} ${size}px ${family}`; }
    mctx.filter = `blur(${Math.max(1, dw / 320)}px)`;
    mctx.fillText(word, dw / 2, dh * (aspect >= 1 ? 0.44 : 0.4));
    mctx.filter = "none";
    gl.bindTexture(gl.TEXTURE_2D, maskTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  // ---------- passes ----------
  function run(prog, target, setup) {
    gl.useProgram(prog.p);
    const w = target ? target.w : canvas.width, h = target ? target.h : canvas.height;
    gl.uniform2f(prog.u.texel, 1 / (target === null ? sw : (target.w)), 1 / (target === null ? sh : (target.h)));
    let unit = 0;
    const tex = (name, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(prog.u[name], unit++); };
    setup(tex, prog.u);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.viewport(0, 0, w, h);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function splat(x, y, dx, dy, color, radius = 0.0028) {
    run(P.splat, vel.write, (tex, u) => { tex("uTarget", vel.read.tex); gl.uniform1f(u.aspect, aspect); gl.uniform2f(u.point, x, y); gl.uniform3f(u.color, dx, dy, 0); gl.uniform1f(u.radius, radius); });
    vel.swap();
    run(P.splat, dye.write, (tex, u) => { tex("uTarget", dye.read.tex); gl.uniform1f(u.aspect, aspect); gl.uniform2f(u.point, x, y); gl.uniform3f(u.color, ...color); gl.uniform1f(u.radius, radius); });
    dye.swap();
  }
  function step(dt, inject, calm = 0) {
    run(P.curl, curlT, (tex) => tex("uVelocity", vel.read.tex));
    run(P.vorticity, vel.write, (tex, u) => { tex("uVelocity", vel.read.tex); tex("uCurl", curlT.tex); gl.uniform1f(u.curl, 22); gl.uniform1f(u.dt, dt); }); vel.swap();
    run(P.divergence, div, (tex) => tex("uVelocity", vel.read.tex));
    run(P.scale, pres.write, (tex, u) => { tex("uTexture", pres.read.tex); gl.uniform1f(u.value, 0.8); }); pres.swap();
    for (let i = 0; i < 20; i++) { run(P.pressure, pres.write, (tex) => { tex("uPressure", pres.read.tex); tex("uDivergence", div.tex); }); pres.swap(); }
    run(P.gradient, vel.write, (tex) => { tex("uPressure", pres.read.tex); tex("uVelocity", vel.read.tex); }); vel.swap();
    run(P.advect, vel.write, (tex, u) => { tex("uVelocity", vel.read.tex); tex("uSource", vel.read.tex); gl.uniform2f(u.simTexel, 1 / sw, 1 / sh); gl.uniform1f(u.dt, dt); gl.uniform1f(u.dissipation, 0.992 - calm * 0.035); }); vel.swap();
    run(P.advect, dye.write, (tex, u) => { tex("uVelocity", vel.read.tex); tex("uSource", dye.read.tex); gl.uniform2f(u.simTexel, 1 / sw, 1 / sh); gl.uniform1f(u.dt, dt); gl.uniform1f(u.dissipation, 0.98); }); dye.swap();
    if (inject > 0.001) {
      run(P.inject, dye.write, (tex, u) => { tex("uTarget", dye.read.tex); tex("uMask", maskTex); gl.uniform3f(u.color, 1.25, 0.78, 0.95); gl.uniform1f(u.amt, inject); }); dye.swap();
    }
  }
  function display() {
    run(P.display, null, (tex, u) => { tex("uDye", dye.read.tex); gl.uniform3f(u.bg, 0.035, 0.06, 0.2); gl.uniform2f(u.dyeTexel, 1 / dw, 1 / dh); });
  }

  // ---------- life ----------
  const PINK = [1.0, 0.12, 0.36], ROSE = [0.95, 0.3, 0.6], BLUE = [0.12, 0.3, 1.0], CREAM = [0.7, 0.55, 0.42];
  const palette = [PINK, BLUE, PINK, ROSE, BLUE, PINK];
  const pick = () => palette[Math.floor(Math.random() * palette.length)];
  const scaleC = (c, k) => c.map((v) => v * k);
  let running = false, raf = 0, last = performance.now(), auto = 0, lastWord = -1, time = 0;

  function burst(n = 6, strength = 1) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.6, r = 0.08 + Math.random() * 0.12;
      const x = 0.5 + Math.cos(a) * r / aspect, y = 0.45 + Math.sin(a) * r;
      splat(x, y, Math.cos(a) * 900 * strength, Math.sin(a) * 900 * strength, scaleC(pick(), 0.55), 0.004);
    }
  }

  function frame(dt) {
    time += dt;
    const p = getProgress(), lang = getLang(), words = WORDS[lang] || WORDS.en;
    // which word is forming, and how strongly
    const span = (0.92 - 0.1) / words.length;
    const idx = Math.min(words.length - 1, Math.max(0, Math.floor((p - 0.1) / span)));
    const u = (p - 0.1 - idx * span) / span;
    const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const form = p < 0.1 || p > 0.92 ? 0 : ss(0.05, 0.35, u) * (1 - ss(0.7, 0.98, u));
    drawMask(words[idx], lang);
    if (idx !== lastWord && p > 0.1 && p < 0.92) { burst(7, 1); lastWord = idx; }

    // the ink never stops moving on its own
    auto -= dt * (1 - form * 0.6);
    if (auto <= 0) {
      auto = 0.35 + Math.random() * 0.45;
      const side = Math.floor(Math.random() * 4), t = Math.random();
      const [x, y] = [[t, 0.02], [0.98, t], [t, 0.98], [0.02, t]][side];
      const dx = (0.5 - x) * 2600 * (0.6 + Math.random()), dy = (0.5 - y) * 2600 * (0.6 + Math.random());
      splat(x, y, dx, dy, scaleC(pick(), 0.35 + Math.random() * 0.3), 0.005);
    }
    // a slow swirl around the word keeps the letters breathing
    const a = time * 0.7;
    if (form < 0.5) splat(0.5 + Math.cos(a) * 0.3 / aspect, 0.45 + Math.sin(a) * 0.22, -Math.sin(a) * 180, Math.cos(a) * 180, [0, 0, 0], 0.01);

    step(Math.min(dt, 1 / 40), form * 0.16, form);
    display();
  }

  // stir with the cursor or a finger
  const host = canvas.parentElement;
  let px = null, py = null;
  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    const x = (pt.clientX - r.left) / r.width, y = 1 - (pt.clientY - r.top) / r.height;
    if (px !== null && running) {
      const dx = (x - px) * 7000, dy = (y - py) * 7000;
      if (Math.abs(dx) + Math.abs(dy) > 4) splat(x, y, dx, dy, scaleC(pick(), 0.45), 0.0035);
    }
    px = x; py = y;
  }
  host.addEventListener("pointermove", onMove, { passive: true });
  host.addEventListener("touchmove", onMove, { passive: true });
  host.addEventListener("pointerleave", () => { px = null; });

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(1 / 30, (now - last) / 1000);
    last = now;
    if (running) frame(dt);
  }
  sizes();
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(sizes, 200); });
  // start with a few blooms so the first frame is never empty
  for (let i = 0; i < 6; i++) splat(0.2 + Math.random() * 0.6, 0.2 + Math.random() * 0.6, (Math.random() - 0.5) * 1500, (Math.random() - 0.5) * 1500, scaleC(pick(), 0.6), 0.01);
  for (let i = 0; i < 30; i++) step(1 / 60, 0);
  display();
  if (reduced) return {};
  raf = requestAnimationFrame(loop);
  new IntersectionObserver(([e]) => { running = e.isIntersecting; last = performance.now(); }, { rootMargin: "150px" }).observe(canvas);
  return { destroy() { cancelAnimationFrame(raf); } };
}
