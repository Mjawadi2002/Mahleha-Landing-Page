import { initRope } from "./rope.js?v=15";
import { initInk } from "./ink.js?v=32";
import { LANGS, T, UI, TITLES, FLAGS } from "./i18n.js?v=32";
import { MENU, ICONS, pick, price } from "./menu-data.js?v=20";
import { initChat } from "./chat.js?v=35";
import { TRACK, VSPOTS } from "./hero-track.js?v=1";
import { initSun } from "./sun.js?v=1";
import { initMenuPalms, initReadingLamp, initPetals } from "./ambient.js?v=1";
import { initCurtains, initFoosBall, initNeonReflection } from "./ambient2.js?v=1";
import { initBoothCam } from "./booth-cam.js?v=2";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktop = () => innerWidth > 900;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...(typeof r === "string" ? document.querySelector(r) : r).querySelectorAll(s)];
const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);

/* ---------- smooth scroll (the story starts at the top) ---------- */
if (!location.hash) { history.scrollRestoration = "manual"; scrollTo(0, 0); }
let lenis = null;
if (!reduced && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToY = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: "smooth" }));
$$('a[href^="#"]').filter((a) => !a.closest(".sheet")).forEach((a) => a.addEventListener("click", (e) => {
  const id = a.getAttribute("href");
  if (id.length < 2) return;
  e.preventDefault();
  scrollToY(id === "#top" ? 0 : $(id).getBoundingClientRect().top + scrollY);
}));
window.__lenis = lenis;

/* ---------- language ---------- */
const langBtn = $("#lang"), langMenu = $("#langMenu"), langWrap = $("#langWrap");
let lang = "el";
const listeners = [];
$$("[data-en]").forEach((el) => (el.dataset.el = el.innerHTML));
const brandOf = (l) => LANGS.find((x) => x.code === l).brand;
langMenu.innerHTML = LANGS.map((l) =>
  `<li role="option" data-l="${l.code}" tabindex="-1"><span class="flag">${FLAGS[l.code]}</span><span lang="${l.code}">${l.label}</span></li>`).join("");
function setLang(l, save = true) {
  lang = l;
  const meta = LANGS.find((x) => x.code === l);
  document.documentElement.lang = l;
  document.documentElement.dir = meta.dir;
  $$("[data-en]").forEach((el) => {
    const en = el.dataset.en;
    el.innerHTML = l === "el" ? el.dataset.el : l === "en" ? en : (T[l][en] ?? en);
  });
  document.title = TITLES[l];
  $("#langFlag").innerHTML = FLAGS[l];
  $("#langShort").textContent = meta.short;
  langBtn.setAttribute("aria-label", UI[l].lang);
  $("#burger").setAttribute("aria-label", l === "el" ? "Μενού" : l === "en" ? "Open menu" : (T[l]["Open menu"] ?? "Open menu"));
  $$("li", langMenu).forEach((li) => li.setAttribute("aria-selected", li.dataset.l === l));
  listeners.forEach((fn) => fn(l));
  if (save) try { localStorage.setItem("braziliana-lang", l); } catch {}
  ScrollTrigger.refresh();
}
function openMenu(open) {
  langMenu.hidden = !open;
  langBtn.setAttribute("aria-expanded", open);
  if (open) gsap.fromTo(langMenu, { opacity: 0, y: -8, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "expo.out" });
}
langBtn.addEventListener("click", (e) => { e.stopPropagation(); openMenu(langMenu.hidden); });
langMenu.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) { setLang(li.dataset.l); openMenu(false); } });
document.addEventListener("click", (e) => { if (!langWrap.contains(e.target)) openMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { openMenu(false); openSheet(false); } });

/* ---------- phone menu: three lines open a full-screen list of chapters ---------- */
const burger = $("#burger"), sheet = $("#sheet");
function openSheet(open) {
  if (open === !sheet.hidden) return;
  burger.setAttribute("aria-expanded", open);
  if (open) {
    // highlight the chapter the visitor is in right now
    const links = $$(".sheet__links a", sheet), mid = innerHeight / 2;
    let here = links[0];
    links.forEach((a) => { const id = a.getAttribute("href"); const el = id === "#top" ? document.body : $(id); if (el.getBoundingClientRect().top <= mid) here = a; });
    links.forEach((a) => a.classList.toggle("is-here", a === here));
    sheet.hidden = false;
    lenis?.stop(); document.documentElement.style.overflow = "hidden";
    gsap.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
    gsap.fromTo($$(".sheet__links a, .sheet__foot a", sheet), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.05, delay: 0.05 });
  } else {
    lenis?.start(); document.documentElement.style.overflow = "";
    gsap.to(sheet, { opacity: 0, duration: 0.25, ease: "power2.in", onComplete: () => (sheet.hidden = true) });
  }
}
burger.addEventListener("click", () => openSheet(sheet.hidden));
$$(".sheet__links a", sheet).forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  const id = a.getAttribute("href");
  openSheet(false);
  setTimeout(() => scrollToY(id === "#top" ? 0 : $(id).getBoundingClientRect().top + scrollY), 280);
}));
addEventListener("resize", () => { if (innerWidth > 900) openSheet(false); });

/* ---------- loader: the neon strikes ---------- */
const loader = $("#loader");
function reveal() {
  if (reduced) { loader.remove(); return; }
  loader.classList.add("is-lit");
  gsap.to(loader, { opacity: 0, duration: 0.8, delay: 1.05, ease: "power2.inOut", onComplete: () => loader.remove() });
  gsap.fromTo(".hero__ctas, .hero__hint, .cue", { opacity: 0, y: 24, filter: "blur(6px)" },
    { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.1, ease: "expo.out", stagger: 0.12, delay: 2.1 });
  gsap.fromTo("#heroTitle", { opacity: 0 }, { opacity: 1, duration: 0.01, delay: 1.25 });
  gsap.delayedCall(1.3, () => { igniteTitle(); riseSub(1.7); });
}
document.fonts.ready.then(reveal);

/* ---------- hero rope simulation ---------- */
initRope($("#rope"), { getScrollVelocity: () => (lenis ? lenis.velocity : 0), reduced });

