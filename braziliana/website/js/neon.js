// Night chapter: the real photo of the neon sign, rendered as a live shader.
// Scrolling in = the sun goes down: the room darkens, the pink tubes warm up with
// an uneven flicker, then hold with a soft bloom. The cursor adds heat-haze.
import * as THREE from "three";

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes, uMouse;
uniform float uTime, uP, uZoom, uImgA, uHover;
varying vec2 vUv;

float hash(float n) { return fract(sin(n) * 43758.5453); }

vec2 cover(vec2 uv) {
  float va = uRes.x / uRes.y;
  vec2 s = va > uImgA ? vec2(1.0, uImgA / va) : vec2(va / uImgA, 1.0);
  vec2 focus = vec2(0.40, 0.58);
  return (uv - 0.5) * s / uZoom + focus;
}
float neonMask(vec3 c) {
  return smoothstep(0.10, 0.32, c.r - c.g * 0.85) * smoothstep(0.38, 0.62, c.r);
}

void main() {
  vec2 uv = vUv;
  // heat-haze around the pointer
  vec2 m = uMouse; vec2 d = uv - m; d.x *= uRes.x / uRes.y;
  float near = exp(-dot(d, d) * 18.0) * uHover;
  uv += vec2(sin(uv.y * 90.0 + uTime * 4.0), cos(uv.x * 70.0 + uTime * 3.0)) * 0.0035 * near;

  vec2 tuv = cover(uv);
  vec3 col = texture2D(uTex, tuv).rgb;
  float mask = neonMask(col);

  // bloom: gather the neon around this pixel on two rings
  vec3 glow = vec3(0.0);
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 0.3927 + hash(dot(vUv, vec2(12.9, 78.2))) * 0.39; // jittered: no visible rings
    vec2 o = vec2(cos(a), sin(a)) / uZoom;
    float k = 0.006 + 0.026 * fract(float(i) * 0.618);
    vec3 s1 = texture2D(uTex, tuv + o * k).rgb;
    glow += s1 * neonMask(s1);
  }
  glow /= 16.0;

  // warming up: irregular drop-outs that settle into a steady hum
  float t = uTime;
  float warm = smoothstep(0.12, 0.62, uP);
  float drop = step(0.82, hash(floor(t * 14.0))) * (1.0 - smoothstep(0.45, 0.7, uP));
  float hum = 0.94 + 0.06 * sin(t * 50.0) * sin(t * 3.1);
  float on = warm * hum * (1.0 - drop * 0.85);

  float dusk = mix(0.62, 0.2, smoothstep(0.0, 0.5, uP));     // the room falls into evening
  vec3 base = col * mix(dusk, 0.22 + on * 1.35, mask);
  vec3 bloom = glow * vec3(1.25, 0.55, 0.85) * on * 2.1;
  vec3 outc = base + bloom + near * vec3(0.06, 0.01, 0.04);

  vec2 v = vUv - 0.5;
  outc *= 1.0 - dot(v, v) * 0.9;
  gl_FragColor = vec4(outc, 1.0);
}`;

export function initNeon(canvas, { src, getProgress = () => 0, reduced = false } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" }); }
  catch { return false; }
  const mobile = matchMedia("(max-width: 900px)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uTex: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uTime: { value: 0 }, uP: { value: reduced ? 1 : 0 }, uZoom: { value: 1.3 }, uImgA: { value: 1 }, uHover: { value: 0 },
  };
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, fragmentShader: FRAG,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }",
  })));

  const ready = new Promise((res) => new THREE.TextureLoader().load(src, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter;
    uniforms.uTex.value = tex; uniforms.uImgA.value = tex.image.width / tex.image.height; res();
  }));

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); uniforms.uRes.value.set(w, h);
  }
  resize(); addEventListener("resize", resize);

  const target = new THREE.Vector2(0.5, 0.5); let hoverT = 0;
  canvas.parentElement.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); hoverT = 1;
  });
  canvas.parentElement.addEventListener("pointerleave", () => (hoverT = 0));

  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" }).observe(canvas);
  const clock = new THREE.Clock();
  ready.then(() => {
    canvas.classList.add("is-live");
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;
      const p = reduced ? 1 : getProgress();
      uniforms.uTime.value += dt;
      uniforms.uP.value += (p - uniforms.uP.value) * 0.12;
      uniforms.uZoom.value = 1.3 - 0.28 * p;
      uniforms.uMouse.value.lerp(target, 0.12);
      uniforms.uHover.value += (hoverT - uniforms.uHover.value) * 0.08;
      renderer.render(scene, camera);
    });
  });
  return true;
}
