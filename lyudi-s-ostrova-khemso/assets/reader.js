/* ===== Люди с острова Хемсё — логика чтения ===== */
(function () {
  "use strict";
  var dataEl = document.getElementById("chapters-data");
  var CHAPTERS = dataEl ? JSON.parse(dataEl.textContent) : [];
  var file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var idx = -1;
  for (var i = 0; i < CHAPTERS.length; i++) {
    if (CHAPTERS[i].file.toLowerCase() === file) { idx = i; break; }
  }
  var root = document.documentElement;

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- тема оформления ---------- */
  var themes = ["light", "sepia", "dark"];
  var icons = { light: "☀", sepia: "◐", dark: "☾" };
  var labels = { light: "Светлая тема", sepia: "Сепия", dark: "Тёмная тема" };
  var theme = read("hems:theme") || "light";
  if (themes.indexOf(theme) < 0) theme = "light";
  var themeBtn = document.getElementById("themeBtn");
  function applyTheme() {
    root.setAttribute("data-theme", theme);
    if (themeBtn) { themeBtn.textContent = icons[theme]; themeBtn.title = "Тема: " + labels[theme] + " (сменить)"; }
  }
  if (themeBtn) themeBtn.addEventListener("click", function () {
    theme = themes[(themes.indexOf(theme) + 1) % themes.length];
    store("hems:theme", theme); applyTheme();
  });
  applyTheme();

  /* ---------- размер шрифта ---------- */
  var fs = parseInt(read("hems:fs") || "19", 10);
  if (isNaN(fs)) fs = 19;
  var fsMinus = document.getElementById("fsMinus");
  var fsPlus = document.getElementById("fsPlus");
  function applyFs() {
    fs = Math.min(26, Math.max(15, fs));
    root.style.setProperty("--fs", fs + "px");
    store("hems:fs", String(fs));
  }
  if (fsMinus) fsMinus.addEventListener("click", function () { fs -= 1; applyFs(); });
  if (fsPlus) fsPlus.addEventListener("click", function () { fs += 1; applyFs(); });
  applyFs();

  /* ---------- прогресс чтения ---------- */
  var bar = document.getElementById("progressBar");
  var toTop = document.getElementById("toTop");
  var lastPct = -1;
  function pct() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (max <= 0) return 100;
    return Math.min(100, Math.max(0, (h.scrollTop / max) * 100));
  }
  function onScroll() {
    var p = pct();
    if (bar) bar.style.width = p + "%";
    if (toTop) toTop.classList.toggle("show", p > 25);
    if (idx >= 0 && Math.abs(p - lastPct) >= 2) {
      lastPct = p;
      store("hems:prog:" + file, String(Math.round(p)));
      store("hems:last", file);
      if (p >= 92) store("hems:read:" + file, "1");
      fillToc();
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  onScroll();

  /* ---------- оглавление-«шторка» ---------- */
  var drawer = document.getElementById("drawer");
  var overlay = document.getElementById("overlay");
  var tocBtn = document.getElementById("tocBtn");
  var drawerClose = document.getElementById("drawerClose");
  var drawerNav = document.getElementById("drawerNav");
  function buildDrawer() {
    if (!drawerNav) return;
    var html = "";
    CHAPTERS.forEach(function (c, n) {
      var cur = n === idx ? ' class="current"' : "";
      var done = read("hems:read:" + c.file) ? ' <span class="done">✓</span>' : "";
      html += '<a href="' + c.file + '"' + cur + '><span class="num">' + c.label + "</span>" + done + "</a>";
    });
    drawerNav.innerHTML = html;
  }
  function openDrawer() {
    buildDrawer();
    if (drawer) drawer.classList.add("open");
    if (overlay) overlay.classList.add("show");
    if (drawer) drawer.setAttribute("aria-hidden", "false");
  }
  function closeDrawer() {
    if (drawer) drawer.classList.remove("open");
    if (overlay) overlay.classList.remove("show");
    if (drawer) drawer.setAttribute("aria-hidden", "true");
  }
  if (tocBtn) tocBtn.addEventListener("click", openDrawer);
  if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
  if (overlay) overlay.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDrawer();
    if (e.key.toLowerCase() === "t" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (drawer && drawer.classList.contains("open")) closeDrawer(); else openDrawer();
    }
    if (e.key === "ArrowRight" && idx >= 0 && idx < CHAPTERS.length - 1) location.href = CHAPTERS[idx + 1].file;
    if (e.key === "ArrowLeft" && idx > 0) location.href = CHAPTERS[idx - 1].file;
  });

  /* ---------- прогресс на странице оглавления ---------- */
  function fillToc() {
    var items = document.querySelectorAll("[data-file]");
    items.forEach(function (el) {
      var f = el.getAttribute("data-file");
      var p = parseInt(read("hems:prog:" + f) || "0", 10);
      var readFlag = read("hems:read:" + f);
      var barEl = el.querySelector(".pbar i");
      if (barEl) barEl.style.width = p + "%";
      var st = el.querySelector(".st");
      if (st) {
        st.innerHTML = readFlag ? '<span class="done">✓ прочитано</span>' : (p > 0 ? "прочитано " + p + "%" : "ещё не читали");
      }
      if (readFlag) el.classList.add("read");
    });
    var box = document.getElementById("continueBox");
    if (box) {
      var last = read("hems:last");
      if (last && CHAPTERS.some(function (c) { return c.file === last; })) {
        var ch = CHAPTERS.filter(function (c) { return c.file === last; })[0];
        var p = parseInt(read("hems:prog:" + last) || "0", 10);
        box.hidden = false;
        box.innerHTML = 'Вы остановились на: <strong>' + ch.title + "</strong> (" + p + '%) <span style="margin-left:auto">Продолжить чтение →</span>';
        box.setAttribute("href", last);
      }
    }
  }
  fillToc();
})();