/* ---------- nav + time-of-day rail ---------- */
const nav = $("#nav"), day = $("#day");
ScrollTrigger.create({ start: () => innerHeight * 0.7, onToggle: (s) => nav.classList.toggle("is-solid", s.isActive) });
const timed = $$("[data-time]");
let nowKey = "";
function syncDay() {
  const mid = innerHeight / 2;
  const sec = timed.find((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
  const k = sec ? sec.dataset.time : nowKey;
  if (!k || k === nowKey) return;
  nowKey = k;
  $$("li", day).forEach((li) => li.classList.toggle("is-now", li.dataset.k === k));
}
ScrollTrigger.create({ start: 0, end: "max", onUpdate: syncDay, onRefresh: syncDay });
ScrollTrigger.create({ trigger: "#place", start: "top 60%", endTrigger: "#visit", end: "top 40%", onToggle: (s) => day.classList.toggle("is-on", s.isActive) });

/* ---------- reveal helper ---------- */
function revealText(scope, opts = {}) {
  const els = $$("h2, p, address, .visit__actions, .social, .syros, .booth__steps, .booth__btn", scope);
  gsap.fromTo(els, { opacity: 0, y: 28, filter: "blur(8px)" }, {
    opacity: 1, y: 0, filter: "blur(0px)", duration: 1.1, ease: "expo.out", stagger: 0.08,
    scrollTrigger: { trigger: scope, start: opts.start || "top 75%" },
  });
}

if (!reduced) {
  /* MORNING: the round window opens; the room's blurred light is already behind it */
  // starts opening as the section rises into view and is fully open early,
  // so the whole room holds on screen (with its text) before the next chapter
  gsap.timeline({ scrollTrigger: { trigger: ".ch--morning", start: "top 90%", end: "top -45%", scrub: 0.5 } })
    .fromTo(".morning__frame",
      { clipPath: desktop() ? "inset(14% 22% 14% 22% round 320px)" : "inset(20% 10% 20% 10% round 320px)" },
      { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.inOut", duration: 1 })
    .fromTo(".morning__frame img", { scale: 1.2 }, { scale: 1, ease: "none", duration: 1 }, 0)
    .fromTo(".morning__copy > *", { opacity: 0, y: 40, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", stagger: 0.08, duration: 0.3, ease: "power3.out" }, 0.7);
  // the hero hands over: its words lift away as the window rises
  gsap.to(".hero__copy, .hero__hint", { y: -80, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  /* NOON */
  revealText(".table__copy");
  gsap.fromTo(".bulbs i", { y: "-60vh" }, { y: 0, ease: "elastic.out(1, 0.5)", duration: 2, stagger: 0.15, scrollTrigger: { trigger: ".ch--table", start: "top 70%" } });
  $$(".bulbs i").forEach((b, i) => gsap.to(b, { rotation: i % 2 ? -3 : 3, duration: 2.4 + i * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1 }));
  gsap.fromTo(".table__img, .sun", { y: 60 }, { y: -60, ease: "none", scrollTrigger: { trigger: ".ch--table", start: "top bottom", end: "bottom top", scrub: true } });

  /* BOOTH */
  revealText(".booth__side");
  gsap.timeline({ scrollTrigger: { trigger: ".booth__stage", start: "top 85%", end: "center 50%", scrub: 0.7 } })
    .fromTo(".curtain i:first-child", { xPercent: 0 }, { xPercent: -100, ease: "power2.inOut" }, 0)
    .fromTo(".curtain i:last-child", { xPercent: 0 }, { xPercent: 100, ease: "power2.inOut" }, 0)
    .fromTo(".booth__machine img", { scale: 1.15 }, { scale: 1, ease: "power2.out" }, 0);

  /* FOOSBALL */
  $$(".rod").forEach((r) => {
    const d = +r.dataset.dir;
    gsap.fromTo(r, { x: -120 * d }, { x: 120 * d, ease: "none", scrollTrigger: { trigger: ".ch--foos", start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });
  revealText(".foos__copy");
  ScrollTrigger.create({ trigger: ".ch--foos", start: "center 55%", once: true, onEnter: () => {
    $("#scoreA").textContent = "1";
    gsap.fromTo("#scoreA", { scale: 2, color: "#ff3d6e" }, { scale: 1, color: "#20243a", duration: 0.7, ease: "back.out(2.4)" });
  } });
  gsap.fromTo(".print--foos", { y: 100, rotation: -8 }, { y: 0, rotation: -3, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".ch--foos", start: "top 70%" } });

  /* NIGHT */
  gsap.timeline({ scrollTrigger: { trigger: ".ch--night", start: "top top", end: "bottom bottom", scrub: 0.8 } })
    .fromTo(".night__img img, .night__vid", { scale: 1.3 }, { scale: 1.02, ease: "none", duration: 1 })
    .fromTo(".night__line", { opacity: 0, y: 50, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.3, ease: "power3.out" }, 0.35);

  /* VISIT: the pin drops onto Arkadon 4 and keeps pinging */
  gsap.timeline({ scrollTrigger: { trigger: ".visit__map", start: "top 55%" } })
    .fromTo(".pin svg", { y: -260, opacity: 0, scaleY: 1.3 }, { y: 0, opacity: 1, scaleY: 1, duration: 1.1, ease: "bounce.out" }, 0.9)
    .add(() => $$(".pin__ring").forEach((r, i) => gsap.fromTo(r, { scale: 0.2, opacity: 0.9 }, { scale: 2.6, opacity: 0, duration: 2.2, ease: "power2.out", repeat: -1, delay: i * 1.1 })));

  /* FOOTER: the logo turns like a coin as it arrives, the neon flickers on */
  gsap.fromTo(".foot__brand img", { rotationY: -540, scale: 0.4 }, { rotationY: 0, scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: ".foot", start: "top 95%" } });
  gsap.fromTo(".foot .neon", { opacity: 0 }, { keyframes: [{ opacity: 0.9, duration: 0.06 }, { opacity: 0.15, duration: 0.1 }, { opacity: 1, duration: 0.05 }, { opacity: 0.4, duration: 0.07 }, { opacity: 1, duration: 0.4 }], delay: 0.5, scrollTrigger: { trigger: ".foot", start: "top 95%" } });

  /* VISIT */
  revealText(".visit__info");
  gsap.fromTo(".visit__map", { clipPath: "inset(0% 0% 100% 0% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: ".visit", start: "top 65%" } });
}

/* ---------- MENU: four categories, a neon drawing each, scroll steps through them ---------- */
(function menu() {
  // clay renders from Higgsfield; categories without one keep their neon drawing
  const CLAY = {}; // every category uses its neon drawing
  const art = $(".menu__art"), clayImg = $("#menuClay");
  const tabs = $("#menuTabs"), board = $("#menuBoard"), icon = $("#menuIcon"), bar = $("#menuProgress"), sec = $("#menu");
  let current = -1;
  function renderTabs() {
    tabs.innerHTML = MENU.map((c, i) => `<button class="menu__tab" role="tab" aria-selected="${i === current}" data-i="${i}"><small>${String(i + 1).padStart(2, "0")}</small>${pick(c.name, lang)}</button>`).join("");
  }
  function show(i, force = false) {
    if (i === current && !force) return;
    current = i;
    const c = MENU[i];
    $$(".menu__tab", tabs).forEach((t) => t.setAttribute("aria-selected", +t.dataset.i === i));
    const sub = (it) => [it.v ? pick(it.v, lang) : "", pick(it.d, lang)].filter(Boolean).join(" · ");
    board.innerHTML = `<h3 class="menu__cat">${pick(c.name, lang)}<small>${c.items.length}</small></h3><ul class="menu__list" data-lenis-prevent>${c.items.map((it) =>
      `<li class="menu__item"><b>${pick(it.n, lang)}</b><em${Array.isArray(it.p) ? "" : ` data-p="${it.p}"`}>${price(it.p, lang)}</em>${sub(it) ? `<span>${sub(it)}</span>` : ""}</li>`).join("")}</ul>${c.note ? `<p class="menu__catnote">${pick(c.note, lang)}</p>` : ""}`;
    icon.innerHTML = ICONS[c.icon];
    const clay = CLAY[c.id];
    art.classList.toggle("has-clay", !!clay);
    clayImg.hidden = !clay;
    if (clay) clayImg.src = clay;
    if (reduced) return;
    if (clay) {
      gsap.killTweensOf(clayImg);
      gsap.fromTo(clayImg, { rotationY: -70, scale: 0.6, opacity: 0, transformPerspective: 600 }, { rotationY: 0, scale: 1, opacity: 1, duration: 1.1, ease: "back.out(1.6)" });
      gsap.to(clayImg, { y: -8, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.1 });
    }
    const paths = $$("path, circle", icon);
    paths.forEach((p) => p.setAttribute("pathLength", "1"));
    gsap.fromTo(paths, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", stagger: 0.08 });
    gsap.fromTo(icon, { opacity: 0.2 }, { keyframes: [{ opacity: 0.9, duration: 0.05 }, { opacity: 0.3, duration: 0.06 }, { opacity: 1, duration: 0.05 }, { opacity: 0.6, duration: 0.05 }, { opacity: 1, duration: 0.2 }], delay: 0.7 });
    gsap.fromTo(".menu__cat", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "expo.out" });
    gsap.fromTo($$(".menu__item", board), { opacity: 0, x: lang === "ar" ? -30 : 30 }, { opacity: 1, x: 0, duration: 0.7, ease: "expo.out", stagger: 0.035, delay: 0.1 });
    $$("em[data-p]", board).forEach((em, k) => {
      const o = { v: 0 }, to = +em.dataset.p;
      gsap.to(o, { v: to, duration: 0.9, ease: "power3.out", delay: 0.2 + k * 0.035, onUpdate: () => (em.textContent = price(o.v, lang)) });
    });
  }
  // a click switches the category in place; the page never moves
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest(".menu__tab");
    if (b) show(+b.dataset.i);
  });
  tabs.addEventListener("keydown", (e) => {
    if (!["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    show((current + step + MENU.length) % MENU.length);
    $$(".menu__tab", tabs)[current].focus();
  });
  listeners.push(() => { renderTabs(); show(Math.max(current, 0), true); });
  renderTabs(); show(0);
  if (!reduced) gsap.fromTo(".menu__head h2", { opacity: 0, y: 30, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: sec, start: "top 70%" } });
})();

/* ---------- AFTERNOON: the tile wall builds itself ---------- */
(function tiles() {
  const wall = $("#tiles");
  const colours = ["#d7262e", "#d7262e", "#2a57b5", "#2a57b5", "#151515", "#ecebe6", "#ecebe6"];
  let s = 20261127, tween = null;
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function build() {
    wall.innerHTML = "";
    tween?.scrollTrigger?.kill(); tween?.kill();
    const W = wall.clientWidth, H = wall.clientHeight, h = innerWidth < 600 ? 36 : 52, gap = 6, list = [];
    s = 20261127;
    for (let row = 0, y = H * 0.3; y < H; row++, y += h + gap) {
      let x = row % 2 ? -h : -10;
      while (x < W) {
        const w = h * (2 + Math.floor(rnd() * 3) * 0.6);
        const d = document.createElement("div");
        d.className = "tile";
        d.style.cssText = `left:${x}px;top:${y}px;width:${w - gap}px;height:${h}px;background:${colours[Math.floor(rnd() * colours.length)]}`;
        wall.appendChild(d); list.push([d, rnd()]); x += w;
      }
    }
    list.sort((a, b) => a[1] - b[1]);
    if (reduced) return;
    tween = gsap.fromTo(list.map((t) => t[0]), { opacity: 0, scale: 0.3 }, {
      opacity: 1, scale: 1, ease: "back.out(1.7)", stagger: { each: 0.004 },
      scrollTrigger: { trigger: ".ch--stairs", start: "top 75%", end: "center 55%", scrub: 0.6 },
    });
  }
  build();
  let rt, lastW = innerWidth;
  addEventListener("resize", () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(() => { build(); ScrollTrigger.refresh(); }, 250); });
  if (!reduced) {
    revealText(".stairs__copy");
    gsap.fromTo(".print--stairs", { y: 160, rotation: 10 }, { y: 0, rotation: 3, ease: "expo.out", duration: 1.4, scrollTrigger: { trigger: ".ch--stairs", start: "top 45%" } });
  }
})();

/* ---------- the photo booth ---------- */
(function booth() {
  const btn = $("#shoot"), strip = $("#strip"), flash = $("#flash"), label = $("#stripLabel"), count = $("#count");
  const frames = $$(".strip__frames img", strip);
  btn.addEventListener("click", () => {
    btn.disabled = true;
    const d = new Date();
    label.textContent = `${brandOf(lang)}  ${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
    if (reduced) { strip.classList.add("is-out"); frames.forEach((f) => (f.style.cssText = "opacity:1;filter:none")); btn.disabled = false; return; }
    const tl = gsap.timeline({ onComplete: () => (btn.disabled = false) });
    gsap.set(frames, { opacity: 0, filter: "brightness(2.4) saturate(0)" });
    gsap.set(strip, { clipPath: "inset(0% 0% 100% 0%)" });
    strip.classList.add("is-out");
    ["3", "2", "1"].forEach((n, i) => {
      tl.call(() => (count.textContent = n), null, i * 0.6)
        .fromTo(count, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.25, ease: "expo.out" }, i * 0.6)
        .to(count, { opacity: 0, duration: 0.2 }, i * 0.6 + 0.4);
    });
    frames.forEach((f, i) => {
      const t = 1.9 + i * 0.45;
      tl.to(flash, { opacity: 0.85, duration: 0.04 }, t)
        .to(flash, { opacity: 0, duration: 0.35, ease: "power2.out" }, t + 0.04)
        .fromTo(".booth__machine", { scale: 1 }, { scale: 0.985, duration: 0.06, yoyo: true, repeat: 1 }, t);
    });
    tl.to(strip, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut" }, 3.9)
      .to(frames, { opacity: 1, filter: "brightness(1) saturate(1)", duration: 1.4, ease: "power1.inOut", stagger: 0.3 }, 4.2);
  });
})();

/* ---------- evenings: the pages ---------- */
let pagesProgress = 0;
// progress starts while the section is still rising into view, so it is already moving when it pins
ScrollTrigger.create({ trigger: ".ch--pages", start: "top 65%", end: "bottom bottom", scrub: true, onUpdate: (s) => { pagesProgress = s.progress; clayWord(s.progress); } });

/* the ink settles, then the word rises out of the mud as clay */
function clayWord(p) {
  if (reduced) return;
  const fig = $("#clayWord"); if (!fig) return;
  const t = Math.min(1, Math.max(0, (p - 0.5) / 0.32));
  const e = 1 - Math.pow(1 - t, 3);
  fig.style.opacity = Math.min(1, t * 2.2);
  fig.style.clipPath = `inset(${(1 - e) * 100}% -40px -60px -40px)`;
  fig.querySelector("video").style.transform = `translateY(${(1 - e) * 18}%) scale(${1.08 - e * 0.08})`;
}

/* ---------- HERO diorama: neon switches on, floats, follows the cursor, then the camera dives in ---------- */
(function diorama() {
  const box = $(".hero__box"), neon = $(".hero__mini-neon");
  if (!box || reduced) return;
  gsap.timeline({ delay: 1.4 })
    .to(neon, { keyframes: [{ opacity: 0.9, duration: 0.05 }, { opacity: 0.1, duration: 0.08 }, { opacity: 1, duration: 0.05 }, { opacity: 0.35, duration: 0.06 }, { opacity: 1, duration: 0.3 }] });
  gsap.fromTo(box, { y: 40, opacity: 0, rotationY: -18 }, { y: 0, opacity: 1, rotationY: 0, duration: 1.8, ease: "expo.out", delay: 0.6 });
  const floaty = gsap.to(box, { yPercent: -1.6, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
  const rx = gsap.quickTo(box, "rotationX", { duration: 0.9, ease: "power3.out" });
  const ry = gsap.quickTo(box, "rotationY", { duration: 0.9, ease: "power3.out" });
  $("#hero").addEventListener("pointermove", (ev) => {
    if (ev.pointerType !== "mouse") return;
    const r = $("#hero").getBoundingClientRect();
    ry(((ev.clientX - r.left) / r.width - 0.5) * 16);
    rx(-((ev.clientY - r.top) / r.height - 0.5) * 10);
  });
  // scrolling away: the camera dives toward the front window, which hands over to the morning photo
  gsap.timeline({ scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: 0.6 } })
    .to(".hero__diorama", { scale: 2.1, xPercent: -18, yPercent: -6, opacity: 0, ease: "power2.in", transformOrigin: "30% 70%" }, 0);
  void floaty;
})();

/* ---------- FOOSBALL: the ball wipes the real photo into its clay replay ---------- */
(function foosSwap() {
  const sw = $(".foos__swap"), ball = $(".foos__ball");
  if (!sw || reduced) return;
  gsap.timeline({ scrollTrigger: { trigger: ".ch--foos", start: "top 55%", end: "center 35%", scrub: 0.8 } })
    .set(sw, { "--seam": 1 }, 0)
    .fromTo(sw, { "--w": "0%" }, { "--w": "100%", ease: "none", duration: 1 }, 0)
    .fromTo(ball, { rotation: 0 }, { rotation: 900, ease: "none", duration: 1 }, 0)
    .to(sw, { "--seam": 0, duration: 0.08 }, 0.95);
})();
initInk($("#ink"), { getProgress: () => pagesProgress, getLang: () => lang, reduced });
if (!reduced) {
  gsap.fromTo(".pages__title", { opacity: 0, y: 40, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.1, ease: "expo.out",
    scrollTrigger: { trigger: ".ch--pages", start: "top 60%" } });
  gsap.timeline({ scrollTrigger: { trigger: ".ch--pages", start: "top top", end: "bottom bottom", scrub: 0.6 } })
    .to(".pages__title", { opacity: 0.25, duration: 0.1 }, 0.3)
    .to(".pages__title", { opacity: 1, duration: 0.1 }, 0.75)
    .fromTo(".pages__line", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.12 }, 0.78)
    .to({}, { duration: 0.1 });
}

/* ---------- EVENTS: tickets run past, the words drift the other way ---------- */
(function events() {
  const track = $("#track"), tickets = $$(".ticket", track), row = $(".marquee__row");
  if (reduced) return;
  gsap.fromTo(".events__head h2", { opacity: 0, y: 30, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".events", start: "top 70%" } });
  if (desktop()) {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const run = gsap.to(track, { x: () => (document.documentElement.dir === "rtl" ? dist() : -dist()), ease: "none",
      scrollTrigger: { trigger: ".events", start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true } });
    gsap.fromTo(row, { xPercent: 0 }, { xPercent: -28, ease: "none", scrollTrigger: { trigger: ".events", start: "top bottom", end: "bottom top", scrub: 1 } });
    tickets.forEach((tk, i) => {
      gsap.fromTo(tk, { y: 90, rotation: 5 - i, opacity: 0.25 }, { y: 0, rotation: 0, opacity: 1, ease: "power2.out",
        scrollTrigger: { trigger: tk, containerAnimation: run, start: "left 100%", end: "left 62%", scrub: true } });
      const rx = gsap.quickTo(tk, "rotationX", { duration: 0.6, ease: "power3" }), ry = gsap.quickTo(tk, "rotationY", { duration: 0.6, ease: "power3" });
      tk.addEventListener("pointermove", (e) => { const r = tk.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 8); });
      tk.addEventListener("pointerleave", () => { rx(0); ry(0); });
    });
    gsap.set(tickets, { transformPerspective: 900 });
  } else {
    gsap.to(row, { xPercent: -33.3, ease: "none", duration: 30, repeat: -1 });
    gsap.fromTo(tickets, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: track, start: "top 85%" } });
  }
})();

/* ---------- Bia ---------- */
const chat = initChat({ getLang: () => lang });
listeners.push(() => chat.localize());

/* ---------- restore the visitor's language, or use the browser's ---------- */
{
  let saved = null;
  try { saved = localStorage.getItem("braziliana-lang"); } catch {}
  const nav2 = (navigator.language || "el").slice(0, 2);
  setLang(saved || (LANGS.some((l) => l.code === nav2) ? nav2 : "el"), false);
}
addEventListener("load", () => ScrollTrigger.refresh());

/* ---------- NOON: sunbeams sweep the long table; the photo tilts toward the cursor ---------- */
let noonP = 0;
ScrollTrigger.create({ trigger: ".ch--table", start: "top bottom", end: "bottom top", onUpdate: (st) => (noonP = st.progress) });
initSun($("#sun"), { getProgress: () => noonP, reduced });
(function tableTilt() {
  const media = $(".table__media");
  if (reduced || !media || !matchMedia("(pointer: fine)").matches) return;
  const rx = gsap.quickTo(media, "rotationX", { duration: 0.8, ease: "power3.out" });
  const ry = gsap.quickTo(media, "rotationY", { duration: 0.8, ease: "power3.out" });
  gsap.set(media, { transformPerspective: 1100 });
  media.addEventListener("pointermove", (e) => {
    const r = media.getBoundingClientRect();
    ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
  });
  media.addEventListener("pointerleave", () => { rx(0); ry(0); });
})();

/* ---------- NIGHT: neon shader + the line lights up word by word ---------- */
let nightP = 0;
ScrollTrigger.create({ trigger: ".ch--night", start: "top 80%", end: "bottom bottom", onUpdate: (st) => (nightP = st.progress) });
// the real neon photo, animated: the tubes light up stroke by stroke as you scroll in
const nightVid = $(".night__vid");
if (nightVid) nightVid.src = `${nightVid.dataset.src}.${document.createElement("video").canPlayType('video/webm; codecs="vp9"') ? "webm" : "mp4"}`;
if (nightVid && !reduced) {
  nightVid.addEventListener("loadeddata", () => nightVid.classList.add("is-live"), { once: true });
  scrubber(nightVid, () => Math.min(1, Math.max(0, (nightP - 0.04) / 0.55)));
}
(function nightWords() {
  const line = $(".night__line");
  let words = [];
  function paint(p) {
    const n = Math.round(Math.min(1, Math.max(0, (p - 0.35) / 0.4)) * words.length);
    words.forEach((w, i) => w.classList.toggle("is-lit", reduced || i < n));
  }
  function split() {
    // words, not letters, so Arabic keeps its joined script
    line.innerHTML = line.textContent.trim().split(/(\s+)/).map((w) => (/^\s+$/.test(w) ? w : `<span class="w">${w}</span>`)).join("");
    words = $$(".w", line);
    paint(nightP);
  }
  split();
  listeners.push(split);
  ScrollTrigger.create({ trigger: ".ch--night", start: "top 80%", end: "bottom bottom", onUpdate: (st) => paint(st.progress) });
})();

/* ---------- magnetic buttons: every call to action leans toward the cursor ---------- */
(function magnetic() {
  if (reduced || !matchMedia("(pointer: fine)").matches) return;
  $$(".btn").forEach((b) => {
    const x = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3.out" }), y = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3.out" });
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.28); y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    b.addEventListener("pointerleave", () => { x(0); y(0); });
  });
})();

/* ---------- LANDING ---------- */
// the title's neon tubes strike one by one, then one letter keeps a loose contact
let buzz = null;
function splitTitle() {
  const h = $("#heroTitle");
  if (lang === "ar") return [];                       // Arabic letters must stay joined
  h.innerHTML = [...h.textContent].map((c) => `<span class="ch">${c}</span>`).join("");
  return $$(".ch", h);
}
function igniteTitle() {
  const chars = splitTitle();
  buzz?.kill();
  if (!chars.length || reduced) { chars.forEach((c) => c.classList.add("is-on")); return; }
  const order = chars.map((_, i) => i).sort(() => Math.random() - 0.5);
  const tl = gsap.timeline();
  order.forEach((i, k) => {
    const c = chars[i], at = k * 0.07 + Math.random() * 0.05;
    tl.add(() => c.classList.add("is-on"), at)
      .add(() => c.classList.replace("is-on", "is-off"), at + 0.05)
      .add(() => c.classList.replace("is-off", "is-on"), at + 0.11);
  });
  const loose = chars[Math.floor(chars.length * 0.6)];
  buzz = gsap.timeline({ repeat: -1, repeatDelay: 5.5, delay: tl.duration() + 3 })
    .add(() => loose.classList.replace("is-on", "is-off")).add(() => loose.classList.replace("is-off", "is-on"), 0.06)
    .add(() => loose.classList.replace("is-on", "is-off"), 0.14).add(() => loose.classList.replace("is-off", "is-on"), 0.3);
}
// the subtitle rises word by word out of a mask
function riseSub(delay = 0) {
  const p = $(".hero__sub");
  p.innerHTML = p.textContent.trim().split(/(\s+)/).map((w) => (/^\s+$/.test(w) ? w : `<span class="m"><span class="w">${w}</span></span>`)).join("");
  if (reduced) return;
  gsap.fromTo($$(".w", p), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.035, delay });
}
listeners.push(() => { if (!$("#loader")) { igniteTitle(); riseSub(); } });

// scrolling away: the title drifts up faster than the page, its letters part and blur
if (!reduced) {
  gsap.timeline({ scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: 0.5 } })
    .to(".hero__copy", { yPercent: -28, ease: "none" }, 0)
    .to("#heroTitle", { letterSpacing: "0.08em", filter: "blur(6px)", opacity: 0, ease: "power1.in" }, 0)
    .to(".hero__sub, .hero__ctas", { opacity: 0, y: -30, ease: "power1.in" }, 0)
    .to(".cue, .hero__hint", { opacity: 0, duration: 0.2 }, 0);
}

// the marquee: what's on, in the visitor's language; scroll speed pushes it and skews it
(function marquee() {
  const track = $("#marqueeTrack");
  const PLACE = {
    el: ["Άνω Πετράλωνα", "Πλατεία Μερκούρη", "Όλη μέρα"], en: ["Ano Petralona", "Plateia Merkouri", "All day"],
    fr: ["Ano Petralona", "Place Merkouri", "Toute la journée"], es: ["Ano Petralona", "Plaza Merkouri", "Todo el día"],
    ar: ["آنو بيترالونا", "ساحة ميركوري", "طوال اليوم"],
  };
  const star = '<svg class="marquee__star" viewBox="0 0 20 20"><path d="M10 0l2.4 7.6L20 10l-7.6 2.4L10 20l-2.4-7.6L0 10l7.6-2.4z"/></svg>';
  function build() {
    const words = [brandOf(lang), ...MENU.map((c) => pick(c.name, lang)), ...PLACE[lang]];
    const group = `<div class="marquee__group">${words.map((w) => `<span class="marquee__item">${w}</span>${star}`).join("")}</div>`;
    track.innerHTML = group + group;
  }
  build(); listeners.push(build);
  if (reduced) return;
  let x = 0, dir = 1, skew = 0;
  gsap.ticker.add((t, dt) => {
    const v = lenis ? lenis.velocity : 0;
    if (Math.abs(v) > 0.3) dir = v > 0 ? 1 : -1;
    const half = track.scrollWidth / 2 || 1;
    x -= (0.045 * dt + Math.abs(v) * 0.6) * dir;
    if (x <= -half) x += half; if (x > 0) x -= half;
    skew += (Math.max(-12, Math.min(12, -v * 0.6)) - skew) * 0.1;
    track.style.transform = `translate3d(${x}px,0,0) skewX(${skew}deg)`;
  });
})();

// a soft pink light follows the cursor and warms up over anything clickable
(function glowCursor() {
  const g = $("#glowCursor");
  if (reduced || !matchMedia("(pointer: fine)").matches) return;
  const gx = gsap.quickTo(g, "x", { duration: 0.6, ease: "power3.out" }), gy = gsap.quickTo(g, "y", { duration: 0.6, ease: "power3.out" });
  addEventListener("pointermove", (e) => {
    gx(e.clientX); gy(e.clientY); g.classList.add("is-on");
    g.classList.toggle("is-hot", !!e.target.closest("a, button"));
  }, { passive: true });
  document.addEventListener("pointerleave", () => g.classList.remove("is-on"));
})();

// the bar slides away while you read down, and comes back the moment you scroll up
ScrollTrigger.create({ start: () => innerHeight, end: "max", onUpdate: (s) => {
  const hide = s.direction === 1 && langMenu.hidden && sheet.hidden;
  nav.classList.toggle("is-hidden", hide);
}, onLeaveBack: () => nav.classList.remove("is-hidden") });

/* ---------- ATHENS TIME: the landing follows the real hour at Arkadon 4 ---------- */
// hours from the Google Maps listing: every day 10:00 to 02:00
const OPEN_FROM = 10, OPEN_TO = 2;
const NOW_TXT = {
  el: { open: "Ανοιχτά τώρα · ως τις 02:00", closed: "Κλειστά · ανοίγουμε στις 10:00", city: "Αθήνα", morning: "Καλημέρα. Ο καφές είναι έτοιμος.", afternoon: "Μεσημέρι στην πλατεία: brunch και pinsa.", evening: "Βραδιάζει. Το μακρύ τραπέζι γεμίζει.", night: "Νύχτα. Το νέον είναι αναμμένο." },
  en: { open: "Open now · until 02:00", closed: "Closed · opens at 10:00", city: "Athens", morning: "Good morning. The coffee is on.", afternoon: "Afternoon on the square: brunch and pinsa.", evening: "Evening. The long table is filling up.", night: "Night. The neon is on." },
  fr: { open: "Ouvert · jusqu'à 2h", closed: "Fermé · ouvre à 10h", city: "Athènes", morning: "Bonjour. Le café est prêt.", afternoon: "L'après-midi sur la place : brunch et pinsa.", evening: "Le soir tombe. La grande table se remplit.", night: "La nuit. Le néon est allumé." },
  es: { open: "Abierto · hasta las 02:00", closed: "Cerrado · abre a las 10:00", city: "Atenas", morning: "Buenos días. El café está listo.", afternoon: "Tarde en la plaza: brunch y pinsa.", evening: "Anochece. La mesa larga se llena.", night: "Noche. El neón está encendido." },
  ar: { open: "مفتوح الآن · حتى 02:00", closed: "مغلق · نفتح الساعة 10:00", city: "أثينا", morning: "صباح الخير. القهوة جاهزة.", afternoon: "ظهيرة في الساحة: برانش وبينسا.", evening: "يحلّ المساء. الطاولة الطويلة تمتلئ.", night: "الليل. النيون مضاء." },
};
const forcedHour = (() => { const h = new URLSearchParams(location.search).get("hour"); return h !== null && /^\d{1,2}$/.test(h) ? +h % 24 : null; })();
function athensNow() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Athens", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const h = forcedHour ?? +parts.find((p) => p.type === "hour").value, m = forcedHour !== null ? 0 : +parts.find((p) => p.type === "minute").value;
  return { h, m };
}
const phaseOf = (h) => (h >= 6 && h < 12 ? "morning" : h >= 12 && h < 18 ? "afternoon" : h >= 18 && h < 22 ? "evening" : "night");
function renderNow() {
  const { h, m } = athensNow(), s = NOW_TXT[lang] ?? NOW_TXT.en;
  const open = h >= OPEN_FROM || h < OPEN_TO, phase = phaseOf(h);
  $("#now").classList.toggle("is-closed", !open);
  $(".now__state").textContent = open ? s.open : s.closed;
  $(".now__clock").textContent = `${s.city} ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  $("#phase").textContent = s[phase];
  $("#hero").dataset.phase = phase;
}
renderNow();
setInterval(renderNow, 20000);
listeners.push(renderNow);
if (!reduced) gsap.fromTo("#now, #phase", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.15, delay: 1.9 });

/* ---------- the dollhouse is a map: each glowing dot opens that part of the story ---------- */
let spotOverride = null, renderSpots = () => {};
(function spots() {
  const SPOTS = [
    { k: "window", x: 20, y: 62.5, to: "#place", img: "assets/img/table.png", label: { el: "Τα τζάμια στην πλατεία", en: "The front windows", fr: "Les vitrines", es: "Los ventanales", ar: "النوافذ الأمامية" } },
    { k: "table", x: 58, y: 61, to: ".ch--table", img: "assets/hf/table-clay.webp", label: { el: "Το μακρύ τραπέζι", en: "The long table", fr: "La grande table", es: "La mesa larga", ar: "الطاولة الطويلة" } },
    { k: "neon", x: 72, y: 25, to: ".ch--night", img: "assets/img/neon.jpg", label: { el: "Το νέον", en: "The neon sign", fr: "L'enseigne néon", es: "El letrero de neón", ar: "لافتة النيون" } },
    { k: "booth", x: 84, y: 41, to: ".ch--booth", img: "assets/img/booth.png", label: { el: "Ο φωτογραφικός θάλαμος", en: "The photo booth", fr: "Le photomaton", es: "El fotomatón", ar: "كشك الصور" } },
  ];
  const GO = { el: "Δες το", en: "Take me there", fr: "Y aller", es: "Ir allí", ar: "خذني إلى هناك" };
  const box = $("#spots");
  function render() {
    box.innerHTML = SPOTS.map((s, i) => `<button class="spot" type="button" data-k="${s.k}" data-to="${s.to}" style="left:${(spotOverride?.[s.k] ?? s).x}%;top:${(spotOverride?.[s.k] ?? s).y}%;--d:${i * 0.5}s" aria-label="${pick(s.label, lang)}">
      <span class="spot__card"><img src="${s.img}" alt="" loading="lazy" /><b>${pick(s.label, lang)}</b><small>${pick(GO, lang)} →</small></span></button>`).join("");
  }
  render(); listeners.push(render); renderSpots = render;
  box.addEventListener("click", (e) => {
    const b = e.target.closest(".spot"); if (!b) return;
    const el = $(b.dataset.to);
    if (!reduced) gsap.fromTo(b, { scale: 1 }, { scale: 1.8, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" });
    scrollToY(el.getBoundingClientRect().top + scrollY - (b.dataset.k === "window" ? 0 : innerHeight * 0.1));
  });
  if (!reduced) gsap.fromTo(".spot", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(2.5)", stagger: 0.12, delay: 2.6 });
})();

/* ---------- a real photo booth on the visitor's own camera ---------- */
const cam = initBoothCam({ trigger: $("#boothCam"), getLang: () => lang, getBrand: () => brandOf(lang), reduced });
listeners.push(() => cam.localize());

/* ---------- live layers from the venue: menu palms, a reading lamp for book nights, bougainvillea at the door ---------- */
initMenuPalms($("#menu"), { reduced });
initReadingLamp($(".events__pin"), { reduced });
initPetals($("#visit"), { reduced });
initCurtains($(".ch--booth"), { reduced });
initFoosBall($(".ch--foos"), { reduced });
const reflection = initNeonReflection($(".foot__brand"), { getText: () => brandOf(lang), reduced });
listeners.push(() => reflection.localize());

/* ---------- Higgsfield videos ---------- */
// WebM (VP9) where the browser takes it, H.264 MP4 elsewhere (older Safari)
const VEXT = document.createElement("video").canPlayType('video/webm; codecs="vp9"') ? "webm" : "mp4";
$$("video[data-src]:not([src])").forEach((v) => (v.src = `${v.dataset.src}.${VEXT}`));
// keep a muted video paused and let a progress value (scroll) pick the frame
function scrubber(v, getP, { ease = 0.2 } = {}) {
  let primed = false, cur = 0, vis = false;
  const prime = () => {
    if (primed) return; primed = true; v.preload = "auto";
    const pr = v.play(); if (pr) pr.then(() => v.pause()).catch(() => {});
  };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) prime(); }, { rootMargin: "80% 0px" }).observe(v);
  (function tick() {
    requestAnimationFrame(tick);
    if (!vis || !v.duration || v.readyState < 1) return;
    const target = Math.min(v.duration - 0.04, Math.max(0, getP() * v.duration));
    cur += (target - cur) * ease;
    if (!v.seeking && Math.abs(v.currentTime - cur) > 0.025) v.currentTime = cur;
  })();
}

/* EVENINGS: ΠΟΙΗΣΗ rises out of the mud with the scroll */
const poiisi = $("#clayWord video");
if (poiisi && !reduced) scrubber(poiisi, () => Math.min(1, Math.max(0, (pagesProgress - 0.5) / 0.4)));

/* FOOSBALL: the clay replay loops while it's on screen */
const foosVid = $("video.foos__clay");
if (foosVid && !reduced) {
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { foosVid.preload = "auto"; foosVid.play().catch(() => {}); } else foosVid.pause(); }).observe(foosVid);
}

/* TOUR: scrolling walks you from the photo booth to the neon */
(function tour() {
  const v = $("#tourVid"), stops = $("#tourStops"), bar = $("#tourBar");
  if (!v) return;
  const STOPS = [
    { at: 0, el: "Ο φωτογραφικός θάλαμος", en: "The photo booth", fr: "Le photomaton", es: "El fotomatón", ar: "كشك الصور" },
    { at: 0.24, el: "Η γωνιά με τα βιβλία", en: "The book corner", fr: "Le coin lecture", es: "El rincón de lectura", ar: "ركن الكتب" },
    { at: 0.5, el: "Το μακρύ τραπέζι", en: "The long table", fr: "La grande table", es: "La mesa larga", ar: "الطاولة الطويلة" },
    { at: 0.8, el: "Το νέον και το ποδοσφαιράκι", en: "The neon and the foosball", fr: "Le néon et le baby-foot", es: "El neón y el futbolín", ar: "النيون وكرة الطاولة" },
  ];
  const LABEL = { el: "Μια βόλτα στη Βραζιλιάνα: ο φωτογραφικός θάλαμος, η γωνιά με τα βιβλία, το μακρύ τραπέζι, το νέον και το ποδοσφαιράκι",
    en: "A walk through Braziliana: the photo booth, the book corner, the long table, the neon and the foosball",
    fr: "Une visite de Braziliana : le photomaton, le coin lecture, la grande table, le néon et le baby-foot",
    es: "Un paseo por Braziliana: el fotomatón, el rincón de lectura, la mesa larga, el neón y el futbolín",
    ar: "جولة في Braziliana: كشك الصور، ركن الكتب، الطاولة الطويلة، النيون وكرة الطاولة" };
  v.src = `assets/video/${matchMedia("(max-width: 900px)").matches ? "tour-s" : "tour"}.${VEXT}`;
  let p = 0, on = -1;
  const render = () => {
    stops.innerHTML = STOPS.map((s, i) => `<li class="${i === on ? "is-on" : ""}">${s[lang] ?? s.en}</li>`).join("");
    v.setAttribute("aria-label", LABEL[lang] ?? LABEL.en);
  };
  render(); listeners.push(render);
  if (reduced) { v.controls = true; return; }
  ScrollTrigger.create({ trigger: "#tour", start: "top top", end: "bottom bottom", onUpdate: (st) => {
    p = st.progress; bar.style.transform = `scaleX(${p})`;
    let k = 0; STOPS.forEach((s, i) => { if (p >= s.at) k = i; });
    if (k !== on) { on = k; $$("#tourStops li").forEach((li, i) => li.classList.toggle("is-on", i === on)); }
  } });
  scrubber(v, () => p, { ease: 0.16 });
  gsap.fromTo(".tour__frame", { y: 120, rotation: 4, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, ease: "expo.out", duration: 1.4, scrollTrigger: { trigger: "#tour", start: "top 75%" } });
  gsap.fromTo(".tour__copy > *", { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, ease: "expo.out", duration: 1.1, scrollTrigger: { trigger: "#tour", start: "top 60%" } });
})();

/* HERO: in the evening and at night (Athens time) the diorama's lights come on for real.
   The AI video's neon was misspelled, so its tubes were painted out frame by frame and the
   site's own neon (in the visitor's language) rides on the tracked position instead. */
(function heroLights() {
  const box = $(".hero__box"), v = $(".hero__vid"), neon = $(".hero__mini-neon");
  if (!box || !v || reduced) return;
  const phase = $("#hero").dataset.phase;
  if (phase !== "evening" && phase !== "night") return;
  const ua = navigator.userAgent, webkitOnly = /iP(hone|ad|od)/.test(ua) || (/Safari/.test(ua) && !/Chrome|Chromium|Edg|Android/.test(ua));
  if (webkitOnly || !v.canPlayType('video/webm; codecs="vp9"')) return; // no alpha video there: keep the still
  const hold = phase === "night" ? TRACK.length - 1 : VSPOTS.eveningFrame;
  let ratio = 0;
  const measure = () => { neon.style.fontSize = "100px"; ratio = neon.offsetWidth / 100; neon.style.fontSize = ""; };
  function place(f) {
    const t = TRACK[Math.max(0, Math.min(TRACK.length - 1, f))]; if (!t) return;
    const [cx, cy, w, ang, lit] = t, bw = box.clientWidth;
    neon.style.left = `${cx * 100}%`; neon.style.top = `${cy * 100}%`;
    box.style.setProperty("--fs", `${(w * bw) / (ratio || 6)}px`);
    box.style.setProperty("--skew", `${ang}deg`);
    neon.style.opacity = lit;
  }
  v.src = "assets/video/hero-lights.webm";
  v.preload = "auto";
  v.addEventListener("loadeddata", () => {
    gsap.killTweensOf(neon); measure(); place(0);
    box.classList.add("is-video");
    spotOverride = VSPOTS[phase]; renderSpots();
    v.play().catch(() => {});
    (function follow() {
      const f = Math.round(v.currentTime * 24);
      if (f >= hold || v.ended) { v.pause(); place(hold); return; }
      place(f); requestAnimationFrame(follow);
    })();
  }, { once: true });
  listeners.push(() => requestAnimationFrame(() => { measure(); place(v.paused ? hold : Math.round(v.currentTime * 24)); }));
  addEventListener("resize", () => place(v.paused ? hold : Math.round(v.currentTime * 24)));
})();
