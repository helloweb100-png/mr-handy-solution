/* =========================================================
   Mr Handy Solution · script.js
   Vanilla JS, sin librerías. Un solo bucle rAF para todo lo
   ligado al scroll y al tiempo. El contenido es visible por
   defecto: cada efecto es una mejora con respaldo.
   ========================================================= */
"use strict";

/* ---- Número de WhatsApp (única fuente). Vacío = se oculta todo lo de WhatsApp ---- */
const WHATSAPP_NUMBER = "525616622477";

(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  const root = document.documentElement;
  const body = document.body;
  let W = window.innerWidth, H = window.innerHeight;
  let scrollY = window.scrollY || 0;
  let dirty = true;

  /* ================= WhatsApp ================= */
  const hasWA = !!String(WHATSAPP_NUMBER).trim();
  const waUrl = (msg) => "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
  if (!hasWA) {
    root.classList.add("is-nowa");
    const nw = $("#qfNoWa"); if (nw) nw.hidden = false;
  } else {
    $$("a[data-wa]").forEach((a) => {
      a.href = waUrl(a.getAttribute("data-wa-msg") || "Hola, quiero información de Mr Handy Solution.");
      a.target = "_blank"; a.rel = "noopener";
    });
  }

  /* ================= Cargador ================= */
  const loader = $("#loader");
  let loaderOpened = false;
  function openLoader() {
    if (loaderOpened) return;
    loaderOpened = true;
    if (loader) loader.classList.add("is-done");
    body.classList.add("is-ready");
    setTimeout(() => loader && loader.classList.add("is-gone"), 900);
  }
  if (reduce || !loader) {
    if (loader) loader.classList.add("is-gone");
    body.classList.add("is-ready");
    loaderOpened = true;
  } else {
    const fill = $("#loaderFill"), pct = $("#loaderPct"), txt = $("#loaderTxt");
    const t0 = performance.now();
    (function tickLoader(now) {
      const t = clamp((now - t0) / 1400);
      const v = Math.round(easeInOut(t) * 100);
      if (fill) fill.style.transform = "scaleX(" + v / 100 + ")";
      if (pct) pct.textContent = String(v).padStart(3, "0") + "%";
      if (txt) txt.textContent = v < 33 ? "Trazando el plano…" : v < 66 ? "Nivelando…" : "Acabados finales…";
      if (t < 1 && !loaderOpened) requestAnimationFrame(tickLoader);
    })(t0);
    setTimeout(openLoader, 1500);
  }
  window.addEventListener("load", () => { setTimeout(openLoader, 1600); });
  setTimeout(openLoader, 1750);

  /* ================= Revelado + respaldo por geometría ================= */
  const revealList = $$("[data-reveal], .chips--pop");
  function reveal(el) {
    if (el.classList.contains("is-in")) return;
    el.classList.add("is-in");
    if (el.matches(".stats li")) countUp($("b", el));
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    revealList.forEach((el) => io.observe(el));
  }
  function geoReveal() {
    for (let i = 0; i < revealList.length; i++) {
      const el = revealList[i];
      if (el.classList.contains("is-in")) continue;
      const r = el.getBoundingClientRect();
      if (r.top < H * 0.95 && r.bottom > 0) reveal(el);
    }
  }
  setTimeout(() => { geoReveal(); }, 2000);
  setTimeout(() => { geoReveal(); }, 4500);

  function countUp(b) {
    if (!b || b.dataset.done) return;
    b.dataset.done = "1";
    const end = parseInt(b.getAttribute("data-count"), 10) || 0;
    if (reduce) { b.textContent = end; return; }
    const t0 = performance.now();
    (function step(now) {
      const t = clamp((now - t0) / 1400);
      const e = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      b.textContent = Math.round(end * e);
      if (t < 1) requestAnimationFrame(step); else b.textContent = end;
    })(t0);
  }

  /* ================= Barra de progreso, nivel de burbuja ================= */
  const progressBar = $("#progress span");
  const bubble = $("#levelBubble"), levelLabel = $("#levelLabel");
  let levelName = "OBRA NEGRA";
  const secServ = $("#servicios"), secMet = $("#proceso");
  function updateProgress() {
    const max = Math.max(1, document.documentElement.scrollHeight - H);
    const p = clamp(scrollY / max);
    if (progressBar) progressBar.style.transform = "scaleX(" + p + ")";
    if (bubble && W >= 1200) {
      bubble.style.transform = "translateY(" + p * (180 - 22) + "px)";
      const mid = scrollY + H * 0.5;
      const sTop = secServ ? secServ.getBoundingClientRect().top + scrollY : 1e9;
      const mTop = secMet ? secMet.getBoundingClientRect().top + scrollY : 1e9;
      const name = mid < sTop ? "OBRA NEGRA" : mid < mTop ? "OBRA GRIS" : "ACABADOS";
      if (name !== levelName) {
        levelName = name;
        levelLabel.classList.add("is-fade");
        setTimeout(() => { levelLabel.textContent = name; levelLabel.classList.remove("is-fade"); }, 220);
      }
    }
  }

  /* ================= Header / menú móvil ================= */
  const burger = $("#burger"), menu = $("#menu");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false); });

  /* ================= Cursor ================= */
  const cursor = $("#cursor");
  const mouse = { x: W / 2, y: H / 2, cx: W / 2, cy: H / 2, nx: 0, ny: 0, sx: 0, sy: 0 };
  if (finePointer) {
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      mouse.nx = e.clientX / W - 0.5; mouse.ny = e.clientY / H - 0.5;
      if (cursor) {
        cursor.classList.add("is-on");
        cursor.classList.toggle("is-big", !!e.target.closest && !!e.target.closest("a,button,summary,label,.tile,.scard"));
      }
    }, { passive: true });
    document.addEventListener("mouseleave", () => cursor && cursor.classList.remove("is-on"));
    /* Botones magnéticos */
    $$("[data-magnetic]").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 16;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 16;
        b.style.translate = clamp(dx, -8, 8).toFixed(1) + "px " + clamp(dy, -8, 8).toFixed(1) + "px";
      });
      b.addEventListener("mouseleave", () => { b.style.translate = ""; });
    });
    /* Inclinación 3D del bento */
    $$(".bx").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 12 + "deg");
        b.style.setProperty("--rx", -((e.clientY - r.top) / r.height - 0.5) * 12 + "deg");
      });
      b.addEventListener("mouseleave", () => { b.style.setProperty("--rx", "0deg"); b.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ================= Palabra rotativa del hero ================= */
  const swapWord = $("#swapWord");
  if (swapWord && !reduce) {
    const words = ["plomería", "electricidad", "tablaroca", "pintura", "impermeabilización", "herrería", "aire acondicionado", "cerrajería", "carpintería", "obra civil"];
    let wi = 0;
    setInterval(() => {
      if (document.hidden) return;
      swapWord.classList.add("is-out");
      setTimeout(() => {
        wi = (wi + 1) % words.length;
        swapWord.textContent = words[wi];
        swapWord.classList.remove("is-out");
        swapWord.classList.add("is-pre");
        void swapWord.offsetWidth;
        swapWord.classList.remove("is-pre");
      }, 460);
    }, 2200);
  }

  /* ================= Hero: canvas de plano ================= */
  const hero = $("#inicio");
  const cv = $("#plano");
  const ctx = cv && cv.getContext ? cv.getContext("2d") : null;
  let cw = 0, ch = 0, dpr = 1, parts = [], cotas = [], lastCota = 0, heroVisible = true;
  const COTA_TXT = ["2.40 m", "3.60 m", "0.90 m", "45°", "Ø 15", "1.20 m", "4.80 m", "R 0.30", "2.10 m", "90°"];
  const PCOL = ["228,22,28", "21,155,255", "244,246,248"];
  function sizeCanvas() {
    if (!ctx) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = hero.clientWidth; ch = hero.clientHeight;
    cv.width = cw * dpr; cv.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(W < 768 ? 40 : 90, Math.round((cw * ch) / 16000));
    parts = [];
    for (let i = 0; i < n; i++) parts.push({
      x: Math.random() * cw, y: Math.random() * ch, vy: 0.12 + Math.random() * 0.3,
      ph: Math.random() * 6.28, amp: 6 + Math.random() * 14, r: 0.8 + Math.random() * 1.6,
      c: PCOL[(Math.random() * 3) | 0], a: 0.25 + Math.random() * 0.5
    });
  }
  function drawGrid(ox, oy) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(21,155,255,.05)";
    ctx.beginPath();
    for (let x = ((ox % 36) + 36) % 36; x < cw; x += 36) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, ch); }
    for (let y = ((oy % 36) + 36) % 36; y < ch; y += 36) { ctx.moveTo(0, y + 0.5); ctx.lineTo(cw, y + 0.5); }
    ctx.stroke();
    ctx.strokeStyle = "rgba(21,155,255,.10)";
    ctx.beginPath();
    for (let x = ((ox % 180) + 180) % 180; x < cw; x += 180) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, ch); }
    for (let y = ((oy % 180) + 180) % 180; y < ch; y += 180) { ctx.moveTo(0, y + 0.5); ctx.lineTo(cw, y + 0.5); }
    ctx.stroke();
  }
  function spawnCota(now) {
    if (cotas.length >= 5) return;
    const h = Math.random() < 0.6;
    const len = 120 + Math.random() * 200;
    cotas.push({
      h, len, t0: now,
      x: Math.round((Math.random() * Math.max(1, cw - (h ? len : 0))) / 36) * 36,
      y: Math.round((Math.random() * Math.max(1, ch - (h ? 0 : len))) / 36) * 36,
      txt: COTA_TXT[(Math.random() * COTA_TXT.length) | 0]
    });
  }
  function drawCota(c, now) {
    const age = now - c.t0, dur = 900, hold = 2400, fade = 600;
    const a = age < dur + hold ? 1 : 1 - (age - dur - hold) / fade;
    if (a <= 0) return false;
    const p = easeOut(clamp(age / dur));
    const x2 = c.x + (c.h ? c.len * p : 0), y2 = c.y + (c.h ? 0 : c.len * p);
    ctx.strokeStyle = "rgba(255,184,28," + (a * 0.75).toFixed(3) + ")";
    ctx.fillStyle = "rgba(255,184,28," + (a * 0.9).toFixed(3) + ")";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(x2, y2);
    const tk = 7;
    if (c.h) { ctx.moveTo(c.x, c.y - tk); ctx.lineTo(c.x, c.y + tk); ctx.moveTo(x2, y2 - tk); ctx.lineTo(x2, y2 + tk); }
    else { ctx.moveTo(c.x - tk, c.y); ctx.lineTo(c.x + tk, c.y); ctx.moveTo(x2 - tk, y2); ctx.lineTo(x2 + tk, y2); }
    if (p > 0.98) {
      if (c.h) { ctx.moveTo(c.x + 9, c.y - 4); ctx.lineTo(c.x, c.y); ctx.lineTo(c.x + 9, c.y + 4); ctx.moveTo(x2 - 9, y2 - 4); ctx.lineTo(x2, y2); ctx.lineTo(x2 - 9, y2 + 4); }
      else { ctx.moveTo(c.x - 4, c.y + 9); ctx.lineTo(c.x, c.y); ctx.lineTo(c.x + 4, c.y + 9); ctx.moveTo(x2 - 4, y2 - 9); ctx.lineTo(x2, y2); ctx.lineTo(x2 + 4, y2 - 9); }
    }
    ctx.stroke();
    if (p > 0.98) {
      ctx.font = "500 11px 'JetBrains Mono', monospace";
      const mx = (c.x + x2) / 2, my = (c.y + y2) / 2;
      const tw = ctx.measureText(c.txt).width;
      ctx.fillStyle = "rgba(5,6,8," + (a * 0.85).toFixed(3) + ")";
      ctx.fillRect(mx - tw / 2 - 5, my - 9, tw + 10, 18);
      ctx.fillStyle = "rgba(255,184,28," + a.toFixed(3) + ")";
      ctx.textBaseline = "middle"; ctx.textAlign = "center";
      ctx.fillText(c.txt, mx, my + 0.5);
    }
    return true;
  }
  function drawCanvas(now) {
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, ch);
    const ox = -mouse.sx * 14, oy = -mouse.sy * 14 - scrollY * 0.05;
    drawGrid(ox, oy);
    /* barrido */
    const cyc = now % 7000, st = cyc / 2400;
    if (st < 1 && !reduce) {
      const sx = st * (cw + 260) - 130;
      const g = ctx.createLinearGradient(sx - 130, 0, sx, 0);
      g.addColorStop(0, "rgba(21,155,255,0)"); g.addColorStop(1, "rgba(21,155,255,.16)");
      ctx.fillStyle = g; ctx.fillRect(sx - 130, 0, 130, ch);
      ctx.fillStyle = "rgba(25,195,255,.55)"; ctx.fillRect(sx - 1, 0, 1.5, ch);
    }
    /* cotas */
    ctx.save(); ctx.translate(ox, oy);
    if (!reduce && now - lastCota > 1400) { lastCota = now; spawnCota(now); }
    cotas = cotas.filter((c) => drawCota(c, now));
    ctx.restore();
    /* partículas */
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (!reduce) { p.y -= p.vy; if (p.y < -10) { p.y = ch + 10; p.x = Math.random() * cw; } }
      const x = p.x + Math.sin(now / 1400 + p.ph) * p.amp * 0.4;
      ctx.fillStyle = "rgba(" + p.c + "," + p.a + ")";
      ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.fill();
    }
  }
  if ("IntersectionObserver" in window && hero) {
    new IntersectionObserver((es) => { heroVisible = es[0].isIntersecting; }).observe(hero);
  }

  /* ================= Escena 3D del hero ================= */
  const tilt = $("#sceneTilt");
  let rotX = 0, rotY = 0;
  function updateScene(now) {
    if (!tilt) return;
    const idleY = reduce ? 0 : Math.sin((now / 9000) * 6.2832) * 5;
    const idleX = reduce ? 0 : Math.cos((now / 9000) * 6.2832) * 2.5;
    const tY = clamp(mouse.sx, -0.5, 0.5) * 16 + idleY;
    const tX = -clamp(mouse.sy, -0.5, 0.5) * 16 + idleX;
    rotY = lerp(rotY, tY, 0.06); rotX = lerp(rotX, tX, 0.06);
    tilt.style.transform = "rotateX(" + rotX.toFixed(2) + "deg) rotateY(" + rotY.toFixed(2) + "deg)";
  }

  /* ================= Cintas ================= */
  const cintas = $$(".cinta").map((c) => {
    const track = $(".cinta__track", c);
    track.innerHTML += track.innerHTML;
    $$("span", track).forEach((s) => s.removeAttribute("aria-hidden"));
    c.classList.add("is-js");
    return { el: c, track, dir: parseInt(c.dataset.dir, 10) || -1, half: 0 };
  });
  function measureCintas() { cintas.forEach((c) => { c.half = c.track.scrollWidth / 2; }); }
  function updateCintas(now) {
    cintas.forEach((c) => {
      if (!c.half) return;
      const v = reduce ? 0 : (now * 0.04 + scrollY * 0.5);
      const m = v % c.half;
      c.track.style.transform = "translate3d(" + (c.dir < 0 ? -m : m - c.half).toFixed(1) + "px,0,0)";
    });
  }

  /* ================= Propuesta: scrub por palabras + transición ================= */
  const propT = $(".prop__t");
  let words = [];
  const cDim = [58, 66, 80], cLight = [244, 246, 248], cRed = [228, 22, 28], cBlue = [21, 155, 255];
  function wrapWords(node, col) {
    Array.from(node.childNodes).forEach((ch) => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach((tk) => {
          if (!tk) return;
          if (/^\s+$/.test(tk)) frag.appendChild(document.createTextNode(tk));
          else { const s = document.createElement("span"); s.className = "w"; s.textContent = tk; s.__c = col; frag.appendChild(s); words.push(s); }
        });
        node.replaceChild(frag, ch);
      } else if (ch.nodeType === 1) {
        wrapWords(ch, ch.dataset.c === "r" ? cRed : ch.dataset.c === "b" ? cBlue : col);
      }
    });
  }
  if (propT && !reduce) { wrapWords(propT, cLight); }
  const mix = (a, b, t) => "rgb(" + Math.round(lerp(a[0], b[0], t)) + "," + Math.round(lerp(a[1], b[1], t)) + "," + Math.round(lerp(a[2], b[2], t)) + ")";
  function updateScrub() {
    if (!words.length) return;
    const r = propT.getBoundingClientRect();
    if (r.bottom < -50 || r.top > H + 50) {
      if (r.bottom < 0) words.forEach((w) => { if (w.__t !== 1) { w.style.color = mix(cDim, w.__c, 1); w.__t = 1; } });
      return;
    }
    words.forEach((w) => {
      const wr = w.getBoundingClientRect();
      const cy = wr.top + wr.height / 2;
      const t = clamp((H * 0.78 - cy) / (H * 0.12));
      w.style.color = mix(cDim, w.__c, t);
      w.__t = t;
    });
  }

  /* ================= Servicios: pista horizontal con fijado ================= */
  const serv = $("#servicios"), servTrack = $("#servTrack"), servView = $("#servView");
  const cards = $$(".scard", servTrack);
  const servCount = $("#servCount"), servBar = $("#servBar"), servDots = $("#servDots");
  let pinServ = false, servDist = 0, cardGeo = [], activeCard = -1;
  cards.forEach(() => { const i = document.createElement("i"); servDots.appendChild(i); });
  const dots = $$("i", servDots);
  function setActiveCard(i) {
    if (i === activeCard) return;
    activeCard = i;
    cards.forEach((c, k) => c.classList.toggle("is-active", k === i));
    dots.forEach((d, k) => d.classList.toggle("on", k === i));
    if (servCount) servCount.textContent = String(i + 1).padStart(2, "0");
  }
  function setupServ() {
    const want = !reduce && W >= 1024;
    serv.classList.toggle("is-pin", want);
    pinServ = want;
    if (want) {
      servTrack.style.transform = "";
      const tw = servTrack.scrollWidth;
      servDist = Math.max(0, tw - W);
      serv.style.setProperty("--pin-h", Math.round(H + servDist) + "px");
      cardGeo = cards.map((c) => ({ l: c.offsetLeft, w: c.offsetWidth }));
    } else {
      serv.style.removeProperty("--pin-h");
      servTrack.style.transform = "";
      cards.forEach((c) => { c.style.removeProperty("--ry"); c.style.removeProperty("--sc"); });
    }
  }
  function updateServ() {
    const r = serv.getBoundingClientRect();
    const p = clamp((H - r.top) / (H * 0.75));
    serv.style.setProperty("--p", p.toFixed(3));
    if (pinServ) {
      const span = Math.max(1, serv.offsetHeight - H);
      const pr = clamp(-r.top / span);
      const tx = -pr * servDist;
      servTrack.style.transform = "translate3d(" + tx.toFixed(1) + "px,0,0)";
      let best = 0, bd = 1e9;
      cards.forEach((c, i) => {
        const g = cardGeo[i];
        const cx = g.l + g.w / 2 + tx;
        const d = clamp((cx - W / 2) / (W / 2), -1, 1);
        const ad = Math.abs(d);
        c.style.setProperty("--ry", (-d * 9).toFixed(2) + "deg");
        c.style.setProperty("--sc", (0.92 + 0.08 * (1 - ad)).toFixed(3));
        if (ad < bd) { bd = ad; best = i; }
      });
      setActiveCard(best);
      if (servBar) servBar.style.transform = "scaleX(" + Math.max(0.06, pr) + ")";
    }
  }
  function updateServScroll() {
    if (pinServ) return;
    const vr = servView.getBoundingClientRect();
    const mid = vr.left + vr.width / 2;
    let best = 0, bd = 1e9;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bd) { bd = d; best = i; }
    });
    setActiveCard(best);
    const maxS = Math.max(1, servView.scrollWidth - servView.clientWidth);
    if (servBar) servBar.style.transform = "scaleX(" + Math.max(0.06, servView.scrollLeft / maxS) + ")";
  }
  servView.addEventListener("scroll", () => { requestAnimationFrame(updateServScroll); }, { passive: true });

  /* ================= Lofts: foto que se abre en grande ================= */
  const loft = $("#lofts"), loftPin = $("#loftPin") || $("#lofts"), loftMedia = $("#loftMedia"), loftTxt = $("#loftTxt"), loftCta = $("#loftCta");
  const hots = $$("#hot .hot__p");
  let pinLoft = false;
  function setupLoft() {
    const want = !reduce && W >= 768;
    loft.classList.toggle("is-pin", want);
    pinLoft = want;
    if (!want) {
      ["--iy", "--ix", "--r", "--is", "--ov", "--tx", "--ty", "--ts"].forEach((k) => loft.style.removeProperty(k));
      loftTxt.style.opacity = ""; loftTxt.style.transform = "";
      hots.forEach((h) => h.classList.remove("on")); loftCta.classList.remove("on");
    }
  }
  function updateLoft() {
    if (!pinLoft) return;
    const r = loftPin.getBoundingClientRect();
    const span = Math.max(1, loftPin.offsetHeight - H);
    const p = clamp(-r.top / span);
    const e = easeInOut(clamp((p - 0.25) / 0.3));
    const st = loftMedia.style;
    st.setProperty("--iy", lerp(20, 0, e).toFixed(2) + "%");
    st.setProperty("--ix", lerp(28, 0, e).toFixed(2) + "%");
    st.setProperty("--r", lerp(28, 0, e).toFixed(1) + "px");
    st.setProperty("--is", lerp(1.25, 1, e).toFixed(3));
    loft.style.setProperty("--ov", lerp(0.65, 0.35, e).toFixed(3));
    const ts = lerp(1, 0.6, e);
    const w = loftTxt.offsetWidth, h = loftTxt.offsetHeight;
    const tx = lerp(0, -(W / 2) + (w * ts) / 2 + W * 0.06, e);
    const ty = lerp(0, -(H / 2) + (h * ts) / 2 + H * 0.09, e);
    loftTxt.style.opacity = clamp((H - r.top) / (H * 0.5)).toFixed(2);
    loftTxt.style.transform = "translate(-50%,-50%) translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) scale(" + ts.toFixed(3) + ")";
    hots.forEach((hp) => hp.classList.toggle("on", p >= parseFloat(hp.dataset.th)));
    loftCta.classList.toggle("on", p >= 0.93);
  }
  const bandImg = $(".band img");
  function updateBand() {
    if (!bandImg) return;
    const band = bandImg.parentElement, r = band.getBoundingClientRect();
    if (r.bottom < 0 || r.top > H) return;
    const off = clamp((H / 2 - (r.top + r.height / 2)) * 0.1, -r.height * 0.08, r.height * 0.08);
    bandImg.style.setProperty("--py", (-r.height * 0.08 + off).toFixed(1) + "px");
  }

  /* ================= Método: línea de tiempo ================= */
  const metRight = $("#metRight"), tlFg = $("#tlFg"), tlMark = $("#tlMark");
  const steps = $$("#steps .step");
  function updateMetodo() {
    const r = metRight.getBoundingClientRect();
    if (r.bottom < -100 || r.top > H + 100) return;
    const maxY = Math.max(1, r.height - 28);
    const y = clamp(H * 0.55 - r.top, 0, maxY);
    const p = y / maxY;
    tlFg.style.strokeDashoffset = (1 - p).toFixed(4);
    tlMark.style.transform = "translateY(" + y.toFixed(1) + "px)";
    let hot = -1;
    steps.forEach((s, i) => { if (s.getBoundingClientRect().top <= H * 0.55) hot = i; });
    steps.forEach((s, i) => s.classList.toggle("is-hot", i === hot));
  }

  /* ================= Galería: parallax + lightbox ================= */
  const tiles = $$("#mosaic .tile");
  function updateTiles() {
    tiles.forEach((t) => {
      const fr = t.firstElementChild.querySelector(".tile__frame");
      const r = fr.getBoundingClientRect();
      if (r.bottom < -80 || r.top > H + 80) return;
      const py = clamp((H / 2 - (r.top + r.height / 2)) * 0.06, -r.height * 0.07, r.height * 0.07);
      fr.firstElementChild.style.setProperty("--py", py.toFixed(1) + "px");
    });
  }
  const lb = $("#lb"), lbImg = $("#lbImg"), lbBg = $("#lbBg"), lbCount = $("#lbCount");
  let lbIndex = 0, lbOpener = null, lbOpen = false;
  const thumbOf = (i) => tiles[i].querySelector("img");
  function lbSet(i) {
    lbIndex = (i + tiles.length) % tiles.length;
    const th = thumbOf(lbIndex);
    lbImg.src = th.currentSrc || th.src;
    lbImg.alt = th.alt;
    lbImg.classList.toggle("is-crop", tiles[lbIndex].classList.contains("tile--crop"));
    lbCount.textContent = String(lbIndex + 1).padStart(2, "0") + " / " + String(tiles.length).padStart(2, "0");
  }
  function flipFrom(rect, reverse, done) {
    const to = lbImg.getBoundingClientRect();
    if (!rect || !to.width || !lbImg.animate || reduce) { if (done) done(); return; }
    const sx = rect.width / to.width, sy = rect.height / to.height;
    const dx = rect.left + rect.width / 2 - (to.left + to.width / 2);
    const dy = rect.top + rect.height / 2 - (to.top + to.height / 2);
    const small = "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ")";
    const a = lbImg.animate(reverse ? [{ transform: "none" }, { transform: small }] : [{ transform: small }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" });
    a.onfinish = () => { if (done) done(); };
  }
  async function openLb(i, opener) {
    lbOpener = opener; lbOpen = true;
    lbSet(i);
    lb.hidden = false;
    body.style.overflow = "hidden";
    try { await lbImg.decode(); } catch (e) { /* sigue */ }
    lb.classList.add("is-open");
    flipFrom(thumbOf(lbIndex).getBoundingClientRect(), false);
    $("#lbClose").focus();
  }
  function closeLb() {
    if (!lbOpen) return;
    lbOpen = false;
    lb.classList.remove("is-open");
    const finish = () => { lb.hidden = true; body.style.overflow = ""; if (lbOpener) lbOpener.focus({ preventScroll: true }); };
    const th = thumbOf(lbIndex), r = th.getBoundingClientRect();
    if (r.bottom > 0 && r.top < H) flipFrom(r, true, finish); else finish();
  }
  function stepLb(d) {
    if (lbImg.animate && !reduce) lbImg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "both" }).onfinish = () => {
      lbSet(lbIndex + d);
      lbImg.decode().catch(() => {}).then(() => lbImg.animate([{ opacity: 0, transform: "translateX(" + d * 30 + "px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" }));
    }; else lbSet(lbIndex + d);
    lbOpener = tiles[(lbIndex + d + tiles.length) % tiles.length].querySelector("button");
  }
  tiles.forEach((t, i) => { const b = t.querySelector("button"); b.addEventListener("click", () => openLb(i, b)); });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", () => stepLb(-1));
  $("#lbNext").addEventListener("click", () => stepLb(1));
  lbBg.addEventListener("click", closeLb);
  window.addEventListener("keydown", (e) => {
    if (!lbOpen) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowRight") stepLb(1);
    else if (e.key === "ArrowLeft") stepLb(-1);
    else if (e.key === "Tab") {
      const f = $$("button", lb); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let tx0 = 0;
  lb.addEventListener("touchstart", (e) => { tx0 = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - tx0;
    if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ================= Pie, botón volver arriba, flotante ================= */
  const footBig = $("#footBig"), footFill = $("#footFill"), foot = $("#foot"), fab = $("#wafab");
  function updateFoot() {
    const r = footBig.getBoundingClientRect();
    footFill.style.setProperty("--f", clamp((H * 0.95 - r.top) / (H * 0.55)).toFixed(3));
    fab.classList.toggle("is-foot", foot.getBoundingClientRect().top < H - 40);
  }
  $("#toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
  const tip = $("#waTip");
  if (tip && hasWA) {
    let closed = false;
    try { closed = sessionStorage.getItem("mhs-tip") === "1"; } catch (e) { /* sin storage */ }
    if (!closed) setTimeout(() => { tip.hidden = false; }, 6000);
    $("#waTipX").addEventListener("click", () => { tip.hidden = true; try { sessionStorage.setItem("mhs-tip", "1"); } catch (e) { /* nada */ } });
  }

  /* ================= Cotizador (3 pasos → WhatsApp) ================= */
  const qf = $("#qf");
  let step = 1;
  const panes = $$("fieldset[data-pane]", qf);
  const qBack = $("#qfBack"), qNext = $("#qfNext"), qSend = $("#qfSend");
  const bTxt = $("#bubbleTxt");
  const vals = () => ({
    serv: $$('input[name="serv"]:checked', qf).map((i) => i.value),
    tipo: ($('input[name="tipo"]:checked', qf) || {}).value || "",
    zona: ($('input[name="zona"]:checked', qf) || {}).value || "",
    nombre: $("#qNombre").value.trim(),
    det: $("#qDet").value.trim()
  });
  function buildMsg(final) {
    const v = vals();
    let m = "Hola, soy " + (v.nombre || (final ? "" : "…")) + ". Quiero cotizar: " + (v.serv.length ? v.serv.join(", ") : (final ? "" : "…")) + ".";
    if (v.tipo) m += " Espacio: " + v.tipo + ".";
    if (v.zona) m += " Zona: " + v.zona + ".";
    if (v.det) m += " Detalles: " + v.det + ".";
    return m;
  }
  function refreshBubble() { if (bTxt) bTxt.textContent = buildMsg(false); }
  function showStep(n) {
    step = n;
    panes.forEach((p) => p.classList.toggle("is-on", +p.dataset.pane === n));
    $("#qfProg").style.width = (n / 3) * 100 + "%";
    $("#qfStepLab").textContent = "Paso " + n + " de 3";
    qBack.hidden = n === 1; qNext.hidden = n === 3; qSend.hidden = n !== 3;
  }
  function validate(n) {
    const v = vals(); let msg = "";
    if (n === 1 && !v.serv.length) msg = "Elige al menos un servicio para continuar.";
    if (n === 2 && (!v.tipo || !v.zona)) msg = "Selecciona el tipo de espacio y la zona.";
    if (n === 3 && v.nombre.length < 2) msg = "Escribe tu nombre para saber cómo llamarte.";
    const el = $("#err" + n); if (el) el.textContent = msg;
    return !msg;
  }
  qf.addEventListener("input", () => { refreshBubble(); $$(".qf__err", qf).forEach((e) => (e.textContent = "")); });
  qf.addEventListener("change", refreshBubble);
  qNext.addEventListener("click", () => { if (validate(step)) showStep(step + 1); });
  qBack.addEventListener("click", () => showStep(step - 1));
  qf.addEventListener("submit", (e) => {
    e.preventDefault();
    if (step < 3) { if (validate(step)) showStep(step + 1); return; }
    if (!validate(3) || !hasWA) return;
    const url = waUrl(buildMsg(true));
    const ok = $("#qfOk");
    $("#qfFallback").href = url;
    ok.hidden = false;
    const sp = $("#sparks"); sp.innerHTML = "";
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("i"), a = (i / 26) * 6.283, d = 70 + Math.random() * 90;
      s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d + "px");
      s.style.background = i % 3 === 0 ? "#E4161C" : i % 3 === 1 ? "#159BFF" : "#FFB81C";
      sp.appendChild(s);
    }
    window.open(url, "_blank", "noopener");
  });
  refreshBubble();

  /* ================= Bucle principal ================= */
  function updateScroll() {
    scrollY = window.scrollY || window.pageYOffset || 0;
    updateProgress();
    updateServ();
    updateLoft();
    updateBand();
    updateMetodo();
    updateTiles();
    updateScrub();
    updateFoot();
    geoReveal();
  }
  window.addEventListener("scroll", () => { dirty = true; }, { passive: true });
  let rzT = 0;
  function onResize() {
    W = window.innerWidth; H = window.innerHeight;
    setupServ(); setupLoft(); sizeCanvas(); measureCintas();
    dirty = true;
  }
  window.addEventListener("resize", () => { dirty = true; clearTimeout(rzT); rzT = setTimeout(onResize, 120); });

  let rafId = 0;
  function frame(now) {
    rafId = requestAnimationFrame(frame);
    if (document.hidden) return;
    mouse.sx = lerp(mouse.sx, mouse.nx, 0.06);
    mouse.sy = lerp(mouse.sy, mouse.ny, 0.06);
    if (cursor && finePointer) {
      mouse.cx = lerp(mouse.cx, mouse.x, 0.2); mouse.cy = lerp(mouse.cy, mouse.y, 0.2);
      cursor.style.transform = "translate3d(" + mouse.cx.toFixed(1) + "px," + mouse.cy.toFixed(1) + "px,0)";
    }
    if (dirty) { dirty = false; updateScroll(); }
    updateCintas(now);
    if (heroVisible) { updateScene(now); drawCanvas(now); }
  }

  /* Arranque */
  function init() {
    setupServ(); setupLoft(); sizeCanvas(); measureCintas();
    updateScroll();
    if (ctx) drawCanvas(performance.now());
    if (reduce) { updateCintas(0); return; }
    rafId = requestAnimationFrame(frame);
  }
  init();
  window.addEventListener("load", () => { onResize(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize).catch(() => {});
  if (reduce) window.addEventListener("scroll", () => { updateScroll(); }, { passive: true });
})();
