(function () {
  const STORAGE_KEYS = {
    theme: 'ua_starik_theme',
    size: 'ua_starik_size',
    font: 'ua_starik_font',
    width: 'ua_starik_width',
    bookmark: 'ua_starik_bookmark',
    note: 'ua_starik_reader_note'
  };

  function safeGet(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (e) {
      // хранилище недоступно
    }
  }

  function showToast(msg) {
    let el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-set-theme]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-set-theme') === theme);
    });
    safeSet(STORAGE_KEYS.theme, theme);
  }

  function applySize(size) {
    const clamped = Math.max(15, Math.min(24, Number(size) || 18));
    document.body.style.setProperty('--body-size', clamped + 'px');
    const indicator = document.getElementById('font-size-val');
    if (indicator) indicator.textContent = clamped + ' пт';
    safeSet(STORAGE_KEYS.size, String(clamped));
  }

  function applyFont(font) {
    document.body.classList.toggle('font-sans', font === 'sans');
    document.querySelectorAll('[data-set-font]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-set-font') === font);
    });
    safeSet(STORAGE_KEYS.font, font);
  }

  function applyWidth(width) {
    document.body.classList.remove('width-narrow', 'width-wide');
    if (width === 'narrow') document.body.classList.add('width-narrow');
    if (width === 'wide') document.body.classList.add('width-wide');
    document.querySelectorAll('[data-set-width]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-set-width') === width);
    });
    safeSet(STORAGE_KEYS.width, width);
  }

  function updateProgressBar() {
    const fill = document.getElementById('progress-fill');
    if (!fill) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    fill.style.width = pct.toFixed(1) + '%';
  }

  function getCurrentPageId() {
    return document.body.getAttribute('data-page-id') || 'index';
  }

  function updateBookmarkBtn() {
    const btn = document.getElementById('bookmark-btn');
    if (!btn) return;
    const saved = safeGet(STORAGE_KEYS.bookmark, '');
    const isSaved = saved === getCurrentPageId();
    btn.classList.toggle('is-active', isSaved);
    btn.textContent = isSaved ? 'В закладках' : 'Закладка';
  }

  function initResumeBanner() {
    const banner = document.getElementById('resume-banner');
    if (!banner) return;
    const saved = safeGet(STORAGE_KEYS.bookmark, '');
    if (!saved || saved === 'index') {
      banner.classList.add('hidden');
      return;
    }
    const labels = {
      about: { title: 'О книге и авторе', file: 'about.html' },
      plot: { title: 'Хроника побега', file: 'plot.html' },
      timeline: { title: 'Сто лет в лицах и событиях', file: 'timeline.html' },
      characters: { title: 'Действующие лица', file: 'characters.html' },
      themes: { title: 'Устройство и интонация романа', file: 'themes.html' },
      quotes: { title: 'Избранные фрагменты и заметки', file: 'quotes.html' },
      guide: { title: 'Экранизация и круг чтения', file: 'guide.html' }
    };
    const info = labels[saved];
    if (!info) return;
    const link = document.getElementById('resume-link');
    const titleEl = document.getElementById('resume-title');
    if (titleEl) titleEl.textContent = info.title;
    if (link) {
      if (window.__IS_SINGLE_FILE) {
        link.setAttribute('href', '#' + saved);
      } else {
        link.setAttribute('href', info.file);
      }
    }
    banner.classList.remove('hidden');
  }

  function initFilters() {
    document.querySelectorAll('[data-filter-group]').forEach(bar => {
      const group = bar.getAttribute('data-filter-group');
      const buttons = bar.querySelectorAll('[data-filter]');
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-filter');
          buttons.forEach(b => b.classList.toggle('active', b === btn));
          document.querySelectorAll('[data-filter-item="' + group + '"]').forEach(item => {
            const tags = (item.getAttribute('data-tags') || '').split(/\s+/);
            const show = val === 'all' || tags.includes(val);
            item.classList.toggle('hidden', !show);
          });
        });
      });
    });
  }

  function initSpoilers() {
    document.querySelectorAll('[data-spoiler-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-spoiler-toggle');
        const box = document.getElementById(targetId);
        if (!box) return;
        const isOpen = box.classList.toggle('open');
        btn.textContent = isOpen ? 'Скрыть финал и развязку' : 'Показать развязку истории';
      });
    });
  }

  function initCopyButtons() {
    document.querySelectorAll('[data-copy-text]').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-copy-text') || '';
        const done = () => showToast('Фрагмент скопирован');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
        } else {
          fallbackCopy(text, done);
        }
      });
    });
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      cb();
    } catch (e) {
      showToast('Не удалось скопировать');
    }
    document.body.removeChild(ta);
  }

  function initReaderNote() {
    const ta = document.getElementById('reader-note');
    const saveBtn = document.getElementById('save-note-btn');
    if (!ta) return;
    ta.value = safeGet(STORAGE_KEYS.note, '');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        safeSet(STORAGE_KEYS.note, ta.value);
        showToast('Заметка сохранена в этом браузере');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(safeGet(STORAGE_KEYS.theme, 'light'));
    applySize(safeGet(STORAGE_KEYS.size, '18'));
    applyFont(safeGet(STORAGE_KEYS.font, 'serif'));
    applyWidth(safeGet(STORAGE_KEYS.width, 'normal'));
    updateBookmarkBtn();
    initResumeBanner();
    initFilters();
    initSpoilers();
    initCopyButtons();
    initReaderNote();
    updateProgressBar();

    window.addEventListener('scroll', updateProgressBar, { passive: true });

    const settingsBtn = document.getElementById('settings-toggle');
    const panel = document.getElementById('reader-panel');
    if (settingsBtn && panel) {
      settingsBtn.addEventListener('click', () => {
        const isOpen = panel.classList.toggle('open');
        settingsBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    const menuBtn = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('open');
      });
    }

    document.querySelectorAll('[data-set-theme]').forEach(btn => {
      btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-set-theme')));
    });
    document.querySelectorAll('[data-set-font]').forEach(btn => {
      btn.addEventListener('click', () => applyFont(btn.getAttribute('data-set-font')));
    });
    document.querySelectorAll('[data-set-width]').forEach(btn => {
      btn.addEventListener('click', () => applyWidth(btn.getAttribute('data-set-width')));
    });

    const decBtn = document.getElementById('font-dec');
    const incBtn = document.getElementById('font-inc');
    if (decBtn) {
      decBtn.addEventListener('click', () => {
        const cur = Number(safeGet(STORAGE_KEYS.size, '18'));
        applySize(cur - 1);
      });
    }
    if (incBtn) {
      incBtn.addEventListener('click', () => {
        const cur = Number(safeGet(STORAGE_KEYS.size, '18'));
        applySize(cur + 1);
      });
    }

    const bookmarkBtn = document.getElementById('bookmark-btn');
    if (bookmarkBtn) {
      bookmarkBtn.addEventListener('click', () => {
        const id = getCurrentPageId();
        const saved = safeGet(STORAGE_KEYS.bookmark, '');
        if (saved === id) {
          safeSet(STORAGE_KEYS.bookmark, '');
          showToast('Закладка снята');
        } else {
          safeSet(STORAGE_KEYS.bookmark, id);
          showToast('Страница сохранена в закладки');
        }
        updateBookmarkBtn();
        initResumeBanner();
      });
    }

    window.__updateReaderChrome = function () {
      updateBookmarkBtn();
      initResumeBanner();
      updateProgressBar();
      if (navLinks) navLinks.classList.remove('open');
    };
  });
})();
