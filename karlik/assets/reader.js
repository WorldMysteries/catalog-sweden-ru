/* Reader Engine: themes, typography, progress, bookmarks, search & navigation */
(function () {
  var STORAGE_KEYS = {
    theme: "karlik_theme",
    size: "karlik_font_size",
    measure: "karlik_measure",
    read: "karlik_read_chapters",
    bookmarks: "karlik_bookmarks",
    lastPage: "karlik_last_page",
    focus: "karlik_focus_mode"
  };

  var CHAPTERS = [
    { href: "glava-01.html", num: "I", title: "Записки при дворе" },
    { href: "glava-02.html", num: "II", title: "Праздник в замке" },
    { href: "glava-03.html", num: "III", title: "Белый двор и Анжелика" },
    { href: "glava-04.html", num: "IV", title: "Бернардо: человек другого века" },
    { href: "glava-05.html", num: "V", title: "Тайная вечеря в мастерской" },
    { href: "glava-06.html", num: "VI", title: "Сговор с герцогом" },
    { href: "glava-07.html", num: "VII", title: "Кровь на пиру" },
    { href: "glava-08.html", num: "VIII", title: "Опьянение войной" },
    { href: "glava-09.html", num: "IX", title: "Осада и безмолвие камня" },
    { href: "glava-10.html", num: "X", title: "Чёрная смерть у ворот" },
    { href: "glava-11.html", num: "XI", title: "Пещера и одиночество" },
    { href: "glava-12.html", num: "XII", title: "Ожидание часа" }
  ];

  var COMPANION = [
    { href: "personazhi.html", title: "Действующие лица" },
    { href: "temy.html", title: "Темы и символы" },
    { href: "avtor.html", title: "Пер Лагерквист" },
    { href: "khronologiya.html", title: "Хронология эпохи" },
    { href: "o-romane.html", title: "О романе и изданиях" }
  ];

  function safeGet(key, fallback) {
    try {
      var val = window.localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (e) {}
  }

  function getJsonList(key) {
    try {
      var raw = safeGet(key, "[]");
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function setJsonList(key, arr) {
    safeSet(key, JSON.stringify(arr));
  }

  function getCurrentFile() {
    var path = window.location.pathname || "/";
    var parts = path.split("/");
    var file = parts[parts.length - 1];
    return file || "index.html";
  }

  function applyTheme(theme) {
    var valid = ["parchment", "paper", "night"];
    var next = valid.indexOf(theme) >= 0 ? theme : "parchment";
    document.documentElement.setAttribute("data-theme", next);
    safeSet(STORAGE_KEYS.theme, next);
    var btns = document.querySelectorAll("[data-set-theme]");
    btns.forEach(function (b) {
      var active = b.getAttribute("data-set-theme") === next;
      b.setAttribute("aria-pressed", active ? "true" : "false");
      b.classList.toggle("is-active", active);
    });
  }

  function applyFontSize(size) {
    var clamped = Math.max(15, Math.min(24, Number(size) || 19));
    document.documentElement.style.setProperty("--reader-size", clamped + "px");
    safeSet(STORAGE_KEYS.size, String(clamped));
    var out = document.querySelector("[data-font-size-label]");
    if (out) out.textContent = clamped + "px";
  }

  function applyMeasure(measure) {
    var valid = ["narrow", "medium", "wide"];
    var next = valid.indexOf(measure) >= 0 ? measure : "medium";
    document.documentElement.setAttribute("data-measure", next);
    safeSet(STORAGE_KEYS.measure, next);
    var btns = document.querySelectorAll("[data-set-measure]");
    btns.forEach(function (b) {
      var active = b.getAttribute("data-set-measure") === next;
      b.setAttribute("aria-pressed", active ? "true" : "false");
      b.classList.toggle("is-active", active);
    });
  }

  function applyFocusMode(enabled) {
    document.body.classList.toggle("focus-mode", !!enabled);
    safeSet(STORAGE_KEYS.focus, enabled ? "1" : "0");
    var btns = document.querySelectorAll("[data-toggle-focus]");
    btns.forEach(function (b) {
      b.setAttribute("aria-pressed", enabled ? "true" : "false");
      b.classList.toggle("is-active", !!enabled);
      b.textContent = enabled ? "Выйти из режима чтения" : "Режим чтения";
    });
  }

  function initProgressBar() {
    var bar = document.querySelector(".reading-progress-fill");
    if (!bar) return;
    function update() {
      var doc = document.documentElement;
      var scrollTop = window.scrollY || doc.scrollTop || 0;
      var scrollHeight = doc.scrollHeight - doc.clientHeight;
      var pct = scrollHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + "%";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function initChapterState() {
    var file = getCurrentFile();
    var readList = getJsonList(STORAGE_KEYS.read);
    var bookmarks = getJsonList(STORAGE_KEYS.bookmarks);

    var isChapter = CHAPTERS.some(function (c) { return c.href === file; });
    if (isChapter) {
      var ch = CHAPTERS.find(function (c) { return c.href === file; });
      safeSet(STORAGE_KEYS.lastPage, JSON.stringify({
        href: ch.href,
        num: ch.num,
        title: ch.title
      }));
    }

    // Update continue banner on index
    var continueSlot = document.querySelector("[data-continue-slot]");
    if (continueSlot) {
      try {
        var lastRaw = safeGet(STORAGE_KEYS.lastPage, "");
        if (lastRaw) {
          var last = JSON.parse(lastRaw);
          if (last && last.href && last.title) {
            var countText = readList.length > 0 ? " · Прочитано глав: " + readList.length + " из " + CHAPTERS.length : "";
            continueSlot.innerHTML =
              "<span>Вы остановились на главе " + last.num + ":</span> " +
              "<a href=\"" + last.href + "\">" + last.title + "</a>" +
              "<span>" + countText + "</span>";
            continueSlot.hidden = false;
          }
        }
      } catch (e) {}
    }

    // Update TOC marks on index
    document.querySelectorAll(".toc-link[href]").forEach(function (link) {
      var href = link.getAttribute("href");
      var meta = link.querySelector(".toc-meta");
      if (!meta) return;
      var oldMark = meta.querySelector(".state-mark");
      if (oldMark) oldMark.remove();
      var marks = [];
      if (bookmarks.indexOf(href) >= 0) marks.push("Закладка");
      if (readList.indexOf(href) >= 0) marks.push("Прочитано");
      if (marks.length > 0) {
        var span = document.createElement("span");
        span.className = "state-mark";
        span.textContent = marks.join(" · ");
        meta.appendChild(span);
      }
    });

    // Update chapter toggle buttons
    var readBtn = document.querySelector("[data-toggle-read]");
    if (readBtn && isChapter) {
      function syncReadBtn() {
        var active = getJsonList(STORAGE_KEYS.read).indexOf(file) >= 0;
        readBtn.classList.toggle("is-active", active);
        readBtn.setAttribute("aria-pressed", active ? "true" : "false");
        readBtn.textContent = active ? "Глава прочитана" : "Отметить прочитанной";
      }
      readBtn.addEventListener("click", function () {
        var list = getJsonList(STORAGE_KEYS.read);
        var idx = list.indexOf(file);
        if (idx >= 0) list.splice(idx, 1);
        else list.push(file);
        setJsonList(STORAGE_KEYS.read, list);
        syncReadBtn();
      });
      syncReadBtn();
    }

    var bmBtn = document.querySelector("[data-toggle-bookmark]");
    if (bmBtn && isChapter) {
      function syncBmBtn() {
        var active = getJsonList(STORAGE_KEYS.bookmarks).indexOf(file) >= 0;
        bmBtn.classList.toggle("is-active", active);
        bmBtn.setAttribute("aria-pressed", active ? "true" : "false");
        bmBtn.textContent = active ? "В закладках" : "Добавить закладку";
      }
      bmBtn.addEventListener("click", function () {
        var list = getJsonList(STORAGE_KEYS.bookmarks);
        var idx = list.indexOf(file);
        if (idx >= 0) list.splice(idx, 1);
        else list.push(file);
        setJsonList(STORAGE_KEYS.bookmarks, list);
        syncBmBtn();
      });
      syncBmBtn();
    }
  }

  function initFootnotes() {
    var refs = document.querySelectorAll(".fn-ref[data-fn]");
    refs.forEach(function (ref) {
      ref.addEventListener("click", function () {
        var id = ref.getAttribute("data-fn");
        var source = document.getElementById("fn-" + id);
        if (!source) return;
        var parentP = ref.closest("p");
        if (!parentP) return;

        var existing = parentP.nextElementSibling;
        if (existing && existing.classList.contains("fn-inline") && existing.getAttribute("data-fn-for") === id) {
          existing.remove();
          return;
        }
        if (existing && existing.classList.contains("fn-inline")) {
          existing.remove();
        }
        var note = document.createElement("div");
        note.className = "fn-inline";
        note.setAttribute("data-fn-for", id);
        note.innerHTML = "<strong>" + id + ".</strong> " + source.textContent.trim();
        parentP.insertAdjacentElement("afterend", note);
      });
    });
  }

  function injectOverlays() {
    var file = getCurrentFile();
    var readList = getJsonList(STORAGE_KEYS.read);
    var bookmarks = getJsonList(STORAGE_KEYS.bookmarks);

    var backdrop = document.createElement("div");
    backdrop.className = "drawer-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    document.body.appendChild(backdrop);

    // Table of Contents Drawer
    var drawer = document.createElement("aside");
    drawer.className = "toc-drawer";
    drawer.setAttribute("aria-label", "Оглавление книги");

    var chaptersHtml = CHAPTERS.map(function (c) {
      var isCurrent = c.href === file ? ' aria-current="page"' : "";
      var status = "";
      if (bookmarks.indexOf(c.href) >= 0) status = "Закладка";
      else if (readList.indexOf(c.href) >= 0) status = "✓";
      return '<li><a href="' + c.href + '"' + isCurrent + '>' +
        '<span><span class="d-num">' + c.num + '.</span>' + c.title + '</span>' +
        '<span class="d-status">' + status + '</span></a></li>';
    }).join("");

    var compHtml = COMPANION.map(function (item) {
      var isCurrent = item.href === file ? ' aria-current="page"' : "";
      return '<li><a href="' + item.href + '"' + isCurrent + '><span>' + item.title + '</span></a></li>';
    }).join("");

    drawer.innerHTML =
      '<div class="drawer-head">' +
        '<h2 class="drawer-title">Оглавление</h2>' +
        '<button type="button" class="drawer-close" data-close-overlays>Закрыть</button>' +
      '</div>' +
      '<div class="drawer-body">' +
        '<p class="drawer-subhead">Хроника глав</p>' +
        '<ul class="drawer-list">' + chaptersHtml + '</ul>' +
        '<p class="drawer-subhead">Материалы издания</p>' +
        '<ul class="drawer-list">' + compHtml + '</ul>' +
      '</div>';
    document.body.appendChild(drawer);

    // Search Modal
    var searchModal = document.createElement("div");
    searchModal.className = "search-modal";
    searchModal.setAttribute("role", "dialog");
    searchModal.setAttribute("aria-modal", "true");
    searchModal.setAttribute("aria-label", "Поиск по изданию");
    searchModal.innerHTML =
      '<div class="search-bar">' +
        '<input type="search" class="search-input" placeholder="Поиск по главам, героям и темам..." aria-label="Поиск" />' +
        '<button type="button" class="drawer-close" data-close-overlays>Esc</button>' +
      '</div>' +
      '<div class="search-results"><p class="search-empty">Введите слово или имя, например: Бернардо, Анжелика, чума, война.</p></div>';
    document.body.appendChild(searchModal);

    var searchInput = searchModal.querySelector(".search-input");
    var resultsBox = searchModal.querySelector(".search-results");

    function closeAll() {
      backdrop.classList.remove("is-open");
      drawer.classList.remove("is-open");
      searchModal.classList.remove("is-open");
    }

    function openDrawer() {
      closeAll();
      backdrop.classList.add("is-open");
      drawer.classList.add("is-open");
    }

    function openSearch() {
      closeAll();
      backdrop.classList.add("is-open");
      searchModal.classList.add("is-open");
      window.setTimeout(function () { searchInput.focus(); }, 30);
    }

    backdrop.addEventListener("click", closeAll);
    document.querySelectorAll("[data-close-overlays]").forEach(function (btn) {
      btn.addEventListener("click", closeAll);
    });
    document.querySelectorAll("[data-open-toc]").forEach(function (btn) {
      btn.addEventListener("click", openDrawer);
    });
    document.querySelectorAll("[data-open-search]").forEach(function (btn) {
      btn.addEventListener("click", openSearch);
    });

    function runSearch() {
      var q = (searchInput.value || "").trim().toLowerCase();
      var idx = window.KARLIK_SEARCH_INDEX || [];
      if (!q) {
        resultsBox.innerHTML = '<p class="search-empty">Введите слово или имя, например: Бернардо, Анжелика, чума, война.</p>';
        return;
      }
      var matches = idx.filter(function (entry) {
        return (entry.title + " " + entry.kicker + " " + entry.text).toLowerCase().indexOf(q) >= 0;
      });
      if (matches.length === 0) {
        resultsBox.innerHTML = '<p class="search-empty">По запросу «' + q.replace(/</g, "&lt;") + '» ничего не найдено.</p>';
        return;
      }
      resultsBox.innerHTML = matches.map(function (m) {
        return '<a class="search-result-item" href="' + m.href + '">' +
          '<span class="sr-kicker">' + m.kicker + '</span>' +
          '<span class="sr-title">' + m.title + '</span>' +
          '<span class="sr-snippet">' + m.snippet + '</span>' +
        '</a>';
      }).join("");
    }

    searchInput.addEventListener("input", runSearch);

    // Keyboard shortcuts
    document.addEventListener("keydown", function (e) {
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (e.key === "Escape") {
        closeAll();
        return;
      }
      if (tag === "input" || tag === "textarea") return;
      if (e.key === "/") {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.key === "ArrowRight") {
        var nextLink = document.querySelector(".pager-next[href]");
        if (nextLink) window.location.href = nextLink.getAttribute("href");
      } else if (e.key === "ArrowLeft") {
        var prevLink = document.querySelector(".pager-prev[href]");
        if (prevLink) window.location.href = prevLink.getAttribute("href");
      }
    });
  }

  function initImageFallbacks() {
    document.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () {
        var parent = img.parentElement;
        if (!parent) return;
        var alt = img.getAttribute("alt") || "Иллюстрация";
        img.style.display = "none";
        if (!parent.querySelector(".plate-fallback")) {
          var fb = document.createElement("div");
          fb.className = "plate-fallback";
          fb.textContent = alt;
          parent.appendChild(fb);
        }
      });
    });
  }

  function initMobileMenu() {
    var toggle = document.querySelector("[data-mobile-menu-toggle]");
    var panel = document.querySelector("[data-mobile-nav]");
    if (!toggle || !panel) return;
    toggle.addEventListener("click", function () {
      var open = panel.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function initToolbar() {
    applyTheme(safeGet(STORAGE_KEYS.theme, "parchment"));
    applyFontSize(safeGet(STORAGE_KEYS.size, "19"));
    applyMeasure(safeGet(STORAGE_KEYS.measure, "medium"));
    applyFocusMode(safeGet(STORAGE_KEYS.focus, "0") === "1");

    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.getAttribute("data-set-theme"));
      });
    });

    document.querySelectorAll("[data-set-measure]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyMeasure(btn.getAttribute("data-set-measure"));
      });
    });

    document.querySelectorAll("[data-font-step]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cur = Number(safeGet(STORAGE_KEYS.size, "19")) || 19;
        var step = Number(btn.getAttribute("data-font-step")) || 0;
        applyFontSize(cur + step);
      });
    });

    document.querySelectorAll("[data-toggle-focus]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var active = document.body.classList.contains("focus-mode");
        applyFocusMode(!active);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initToolbar();
    initProgressBar();
    initChapterState();
    initFootnotes();
    injectOverlays();
    initMobileMenu();
    initImageFallbacks();
  });
})();
