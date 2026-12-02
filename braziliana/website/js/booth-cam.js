// A working photo booth: the visitor's own camera, four shots on a countdown, printed as a
// Braziliana strip they can download. Everything stays in the browser: nothing is uploaded.
const TXT = {
  el: { open: "Βγάλε τη δική σου λωρίδα", ask: "Θα ανοίξει η κάμερά σου. Οι φωτογραφίες μένουν μόνο στη συσκευή σου.", start: "Ξεκίνα", ready: "Κοίτα την κάμερα", save: "Κατέβασε τη λωρίδα", again: "Ξανά", close: "Κλείσιμο", denied: "Δεν δόθηκε πρόσβαση στην κάμερα. Μπορείς να την επιτρέψεις από τις ρυθμίσεις του browser.", nocam: "Δεν βρέθηκε κάμερα σε αυτή τη συσκευή.", place: "Αρκάδων 4 · Άνω Πετράλωνα" },
  en: { open: "Take your own strip", ask: "Your camera will open. The photos stay on your device only.", start: "Start", ready: "Look at the camera", save: "Download the strip", again: "Again", close: "Close", denied: "Camera access was not allowed. You can allow it in your browser settings.", nocam: "No camera was found on this device.", place: "Arkadon 4 · Ano Petralona" },
  fr: { open: "Faites votre bande photo", ask: "Votre caméra va s'ouvrir. Les photos restent sur votre appareil.", start: "Commencer", ready: "Regardez la caméra", save: "Télécharger la bande", again: "Recommencer", close: "Fermer", denied: "L'accès à la caméra a été refusé. Vous pouvez l'autoriser dans les réglages du navigateur.", nocam: "Aucune caméra trouvée sur cet appareil.", place: "Arkadon 4 · Ano Petralona" },
  es: { open: "Haz tu propia tira", ask: "Se abrirá tu cámara. Las fotos se quedan solo en tu dispositivo.", start: "Empezar", ready: "Mira a la cámara", save: "Descargar la tira", again: "Otra vez", close: "Cerrar", denied: "No se permitió el acceso a la cámara. Puedes activarlo en los ajustes del navegador.", nocam: "No se encontró ninguna cámara en este dispositivo.", place: "Arkadon 4 · Ano Petralona" },
  ar: { open: "التقط شريط صورك", ask: "ستُفتح الكاميرا. تبقى الصور على جهازك فقط.", start: "ابدأ", ready: "انظر إلى الكاميرا", save: "تنزيل الشريط", again: "مرة أخرى", close: "إغلاق", denied: "لم يُسمح بالوصول إلى الكاميرا. يمكنك السماح بذلك من إعدادات المتصفح.", nocam: "لم يتم العثور على كاميرا في هذا الجهاز.", place: "أركادون 4 · آنو بيترالونا" },
};

