(function () {
  const SETTINGS_KEY = 'ove_reader_settings_v1';
  const PROGRESS_KEY = 'ove_reader_progress_v1';
  const BOOKMARKS_KEY = 'ove_reader_bookmarks_v1';
  const THEMES = ['paper', 'snow', 'sepia', 'night'];

  function loadSettings() {
    try {
      return Object.assign(
        {
          theme: 'paper',
          fontSize: 19,
          fontFamily: 'literata',
          focusMode: false,
        },
        JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
      );
    } catch {
      return { theme: 'paper', fontSize: 19, fontFamily: 'literata', focusMode: false };
    }
  }

  function saveSettings(s) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    } catch {}
  }

  const state = loadSettings();

  function applySettings() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const prose = document.querySelector('.prose-body');
    if (prose) {
      prose.classList.remove('size-sm', 'size-md', 'size-lg', 'font-pt', 'font-sans', 'focus-on');
      if (state.fontSize <= 16) prose.classList.add('size-sm');
      else if (state.fontSize >= 21) prose.classList.add('size-lg');
      else prose.classList.add('size-md');

      if (state.fontFamily === 'pt-serif') prose.classList.add('font-pt');
      if (state.fontFamily === 'manrope') prose.classList.add('font-sans');
      if (state.focusMode) prose.classList.add('focus-on');
    }

    const themeBtn = document.getElementById('btn-cycle-theme');
    if (themeBtn) {
      const names = { paper: 'Бумага', snow: 'Снег', sepia: 'Сепия', night: 'Ночь' };
      themeBtn.textContent = 'Тема: ' + (names[state.theme] || 'Бумага');
    }
    const focusBtn = document.getElementById('btn-focus-mode');
    if (focusBtn) {
      focusBtn.classList.toggle('active', Boolean(state.focusMode));
      focusBtn.textContent = state.focusMode ? 'Фокус: вкл.' : 'Фокус';
    }
    const fontBtn = document.getElementById('btn-cycle-font');
    if (fontBtn) {
      const fontNames = { literata: 'Literata', 'pt-serif': 'PT Serif', manrope: 'Manrope' };
      fontBtn.textContent = 'Шрифт: ' + (fontNames[state.fontFamily] || 'Literata');
    }
  }

  window.oveCycleTheme = function () {
    state.theme = THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length];
    saveSettings(state);
    applySettings();
  };

  window.oveChangeFontSize = function (delta) {
    state.fontSize = Math.max(15, Math.min(24, (state.fontSize || 19) + delta));
    saveSettings(state);
    applySettings();
  };

  window.oveCycleFont = function () {
    const list = ['literata', 'pt-serif', 'manrope'];
    state.fontFamily = list[(list.indexOf(state.fontFamily) + 1) % list.length];
    saveSettings(state);
    applySettings();
  };

  window.oveToggleFocus = function () {
    state.focusMode = !state.focusMode;
    saveSettings(state);
    applySettings();
  };

  function initBookmarks() {
    const chapterSlug = document.body.getAttribute('data-chapter-slug');
    const chapterTitle = document.body.getAttribute('data-chapter-title') || document.title;
    if (!chapterSlug) return;

    let bookmarks = [];
    try {
      bookmarks = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '[]');
    } catch {}

    const paragraphs = document.querySelectorAll('.prose-body p[data-para-id]');
    paragraphs.forEach((p) => {
      const pid = p.getAttribute('data-para-id');
      const exists = bookmarks.some(
        (b) => b.chapterSlug === chapterSlug && b.paragraphIndex === Number(pid)
      );
      if (exists) p.classList.add('bookmarked');

      p.addEventListener('click', () => {
        const idx = bookmarks.findIndex(
          (b) => b.chapterSlug === chapterSlug && b.paragraphIndex === Number(pid)
        );
        if (idx >= 0) {
          bookmarks.splice(idx, 1);
          p.classList.remove('bookmarked');
        } else {
          bookmarks.unshift({
            id: chapterSlug + ':' + pid,
            chapterSlug,
            chapterTitle,
            sectionId: 'static',
            sectionTitle: 'Выделенный фрагмент',
            paragraphIndex: Number(pid),
            excerpt: p.textContent.trim(),
            note: '',
            color: 'amber',
            createdAt: new Date().toISOString(),
          });
          p.classList.add('bookmarked');
        }
        try {
          localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
        } catch {}
      });
    });
  }

  function initProgress() {
    const chapterSlug = document.body.getAttribute('data-chapter-slug');
    const bar = document.getElementById('reading-progress-bar');
    if (!chapterSlug || !bar) return;

    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))) : 100;
      bar.style.width = pct + '%';
      try {
        const map = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
        const prev = map[chapterSlug] || {};
        map[chapterSlug] = {
          scrollPercent: Math.max(prev.scrollPercent || 0, pct),
          completed: Boolean(prev.completed || pct >= 86),
          lastVisitedAt: new Date().toISOString(),
        };
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
        localStorage.setItem('ove_reader_last_page_v1', chapterSlug);
      } catch {}
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initKeyboardNav() {
    const prevHref = document.body.getAttribute('data-prev-href');
    const nextHref = document.body.getAttribute('data-next-href');
    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight' && nextHref) window.location.href = nextHref;
      if (e.key === 'ArrowLeft' && prevHref) window.location.href = prevHref;
      if (e.key === 't' || e.key === 'T') window.oveCycleTheme();
      if (e.key === 'f' || e.key === 'F') window.oveToggleFocus();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    applySettings();
    initBookmarks();
    initProgress();
    initKeyboardNav();
  });
})();
