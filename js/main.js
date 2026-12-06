/* =========================================================
   מצות חברון — הגדרות
   ---------------------------------------------------------
   מספר הוואטסאפ: בפורמט בינלאומי, ספרות בלבד, בלי + ובלי 0 בהתחלה.
   לדוגמה: 050-123-4567  ←  "972501234567"
   ========================================================= */
const WHATSAPP_NUMBER = "972500000000"; // [למילוי] ערך דמה – החליפו למספר האמיתי

/* הודעת ברירת מחדל לכפתורים שאין להם הודעה משלהם */
const DEFAULT_WA_MESSAGE = "שלום! הגעתי מהאתר של מצות חברון ואשמח לשמוע פרטים";

/* ========================================================= */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;

  /* ---------- קישורי וואטסאפ ----------
     כל אלמנט עם data-wa="..." מקבל קישור wa.me עם ההודעה המוכנה. */
  function waLink(message) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message || DEFAULT_WA_MESSAGE);
  }
  document.querySelectorAll("[data-wa]").forEach(function (el) {
    el.setAttribute("href", waLink(el.getAttribute("data-wa")));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
    el.addEventListener("click", function () {
      // מוכן לחיבור Google Analytics / Meta Pixel אם תוסיפו
      if (window.dataLayer) window.dataLayer.push({ event: "whatsapp_click", wa_message: el.getAttribute("data-wa") });
      if (typeof window.fbq === "function") window.fbq("track", "Contact");
    });
  });

  /* ---------- שנה בפוטר ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header + כפתור צף ---------- */
  const header = document.querySelector(".site-header");
  const fab = document.querySelector(".wa-fab");
  const hero = document.querySelector(".hero");
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    if (fab && hero) fab.classList.toggle("is-visible", y > hero.offsetHeight * 0.6);
    updateSteps();
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });

  /* ---------- קו ההתקדמות ב"איך זה עובד" ---------- */
  const stepsList = document.querySelector(".steps");
  const steps = stepsList ? Array.prototype.slice.call(stepsList.querySelectorAll(".step")) : [];
  function updateSteps() {
    if (!stepsList) return;
    const r = stepsList.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.85, end = vh * 0.35;
    const p = Math.min(1, Math.max(0, (start - r.top) / (r.height + (start - end))));
    stepsList.style.setProperty("--progress", p.toFixed(3));
    steps.forEach(function (s, i) { s.classList.toggle("is-lit", p >= (i / steps.length) + 0.02); });
  }
  onScroll();

  /* ---------- הופעה בגלילה ---------- */
  const revealEls = document.querySelectorAll("[data-reveal], .gallery-grid li");
  if ("IntersectionObserver" in window && !reduceMotion) {
    // השהייה מדורגת לאחים באותה שורה
    revealEls.forEach(function (el) {
      const siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.matches("[data-reveal], .gallery-grid li"); });
      const idx = siblings.indexOf(el);
      if (idx > 0) el.style.setProperty("--d", Math.min(idx, 5) * 0.09 + "s");
      if (el.matches(".gallery-grid li")) el.style.transitionDelay = (idx % 4) * 0.07 + "s";
    });
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- גחלים עולות ב-Hero ---------- */
  const embers = document.querySelector(".embers");
  if (embers && !reduceMotion) {
    const count = window.innerWidth < 640 ? 12 : 22;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const e = document.createElement("span");
      e.className = "ember";
      e.style.left = (Math.random() * 100).toFixed(1) + "%";
      e.style.setProperty("--s", (2 + Math.random() * 4).toFixed(1) + "px");
      e.style.setProperty("--d", (7 + Math.random() * 7).toFixed(1) + "s");
      e.style.setProperty("--delay", (Math.random() * 8).toFixed(1) + "s");
      e.style.setProperty("--x", (Math.random() * 120 - 60).toFixed(0) + "px");
      frag.appendChild(e);
    }
    embers.appendChild(frag);
  }

  /* ---------- וידאו רקע ל-Hero (אופציונלי) ---------- */
  const heroMedia = document.querySelector(".hero-media");
  const heroVideo = heroMedia && heroMedia.getAttribute("data-video");
  if (heroVideo && !reduceMotion && !saveData) {
    const v = document.createElement("video");
    v.src = heroVideo; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.poster = heroMedia.querySelector("img").getAttribute("src");
    v.addEventListener("canplay", function () { heroMedia.querySelector("img").remove(); }, { once: true });
    v.style.position = "absolute"; v.style.inset = "0";
    heroMedia.appendChild(v);
  }

  /* ---------- סרטוני המלצות ---------- */
  document.querySelectorAll(".video-slot").forEach(function (slot) {
    const src = slot.getAttribute("data-video");
    if (!src) {
      slot.setAttribute("data-empty", "");
      slot.setAttribute("aria-disabled", "true");
      return;
    }
    slot.addEventListener("click", function () {
      let media;
      if (/youtube\.com|youtu\.be|vimeo\.com/.test(src)) {
        media = document.createElement("iframe");
        media.src = src + (src.indexOf("?") > -1 ? "&" : "?") + "autoplay=1";
        media.allow = "autoplay; encrypted-media; picture-in-picture";
        media.allowFullscreen = true;
        media.title = slot.getAttribute("aria-label") || "סרטון המלצה";
      } else {
        media = document.createElement("video");
        media.src = src; media.controls = true; media.autoplay = true; media.playsInline = true;
      }
      const wrap = document.createElement("div");
      wrap.className = "video-slot";
      wrap.appendChild(media);
      slot.replaceWith(wrap);
      if (media.focus) media.focus();
    });
  });

  /* ---------- גלריה – הגדלה ---------- */
  const lb = document.querySelector(".lightbox");
  const items = Array.prototype.slice.call(document.querySelectorAll(".g-item"));
  if (lb && items.length && typeof lb.showModal === "function") {
    const lbImg = lb.querySelector(".lb-img");
    let current = 0, lastFocus = null;

    items.forEach(function (btn, i) {
      const img = btn.querySelector("img");
      btn.setAttribute("aria-label", "הגדלת תמונה: " + (img.alt || "תמונה מהגלריה"));
      btn.addEventListener("click", function () { lastFocus = btn; open(i); });
    });

    function show(i) {
      current = (i + items.length) % items.length;
      const img = items[current].querySelector("img");
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
    }
    function open(i) { show(i); lb.showModal(); }
    function close() { lb.close(); }

    lb.addEventListener("close", function () { if (lastFocus) lastFocus.focus(); });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    lb.addEventListener("keydown", function (e) {
      // בעברית (RTL): חץ שמאלה = הבא, חץ ימינה = הקודם
      if (e.key === "ArrowLeft") show(current + 1);
      if (e.key === "ArrowRight") show(current - 1);
    });

    // החלקה בנייד
    let x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(current + (dx > 0 ? 1 : -1));
      x0 = null;
    });
  }
})();
