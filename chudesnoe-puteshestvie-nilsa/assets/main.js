// Чтение: темы, размер шрифта, прогресс
(function () {
  var root = document.documentElement;
  var THEMES = ["light", "sepia", "dark"];
  var THEME_LABEL = { light: "Светлая", sepia: "Сепия", dark: "Тёмная" };
  var SIZES = [1, 1.125, 1.25, 1.4, 1.55];
  var THEME_KEY = "nils-theme";
  var SIZE_KEY = "nils-font-size";

  // --- Тема ---
  var savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) {}
  if (THEMES.indexOf(savedTheme) === -1) savedTheme = "light";
  root.setAttribute("data-theme", savedTheme);

  var themeBtn = document.getElementById("theme-toggle");
  function syncThemeBtn() {
    if (themeBtn) themeBtn.textContent = "Тема: " + THEME_LABEL[savedTheme];
  }
  syncThemeBtn();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var i = THEMES.indexOf(savedTheme);
      savedTheme = THEMES[(i + 1) % THEMES.length];
      root.setAttribute("data-theme", savedTheme);
      try { localStorage.setItem(THEME_KEY, savedTheme); } catch (e) {}
      syncThemeBtn();
    });
  }

  // --- Размер шрифта ---
  var savedSize = 1;
  try { var raw = localStorage.getItem(SIZE_KEY); if (raw) savedSize = parseFloat(raw); } catch (e) {}
  if (SIZES.indexOf(savedSize) === -1) savedSize = 1;
  document.body.style.setProperty("--font-size", savedSize + "rem");

  var sizeBtn = document.getElementById("font-toggle");
  function syncSizeBtn() {
    if (sizeBtn) {
      var label = "Aa";
      if (savedSize === 1) label = "Aa −";
      else if (savedSize === SIZES[SIZES.length - 1]) label = "Aa +";
      sizeBtn.textContent = label;
    }
  }
  syncSizeBtn();
  if (sizeBtn) {
    sizeBtn.addEventListener("click", function () {
      var i = SIZES.indexOf(savedSize);
      i = (i + 1) % SIZES.length;
      savedSize = SIZES[i];
      document.body.style.setProperty("--font-size", savedSize + "rem");
      try { localStorage.setItem(SIZE_KEY, String(savedSize)); } catch (e) {}
      syncSizeBtn();
    });
  }

  // --- Прогресс чтения ---
  var bar = document.getElementById("progress-bar");
  if (bar) {
    function onScroll() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
      bar.style.width = pct + "%";
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // --- Активный пункт навигации ---
  var here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".site-nav a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === here) a.classList.add("active");
  });
})();
