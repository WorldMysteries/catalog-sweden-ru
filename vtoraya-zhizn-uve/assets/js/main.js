/* ============================================================
   «Вторая жизнь Уве» — общий скрипт сайта
   Темы чтения, размер шрифта, навигация, прогресс, викторина
   ============================================================ */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var html = document.documentElement;
  var store = {
    get: function (k, d) {
      try { return window.localStorage.getItem(k) || d; } catch (e) { return d; }
    },
    set: function (k, v) {
      try { window.localStorage.setItem(k, v); } catch (e) {}
    }
  };

  /* ---------- Тема чтения ---------- */
  var THEMES = ["light", "sepia", "night"];
  var theme = store.get("ove-theme", "light");
  if (THEMES.indexOf(theme) === -1) theme = "light";
  html.setAttribute("data-theme", theme);

  function setTheme(t) {
    if (THEMES.indexOf(t) === -1) return;
    theme = t;
    html.setAttribute("data-theme", t);
    store.set("ove-theme", t);
    syncThemeButtons();
  }

  function syncThemeButtons() {
    $$("[data-set-theme]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-set-theme") === theme);
    });
  }

  var themeToggle = $("[data-theme-toggle]");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
      setTheme(next);
      openSettings(true);
    });
  }
  $$("[data-set-theme]").forEach(function (b) {
    b.addEventListener("click", function () { setTheme(b.getAttribute("data-set-theme")); });
  });
  syncThemeButtons();

  /* ---------- Размер шрифта ---------- */
  var FS = ["s", "m", "l", "xl"];
  var fs = store.get("ove-fs", "m");
  if (FS.indexOf(fs) === -1) fs = "m";
  html.setAttribute("data-fs", fs);

  function setFs(v) {
    if (FS.indexOf(v) === -1) return;
    fs = v;
    html.setAttribute("data-fs", v);
    store.set("ove-fs", v);
  }
  var fsDec = $("[data-fs-dec]");
  var fsInc = $("[data-fs-inc]");
  if (fsDec) fsDec.addEventListener("click", function () {
    var i = FS.indexOf(fs); if (i > 0) setFs(FS[i - 1]);
  });
  if (fsInc) fsInc.addEventListener("click", function () {
    var i = FS.indexOf(fs); if (i < FS.length - 1) setFs(FS[i + 1]);
  });

  /* ---------- Шрифт: с засечками / без ---------- */
  var ff = store.get("ove-ff", "serif");
  if (ff !== "sans") ff = "serif";
  if (ff === "sans") html.setAttribute("data-ff", "sans");
  else html.removeAttribute("data-ff");

  function setFf(v) {
    ff = v;
    if (v === "sans") html.setAttribute("data-ff", "sans");
    else html.removeAttribute("data-ff");
    store.set("ove-ff", v);
    syncFfButton();
  }
  function syncFfButton() {
    var b = $("[data-ff-toggle]");
    if (b) b.textContent = ff === "sans" ? "Без засечек" : "С засечками";
  }
  var ffBtn = $("[data-ff-toggle]");
  if (ffBtn) ffBtn.addEventListener("click", function () {
    setFf(ff === "serif" ? "sans" : "serif");
  });
  syncFfButton();

  /* ---------- Панель настроек ---------- */
  var settingsPanel = $("[data-settings-panel]");
  var settingsFab = $("[data-settings-toggle]");
  function openSettings(open) {
    if (!settingsPanel) return;
    settingsPanel.classList.toggle("open", open);
    if (settingsFab) settingsFab.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (settingsFab) {
    settingsFab.addEventListener("click", function () {
      openSettings(!settingsPanel.classList.contains("open"));
    });
  }
  document.addEventListener("click", function (e) {
    if (!settingsPanel || !settingsFab) return;
    if (!settingsPanel.contains(e.target) && !settingsFab.contains(e.target)) openSettings(false);
  });

  /* ---------- Мобильное меню ---------- */
  var burger = $("[data-burger]");
  var nav = $("#mainNav");
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("open");
    if (burger) burger.setAttribute("aria-expanded", "false");
  }
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", closeMenu); });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeMenu(); openSettings(false); }
  });

  /* ---------- Активный пункт навигации ---------- */
  function normPath(p) {
    p = p.replace(/index\.html$/, "");
    p = p.replace(/\/+$/, "");
    return p;
  }
  var here = normPath(decodeURIComponent(window.location.pathname));
  $$(".main-nav a").forEach(function (a) {
    var raw = a.getAttribute("href");
    if (!raw || raw.charAt(0) === "#") return;
    var resolved;
    try { resolved = new URL(raw, document.baseURI).pathname; } catch (e) { return; }
    var target = normPath(decodeURIComponent(resolved));
    if (target === here) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });

  /* ---------- Прогресс чтения и шапка ---------- */
  var header = $("[data-header]");
  var progressFill = $("[data-progress-fill]");
  var toTop = $("[data-to-top]");
  function onScroll() {
    var top = window.pageYOffset || document.documentElement.scrollTop;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    if (progressFill) {
      var pct = docH > 0 ? Math.min(100, (top / docH) * 100) : 0;
      progressFill.style.width = pct + "%";
    }
    if (header) header.classList.toggle("is-scrolled", top > 8);
    if (toTop) toTop.classList.toggle("show", top > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Появление при прокрутке ---------- */
  var revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Плавные якоря ---------- */
  $$('a[href^="#"]:not([href="#"])').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href").slice(1);
      var target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ---------- Викторина «Насколько вы Уве?» ---------- */
  var quiz = $("[data-quiz]");
  if (quiz) {
    var questions = $$(".quiz-q", quiz);
    var nextBtn = $("[data-quiz-next]", quiz);
    var bar = $("[data-quiz-bar]", quiz);
    var resultStage = $("[data-quiz-result]", quiz);
    var resultCards = $$(".result-card", quiz);
    var restartBtn = $("[data-quiz-restart]", quiz);
    var stage = $("[data-quiz-stage]", quiz);
    var foot = $("[data-quiz-foot]", quiz);
    var current = 0;
    var answers = [];

    function showQuestion(i) {
      questions.forEach(function (q, idx) {
        q.classList.toggle("current", idx === i);
      });
      if (bar) bar.style.width = ((i) / questions.length) * 100 + "%";
      if (nextBtn) {
        nextBtn.disabled = answers[i] === undefined;
        nextBtn.textContent = i === questions.length - 1 ? "Показать результат" : "Далее";
      }
    }

    questions.forEach(function (q, qi) {
      $$(".quiz-opt", q).forEach(function (opt) {
        opt.addEventListener("click", function () {
          $$(".quiz-opt", q).forEach(function (o) { o.classList.remove("selected"); });
          opt.classList.add("selected");
          answers[qi] = parseInt(opt.getAttribute("data-val"), 10) || 0;
          if (nextBtn) nextBtn.disabled = false;
        });
      });
    });

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (answers[current] === undefined) return;
        if (current < questions.length - 1) {
          current++;
          showQuestion(current);
        } else {
          var sum = answers.reduce(function (a, b) { return a + b; }, 0);
          if (bar) bar.style.width = "100%";
          if (stage) stage.hidden = true;
          if (foot) foot.hidden = true;
          if (resultStage) {
            resultStage.hidden = false;
            resultCards.forEach(function (card) {
              var min = parseInt(card.getAttribute("data-min"), 10);
              var max = parseInt(card.getAttribute("data-max"), 10);
              card.hidden = !(sum >= min && sum <= max);
            });
          }
          resultStage.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    }

    if (restartBtn) {
      restartBtn.addEventListener("click", function () {
        current = 0;
        answers = [];
        questions.forEach(function (q) {
          $$(".quiz-opt", q).forEach(function (o) { o.classList.remove("selected"); });
        });
        if (resultStage) resultStage.hidden = true;
        if (stage) stage.hidden = false;
        if (foot) foot.hidden = false;
        showQuestion(0);
        quiz.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    showQuestion(0);
  }
})();