export function initBoothCam({ trigger, getLang, getBrand, reduced = false }) {
  const t = () => TXT[getLang()] ?? TXT.en;
  if (!navigator.mediaDevices?.getUserMedia) { trigger.hidden = true; return { localize() {} }; }

  const dlg = document.createElement("div");
  dlg.className = "cam"; dlg.hidden = true;
  dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true");
  dlg.innerHTML = `
    <div class="cam__card">
      <button class="cam__x" type="button" data-act="close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="cam__stage">
        <video class="cam__video" playsinline muted></video>
        <div class="cam__count" aria-live="assertive"></div>
        <div class="cam__flash"></div>
        <ol class="cam__dots"><li></li><li></li><li></li><li></li></ol>
        <p class="cam__msg"></p>
      </div>
      <div class="cam__result" hidden><img class="cam__strip" alt="" /></div>
      <div class="cam__actions">
        <button class="btn btn--primary" type="button" data-act="start"></button>
        <a class="btn btn--primary" data-act="save" hidden></a>
        <button class="btn btn--glass" type="button" data-act="again" hidden></button>
      </div>
    </div>`;
  document.body.appendChild(dlg);
  const $ = (s) => dlg.querySelector(s);
  const video = $(".cam__video"), count = $(".cam__count"), flash = $(".cam__flash"), msg = $(".cam__msg");
  const dots = [...dlg.querySelectorAll(".cam__dots li")];
  let stream = null, busy = false, url = null;

  function localize() {
    const s = t();
    (trigger.querySelector("span") ?? trigger).textContent = s.open;
    $('[data-act="start"]').textContent = s.start;
    $('[data-act="save"]').textContent = s.save;
    $('[data-act="again"]').textContent = s.again;
    $(".cam__x").setAttribute("aria-label", s.close);
    dlg.setAttribute("aria-label", s.open);
    if (!busy && !stream) msg.textContent = s.ask;
  }
  localize();

  function stop() { stream?.getTracks().forEach((tr) => tr.stop()); stream = null; video.srcObject = null; }
  function close() {
    stop(); busy = false; dlg.hidden = true; document.documentElement.style.overflow = "";
    window.__lenis?.start(); trigger.focus();
  }
  function reset() {
    $(".cam__result").hidden = true; $(".cam__stage").hidden = false;
    $('[data-act="start"]').hidden = false; $('[data-act="save"]').hidden = true; $('[data-act="again"]').hidden = true;
    dots.forEach((d) => d.classList.remove("is-done")); count.textContent = ""; msg.textContent = t().ask;
  }
  function open() {
    reset(); dlg.hidden = false; document.documentElement.style.overflow = "hidden"; window.__lenis?.stop();
    $('[data-act="start"]').focus();
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function shoot() {
    if (busy) return;
    busy = true; $('[data-act="start"]').hidden = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
    } catch (e) {
      busy = false; $('[data-act="start"]').hidden = false;
      msg.textContent = e && e.name === "NotFoundError" ? t().nocam : t().denied;
      return;
    }
    video.srcObject = stream; await video.play().catch(() => {});
    msg.textContent = t().ready;
    await wait(700);
    const shots = [];
    for (let k = 0; k < 4; k++) {
      for (const n of [3, 2, 1]) { count.textContent = n; count.classList.remove("is-pop"); void count.offsetWidth; count.classList.add("is-pop"); await wait(reduced ? 500 : 700); }
      count.textContent = "";
      shots.push(grab());
      flash.classList.remove("is-on"); void flash.offsetWidth; flash.classList.add("is-on");
      dots[k].classList.add("is-done");
      await wait(450);
    }
    stop();
    const blob = await print(shots);
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    $(".cam__strip").src = url;
    const save = $('[data-act="save"]');
    save.href = url; save.download = `braziliana-${new Date().toISOString().slice(0, 10)}.png`;
    $(".cam__stage").hidden = true; $(".cam__result").hidden = false;
    save.hidden = false; $('[data-act="again"]').hidden = false;
    busy = false;
  }

  // a 4:3 frame from the live video, mirrored like a mirror, in the booth's warm black and white
  function grab() {
    const w = 600, h = 450, c = document.createElement("canvas");
    c.width = w; c.height = h;
    const g = c.getContext("2d");
    const vw = video.videoWidth || 640, vh = video.videoHeight || 480;
    const s = Math.max(w / vw, h / vh), dw = vw * s, dh = vh * s;
    g.translate(w, 0); g.scale(-1, 1);
    g.filter = "grayscale(1) contrast(1.15) brightness(1.05) sepia(0.18)";
    g.drawImage(video, (w - dw) / 2, (h - dh) / 2, dw, dh);
    return c;
  }

  async function print(shots) {
    await document.fonts.ready;
    const fw = 600, fh = 450, pad = 36, gap = 22, foot = 190;
    const c = document.createElement("canvas");
    c.width = fw + pad * 2; c.height = pad + shots.length * (fh + gap) - gap + foot;
    const g = c.getContext("2d");
    g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, c.width, c.height);
    shots.forEach((s, k) => g.drawImage(s, pad, pad + k * (fh + gap)));
    const y = c.height - foot + 70;
    g.textAlign = "center";
    g.font = `300 64px Comfortaa, sans-serif`;
    g.shadowColor = "#ff3d6e"; g.shadowBlur = 18; g.fillStyle = "#ff3d6e";
    g.fillText(getBrand(), c.width / 2, y);
    g.shadowBlur = 0; g.fillStyle = "#20243a";
    g.font = `700 24px "Sofia Sans", sans-serif`;
    const d = new Date(), dd = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
    g.fillText(`${t().place} · ${dd}`, c.width / 2, y + 50);
    return new Promise((r) => c.toBlob(r, "image/png"));
  }

  trigger.addEventListener("click", open);
  dlg.addEventListener("click", (e) => {
    const a = e.target.closest("[data-act]")?.dataset.act;
    if (a === "close" || e.target === dlg) close();
    if (a === "start") shoot();
    if (a === "again") { reset(); shoot(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !dlg.hidden) close(); });
  return { localize };
}
