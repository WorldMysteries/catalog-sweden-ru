
(function() {
  function safeGet(k, fallback) {
    try {
      var v = localStorage.getItem(k);
      return v === null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function safeSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }

  var state = {
    theme: safeGet("ua_backman_theme", "paper"),
    size: parseInt(safeGet("ua_backman_size", "19"), 10) || 19,
    width: safeGet("ua_backman_width", "narrow"),
    readChapters: JSON.parse(safeGet("ua_backman_chapters", "[]") || "[]"),
    notesDone: JSON.parse(safeGet("ua_backman_checks", "[]") || "[]"),
    bookmarks: JSON.parse(safeGet("ua_backman_bookmarks", "[]") || "[]"),
    focus: false
  };

  function showToast(msg) {
    var t = document.getElementById("ua-toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window.__uaToastTimer);
    window.__uaToastTimer = setTimeout(function() {
      t.classList.remove("show");
    }, 1800);
  }

  function applySettings() {
    if (state.theme === "paper") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", state.theme);
    }
    document.documentElement.style.setProperty("--reader-size", state.size + "px");
    document.documentElement.style.setProperty("--reader-max", state.width === "wide" ? "920px" : "720px");
    document.body.classList.toggle("focus-mode", state.focus);

    document.querySelectorAll("[data-theme-btn]").forEach(function(b) {
      b.classList.toggle("active", b.getAttribute("data-theme-btn") === state.theme);
    });
    document.querySelectorAll("[data-width-btn]").forEach(function(b) {
      b.classList.toggle("active", b.getAttribute("data-width-btn") === state.width);
    });
    var szLabel = document.getElementById("font-size-label");
    if (szLabel) szLabel.textContent = state.size + "px";
  }

  function updateProgressBar() {
    var bar = document.getElementById("reading-progress");
    if (!bar) return;
    var doc = document.documentElement;
    var scrollTop = doc.scrollTop || document.body.scrollTop;
    var max = doc.scrollHeight - doc.clientHeight;
    var pct = max > 0 ? Math.min(100, Math.round((scrollTop / max) * 100)) : 0;
    bar.style.width = pct + "%";
  }

  function syncAromas() {
    document.querySelectorAll("[data-aroma]").forEach(function(el) {
      var id = el.getAttribute("data-aroma");
      el.classList.toggle("read", state.readChapters.indexOf(id) !== -1);
    });
    var counter = document.getElementById("aroma-counter");
    var total = document.querySelectorAll("[data-aroma]").length;
    if (counter && total > 0) {
      counter.textContent = "Отмечено: " + state.readChapters.length + " из " + total;
    }
  }

  function syncChecks() {
    document.querySelectorAll("[data-check]").forEach(function(el) {
      var id = el.getAttribute("data-check");
      var cb = el.querySelector("input[type='checkbox']");
      var done = state.notesDone.indexOf(id) !== -1;
      if (cb) cb.checked = done;
      el.classList.toggle("done", done);
    });
  }

  function syncBookmarkBtn() {
    var btn = document.getElementById("bookmark-page-btn");
    if (!btn) return;
    var key = document.body.getAttribute("data-active-page") || "index";
    var saved = state.bookmarks.indexOf(key) !== -1;
    btn.classList.toggle("active", saved);
    btn.textContent = saved ? "В закладках" : "В закладки";
  }

  function initControls() {
    applySettings();
    syncAromas();
    syncChecks();
    syncBookmarkBtn();

    document.querySelectorAll("[data-theme-btn]").forEach(function(b) {
      b.addEventListener("click", function() {
        state.theme = b.getAttribute("data-theme-btn");
        safeSet("ua_backman_theme", state.theme);
        applySettings();
        showToast("Тема: " + b.textContent.trim());
      });
    });

    document.querySelectorAll("[data-width-btn]").forEach(function(b) {
      b.addEventListener("click", function() {
        state.width = b.getAttribute("data-width-btn");
        safeSet("ua_backman_width", state.width);
        applySettings();
      });
    });

    var dec = document.getElementById("font-dec");
    var inc = document.getElementById("font-inc");
    if (dec) dec.addEventListener("click", function() {
      state.size = Math.max(15, state.size - 1);
      safeSet("ua_backman_size", String(state.size));
      applySettings();
    });
    if (inc) inc.addEventListener("click", function() {
      state.size = Math.min(25, state.size + 1);
      safeSet("ua_backman_size", String(state.size));
      applySettings();
    });

    var focusBtn = document.getElementById("focus-toggle-btn");
    if (focusBtn) focusBtn.addEventListener("click", function() {
      state.focus = !state.focus;
      focusBtn.classList.toggle("active", state.focus);
      applySettings();
      showToast(state.focus ? "Режим фокуса включён" : "Обычный режим");
    });

    var toolbarBtn = document.getElementById("settings-toggle-btn");
    var toolbar = document.getElementById("reader-toolbar");
    if (toolbarBtn && toolbar) {
      toolbarBtn.addEventListener("click", function() {
        toolbar.classList.toggle("toolbar-hidden");
      });
    }

    var menuBtn = document.getElementById("mobile-menu-btn");
    var nav = document.getElementById("site-nav");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", function() {
        nav.classList.toggle("open");
      });
    }

    var bmBtn = document.getElementById("bookmark-page-btn");
    if (bmBtn) bmBtn.addEventListener("click", function() {
      var key = document.body.getAttribute("data-active-page") || "index";
      var idx = state.bookmarks.indexOf(key);
      if (idx === -1) {
        state.bookmarks.push(key);
        showToast("Раздел добавлен в закладки");
      } else {
        state.bookmarks.splice(idx, 1);
        showToast("Удалено из закладок");
      }
      safeSet("ua_backman_bookmarks", JSON.stringify(state.bookmarks));
      syncBookmarkBtn();
    });

    // Aroma click
    document.querySelectorAll("[data-aroma]").forEach(function(el) {
      el.addEventListener("click", function() {
        var id = el.getAttribute("data-aroma");
        var idx = state.readChapters.indexOf(id);
        if (idx === -1) state.readChapters.push(id);
        else state.readChapters.splice(idx, 1);
        safeSet("ua_backman_chapters", JSON.stringify(state.readChapters));
        syncAromas();
      });
    });

    // Checklists
    document.querySelectorAll("[data-check]").forEach(function(el) {
      var cb = el.querySelector("input[type='checkbox']");
      if (!cb) return;
      cb.addEventListener("change", function() {
        var id = el.getAttribute("data-check");
        var idx = state.notesDone.indexOf(id);
        if (cb.checked && idx === -1) state.notesDone.push(id);
        if (!cb.checked && idx !== -1) state.notesDone.splice(idx, 1);
        safeSet("ua_backman_checks", JSON.stringify(state.notesDone));
        syncChecks();
      });
    });

    // Character / item filter
    document.querySelectorAll("[data-filter-group]").forEach(function(bar) {
      var target = bar.getAttribute("data-filter-group");
      bar.querySelectorAll(".filter-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          bar.querySelectorAll(".filter-btn").forEach(function(b) { b.classList.remove("active"); });
          btn.classList.add("active");
          var cat = btn.getAttribute("data-cat");
          document.querySelectorAll("[data-group='" + target + "']").forEach(function(card) {
            var c = card.getAttribute("data-category") || "";
            card.style.display = (cat === "all" || c.indexOf(cat) !== -1) ? "" : "none";
          });
        });
      });
    });

    // Search filter for aromas
    var aromaSearch = document.getElementById("aroma-search");
    if (aromaSearch) {
      aromaSearch.addEventListener("input", function() {
        var q = aromaSearch.value.trim().toLowerCase();
        document.querySelectorAll("[data-aroma]").forEach(function(el) {
          var txt = el.textContent.toLowerCase();
          el.style.display = (!q || txt.indexOf(q) !== -1) ? "" : "none";
        });
      });
    }

    // Search filter for characters
    var charSearch = document.getElementById("char-search");
    if (charSearch) {
      charSearch.addEventListener("input", function() {
        var q = charSearch.value.trim().toLowerCase();
        document.querySelectorAll("[data-group='characters']").forEach(function(card) {
          var txt = card.textContent.toLowerCase();
          card.style.display = (!q || txt.indexOf(q) !== -1) ? "" : "none";
        });
      });
    }

    window.addEventListener("scroll", updateProgressBar, { passive: true });
    updateProgressBar();
  }

  // SPA Hash Router (only active in single-file edition)
  window.initSpaRouter = function() {
    var sections = document.querySelectorAll(".page-section");
    if (!sections.length) return;
    function activate(pageId) {
      var found = false;
      sections.forEach(function(sec) {
        var match = sec.getAttribute("data-page") === pageId;
        sec.classList.toggle("spa-hidden", !match);
        if (match) found = true;
      });
      if (!found) {
        pageId = "index";
        sections.forEach(function(sec) {
          sec.classList.toggle("spa-hidden", sec.getAttribute("data-page") !== "index");
        });
      }
      document.body.setAttribute("data-active-page", pageId);
      document.querySelectorAll(".nav-link[data-nav-id]").forEach(function(a) {
        a.classList.toggle("active", a.getAttribute("data-nav-id") === pageId);
      });
      var nav = document.getElementById("site-nav");
      if (nav) nav.classList.remove("open");
      syncBookmarkBtn();
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(updateProgressBar, 120);
    }

    document.addEventListener("click", function(e) {
      var link = e.target.closest("[data-route]");
      if (!link) return;
      e.preventDefault();
      var target = link.getAttribute("data-route");
      if (window.location.hash !== "#/" + target) {
        window.location.hash = "#/" + target;
      } else {
        activate(target);
      }
    });

    window.addEventListener("hashchange", function() {
      var h = (window.location.hash || "#/index").replace(/^#\/?/, "");
      activate(h || "index");
    });

    var initial = (window.location.hash || "#/index").replace(/^#\/?/, "");
    activate(initial || "index");
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initControls);
  } else {
    initControls();
  }
})();
