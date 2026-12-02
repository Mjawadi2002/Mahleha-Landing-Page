// Fairy-light strings (like the ones along the plant shelf at Braziliana),
// simulated as Verlet ropes: gravity, distance constraints, cursor and scroll wind.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

export function initRope(canvas, { getScrollVelocity = () => 0, reduced = false } = {}) {
  const mobile = matchMedia("(max-width: 900px)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  // the wall behind the lights is alive: daylight falls through the green-framed front windows,
  // palm fronds (the palms of the logo and the printed menu) sway their shadows across it and
  // leaves dapple the light. The light's colour follows the hour in Athens (hero[data-phase]).
  function palmTexture() {
    const S = mobile ? 512 : 1024, c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = S;
    g.fillStyle = "#000"; g.fillRect(0, 0, S, S);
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
          ly += 0.55; const ll = Math.hypot(lx, ly); lx /= ll; ly /= ll;           // leaflets droop
          g.lineWidth = S * 0.011 * (1 - t * 0.5);
          g.beginPath(); g.moveTo(px, py);
          g.quadraticCurveTo(px + lx * L * 0.55 + side * dy * L * 0.08, py + ly * L * 0.45, px + lx * L, py + ly * L);
          g.stroke();
        }
      }
    };
    frond(S * 1.02, S * -0.04, Math.PI * 0.82, S * 0.95, -0.6);
    frond(S * 1.04, S * 0.02, Math.PI * 0.95, S * 0.8, 0.4);
    frond(S * 0.98, S * -0.06, Math.PI * 0.66, S * 0.7, -0.2);
    const soft = document.createElement("canvas"); soft.width = soft.height = S;
    const sg = soft.getContext("2d"); sg.filter = `blur(${S * 0.0028}px)`; sg.drawImage(c, 0, 0);
    const tex = new THREE.CanvasTexture(soft);
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  }
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 24),
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uWarm: { value: 0 }, uPalm: { value: palmTexture() },
        uLight: { value: new THREE.Color(1, 0.8, 0.55) }, uPower: { value: 0.5 }, uView: { value: new THREE.Vector2(16, 9) },
        uMobile: { value: mobile ? 1 : 0 },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `
        varying vec2 vUv; uniform float uTime, uWarm, uPower, uMobile; uniform vec3 uLight; uniform vec2 uView; uniform sampler2D uPalm;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
        float fbm(vec2 p){ return n(p)*.5 + n(p*2.03+7.1)*.3 + n(p*4.1+3.3)*.2; }
        vec2 rot(vec2 p, vec2 c, float a){ p-=c; return vec2(p.x*cos(a)-p.y*sin(a), p.x*sin(a)+p.y*cos(a))+c; }
        void main(){
          vec2 w = (vUv-.5)*vec2(40.,24.);                 // wall position in world units
          float plaster = n(w*1.3)*.55 + n(w*4.1)*.3 + n(w*11.)*.15;
          vec3 base = mix(vec3(.005,.009,.045), vec3(.014,.024,.10), plaster);
          vec2 s = w/uView;                                 // -0.5..0.5 across what the camera sees
          float vign = smoothstep(1.05, .2, length((s*vec2(1.,1.)+vec2(0.,-.12))*vec2(1.1,1.3)));
          vec3 col = base*(.45+.75*vign);

          // the window's light patch: skewed, soft-edged, drifting very slowly like the sun
          float t = uTime;
          vec2 c = mix(vec2(.27,.1), vec2(0.,.2), uMobile) + vec2(sin(t*.05)*.03, cos(t*.04)*.02);
          vec2 q = (s-c)/mix(vec2(.52,.74), vec2(1.1,.62), uMobile);
          q.x += q.y*.38;                                   // light enters at an angle
          float win = smoothstep(.5,.36,abs(q.x)) * smoothstep(.5,.34,abs(q.y));
          // green-framed window: a centre mullion and a transom
          float bars = smoothstep(.012,.03,abs(q.x)) * smoothstep(.01,.028,abs(q.y-.16));
          // palm shadows: the fronds sway in the breeze and their leaflets flutter
          vec2 pu = q*.95 + vec2(.42,.5);
          pu = rot(pu, vec2(1.,1.05), sin(t*.45)*.05 + sin(t*1.3+1.)*.018);
          pu += .012*vec2(n(pu*9.+t*.7)-.5, n(pu*9.-t*.6)-.5);
          vec2 e = vec2(.006,0.);
          float palm = (texture2D(uPalm,pu).r + texture2D(uPalm,pu+e).r + texture2D(uPalm,pu-e.yx).r)/3.;
          // dappled leaf light from the bougainvillea outside
          float dap = .78 + .45*smoothstep(.42,.75, fbm(q*5.5 + vec2(t*.12, -t*.08)));
          float light = win*bars*(1.-palm*.9)*dap;
          col += uLight*light*uPower*.3*uWarm;
          // a soft halo of the same light around the patch
          col += uLight*smoothstep(.95,.0,length(q))*.022*uPower*uWarm;
          // the warm pool where the bulbs hang
          float pool = smoothstep(.55, 0., length((s-vec2(0.,.28))*vec2(1.1,2.)));
          col += vec3(1.,.62,.3)*pool*.06*uWarm;
          col += (h(vUv*vec2(1903.,1171.)+fract(t))-.5)*.012;  // film grain keeps gradients clean
          gl_FragColor = vec4(col,1.);
        }`,
    })
  );
  wall.position.z = -3;
  scene.add(wall);

  // ropes
  const ropes = [];
  const SEG = mobile ? 34 : 46;
  function makeRope(z, sag, bulbEvery, tint) {
    const pts = [], prev = [];
    for (let i = 0; i <= SEG; i++) { pts.push(new THREE.Vector3()); prev.push(new THREE.Vector3()); }
    const geo = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 1) * 3), 3));
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x1b2450 }));
    scene.add(line);
    const count = Math.floor(SEG / bulbEvery);
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), count);
    bulbs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < count; i++) bulbs.setColorAt(i, new THREE.Color(0, 0, 0));
    scene.add(bulbs);
    const r = { z, sag, bulbEvery, tint, pts, prev, line, bulbs, count, rest: 0, a: new THREE.Vector3(), b: new THREE.Vector3() };
    ropes.push(r);
    return r;
  }
  makeRope(-0.6, 1.22, 3, new THREE.Color(1.0, 0.78, 0.48));
  makeRope(0.7, 1.16, 3, new THREE.Color(1.0, 0.86, 0.62));

  let viewW = 10, viewH = 6;
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dw = camera.position.z - wall.position.z, vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * dw;
    wall.material.uniforms.uView.value.set(vh * camera.aspect, vh);
    composer.setSize(w, h);
    bloom.resolution.set(w, h);
    ropes.forEach((r, k) => {
      const d = camera.position.z - r.z;
      viewH = 2 * Math.tan((camera.fov * Math.PI) / 360) * d;
      viewW = viewH * camera.aspect;
      const topY = viewH / 2;
      if (k === 0) { r.a.set(-viewW / 2 - 0.4, topY * 0.78, r.z); r.b.set(viewW / 2 + 0.4, topY * 0.62, r.z); }
      else { r.a.set(-viewW / 2 - 0.4, topY * 0.42, r.z); r.b.set(viewW * 0.18, topY + 0.3, r.z); }
      const span = r.a.distanceTo(r.b);
      r.rest = (span * r.sag) / SEG;
      // start as a straight line slightly lifted so it drops into place on load
      for (let i = 0; i <= SEG; i++) {
        const t = i / SEG;
        r.pts[i].lerpVectors(r.a, r.b, t);
        r.pts[i].y += Math.sin(t * Math.PI) * 0.3;
        r.prev[i].copy(r.pts[i]);
      }
    });
  }

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.62, 0.3, 0.66);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // pointer as a moving obstacle + wind source
  const pointer = { x: 9999, y: 9999, vx: 0, vy: 0, active: false };
  const ndc = new THREE.Vector2();
  function toWorld(cx, cy, z) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    const v = new THREE.Vector3(ndc.x, ndc.y, 0.5).unproject(camera).sub(camera.position).normalize();
    const t = (z - camera.position.z) / v.z;
    return camera.position.clone().add(v.multiplyScalar(t));
  }
  let lastX = null, lastY = null;
  function onMove(e) {
    const p = e.touches ? e.touches[0] : e;
    if (lastX !== null) { pointer.vx = p.clientX - lastX; pointer.vy = p.clientY - lastY; }
    lastX = p.clientX; lastY = p.clientY;
    pointer.x = p.clientX; pointer.y = p.clientY; pointer.active = true;
  }
  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", onMove, { passive: true });
  hero.addEventListener("touchmove", onMove, { passive: true });
  hero.addEventListener("pointerleave", () => { pointer.active = false; lastX = null; });

  // window light per time of day: amber morning, golden afternoon, pink dusk, blue streetlight at night
  const LIGHT = {
    morning: { c: new THREE.Color(1.0, 0.74, 0.46), p: 0.62 },
    afternoon: { c: new THREE.Color(1.0, 0.84, 0.6), p: 0.55 },
    evening: { c: new THREE.Color(1.0, 0.42, 0.58), p: 0.48 },
    night: { c: new THREE.Color(0.42, 0.56, 1.0), p: 0.42 },
  };
  const G = new THREE.Vector3(0, -9.8, 0);
  const tmp = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s1 = new THREE.Vector3(1, 1, 1);
  const col = new THREE.Color();
  let time = 0, lit = 0, running = true, raf = 0;

  function step(dt) {
    time += dt;
    const sv = THREE.MathUtils.clamp(getScrollVelocity(), -60, 60);
    ropes.forEach((r, k) => {
      const pw = pointer.active ? toWorld(pointer.x, pointer.y, r.z) : null;
      const wind = Math.sin(time * 0.7 + k * 2) * 0.35 + Math.sin(time * 1.9 + k) * 0.15;
      for (let i = 1; i < SEG; i++) {
        const p = r.pts[i], o = r.prev[i];
        tmp.subVectors(p, o).multiplyScalar(0.985); // velocity with air drag
        o.copy(p);
        p.add(tmp);
        p.x += (wind * 0.6 + sv * 0.004) * dt * dt * 60;
        p.y += G.y * dt * dt + sv * 0.0006;
        p.z += Math.sin(time * 1.3 + i * 0.4 + k) * 0.0006;
        if (pw) {
          const dx = p.x - pw.x, dy = p.y - pw.y, d2 = dx * dx + dy * dy, R = 0.9;
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 0.0001, push = (R - d) / R;
            p.x += (dx / d) * push * 0.08 + pointer.vx * 0.0016 * push;
            p.y += (dy / d) * push * 0.08 - pointer.vy * 0.0016 * push;
          }
        }
      }
      r.pts[0].copy(r.a); r.pts[SEG].copy(r.b);
      for (let it = 0; it < 14; it++) {
        for (let i = 0; i < SEG; i++) {
          const a = r.pts[i], b = r.pts[i + 1];
          tmp.subVectors(b, a);
          const d = tmp.length() || 0.0001, diff = (d - r.rest) / d;
          const wa = i === 0 ? 0 : 0.5, wb = i + 1 === SEG ? 0 : 0.5;
          a.addScaledVector(tmp, diff * wa * (wa && wb ? 1 : 2));
          b.addScaledVector(tmp, -diff * wb * (wa && wb ? 1 : 2));
        }
      }
    });
    pointer.vx *= 0.85; pointer.vy *= 0.85;
  }

  function draw(dt = 1 / 60) {
    lit = Math.min(1, lit + dt * 0.8);
    const U = wall.material.uniforms;
    U.uWarm.value = lit;
    if (!reduced) U.uTime.value += dt;
    const ph = LIGHT[hero.dataset.phase] || LIGHT.night;
    const k = reduced ? 1 : 0.03; U.uLight.value.lerp(ph.c, k); U.uPower.value += (ph.p - U.uPower.value) * k;
    ropes.forEach((r, k) => {
      const arr = r.line.geometry.attributes.position.array;
      r.pts.forEach((p, i) => { arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z; });
      r.line.geometry.attributes.position.needsUpdate = true;
      for (let j = 0; j < r.count; j++) {
        const i = Math.min(SEG - 1, (j + 1) * r.bulbEvery - 1);
        const p = r.pts[i];
        m4.compose(tmp.set(p.x, p.y - 0.09, p.z), q, s1);
        r.bulbs.setMatrixAt(j, m4);
        const on = THREE.MathUtils.clamp(lit * 1.6 * r.count - j, 0, 1); // switch on left to right
        const tw = 0.75 + 0.25 * Math.sin(time * 2.1 + j * 1.9 + k * 3.1);
        col.copy(r.tint).multiplyScalar(0.12 + on * tw * 1.6); // an unlit bulb is dim glass, never a black dot
        r.bulbs.setColorAt(j, col);
      }
      r.bulbs.instanceMatrix.needsUpdate = true;
      r.bulbs.instanceColor.needsUpdate = true;
    });
    composer.render();
  }

  let last = performance.now();
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(1 / 30, (now - last) / 1000);
    last = now;
    if (!running) return;
    step(dt / 2); step(dt / 2);
    draw(dt);
  }

  layout();
  addEventListener("resize", layout);
  if (reduced) {
    for (let i = 0; i < 400; i++) step(1 / 60);
    lit = 1; draw();
  } else {
    raf = requestAnimationFrame(loop);
    new IntersectionObserver(([e]) => { running = e.isIntersecting; last = performance.now(); }).observe(canvas);
  }
  return { destroy() { cancelAnimationFrame(raf); renderer.dispose(); } };
}
