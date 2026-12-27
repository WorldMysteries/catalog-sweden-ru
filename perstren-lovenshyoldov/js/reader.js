/* -------------------------------------------------------------------------
   Перстень Лёвеншёльдов — Reading Engine & Interactive Controls
   Persists reading preferences, progress, and bookmarks in localStorage.
   ------------------------------------------------------------------------- */
(function () {
  'use strict';

  var STORAGE_PREFS = 'lowenskold_prefs_v1';
  var STORAGE_PROGRESS = 'lowenskold_progress_v1';
  var STORAGE_BOOKMARKS = 'lowenskold_bookmarks_v1';

  var DEFAULT_PREFS = {
    theme: 'paper',
    fontSize: 18,
    lineHeight: 1.85,
    align: 'left',
    wide: false
  };

  var FONT_MIN = 15;
  var FONT_MAX = 23;
  var THEMES = ['paper', 'sepia', 'night'];

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function getPrefs() {
    var saved = readJSON(STORAGE_PREFS, {});
    return Object.assign({}, DEFAULT_PREFS, saved);
  }

  function setPrefs(patch) {
    var next = Object.assign({}, getPrefs(), patch);
    writeJSON(STORAGE_PREFS, next);
    applyPrefs(next);
    return next;
  }

  function applyPrefs(prefs) {
    var root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    root.style.setProperty('--reader-font-size', prefs.fontSize + 'px');
    root.style.setProperty('--reader-line-height', String(prefs.lineHeight));
    root.style.setProperty('--reader-align', prefs.align);

    var layout = document.querySelector('.chapter-layout');
    if (layout) {
      layout.classList.toggle('is-wide', Boolean(prefs.wide));
    }

    syncControlStates(prefs);
  }

  function syncControlStates(prefs) {
    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-theme') === prefs.theme));
    });
    document.querySelectorAll('[data-set-lh]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(Number(btn.getAttribute('data-set-lh')) === Number(prefs.lineHeight)));
    });
    document.querySelectorAll('[data-set-align]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-align') === prefs.align));
    });
    document.querySelectorAll('[data-set-wide]').forEach(function (btn) {
      var val = btn.getAttribute('data-set-wide') === 'true';
      btn.setAttribute('aria-pressed', String(val === Boolean(prefs.wide)));
    });
    var sizeDisplay = document.getElementById('fontSizeValue');
    if (sizeDisplay) {
      sizeDisplay.textContent = prefs.fontSize + ' пт';
    }
    var themeToggle = document.getElementById('quickThemeBtn');
    if (themeToggle) {
      var labels = { paper: 'Бумага', sepia: 'Сепия', night: 'Ночь' };
      themeToggle.textContent = 'Тема: ' + (labels[prefs.theme] || 'Бумага');
    }
  }

  /* Toast feedback */
  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById('siteToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'siteToast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2200);
  }

  /* Progress tracking */
  function getProgress() {
    return readJSON(STORAGE_PROGRESS, { lastChapter: null, chapters: {} });
  }

  function saveChapterProgress(chapterId, title, url, ratio, markRead) {
    var data = getProgress();
    var existing = data.chapters[chapterId] || { ratio: 0, read: false };
    var nextRatio = Math.max(existing.ratio || 0, Math.min(1, ratio));
    data.chapters[chapterId] = {
      title: title,
      url: url,
      ratio: nextRatio,
      read: Boolean(markRead || existing.read || nextRatio >= 0.88),
      updatedAt: Date.now()
    };
    data.lastChapter = {
      id: chapterId,
      title: title,
      url: url,
      ratio: Math.min(1, ratio),
      updatedAt: Date.now()
    };
    writeJSON(STORAGE_PROGRESS, data);
    return data.chapters[chapterId];
  }

  /* Bookmarks */
  function getBookmarks() {
    var list = readJSON(STORAGE_BOOKMARKS, []);
    return Array.isArray(list) ? list : [];
  }

  function saveBookmarks(list) {
    writeJSON(STORAGE_BOOKMARKS, list);
  }

  function isBookmarked(id) {
    return getBookmarks().some(function (b) { return b.id === id; });
  }

  function toggleBookmark(entry) {
    var list = getBookmarks();
    var idx = list.findIndex(function (b) { return b.id === entry.id; });
    if (idx >= 0) {
      list.splice(idx, 1);
      saveBookmarks(list);
      showToast('Закладка удалена');
      return false;
    } else {
      list.unshift(Object.assign({ note: '', savedAt: Date.now() }, entry));
      saveBookmarks(list);
      showToast('Сохранено в закладки');
      return true;
    }
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) {
      return '';
    }
  }

  /* Mobile menu */
  function initMobileMenu() {
    var btn = document.getElementById('mobileMenuBtn');
    var nav = document.getElementById('mobileNav');
    if (!btn || !nav) return;
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* Reader Settings Drawer */
  function initReaderDrawer() {
    var openBtn = document.getElementById('openSettingsBtn');
    var drawer = document.getElementById('readerDrawer');
    var backdrop = document.getElementById('drawerBackdrop');
    var closeBtn = document.getElementById('closeDrawerBtn');
    if (!drawer || !backdrop) return;

    function openDrawer() {
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (openBtn) openBtn.focus();
    }

    if (openBtn) openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  /* Bind preference buttons */
  function initPreferenceControls() {
    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setPrefs({ theme: btn.getAttribute('data-set-theme') });
      });
    });

    document.querySelectorAll('[data-set-lh]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setPrefs({ lineHeight: Number(btn.getAttribute('data-set-lh')) });
      });
    });

    document.querySelectorAll('[data-set-align]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setPrefs({ align: btn.getAttribute('data-set-align') });
      });
    });

    document.querySelectorAll('[data-set-wide]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setPrefs({ wide: btn.getAttribute('data-set-wide') === 'true' });
      });
    });

    var dec = document.getElementById('fontDecBtn');
    var inc = document.getElementById('fontIncBtn');
    if (dec) {
      dec.addEventListener('click', function () {
        var cur = getPrefs().fontSize;
        setPrefs({ fontSize: Math.max(FONT_MIN, cur - 1) });
      });
    }
    if (inc) {
      inc.addEventListener('click', function () {
        var cur = getPrefs().fontSize;
        setPrefs({ fontSize: Math.min(FONT_MAX, cur + 1) });
      });
    }

    var quickTheme = document.getElementById('quickThemeBtn');
    if (quickTheme) {
      quickTheme.addEventListener('click', function () {
        var cur = getPrefs().theme;
        var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
        setPrefs({ theme: next });
      });
    }

    var resetBtn = document.getElementById('resetPrefsBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        setPrefs(DEFAULT_PREFS);
        showToast('Настройки сброшены');
      });
    }
  }

  /* Chapter Page Enhancements */
  function initChapterPage() {
    var body = document.body;
    var chapterId = body.getAttribute('data-chapter-id');
    if (!chapterId) return;

    var chapterTitle = body.getAttribute('data-chapter-title') || document.title;
    var chapterUrl = body.getAttribute('data-chapter-url') || (chapterId + '.html');
    var prevUrl = body.getAttribute('data-prev-url');
    var nextUrl = body.getAttribute('data-next-url');

    // Scroll progress bar + reading status
    var progressFill = document.getElementById('progressFill');
    var markReadBtn = document.getElementById('markReadBtn');
    var bookmarkChapterBtn = document.getElementById('bookmarkChapterBtn');

    function updateReadBtn(isRead) {
      if (!markReadBtn) return;
      markReadBtn.textContent = isRead ? 'Глава прочитана ✓' : 'Отметить прочитанной';
      markReadBtn.setAttribute('aria-pressed', String(isRead));
    }

    function updateChapterBookmarkBtn() {
      if (!bookmarkChapterBtn) return;
      var saved = isBookmarked(chapterId);
      bookmarkChapterBtn.classList.toggle('is-active', saved);
      bookmarkChapterBtn.setAttribute('aria-pressed', String(saved));
      bookmarkChapterBtn.textContent = saved ? 'В закладках' : 'В закладки';
    }

    var existing = getProgress().chapters[chapterId];
    updateReadBtn(Boolean(existing && existing.read));
    updateChapterBookmarkBtn();

    if (bookmarkChapterBtn) {
      bookmarkChapterBtn.addEventListener('click', function () {
        var firstP = document.querySelector('.chapter-prose p');
        var snippet = firstP ? firstP.textContent.replace(/\s+/g, ' ').trim().slice(0, 170) + '…' : chapterTitle;
        toggleBookmark({
          id: chapterId,
          chapterId: chapterId,
          chapterTitle: chapterTitle,
          url: chapterUrl,
          anchor: '',
          snippet: snippet,
          type: 'chapter'
        });
        updateChapterBookmarkBtn();
      });
    }

    if (markReadBtn) {
      markReadBtn.addEventListener('click', function () {
        var data = getProgress();
        var cur = data.chapters[chapterId] || { read: false, ratio: 1 };
        var nextState = !cur.read;
        data.chapters[chapterId] = Object.assign({}, cur, {
          title: chapterTitle,
          url: chapterUrl,
          read: nextState,
          ratio: nextState ? 1 : 0.2,
          updatedAt: Date.now()
        });
        writeJSON(STORAGE_PROGRESS, data);
        updateReadBtn(nextState);
        showToast(nextState ? 'Глава отмечена как прочитанная' : 'Отметка снята');
      });
    }

    // Add paragraph bookmark buttons
    document.querySelectorAll('.chapter-prose p').forEach(function (p, index) {
      if (p.classList.contains('scene-break')) return;
      if (!p.id) p.id = 'p-' + (index + 1);
      var bmId = chapterId + '#' + p.id;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'para-bookmark' + (isBookmarked(bmId) ? ' is-saved' : '');
      btn.title = isBookmarked(bmId) ? 'Удалить закладку на абзац' : 'Закладка на абзац';
      btn.setAttribute('aria-label', btn.title);
      btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="' + (isBookmarked(bmId) ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>';

      btn.addEventListener('click', function () {
        var clean = p.textContent.replace(/\s+/g, ' ').trim();
        var saved = toggleBookmark({
          id: bmId,
          chapterId: chapterId,
          chapterTitle: chapterTitle,
          url: chapterUrl,
          anchor: p.id,
          snippet: clean.length > 200 ? clean.slice(0, 200) + '…' : clean,
          type: 'paragraph'
        });
        btn.classList.toggle('is-saved', saved);
        btn.title = saved ? 'Удалить закладку на абзац' : 'Закладка на абзац';
        btn.setAttribute('aria-label', btn.title);
        var path = btn.querySelector('svg');
        if (path) path.setAttribute('fill', saved ? 'currentColor' : 'none');
      });
      p.appendChild(btn);
    });

    // Highlight targeted paragraph from search/bookmark hash
    if (window.location.hash) {
      var target = document.querySelector(window.location.hash);
      if (target && target.tagName === 'P') {
        target.classList.add('is-highlighted');
        setTimeout(function () { target.classList.remove('is-highlighted'); }, 4500);
      }
    }

    // Track scroll progress smoothly
    var ticking = false;
    var saveTimer = null;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docH > 0 ? Math.max(0, Math.min(1, window.scrollY / docH)) : 0;
        if (progressFill) {
          progressFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
        }
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () {
          var st = saveChapterProgress(chapterId, chapterTitle, chapterUrl, ratio, false);
          updateReadBtn(st.read);
        }, 250);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    saveChapterProgress(chapterId, chapterTitle, chapterUrl, 0.04, false);

    // Keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowLeft' && prevUrl) {
        window.location.href = prevUrl;
      } else if (e.key === 'ArrowRight' && nextUrl) {
        window.location.href = nextUrl;
      } else if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') {
        var cur = getPrefs().theme;
        setPrefs({ theme: THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length] });
      } else if (e.key === '[') {
        setPrefs({ fontSize: Math.max(FONT_MIN, getPrefs().fontSize - 1) });
      } else if (e.key === ']') {
        setPrefs({ fontSize: Math.min(FONT_MAX, getPrefs().fontSize + 1) });
      } else if ((e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И') && bookmarkChapterBtn) {
        bookmarkChapterBtn.click();
      }
    });
  }

  /* Home & TOC hydration */
  function hydrateProgressViews() {
    var progress = getProgress();

    // Home resume slot
    var resumeSlot = document.getElementById('heroResume');
    if (resumeSlot && progress.lastChapter && progress.lastChapter.url) {
      var pct = Math.round((progress.lastChapter.ratio || 0) * 100);
      resumeSlot.innerHTML = 'Вы остановились на: <a href="' + progress.lastChapter.url + '">' + progress.lastChapter.title + '</a>' + (pct > 5 ? ' · ' + pct + '%' : '');
    }

    var primaryCta = document.getElementById('heroPrimaryCta');
    if (primaryCta && progress.lastChapter && progress.lastChapter.url && progress.lastChapter.ratio > 0.05) {
      primaryCta.href = progress.lastChapter.url;
      primaryCta.textContent = 'Продолжить чтение';
    }

    // Chapter list read checkmarks (home + toc)
    var totalChapters = 7;
    var readCount = 0;
    document.querySelectorAll('[data-chapter-row]').forEach(function (row) {
      var id = row.getAttribute('data-chapter-row');
      var entry = progress.chapters[id];
      if (entry && entry.read) {
        readCount += 1;
        var mark = row.querySelector('.chapter-read-mark');
        if (mark) mark.textContent = '· Прочитано';
      }
    });

    var tocCount = document.getElementById('tocReadCount');
    var tocBar = document.getElementById('tocProgressBar');
    if (tocCount && tocBar) {
      tocCount.textContent = 'Прочитано ' + readCount + ' из ' + totalChapters + ' глав';
      tocBar.style.width = Math.round((readCount / totalChapters) * 100) + '%';
    }
  }

  /* Characters Page Filter */
  function initCharacterFilter() {
    var bar = document.getElementById('characterFilter');
    if (!bar) return;
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-group]');
      if (!btn) return;
      var group = btn.getAttribute('data-group');
      bar.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      document.querySelectorAll('[data-character-group]').forEach(function (card) {
        var show = group === 'all' || card.getAttribute('data-character-group') === group;
        card.style.display = show ? '' : 'none';
      });
    });
  }

  /* Bookmarks Page */
  function initBookmarksPage() {
    var container = document.getElementById('bookmarksList');
    if (!container) return;

    var clearBtn = document.getElementById('clearBookmarksBtn');
    var exportBtn = document.getElementById('exportBookmarksBtn');

    function render() {
      var list = getBookmarks();
      if (!list.length) {
        container.innerHTML =
          '<div class="empty-state">' +
            '<h2>Закладок пока нет</h2>' +
            '<p>Открыв любую главу, нажмите кнопку «В закладки» в панели чтения или наведите курсор на понравившийся абзац.</p>' +
            '<a class="btn btn-primary" href="chapter-1.html">Открыть первую главу</a>' +
          '</div>';
        return;
      }

      container.innerHTML = '<div class="result-list">' + list.map(function (item, idx) {
        var target = item.anchor ? (item.url + '#' + item.anchor) : item.url;
        var kind = item.type === 'paragraph' ? 'Отрывок' : 'Глава';
        return (
          '<article class="result-item" data-bm-index="' + idx + '">' +
            '<div class="kicker">' +
              '<span>' + kind + '</span>' +
              '<span class="kicker-sep">·</span>' +
              '<span>' + (item.chapterTitle || '') + '</span>' +
              '<span class="kicker-sep">·</span>' +
              '<span>' + formatDate(item.savedAt) + '</span>' +
            '</div>' +
            '<a class="result-title" href="' + target + '">' + (item.chapterTitle || 'Перейти к тексту') + '</a>' +
            '<p class="result-snippet">' + escapeHtml(item.snippet || '') + '</p>' +
            '<textarea class="bookmark-note-input" placeholder="Добавить личную заметку…" data-note-id="' + escapeHtml(item.id) + '">' + escapeHtml(item.note || '') + '</textarea>' +
            '<div style="margin-top:12px;display:flex;gap:12px;align-items:center;">' +
              '<a class="text-link" href="' + target + '">Перейти к месту чтения →</a>' +
              '<button type="button" class="btn btn-ghost" data-remove-id="' + escapeHtml(item.id) + '">Удалить</button>' +
            '</div>' +
          '</article>'
        );
      }).join('') + '</div>';

      container.querySelectorAll('[data-remove-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-remove-id');
          var next = getBookmarks().filter(function (b) { return b.id !== id; });
          saveBookmarks(next);
          showToast('Закладка удалена');
          render();
        });
      });

      container.querySelectorAll('[data-note-id]').forEach(function (ta) {
        ta.addEventListener('input', function () {
          var id = ta.getAttribute('data-note-id');
          var next = getBookmarks().map(function (b) {
            if (b.id === id) b.note = ta.value;
            return b;
          });
          saveBookmarks(next);
        });
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!getBookmarks().length) return;
        saveBookmarks([]);
        showToast('Все закладки очищены');
        render();
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        var list = getBookmarks();
        if (!list.length) {
          showToast('Нет закладок для выгрузки');
          return;
        }
        var lines = list.map(function (b) {
          return b.chapterTitle + '\n' + (b.snippet || '') + (b.note ? '\nЗаметка: ' + b.note : '') + '\n';
        }).join('\n---\n\n');
        var blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'zakladki-persten-levensheldov.txt';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showToast('Файл с закладками сохранён');
      });
    }

    render();
  }

  /* Search Page */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function highlightMatch(text, query) {
    var safe = escapeHtml(text);
    if (!query) return safe;
    var escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return safe.replace(new RegExp('(' + escaped + ')', 'gi'), '<mark>$1</mark>');
    } catch (e) {
      return safe;
    }
  }

  function initSearchPage() {
    var form = document.getElementById('searchForm');
    var input = document.getElementById('searchInput');
    var results = document.getElementById('searchResults');
    var summary = document.getElementById('searchSummary');
    if (!form || !input || !results || !window.LOWENSKOLD_CATALOG) return;

    function runSearch(rawQuery) {
      var q = (rawQuery || '').trim();
      var lower = q.toLowerCase();
      var catalog = window.LOWENSKOLD_CATALOG;

      if (!lower) {
        if (summary) summary.textContent = 'Введите имя героя, место действия или слово из романа — например, «Хедебю», «Бард», «кости» или «шапка».';
        results.innerHTML =
          '<div class="result-list">' +
            catalog.chapters.map(function (ch) {
              return (
                '<article class="result-item">' +
                  '<div class="kicker"><span>Глава ' + ch.roman + '</span><span class="kicker-sep">·</span><span>' + ch.minutes + ' мин чтения</span></div>' +
                  '<a class="result-title" href="' + ch.url + '">' + ch.title + '</a>' +
                  '<p class="result-snippet">' + escapeHtml(ch.summary) + '</p>' +
                '</article>'
              );
            }).join('') +
          '</div>';
        return;
      }

      var matches = [];
      catalog.chapters.forEach(function (ch) {
        var inChapter = (ch.title + ' ' + ch.summary + ' ' + ch.keywords).toLowerCase().indexOf(lower) !== -1;
        var foundExcerpts = ch.excerpts.filter(function (ex) {
          return ex.text.toLowerCase().indexOf(lower) !== -1;
        });
        if (foundExcerpts.length) {
          foundExcerpts.forEach(function (ex) {
            matches.push({
              kind: 'Отрывок из главы ' + ch.roman,
              title: ch.title,
              url: ch.url + '#' + ex.id,
              snippet: ex.text
            });
          });
        } else if (inChapter) {
          matches.push({
            kind: 'Глава ' + ch.roman,
            title: ch.title,
            url: ch.url,
            snippet: ch.summary
          });
        }
      });

      catalog.characters.forEach(function (person) {
        if ((person.name + ' ' + person.role + ' ' + person.desc).toLowerCase().indexOf(lower) !== -1) {
          matches.push({
            kind: 'Персонаж · ' + person.role,
            title: person.name,
            url: 'characters.html',
            snippet: person.desc
          });
        }
      });

      if (summary) {
        summary.textContent = matches.length
          ? 'Найдено совпадений по запросу «' + q + '»: ' + matches.length
          : 'По запросу «' + q + '» ничего не найдено.';
      }

      if (!matches.length) {
        results.innerHTML =
          '<div class="empty-state">' +
            '<h2>Совпадений нет</h2>' +
            '<p>Попробуйте другое имя или слово: «Лёвеншёльд», «Марит», «склеп», «Мальвина», «перстень».</p>' +
          '</div>';
        return;
      }

      results.innerHTML =
        '<div class="result-list">' +
          matches.map(function (m) {
            return (
              '<article class="result-item">' +
                '<div class="kicker"><span>' + escapeHtml(m.kind) + '</span></div>' +
                '<a class="result-title" href="' + m.url + '">' + highlightMatch(m.title, q) + '</a>' +
                '<p class="result-snippet">' + highlightMatch(m.snippet, q) + '</p>' +
              '</article>'
            );
          }).join('') +
        '</div>';
    }

    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q') || '';
    if (initial) input.value = initial;
    runSearch(initial);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = input.value.trim();
      var nextUrl = q ? ('search.html?q=' + encodeURIComponent(q)) : 'search.html';
      try { history.replaceState(null, '', nextUrl); } catch (err) {}
      runSearch(q);
    });

    input.addEventListener('input', function () {
      runSearch(input.value);
    });
  }

  /* Image fallback safety */
  function initImageFallbacks() {
    document.querySelectorAll('.media-frame img').forEach(function (img) {
      img.addEventListener('error', function () {
        if (img.parentElement) img.parentElement.classList.add('is-broken');
      });
      if (img.complete && img.naturalWidth === 0) {
        if (img.parentElement) img.parentElement.classList.add('is-broken');
      }
    });
  }

  /* Boot */
  applyPrefs(getPrefs());
  document.addEventListener('DOMContentLoaded', function () {
    applyPrefs(getPrefs());
    initMobileMenu();
    initReaderDrawer();
    initPreferenceControls();
    initChapterPage();
    hydrateProgressViews();
    initCharacterFilter();
    initBookmarksPage();
    initSearchPage();
    initImageFallbacks();
  });
})();
