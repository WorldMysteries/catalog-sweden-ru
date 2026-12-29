/* ==========================================================================
   Пер Лагерквист — Варавва
   Система чтения: оформление, прогресс, закладки, примечания и навигация
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_PREFS = "barabbas_reader_prefs_v1";
  var STORAGE_PROGRESS = "barabbas_reading_progress_v1";
  var STORAGE_BOOKMARKS = "barabbas_bookmarks_v1";

  var DEFAULT_PREFS = {
    theme: "parchment",
    fontSize: 18,
    width: "medium",
    leading: "normal",
    font: "serif"
  };

  var FONT_SIZES = [16, 18, 20, 22];
  var WIDTH_MAP = {
    narrow: "56ch",
    medium: "66ch",
    wide: "76ch"
  };
  var LEADING_MAP = {
    normal: "1.76",
    airy: "1.94"
  };

  function safeReadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* ignore storage errors */
    }
  }

  function loadPrefs() {
    var saved = safeReadJSON(STORAGE_PREFS, null);
    if (!saved || typeof saved !== "object") return Object.assign({}, DEFAULT_PREFS);
    return {
      theme: ["parchment", "light", "dark"].indexOf(saved.theme) !== -1 ? saved.theme : DEFAULT_PREFS.theme,
      fontSize: FONT_SIZES.indexOf(saved.fontSize) !== -1 ? saved.fontSize : DEFAULT_PREFS.fontSize,
      width: WIDTH_MAP[saved.width] ? saved.width : DEFAULT_PREFS.width,
      leading: LEADING_MAP[saved.leading] ? saved.leading : DEFAULT_PREFS.leading,
      font: ["serif", "sans"].indexOf(saved.font) !== -1 ? saved.font : DEFAULT_PREFS.font
    };
  }

  var prefs = loadPrefs();

  function applyPrefs(next) {
    prefs = next;
    var root = document.documentElement;
    root.setAttribute("data-theme", prefs.theme);
    root.style.setProperty("--reader-font-size", prefs.fontSize + "px");
    root.style.setProperty("--reader-measure", WIDTH_MAP[prefs.width]);
    root.style.setProperty("--reader-line-height", LEADING_MAP[prefs.leading]);
    root.style.setProperty(
      "--reader-font-family",
      prefs.font === "sans" ? "var(--font-sans)" : "var(--font-serif)"
    );
    safeWriteJSON(STORAGE_PREFS, prefs);
    syncDrawerUI();
  }

  /* Apply right away */
  applyPrefs(prefs);

  /* Toast */
  var toastEl = null;
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "reader-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2200);
  }

  /* Reading Drawer (created once globally) */
  var drawerOverlay = null;
  var drawerEl = null;

  function buildDrawer() {
    if (drawerEl) return;

    drawerOverlay = document.createElement("div");
    drawerOverlay.className = "drawer-overlay";
    drawerOverlay.addEventListener("click", closeDrawer);

    drawerEl = document.createElement("aside");
    drawerEl.className = "reader-drawer";
    drawerEl.setAttribute("aria-label", "Настройки чтения");
    drawerEl.setAttribute("aria-hidden", "true");
    drawerEl.innerHTML = [
      '<div class="drawer-header">',
      '  <h2 class="drawer-title">Настройки чтения</h2>',
      '  <button type="button" class="drawer-close" data-close-drawer aria-label="Закрыть настройки">×</button>',
      '</div>',
      '<div class="drawer-body">',
      '  <div class="setting-group">',
      '    <span class="setting-label">Оттенок бумаги</span>',
      '    <div class="setting-options">',
      '      <button type="button" class="setting-opt" data-pref-theme="parchment">Пергамент</button>',
      '      <button type="button" class="setting-opt" data-pref-theme="light">Светлый</button>',
      '      <button type="button" class="setting-opt" data-pref-theme="dark">Ночь</button>',
      '    </div>',
      '  </div>',
      '  <div class="setting-group">',
      '    <span class="setting-label">Размер шрифта</span>',
      '    <div class="size-stepper">',
      '      <button type="button" class="size-step-btn" data-size-step="-1" aria-label="Уменьшить шрифт">А−</button>',
      '      <span class="size-step-val" data-size-val>18 пт</span>',
      '      <button type="button" class="size-step-btn" data-size-step="1" aria-label="Увеличить шрифт">А+</button>',
      '    </div>',
      '  </div>',
      '  <div class="setting-group">',
      '    <span class="setting-label">Гарнитура текста</span>',
      '    <div class="setting-options is-duo">',
      '      <button type="button" class="setting-opt" data-pref-font="serif">Антиква</button>',
      '      <button type="button" class="setting-opt" data-pref-font="sans">Гротеск</button>',
      '    </div>',
      '  </div>',
      '  <div class="setting-group">',
      '    <span class="setting-label">Ширина строки</span>',
      '    <div class="setting-options">',
      '      <button type="button" class="setting-opt" data-pref-width="narrow">Узкая</button>',
      '      <button type="button" class="setting-opt" data-pref-width="medium">Средняя</button>',
      '      <button type="button" class="setting-opt" data-pref-width="wide">Широкая</button>',
      '    </div>',
      '  </div>',
      '  <div class="setting-group">',
      '    <span class="setting-label">Межстрочный интервал</span>',
      '    <div class="setting-options is-duo">',
      '      <button type="button" class="setting-opt" data-pref-leading="normal">Обычный</button>',
      '      <button type="button" class="setting-opt" data-pref-leading="airy">Свободный</button>',
      '    </div>',
      '  </div>',
      '  <div class="setting-group">',
      '    <span class="setting-label">Режим страницы</span>',
      '    <div class="setting-options is-duo">',
      '      <button type="button" class="setting-opt" data-focus-toggle>Сосредоточение</button>',
      '      <button type="button" class="setting-opt" data-reset-prefs>Сбросить</button>',
      '    </div>',
      '  </div>',
      '  <div class="drawer-hint">',
      '    Клавиши перехода: <kbd>←</kbd> и <kbd>→</kbd> переключают главы, <kbd>[</kbd> и <kbd>]</kbd> меняют размер шрифта, <kbd>Esc</kbd> закрывает панели.',
      '  </div>',
      '</div>'
    ].join("\n");

    document.body.appendChild(drawerOverlay);
    document.body.appendChild(drawerEl);

    drawerEl.querySelector("[data-close-drawer]").addEventListener("click", closeDrawer);

    drawerEl.querySelectorAll("[data-pref-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyPrefs(Object.assign({}, prefs, { theme: btn.getAttribute("data-pref-theme") }));
      });
    });

    drawerEl.querySelectorAll("[data-pref-font]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyPrefs(Object.assign({}, prefs, { font: btn.getAttribute("data-pref-font") }));
      });
    });

    drawerEl.querySelectorAll("[data-pref-width]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyPrefs(Object.assign({}, prefs, { width: btn.getAttribute("data-pref-width") }));
      });
    });

    drawerEl.querySelectorAll("[data-pref-leading]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyPrefs(Object.assign({}, prefs, { leading: btn.getAttribute("data-pref-leading") }));
      });
    });

    drawerEl.querySelectorAll("[data-size-step]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dir = parseInt(btn.getAttribute("data-size-step"), 10);
        stepFontSize(dir);
      });
    });

    var focusBtn = drawerEl.querySelector("[data-focus-toggle]");
    if (focusBtn) {
      focusBtn.addEventListener("click", toggleFocusMode);
    }

    var resetBtn = drawerEl.querySelector("[data-reset-prefs]");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        document.body.classList.remove("focus-mode");
        applyPrefs(Object.assign({}, DEFAULT_PREFS));
        showToast("Настройки чтения сброшены");
      });
    }

    syncDrawerUI();
  }

  function stepFontSize(dir) {
    var idx = FONT_SIZES.indexOf(prefs.fontSize);
    if (idx === -1) idx = 1;
    var nextIdx = Math.max(0, Math.min(FONT_SIZES.length - 1, idx + dir));
    applyPrefs(Object.assign({}, prefs, { fontSize: FONT_SIZES[nextIdx] }));
  }

  function syncDrawerUI() {
    if (!drawerEl) return;
    drawerEl.querySelectorAll("[data-pref-theme]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-pref-theme") === prefs.theme);
    });
    drawerEl.querySelectorAll("[data-pref-font]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-pref-font") === prefs.font);
    });
    drawerEl.querySelectorAll("[data-pref-width]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-pref-width") === prefs.width);
    });
    drawerEl.querySelectorAll("[data-pref-leading]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-pref-leading") === prefs.leading);
    });
    var sizeVal = drawerEl.querySelector("[data-size-val]");
    if (sizeVal) {
      sizeVal.textContent = prefs.fontSize + " пт";
    }
    var focusBtn = drawerEl.querySelector("[data-focus-toggle]");
    if (focusBtn) {
      focusBtn.classList.toggle("is-active", document.body.classList.contains("focus-mode"));
    }
    document.querySelectorAll("[data-focus-btn]").forEach(function (btn) {
      btn.classList.toggle("is-active", document.body.classList.contains("focus-mode"));
      btn.textContent = document.body.classList.contains("focus-mode") ? "Обычный вид" : "Сосредоточение";
    });
  }

  function openDrawer() {
    buildDrawer();
    drawerOverlay.classList.add("is-open");
    drawerEl.classList.add("is-open");
    drawerEl.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    if (!drawerEl) return;
    drawerOverlay.classList.remove("is-open");
    drawerEl.classList.remove("is-open");
    drawerEl.setAttribute("aria-hidden", "true");
  }

  function toggleFocusMode() {
    document.body.classList.toggle("focus-mode");
    syncDrawerUI();
    showToast(
      document.body.classList.contains("focus-mode")
        ? "Режим сосредоточения включён"
        : "Обычный вид восстановлен"
    );
  }

  /* Mobile Navigation Drawer */
  function initMobileNav() {
    var toggle = document.querySelector("[data-mobile-menu-open]");
    var mobileNav = document.getElementById("mobile-nav");
    if (!toggle || !mobileNav) return;

    function openMenu() {
      mobileNav.classList.add("is-open");
      mobileNav.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
    }

    function closeMenu() {
      mobileNav.classList.remove("is-open");
      mobileNav.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", openMenu);
    mobileNav.querySelectorAll("[data-mobile-menu-close]").forEach(function (el) {
      el.addEventListener("click", closeMenu);
    });
  }

  /* Broken image fallback */
  function initImageFallbacks() {
    document.querySelectorAll(".media-frame img").forEach(function (img) {
      function markBroken() {
        var frame = img.closest(".media-frame");
        if (frame) frame.classList.add("is-broken");
      }
      if (img.complete && img.naturalWidth === 0) {
        markBroken();
      } else {
        img.addEventListener("error", markBroken);
      }
    });
  }

  /* Progress & Bookmarks */
  function loadProgress() {
    var p = safeReadJSON(STORAGE_PROGRESS, {});
    if (!p || typeof p !== "object") return { completed: [], lastPage: null, lastTitle: null };
    if (!Array.isArray(p.completed)) p.completed = [];
    return p;
  }

  function saveProgress(data) {
    safeWriteJSON(STORAGE_PROGRESS, data);
  }

  function loadBookmarks() {
    var b = safeReadJSON(STORAGE_BOOKMARKS, []);
    return Array.isArray(b) ? b : [];
  }

  function saveBookmarks(list) {
    safeWriteJSON(STORAGE_BOOKMARKS, list);
  }

  function initChapterState() {
    var body = document.body;
    var chapterId = body.getAttribute("data-chapter-id");
    var chapterTitle = body.getAttribute("data-chapter-title");
    var pageHref = window.location.pathname.split("/").pop() || "index.html";

    if (!chapterId) return;

    /* Record last visited chapter */
    var progress = loadProgress();
    progress.lastPage = pageHref;
    progress.lastTitle = chapterTitle || document.title;
    saveProgress(progress);

    /* Mark complete button */
    var completeBtns = document.querySelectorAll("[data-mark-complete]");
    var statusText = document.querySelector("[data-complete-status]");

    function renderComplete() {
      var done = loadProgress().completed.indexOf(chapterId) !== -1;
      completeBtns.forEach(function (btn) {
        btn.classList.toggle("is-active", done);
        btn.textContent = done ? "Прочитано" : "Отметить прочитанной";
      });
      if (statusText) {
        statusText.textContent = done
          ? "Эта глава отмечена в вашем оглавлении как прочитанная."
          : "Вы можете отметить главу, чтобы следить за чтением в оглавлении.";
      }
    }

    function toggleComplete() {
      var p = loadProgress();
      var idx = p.completed.indexOf(chapterId);
      if (idx === -1) {
        p.completed.push(chapterId);
        showToast("Глава отмечена прочитанной");
      } else {
        p.completed.splice(idx, 1);
        showToast("Отметка снята");
      }
      saveProgress(p);
      renderComplete();
    }

    completeBtns.forEach(function (btn) {
      btn.addEventListener("click", toggleComplete);
    });
    renderComplete();

    /* Auto-mark read when reaching bottom */
    var autoMarked = false;
    var endMarker = document.querySelector(".chapter-pager");
    if (endMarker && "IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !autoMarked) {
            autoMarked = true;
            var p = loadProgress();
            if (p.completed.indexOf(chapterId) === -1) {
              p.completed.push(chapterId);
              saveProgress(p);
              renderComplete();
            }
          }
        });
      }, { threshold: 0.2 });
      obs.observe(endMarker);
    }

    /* Bookmark button */
    var bookmarkBtns = document.querySelectorAll("[data-bookmark-toggle]");
    function renderBookmarksState() {
      var list = loadBookmarks();
      var saved = list.some(function (item) {
        return item.id === chapterId;
      });
      bookmarkBtns.forEach(function (btn) {
        btn.classList.toggle("is-active", saved);
        btn.textContent = saved ? "В закладках" : "В закладки";
      });
    }

    function toggleBookmark() {
      var list = loadBookmarks();
      var idx = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === chapterId) {
          idx = i;
          break;
        }
      }
      if (idx === -1) {
        list.unshift({
          id: chapterId,
          title: chapterTitle || document.title,
          href: pageHref
        });
        showToast("Добавлено в закладки");
      } else {
        list.splice(idx, 1);
        showToast("Удалено из закладок");
      }
      saveBookmarks(list);
      renderBookmarksState();
    }

    bookmarkBtns.forEach(function (btn) {
      btn.addEventListener("click", toggleBookmark);
    });
    renderBookmarksState();
  }

  /* Home continue-reading banner */
  function initContinueLink() {
    var slot = document.querySelector("[data-continue-slot]");
    if (!slot) return;
    var progress = loadProgress();
    if (progress.lastPage && progress.lastTitle) {
      slot.innerHTML =
        '<span>Вы остановились:</span> <a href="' +
        progress.lastPage +
        '">' +
        escapeHTML(progress.lastTitle) +
        "</a>";
      slot.classList.add("is-visible");
    }
  }

  /* Contents page progress marks & bookmarks */
  function initContentsPage() {
    var progress = loadProgress();
    var totalEl = document.querySelector("[data-progress-summary]");
    var chapterRows = document.querySelectorAll("[data-chapter-row]");
    var readCount = 0;

    chapterRows.forEach(function (row) {
      var id = row.getAttribute("data-chapter-row");
      var markSlot = row.querySelector("[data-read-indicator]");
      if (progress.completed.indexOf(id) !== -1) {
        readCount += 1;
        if (markSlot) markSlot.textContent = "Прочитано";
      }
    });

    if (totalEl && chapterRows.length > 0) {
      totalEl.textContent = "Прочитано · " + readCount + " из " + chapterRows.length;
    }

    var listEl = document.querySelector("[data-bookmarks-list]");
    var emptyEl = document.querySelector("[data-bookmarks-empty]");
    var clearBtn = document.querySelector("[data-bookmarks-clear]");

    function renderList() {
      if (!listEl || !emptyEl) return;
      var items = loadBookmarks();
      listEl.innerHTML = "";
      if (items.length === 0) {
        emptyEl.style.display = "block";
        listEl.style.display = "none";
        if (clearBtn) clearBtn.style.display = "none";
        return;
      }
      emptyEl.style.display = "none";
      listEl.style.display = "flex";
      if (clearBtn) clearBtn.style.display = "inline-block";

      items.forEach(function (item) {
        var li = document.createElement("li");
        li.className = "bookmark-row";

        var link = document.createElement("a");
        link.className = "bookmark-link";
        link.href = item.href;
        link.textContent = item.title;

        var remove = document.createElement("button");
        remove.type = "button";
        remove.className = "bookmark-remove";
        remove.textContent = "Убрать";
        remove.addEventListener("click", function () {
          var next = loadBookmarks().filter(function (x) { return x.id !== item.id; });
          saveBookmarks(next);
          renderList();
          showToast("Закладка удалена");
        });

        li.appendChild(link);
        li.appendChild(remove);
        listEl.appendChild(li);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        saveBookmarks([]);
        renderList();
        showToast("Все закладки очищены");
      });
    }

    renderList();
  }

  /* Scroll reading progress bar */
  function initProgressBar() {
    var bar = document.querySelector(".progress-bar");
    if (!bar) return;

    function update() {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = "scaleX(" + pct.toFixed(4) + ")";
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  /* Interactive Margin Footnotes */
  var fnSheet = null;

  function ensureFnSheet() {
    if (fnSheet) return fnSheet;
    fnSheet = document.createElement("div");
    fnSheet.className = "fn-sheet";
    fnSheet.setAttribute("role", "dialog");
    fnSheet.setAttribute("aria-label", "Примечание");
    fnSheet.innerHTML = [
      '<div class="fn-sheet-head">',
      '  <span class="fn-sheet-label" data-fn-label>Примечание</span>',
      '  <button type="button" class="drawer-close" data-fn-close aria-label="Закрыть примечание">×</button>',
      '</div>',
      '<div class="fn-sheet-body" data-fn-body></div>'
    ].join("\n");
    document.body.appendChild(fnSheet);
    fnSheet.querySelector("[data-fn-close]").addEventListener("click", closeFnSheet);
    return fnSheet;
  }

  function closeFnSheet() {
    if (fnSheet) fnSheet.classList.remove("is-open");
  }

  function initFootnotes() {
    var refs = document.querySelectorAll("[data-fn]");
    if (refs.length === 0) return;

    refs.forEach(function (ref) {
      ref.addEventListener("click", function () {
        var id = ref.getAttribute("data-fn");
        var noteEl = document.getElementById("note-" + id);
        if (!noteEl) return;

        /* On narrow viewports open bottom annotation sheet */
        if (window.innerWidth <= 1020) {
          var sheet = ensureFnSheet();
          sheet.querySelector("[data-fn-label]").textContent = "Примечание " + id;
          sheet.querySelector("[data-fn-body]").textContent = noteEl.getAttribute("data-note-text") || noteEl.textContent;
          sheet.classList.add("is-open");
          return;
        }

        document.querySelectorAll(".margin-note.is-highlighted").forEach(function (el) {
          el.classList.remove("is-highlighted");
        });
        noteEl.classList.add("is-highlighted");
        noteEl.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
  }

  /* Filter tabs (for characters / notes) */
  function initFilters() {
    var bars = document.querySelectorAll("[data-filter-group]");
    bars.forEach(function (bar) {
      var group = bar.getAttribute("data-filter-group");
      var buttons = bar.querySelectorAll("[data-filter-val]");
      var items = document.querySelectorAll('[data-filter-item="' + group + '"]');

      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var val = btn.getAttribute("data-filter-val");
          buttons.forEach(function (b) { b.classList.remove("is-active"); });
          btn.classList.add("is-active");

          items.forEach(function (item) {
            var cat = item.getAttribute("data-filter-cat") || "";
            if (val === "all" || cat.split(" ").indexOf(val) !== -1) {
              item.hidden = false;
            } else {
              item.hidden = true;
            }
          });
        });
      });
    });
  }

  /* Keyboard shortcuts */
  function initKeyboard() {
    document.addEventListener("keydown", function (e) {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

      if (e.key === "Escape") {
        closeDrawer();
        closeFnSheet();
        var mobileNav = document.getElementById("mobile-nav");
        if (mobileNav) mobileNav.classList.remove("is-open");
        return;
      }

      if (e.key === "[") {
        stepFontSize(-1);
        showToast("Размер шрифта: " + prefs.fontSize + " пт");
        return;
      }

      if (e.key === "]") {
        stepFontSize(1);
        showToast("Размер шрифта: " + prefs.fontSize + " пт");
        return;
      }

      if (e.altKey || e.ctrlKey || e.metaKey) return;

      if (e.key === "ArrowLeft") {
        var prev = document.querySelector("[data-prev-chapter]");
        if (prev && prev.href) window.location.href = prev.href;
      } else if (e.key === "ArrowRight") {
        var next = document.querySelector("[data-next-chapter]");
        if (next && next.href) window.location.href = next.href;
      }
    });
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* Boot */
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-open-reader-settings]").forEach(function (btn) {
      btn.addEventListener("click", openDrawer);
    });
    document.querySelectorAll("[data-focus-btn]").forEach(function (btn) {
      btn.addEventListener("click", toggleFocusMode);
    });

    initMobileNav();
    initImageFallbacks();
    initProgressBar();
    initChapterState();
    initContinueLink();
    initContentsPage();
    initFootnotes();
    initFilters();
    initKeyboard();
  });
})();
