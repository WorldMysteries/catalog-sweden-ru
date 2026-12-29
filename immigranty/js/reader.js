/* Интерактивная система чтения, сохранения прогресса и навигации */
(function () {
  "use strict";

  var KEYS = {
    theme: "ua_emigrants_theme",
    fontSize: "ua_emigrants_font_size",
    fontFamily: "ua_emigrants_font_family",
    measure: "ua_emigrants_measure",
    bookmarks: "ua_emigrants_bookmarks",
    read: "ua_emigrants_read",
    last: "ua_emigrants_last",
    notes: "ua_emigrants_notes"
  };

  function safeGet(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (e) {
      /* ignore storage quota errors */
    }
  }

  function safeGetJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function applyPreferences() {
    var root = document.documentElement;
    var theme = safeGet(KEYS.theme, "light");
    var size = parseInt(safeGet(KEYS.fontSize, "19"), 10);
    var family = safeGet(KEYS.fontFamily, "serif");
    var measure = safeGet(KEYS.measure, "normal");

    if (isNaN(size) || size < 15 || size > 25) size = 19;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-font", family);
    root.setAttribute("data-measure", measure);
    root.style.setProperty("--reader-size", size + "px");

    updateToolbarUI(theme, size, family, measure);
  }

  function updateToolbarUI(theme, size, family, measure) {
    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      var active = btn.getAttribute("data-set-theme") === theme;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    document.querySelectorAll("[data-set-font]").forEach(function (btn) {
      var active = btn.getAttribute("data-set-font") === family;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    document.querySelectorAll("[data-set-measure]").forEach(function (btn) {
      var active = btn.getAttribute("data-set-measure") === measure;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    var readout = document.getElementById("font-size-readout");
    if (readout) {
      readout.textContent = size + " пт";
    }
  }

  function initToolbarControls() {
    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        safeSet(KEYS.theme, btn.getAttribute("data-set-theme"));
        applyPreferences();
      });
    });

    document.querySelectorAll("[data-set-font]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        safeSet(KEYS.fontFamily, btn.getAttribute("data-set-font"));
        applyPreferences();
      });
    });

    document.querySelectorAll("[data-set-measure]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        safeSet(KEYS.measure, btn.getAttribute("data-set-measure"));
        applyPreferences();
      });
    });

    var decBtn = document.getElementById("font-dec");
    var incBtn = document.getElementById("font-inc");
    if (decBtn) {
      decBtn.addEventListener("click", function () {
        var cur = parseInt(safeGet(KEYS.fontSize, "19"), 10) || 19;
        var next = Math.max(15, cur - 1);
        safeSet(KEYS.fontSize, String(next));
        applyPreferences();
      });
    }
    if (incBtn) {
      incBtn.addEventListener("click", function () {
        var cur = parseInt(safeGet(KEYS.fontSize, "19"), 10) || 19;
        var next = Math.min(25, cur + 1);
        safeSet(KEYS.fontSize, String(next));
        applyPreferences();
      });
    }

    var printBtn = document.getElementById("print-page");
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }
  }

  function initMobileMenu() {
    var btn = document.getElementById("mobile-menu-btn");
    var drawer = document.getElementById("mobile-drawer");
    if (!btn || !drawer) return;
    btn.addEventListener("click", function () {
      var open = drawer.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function initReadingProgress() {
    var fill = document.getElementById("reading-progress-fill");
    if (!fill) return;
    var ticking = false;
    function update() {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      fill.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  function initChapterState() {
    var chapterId = document.body.getAttribute("data-chapter-id");
    if (!chapterId) return;

    var catalog = window.EMIGRANTS_CATALOG;
    var chapter = catalog && catalog.chapters.find(function (c) { return c.id === chapterId; });
    if (chapter) {
      safeSet(KEYS.last, JSON.stringify({
        id: chapter.id,
        num: chapter.num,
        title: chapter.title,
        url: chapter.url,
        partLabel: chapter.partLabel,
        visitedAt: new Date().toISOString()
      }));
    }

    var bookmarkBtn = document.getElementById("bookmark-toggle");
    var readBtn = document.getElementById("read-toggle");

    function renderButtons() {
      var bookmarks = safeGetJSON(KEYS.bookmarks, []);
      var readList = safeGetJSON(KEYS.read, []);
      if (bookmarkBtn) {
        var isBm = bookmarks.indexOf(chapterId) !== -1;
        bookmarkBtn.classList.toggle("is-active", isBm);
        bookmarkBtn.setAttribute("aria-pressed", isBm ? "true" : "false");
        bookmarkBtn.textContent = isBm ? "В закладках" : "В закладки";
      }
      if (readBtn) {
        var isRead = readList.indexOf(chapterId) !== -1;
        readBtn.classList.toggle("is-active", isRead);
        readBtn.setAttribute("aria-pressed", isRead ? "true" : "false");
        readBtn.textContent = isRead ? "Прочитано" : "Отметить прочитанным";
      }
    }

    if (bookmarkBtn) {
      bookmarkBtn.addEventListener("click", function () {
        var list = safeGetJSON(KEYS.bookmarks, []);
        var idx = list.indexOf(chapterId);
        if (idx === -1) list.push(chapterId);
        else list.splice(idx, 1);
        safeSet(KEYS.bookmarks, JSON.stringify(list));
        renderButtons();
      });
    }

    if (readBtn) {
      readBtn.addEventListener("click", function () {
        var list = safeGetJSON(KEYS.read, []);
        var idx = list.indexOf(chapterId);
        if (idx === -1) list.push(chapterId);
        else list.splice(idx, 1);
        safeSet(KEYS.read, JSON.stringify(list));
        renderButtons();
      });
    }

    renderButtons();

    // Personal chapter note
    var noteArea = document.getElementById("chapter-note-input");
    var noteSave = document.getElementById("chapter-note-save");
    var noteStatus = document.getElementById("chapter-note-status");
    if (noteArea && noteSave) {
      var allNotes = safeGetJSON(KEYS.notes, {});
      noteArea.value = allNotes[chapterId] || "";
      noteSave.addEventListener("click", function () {
        var notes = safeGetJSON(KEYS.notes, {});
        var val = noteArea.value.trim();
        if (val) notes[chapterId] = val;
        else delete notes[chapterId];
        safeSet(KEYS.notes, JSON.stringify(notes));
        if (noteStatus) {
          noteStatus.textContent = val ? "Заметка сохранена" : "Заметка очищена";
        }
      });
    }

    // Keyboard navigation between chapters
    document.addEventListener("keydown", function (e) {
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowLeft") {
        var prev = document.querySelector(".pager-link--prev");
        if (prev && prev.getAttribute("href")) window.location.href = prev.getAttribute("href");
      } else if (e.key === "ArrowRight") {
        var next = document.querySelector(".pager-link--next");
        if (next && next.getAttribute("href")) window.location.href = next.getAttribute("href");
      }
    });
  }

  function initHomeContinueBanner() {
    var band = document.getElementById("continue-band");
    if (!band) return;
    var last = safeGetJSON(KEYS.last, null);
    if (!last || !last.url) return;
    var titleEl = document.getElementById("continue-title");
    var linkEl = document.getElementById("continue-link");
    var countEl = document.getElementById("continue-count");
    var readList = safeGetJSON(KEYS.read, []);
    var total = window.EMIGRANTS_CATALOG ? window.EMIGRANTS_CATALOG.chapters.length : 12;

    if (titleEl) titleEl.textContent = "Глава " + last.num + ". " + last.title;
    if (linkEl) linkEl.setAttribute("href", last.url);
    if (countEl) countEl.textContent = "Прочитано: " + readList.length + " из " + total;
    band.hidden = false;
  }

  function initContentsPage() {
    var container = document.getElementById("toc-container");
    if (!container || !window.EMIGRANTS_CATALOG) return;

    var chapters = window.EMIGRANTS_CATALOG.chapters;
    var searchInput = document.getElementById("toc-search");
    var partButtons = document.querySelectorAll("[data-part-filter]");
    var activePart = "all";

    function renderProgress() {
      var readList = safeGetJSON(KEYS.read, []);
      var pct = Math.round((readList.length / chapters.length) * 100);
      var text = document.getElementById("progress-summary-text");
      var bar = document.getElementById("progress-bar-inner");
      if (text) text.textContent = "Прочитано глав: " + readList.length + " из " + chapters.length + " (" + pct + "%)";
      if (bar) bar.style.width = pct + "%";
    }

    function render() {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var readList = safeGetJSON(KEYS.read, []);
      var bookmarks = safeGetJSON(KEYS.bookmarks, []);

      var filtered = chapters.filter(function (ch) {
        if (activePart !== "all" && ch.part !== activePart) return false;
        if (!query) return true;
        var hay = (ch.title + " " + ch.subtitle + " " + ch.partLabel + " " + ch.keywords).toLowerCase();
        return hay.indexOf(query) !== -1;
      });

      if (!filtered.length) {
        container.innerHTML = '<div class="empty-state"><p>По вашему запросу ничего не найдено.</p><button type="button" class="btn btn-secondary" id="reset-toc-filter">Показать все главы</button></div>';
        var resetBtn = document.getElementById("reset-toc-filter");
        if (resetBtn) {
          resetBtn.addEventListener("click", function () {
            if (searchInput) searchInput.value = "";
            activePart = "all";
            partButtons.forEach(function (b) {
              b.classList.toggle("is-active", b.getAttribute("data-part-filter") === "all");
            });
            render();
          });
        }
        return;
      }

      var groups = {};
      var order = [];
      filtered.forEach(function (ch) {
        if (!groups[ch.part]) {
          groups[ch.part] = { label: ch.partLabel, items: [] };
          order.push(ch.part);
        }
        groups[ch.part].items.push(ch);
      });

      container.innerHTML = order.map(function (key) {
        var g = groups[key];
        var rows = g.items.map(function (ch) {
          var statusParts = [];
          if (readList.indexOf(ch.id) !== -1) statusParts.push("Прочитано");
          if (bookmarks.indexOf(ch.id) !== -1) statusParts.push("В закладках");
          var statusHtml = statusParts.length
            ? '<span class="toc-status">' + statusParts.join(" · ") + "</span>"
            : "";
          return (
            '<a class="toc-row" href="' + ch.url + '">' +
              '<span class="toc-num">' + ch.num + "</span>" +
              '<div class="toc-body">' +
                "<h3>" + ch.title + "</h3>" +
                "<p>" + ch.subtitle + "</p>" +
              "</div>" +
              '<div class="toc-meta">' +
                ch.year + " · " + ch.minutes + " мин" + statusHtml +
              "</div>" +
            "</a>"
          );
        }).join("");

        return (
          '<section class="toc-part-block">' +
            '<h2 class="toc-part-title">' + g.label + "</h2>" +
            '<p class="toc-part-meta">Глав в разделе: ' + g.items.length + "</p>" +
            '<div class="toc-list">' + rows + "</div>" +
          "</section>"
        );
      }).join("");
    }

    partButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activePart = btn.getAttribute("data-part-filter");
        partButtons.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        render();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", render);
    }

    renderProgress();
    render();
  }

  function initCharactersFilter() {
    var btns = document.querySelectorAll("[data-char-filter]");
    var items = document.querySelectorAll("[data-char-group]");
    if (!btns.length || !items.length) return;
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var group = btn.getAttribute("data-char-filter");
        btns.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        items.forEach(function (item) {
          var show = group === "all" || item.getAttribute("data-char-group") === group;
          item.style.display = show ? "" : "none";
        });
      });
    });
  }

  function initGlossarySearch() {
    var input = document.getElementById("glossary-search");
    var items = document.querySelectorAll(".glossary-item");
    var empty = document.getElementById("glossary-empty");
    if (!input || !items.length) return;

    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      var visible = 0;
      items.forEach(function (el) {
        var match = !q || el.textContent.toLowerCase().indexOf(q) !== -1;
        el.style.display = match ? "" : "none";
        if (match) visible++;
      });
      if (empty) empty.hidden = visible > 0;
    });
  }

  function initVoyageMap() {
    var detail = document.getElementById("map-detail");
    var stops = document.querySelectorAll("[data-stop-id]");
    if (!detail || !stops.length || !window.EMIGRANTS_CATALOG) return;

    var data = window.EMIGRANTS_CATALOG.voyageStops;

    function showStop(id) {
      var stop = data.find(function (s) { return s.id === id; });
      if (!stop) return;
      stops.forEach(function (el) {
        el.classList.toggle("is-active", el.getAttribute("data-stop-id") === id);
      });
      detail.innerHTML =
        '<div class="kicker"><span>' + stop.date + '</span><span class="sep" aria-hidden="true">·</span><span class="tabular">' + stop.distance + "</span></div>" +
        "<h2>" + stop.name + "</h2>" +
        "<p>" + stop.summary + "</p>" +
        '<p class="tabular" style="font-size:13px;color:var(--ink-muted);font-family:var(--ui-font);">Координаты: ' + stop.coords + "</p>" +
        '<a class="btn btn-primary" href="' + stop.chapterUrl + '">' + stop.chapterLabel + "</a>";
    }

    stops.forEach(function (el) {
      el.addEventListener("click", function () {
        showStop(el.getAttribute("data-stop-id"));
      });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          showStop(el.getAttribute("data-stop-id"));
        }
      });
    });

    showStop("ljuder");
  }

  function initBookmarksPage() {
    var bmContainer = document.getElementById("bookmarks-list");
    var notesContainer = document.getElementById("notes-list");
    var clearBtn = document.getElementById("clear-progress-btn");
    if (!bmContainer || !window.EMIGRANTS_CATALOG) return;

    var chapters = window.EMIGRANTS_CATALOG.chapters;

    function render() {
      var bookmarks = safeGetJSON(KEYS.bookmarks, []);
      var readList = safeGetJSON(KEYS.read, []);
      var notes = safeGetJSON(KEYS.notes, {});

      var summary = document.getElementById("bookmarks-summary");
      if (summary) {
        summary.textContent = "Прочитано: " + readList.length + " из " + chapters.length + " · Закладок: " + bookmarks.length;
      }

      if (!bookmarks.length) {
        bmContainer.innerHTML = '<div class="empty-state"><p>Вы пока не добавили ни одной главы в закладки. Откройте любую главу и нажмите «В закладки».</p><a class="btn btn-primary" href="contents.html">Перейти к оглавлению</a></div>';
      } else {
        bmContainer.innerHTML = '<div class="toc-list">' + bookmarks.map(function (id) {
          var ch = chapters.find(function (c) { return c.id === id; });
          if (!ch) return "";
          return (
            '<div class="toc-row">' +
              '<span class="toc-num">' + ch.num + "</span>" +
              '<div class="toc-body">' +
                '<h3><a href="' + ch.url + '">' + ch.title + "</a></h3>" +
                "<p>" + ch.partLabel + " · " + ch.subtitle + "</p>" +
              "</div>" +
              '<div class="toc-meta">' +
                '<button type="button" class="btn btn-quiet" data-remove-bm="' + ch.id + '">Убрать</button>' +
              "</div>" +
            "</div>"
          );
        }).join("") + "</div>";

        bmContainer.querySelectorAll("[data-remove-bm]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var id = btn.getAttribute("data-remove-bm");
            var list = safeGetJSON(KEYS.bookmarks, []).filter(function (x) { return x !== id; });
            safeSet(KEYS.bookmarks, JSON.stringify(list));
            render();
          });
        });
      }

      if (notesContainer) {
        var noteIds = Object.keys(notes);
        if (!noteIds.length) {
          notesContainer.innerHTML = '<div class="empty-state"><p>Личных заметок пока нет. Поле для заметок расположено в конце каждой главы.</p></div>';
        } else {
          notesContainer.innerHTML = '<div class="toc-list">' + noteIds.map(function (id) {
            var ch = chapters.find(function (c) { return c.id === id; });
            if (!ch) return "";
            var safeText = String(notes[id])
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/\n/g, "<br>");
            return (
              '<div class="toc-row">' +
                '<span class="toc-num">' + ch.num + "</span>" +
                '<div class="toc-body">' +
                  '<h3><a href="' + ch.url + '">' + ch.title + "</a></h3>" +
                  '<p style="color:var(--ink);font-family:var(--reader-font);margin-top:6px;">' + safeText + "</p>" +
                "</div>" +
                '<div class="toc-meta">' +
                  '<button type="button" class="btn btn-quiet" data-remove-note="' + ch.id + '">Удалить</button>' +
                "</div>" +
              "</div>"
            );
          }).join("") + "</div>";

          notesContainer.querySelectorAll("[data-remove-note]").forEach(function (btn) {
            btn.addEventListener("click", function () {
              var id = btn.getAttribute("data-remove-note");
              var all = safeGetJSON(KEYS.notes, {});
              delete all[id];
              safeSet(KEYS.notes, JSON.stringify(all));
              render();
            });
          });
        }
      }
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        safeSet(KEYS.read, "[]");
        safeSet(KEYS.bookmarks, "[]");
        safeSet(KEYS.notes, "{}");
        try { localStorage.removeItem(KEYS.last); } catch (e) {}
        render();
      });
    }

    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyPreferences();
    initToolbarControls();
    initMobileMenu();
    initReadingProgress();
    initChapterState();
    initHomeContinueBanner();
    initContentsPage();
    initCharactersFilter();
    initGlossarySearch();
    initVoyageMap();
    initBookmarksPage();
  });
})();
