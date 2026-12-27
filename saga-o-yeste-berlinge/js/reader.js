/* Библиотека Untold Archive — читалка: тема, кегль, прогресс, сноски, позиция чтения */
(function () {
  "use strict";

  var KEY = {
    theme: "ua_theme",
    size: "ua_fontsize",
    last: "ua_last_chapter",
    pos: "ua_pos_"
  };

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- тема ---------- */
  var THEMES = ["light", "sepia", "dark"];
  function applyTheme(t) {
    if (THEMES.indexOf(t) === -1) t = "light";
    document.documentElement.setAttribute("data-theme", t);
    store(KEY.theme, t);
    var btn = document.getElementById("themeBtn");
    if (btn) btn.title = "Тема оформления: " + ({ light: "светлая", sepia: "сепия", dark: "тёмная" }[t]);
  }
  applyTheme(load(KEY.theme) || "light");

  var themeBtn = document.getElementById("themeBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length]);
    });
  }

  /* ---------- размер шрифта ---------- */
  var FS_KEY_MIN = 0.9, FS_KEY_MAX = 1.7, FS_STEP = 0.08;
  function applyFs(scale) {
    scale = Math.min(FS_KEY_MAX, Math.max(FS_KEY_MIN, scale));
    document.documentElement.style.setProperty("--fs", (1.16 * scale).toFixed(3) + "rem");
    store(KEY.size, scale);
    return scale;
  }
  var scale = parseFloat(load(KEY.size));
  if (!isFinite(scale)) scale = 1;
  applyFs(scale);

  function bindFs(id, dir) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", function () { applyFs(scale + dir * FS_STEP); });
  }
  bindFs("fsMinus", -1);
  bindFs("fsPlus", +1);

  /* ---------- прогресс чтения ---------- */
  var bar = document.getElementById("progressBar");
  var article = document.querySelector(".reader-page");
  function onScroll() {
    if (bar && article) {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var passed = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      bar.style.width = (100 * passed / Math.max(total, 1)).toFixed(2) + "%";
    }
    savePos();
  }
  var posTimer = null;
  function savePos() {
    if (!document.body.classList.contains("is-chapter")) return;
    if (posTimer) return;
    posTimer = setTimeout(function () {
      posTimer = null;
      var href = location.pathname.split("/").pop() || "index.html";
      store(KEY.pos + href, Math.round(window.scrollY));
    }, 400);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- восстановить позицию в главе ---------- */
  if (document.body.classList.contains("is-chapter")) {
    var href = location.pathname.split("/").pop() || "index.html";
    var saved = parseInt(load(KEY.pos + href), 10);
    if (isFinite(saved) && saved > 200) {
      window.addEventListener("load", function () {
        setTimeout(function () { window.scrollTo(0, saved); }, 60);
      });
    }
    /* запомнить «продолжить чтение» */
    var title = document.querySelector(".ch-head h1");
    var kicker = document.querySelector(".ch-kicker");
    store(KEY.last, JSON.stringify({
      href: href,
      title: title ? title.textContent : "",
      kicker: kicker ? kicker.textContent : ""
    }));
  }

  /* кнопка «Продолжить чтение» на обложке */
  var resume = document.getElementById("resumeBtn");
  var lastRaw = load(KEY.last);
  if (resume && lastRaw) {
    try {
      var last = JSON.parse(lastRaw);
      if (last && last.href && last.href !== location.pathname.split("/").pop()) {
        resume.href = last.href;
        resume.style.display = "inline-flex";
        var lbl = resume.querySelector(".resume-label");
        if (lbl) lbl.textContent = (last.kicker ? last.kicker : "Продолжить") + (last.title ? " · " + last.title : "");
      }
    } catch (e) {}
  }

  /* ---------- сноски ---------- */
  document.querySelectorAll(".fn").forEach(function (fn) {
    fn.setAttribute("tabindex", "0");
    fn.setAttribute("role", "note");
    var pop = null;
    function close() {
      if (pop) { pop.remove(); pop = null; }
      document.removeEventListener("click", onDocClick, true);
    }
    function onDocClick(ev) {
      if (pop && !pop.contains(ev.target) && ev.target !== fn) close();
    }
    function open() {
      if (pop) { close(); return; }
      close();
      pop = document.createElement("div");
      pop.className = "fn-pop";
      pop.textContent = fn.getAttribute("data-note") || "";
      document.body.appendChild(pop);
      var r = fn.getBoundingClientRect();
      var pw = Math.min(352, window.innerWidth - 32);
      var left = Math.min(Math.max(r.left + window.scrollX - pw / 2, 12), window.innerWidth - pw - 12 + window.scrollX);
      pop.style.left = left + "px";
      pop.style.top = (r.bottom + window.scrollY + 8) + "px";
      pop.style.maxWidth = pw + "px";
      setTimeout(function () { document.addEventListener("click", onDocClick, true); }, 0);
    }
    fn.addEventListener("click", function (e) { e.stopPropagation(); open(); });
    fn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });

  /* ---------- клавиатура: листание глав ---------- */
  var prevLink = document.querySelector(".ch-nav a.prev");
  var nextLink = document.querySelector(".ch-nav a.next");
  document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (e.key === "ArrowLeft" && prevLink) window.location.href = prevLink.getAttribute("href");
    if (e.key === "ArrowRight" && nextLink) window.location.href = nextLink.getAttribute("href");
  });
})();
