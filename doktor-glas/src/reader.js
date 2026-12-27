import { SEARCH_INDEX, CHAPTERS } from './search-index.js';

const STORAGE_KEYS = {
  prefs: 'dg_reader_prefs_v1',
  bookmarks: 'dg_bookmarks_v1',
  notes: 'dg_notes_v1',
  progress: 'dg_reading_progress_v1',
};

const DEFAULT_PREFS = {
  theme: 'light',
  fontSize: 18,
  lineHeight: 1.78,
  measure: '66ch',
  fontFamily: 'serif',
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota failures
  }
}

function getPrefs() {
  return { ...DEFAULT_PREFS, ...readJSON(STORAGE_KEYS.prefs, {}) };
}

function applyPrefs(prefs) {
  const root = document.documentElement;
  root.dataset.theme = prefs.theme;
  root.style.setProperty('--reader-font-size', `${prefs.fontSize}px`);
  root.style.setProperty('--reader-line-height', String(prefs.lineHeight));
  root.style.setProperty('--reader-measure', prefs.measure);
  root.style.setProperty(
    '--reader-font-family',
    prefs.fontFamily === 'sans' ? 'var(--font-sans)' : 'var(--font-serif)'
  );
  syncSettingsControls(prefs);
}

function showToast(message) {
  let toast = document.getElementById('reader-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'reader-toast';
    toast.className = 'reader-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

function currentPageName() {
  const path = window.location.pathname;
  const clean = path.split('/').filter(Boolean).pop();
  return clean && clean.endsWith('.html') ? clean : 'index.html';
}

/* ─── Inject Reader Settings Panel, Search Modal & Mobile Drawer ─── */
function injectOverlays() {
  if (document.getElementById('settings-panel')) return;

  const backdrop = document.createElement('div');
  backdrop.id = 'settings-backdrop';
  backdrop.className = 'settings-backdrop';
  document.body.appendChild(backdrop);

  const panel = document.createElement('aside');
  panel.id = 'settings-panel';
  panel.className = 'settings-panel';
  panel.setAttribute('aria-label', 'Настройки чтения');
  panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
      <strong style="font-size:0.9rem;font-weight:600;">Оформление страницы</strong>
      <button type="button" id="close-settings-btn" aria-label="Закрыть настройки" style="background:none;border:0;color:var(--ink-muted);cursor:pointer;font-size:1.25rem;line-height:1;padding:4px 6px;">×</button>
    </div>

    <div class="settings-group">
      <div class="settings-label"><span>Фон</span></div>
      <div class="segmented-row" data-pref-group="theme">
        <button type="button" class="seg-btn" data-theme-val="light">Бумага</button>
        <button type="button" class="seg-btn" data-theme-val="sepia">Сепия</button>
        <button type="button" class="seg-btn" data-theme-val="dark">Ночь</button>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-label">
        <span>Размер шрифта</span>
        <span id="pref-font-size-label" class="tabular-nums">18 px</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <button type="button" id="font-dec-btn" class="seg-btn" style="flex:1;border:1px solid var(--border-strong);background:var(--bg-surface);">А−</button>
        <button type="button" id="font-inc-btn" class="seg-btn" style="flex:1;border:1px solid var(--border-strong);background:var(--bg-surface);">А+</button>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-label"><span>Гарнитура</span></div>
      <div class="segmented-row two-col" data-pref-group="fontFamily">
        <button type="button" class="seg-btn" data-font-val="serif">Антиква</button>
        <button type="button" class="seg-btn" data-font-val="sans">Гротеск</button>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-label"><span>Межстрочный интервал</span></div>
      <div class="segmented-row" data-pref-group="lineHeight">
        <button type="button" class="seg-btn" data-lh-val="1.55">Плотно</button>
        <button type="button" class="seg-btn" data-lh-val="1.78">Обычно</button>
        <button type="button" class="seg-btn" data-lh-val="1.98">Свободно</button>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-label"><span>Ширина колонки</span></div>
      <div class="segmented-row" data-pref-group="measure">
        <button type="button" class="seg-btn" data-measure-val="56ch">Узкая</button>
        <button type="button" class="seg-btn" data-measure-val="66ch">Книжная</button>
        <button type="button" class="seg-btn" data-measure-val="78ch">Широкая</button>
      </div>
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;padding-top:12px;gap:8px;">
      <button type="button" id="open-search-from-panel" class="seg-btn" style="border:1px solid var(--border-strong);background:var(--bg-surface);padding:7px 12px;">Поиск по книге</button>
      <button type="button" id="reset-prefs-btn" class="seg-btn" style="color:var(--ink-muted);">Сбросить</button>
    </div>
  `;
  document.body.appendChild(panel);

  const searchModal = document.createElement('div');
  searchModal.id = 'search-modal';
  searchModal.className = 'search-modal';
  searchModal.setAttribute('role', 'dialog');
  searchModal.setAttribute('aria-modal', 'true');
  searchModal.setAttribute('aria-label', 'Поиск по книге');
  searchModal.innerHTML = `
    <div style="display:flex;align-items:center;border-bottom:1px solid var(--border);">
      <input type="search" id="search-input" class="search-input" placeholder="Поиск по датам, героям и местам Стокгольма..." style="border-bottom:0;" autocomplete="off" />
      <button type="button" id="close-search-btn" aria-label="Закрыть поиск" style="background:none;border:0;color:var(--ink-muted);cursor:pointer;font-size:1.3rem;padding:12px 18px;">×</button>
    </div>
    <div id="search-results" class="search-results"></div>
  `;
  document.body.appendChild(searchModal);

  const mobileDrawer = document.createElement('nav');
  mobileDrawer.id = 'mobile-drawer';
  mobileDrawer.className = 'mobile-drawer';
  mobileDrawer.setAttribute('aria-label', 'Мобильное меню');
  mobileDrawer.innerHTML = `
    <a href="index.html" class="mobile-drawer-link"><span>Главная</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">Обложка</span></a>
    <a href="june.html" class="mobile-drawer-link"><span>Июнь</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">Часть I</span></a>
    <a href="july.html" class="mobile-drawer-link"><span>Июль</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">Часть II</span></a>
    <a href="august.html" class="mobile-drawer-link"><span>Август</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">Часть III</span></a>
    <a href="september.html" class="mobile-drawer-link"><span>Сентябрь</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">Часть IV</span></a>
    <a href="october.html" class="mobile-drawer-link"><span>Октябрь</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">Часть V</span></a>
    <a href="characters.html" class="mobile-drawer-link"><span>Герои</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">Портреты</span></a>
    <a href="places.html" class="mobile-drawer-link"><span>Стокгольм</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">1905</span></a>
    <a href="author.html" class="mobile-drawer-link"><span>Автор</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">Биография</span></a>
    <a href="notes.html" class="mobile-drawer-link"><span>Заметки</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">Закладки</span></a>
    <a href="about.html" class="mobile-drawer-link" style="border-bottom:0;"><span>О книге</span><span style="font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);">Справка</span></a>
    <div style="margin-top:24px;display:flex;gap:10px;">
      <button type="button" id="mobile-open-settings" class="header-action header-action-ghost" style="flex:1;justify-content:center;">Оформление</button>
      <button type="button" id="mobile-open-search" class="header-action header-action-ghost" style="flex:1;justify-content:center;">Поиск</button>
    </div>
  `;
  document.body.appendChild(mobileDrawer);

  // Wire controls
  const closeAll = () => {
    panel.classList.remove('open');
    searchModal.classList.remove('open');
    backdrop.classList.remove('open');
    mobileDrawer.classList.remove('open');
    document.querySelectorAll('[data-toggle-menu]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  };

  backdrop.addEventListener('click', closeAll);
  document.getElementById('close-settings-btn').addEventListener('click', closeAll);
  document.getElementById('close-search-btn').addEventListener('click', closeAll);

  const openSettings = () => {
    mobileDrawer.classList.remove('open');
    searchModal.classList.remove('open');
    panel.classList.add('open');
    backdrop.classList.add('open');
  };

  const openSearch = () => {
    mobileDrawer.classList.remove('open');
    panel.classList.remove('open');
    searchModal.classList.add('open');
    backdrop.classList.add('open');
    const input = document.getElementById('search-input');
    renderSearchResults(input.value);
    setTimeout(() => input.focus(), 50);
  };

  document.querySelectorAll('[data-open-settings]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (panel.classList.contains('open')) closeAll();
      else openSettings();
    });
  });

  document.querySelectorAll('[data-open-search]').forEach((btn) => {
    btn.addEventListener('click', openSearch);
  });

  document.getElementById('open-search-from-panel').addEventListener('click', openSearch);
  document.getElementById('mobile-open-settings').addEventListener('click', openSettings);
  document.getElementById('mobile-open-search').addEventListener('click', openSearch);

  document.querySelectorAll('[data-toggle-menu]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const opening = !mobileDrawer.classList.contains('open');
      closeAll();
      if (opening) {
        mobileDrawer.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Theme buttons
  panel.querySelectorAll('[data-theme-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prefs = getPrefs();
      prefs.theme = btn.dataset.themeVal;
      writeJSON(STORAGE_KEYS.prefs, prefs);
      applyPrefs(prefs);
    });
  });

  // Font family buttons
  panel.querySelectorAll('[data-font-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prefs = getPrefs();
      prefs.fontFamily = btn.dataset.fontVal;
      writeJSON(STORAGE_KEYS.prefs, prefs);
      applyPrefs(prefs);
    });
  });

  // Line height buttons
  panel.querySelectorAll('[data-lh-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prefs = getPrefs();
      prefs.lineHeight = Number(btn.dataset.lhVal);
      writeJSON(STORAGE_KEYS.prefs, prefs);
      applyPrefs(prefs);
    });
  });

  // Measure buttons
  panel.querySelectorAll('[data-measure-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prefs = getPrefs();
      prefs.measure = btn.dataset.measureVal;
      writeJSON(STORAGE_KEYS.prefs, prefs);
      applyPrefs(prefs);
    });
  });

  // Font size +/-
  document.getElementById('font-dec-btn').addEventListener('click', () => {
    const prefs = getPrefs();
    prefs.fontSize = Math.max(15, prefs.fontSize - 1);
    writeJSON(STORAGE_KEYS.prefs, prefs);
    applyPrefs(prefs);
  });

  document.getElementById('font-inc-btn').addEventListener('click', () => {
    const prefs = getPrefs();
    prefs.fontSize = Math.min(25, prefs.fontSize + 1);
    writeJSON(STORAGE_KEYS.prefs, prefs);
    applyPrefs(prefs);
  });

  document.getElementById('reset-prefs-btn').addEventListener('click', () => {
    writeJSON(STORAGE_KEYS.prefs, DEFAULT_PREFS);
    applyPrefs(DEFAULT_PREFS);
    showToast('Настройки сброшены');
  });

  // Search input
  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', (e) => {
    renderSearchResults(e.target.value);
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);

    if (e.key === 'Escape') {
      closeAll();
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
      return;
    }

    if (isTyping) return;

    if (e.key === '/') {
      e.preventDefault();
      openSearch();
      return;
    }

    if (e.key === 'ArrowRight') {
      const next = document.querySelector('.pager-link.next[href]');
      if (next) window.location.href = next.getAttribute('href');
    } else if (e.key === 'ArrowLeft') {
      const prev = document.querySelector('.pager-link.prev[href]');
      if (prev) window.location.href = prev.getAttribute('href');
    }
  });
}

function syncSettingsControls(prefs) {
  const panel = document.getElementById('settings-panel');
  if (!panel) return;
  panel.querySelectorAll('[data-theme-val]').forEach((b) =>
    b.classList.toggle('active', b.dataset.themeVal === prefs.theme)
  );
  panel.querySelectorAll('[data-font-val]').forEach((b) =>
    b.classList.toggle('active', b.dataset.fontVal === prefs.fontFamily)
  );
  panel.querySelectorAll('[data-lh-val]').forEach((b) =>
    b.classList.toggle('active', Number(b.dataset.lhVal) === Number(prefs.lineHeight))
  );
  panel.querySelectorAll('[data-measure-val]').forEach((b) =>
    b.classList.toggle('active', b.dataset.measureVal === prefs.measure)
  );
  const label = document.getElementById('pref-font-size-label');
  if (label) label.textContent = `${prefs.fontSize} px`;
}

function renderSearchResults(query) {
  const container = document.getElementById('search-results');
  if (!container) return;
  const q = (query || '').trim().toLowerCase();
  const matches = q
    ? SEARCH_INDEX.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.snippet.toLowerCase().includes(q) ||
          item.section.toLowerCase().includes(q)
      )
    : SEARCH_INDEX.slice(0, 10);

  if (!matches.length) {
    container.innerHTML = `<div style="padding:28px 20px;text-align:center;color:var(--ink-muted);font-size:0.88rem;">По запросу «${escapeHtml(query)}» ничего не найдено.</div>`;
    return;
  }

  container.innerHTML = matches
    .slice(0, 14)
    .map(
      (m) => `
      <a href="${m.page}${m.id && m.id !== 'top' ? '#' + m.id : ''}" class="search-result-item">
        <div style="font-size:0.72rem;color:var(--ink-muted);margin-bottom:2px;">${escapeHtml(m.section)}</div>
        <div style="font-family:var(--font-display);font-size:1.18rem;font-weight:500;color:var(--ink);line-height:1.25;">${escapeHtml(m.title)}</div>
        <div style="font-size:0.8rem;color:var(--ink-secondary);margin-top:3px;">${escapeHtml(m.snippet)}</div>
      </a>`
    )
    .join('');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ─── Reading Progress & Last-Visited Memory ─── */
function initProgressTracking() {
  const fill = document.getElementById('progress-fill');
  const page = currentPageName();
  const chapter = CHAPTERS.find((c) => c.page === page);

  const updateScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))) : 0;
    if (fill) fill.style.width = `${pct}%`;

    if (chapter) {
      const store = readJSON(STORAGE_KEYS.progress, { chapters: {} });
      store.chapters = store.chapters || {};
      store.chapters[page] = Math.max(store.chapters[page] || 0, pct);
      store.lastPage = page;
      store.lastChapterTitle = `Часть ${chapter.num}. ${chapter.title}`;
      store.updatedAt = Date.now();
      writeJSON(STORAGE_KEYS.progress, store);
    }
  };

  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();
}

/* ─── Home Page Continue Reading & Chapter Progress ─── */
function initHomeProgress() {
  const store = readJSON(STORAGE_KEYS.progress, { chapters: {} });
  const continueBox = document.getElementById('continue-reading-slot');
  if (continueBox && store.lastPage && store.lastChapterTitle) {
    const pct = (store.chapters && store.chapters[store.lastPage]) || 0;
    const anchor = store.lastEntryId ? `#${store.lastEntryId}` : '';
    continueBox.innerHTML = `
      <a href="${store.lastPage}${anchor}" class="header-action" style="padding:12px 22px;font-size:0.9rem;">
        Продолжить: ${escapeHtml(store.lastChapterTitle)}${pct > 2 ? ` · ${pct}%` : ''}
      </a>
    `;
  }

  document.querySelectorAll('[data-chapter-progress]').forEach((el) => {
    const targetPage = el.dataset.chapterProgress;
    const pct = (store.chapters && store.chapters[targetPage]) || 0;
    if (pct >= 96) {
      el.textContent = 'Прочитано';
      el.style.color = 'var(--accent)';
    } else if (pct > 3) {
      el.textContent = `Прочитано ${pct}%`;
    }
  });
}

/* ─── Diary Entry Actions: Bookmarks, Personal Notes & Footnotes ─── */
function initDiaryEntries() {
  const entries = Array.from(document.querySelectorAll('.diary-entry'));
  if (!entries.length) return;

  const page = currentPageName();
  const chapter = CHAPTERS.find((c) => c.page === page);
  const monthLabel = chapter ? `${chapter.title}` : document.title;

  const renderEntryState = (entry) => {
    const id = entry.id;
    const bookmarks = readJSON(STORAGE_KEYS.bookmarks, []);
    const isSaved = bookmarks.some((b) => b.page === page && b.id === id);
    const bmBtn = entry.querySelector('.btn-bookmark');
    if (bmBtn) {
      bmBtn.classList.toggle('saved', isSaved);
      bmBtn.setAttribute('aria-pressed', String(isSaved));
      bmBtn.querySelector('.bm-label').textContent = isSaved ? 'В закладках' : 'Закладка';
    }

    const notes = readJSON(STORAGE_KEYS.notes, {});
    const noteKey = `${page}#${id}`;
    const existing = notes[noteKey];
    let savedBox = entry.querySelector('.entry-note-saved');
    if (existing && existing.text.trim()) {
      if (!savedBox) {
        savedBox = document.createElement('div');
        savedBox.className = 'entry-note-saved';
        entry.appendChild(savedBox);
      }
      savedBox.innerHTML = `<div style="font-size:0.72rem;color:var(--ink-muted);margin-bottom:4px;display:flex;justify-content:space-between;"><span>Ваша заметка</span><button type="button" class="edit-note-inline" style="background:none;border:0;color:var(--accent);cursor:pointer;font-size:0.72rem;padding:0;">Изменить</button></div><div>${escapeHtml(existing.text)}</div>`;
      savedBox.querySelector('.edit-note-inline').addEventListener('click', () => {
        openNoteDrawer(entry);
      });
    } else if (savedBox) {
      savedBox.remove();
    }
  };

  const openNoteDrawer = (entry) => {
    const id = entry.id;
    const noteKey = `${page}#${id}`;
    let drawer = entry.querySelector('.entry-note-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.className = 'entry-note-drawer';
      drawer.innerHTML = `
        <div style="font-size:0.78rem;font-weight:600;color:var(--ink-secondary);margin-bottom:8px;">Личная заметка к записи</div>
        <textarea class="entry-note-textarea" placeholder="Мысль, наблюдение или цитата, к которой захочется вернуться..."></textarea>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;">
          <button type="button" class="seg-btn cancel-note-btn">Отмена</button>
          <button type="button" class="seg-btn delete-note-btn" style="color:#8C3A3A;" hidden>Удалить</button>
          <button type="button" class="header-action save-note-btn" style="padding:6px 14px;font-size:0.78rem;">Сохранить</button>
        </div>
      `;
      entry.appendChild(drawer);
      const textarea = drawer.querySelector('textarea');
      drawer.querySelector('.cancel-note-btn').addEventListener('click', () => {
        drawer.hidden = true;
      });
      drawer.querySelector('.delete-note-btn').addEventListener('click', () => {
        const notes = readJSON(STORAGE_KEYS.notes, {});
        delete notes[noteKey];
        writeJSON(STORAGE_KEYS.notes, notes);
        drawer.hidden = true;
        renderEntryState(entry);
        showToast('Заметка удалена');
      });
      drawer.querySelector('.save-note-btn').addEventListener('click', () => {
        const text = textarea.value.trim();
        const notes = readJSON(STORAGE_KEYS.notes, {});
        if (text) {
          notes[noteKey] = {
            page,
            id,
            monthLabel,
            dateTitle: entry.querySelector('.entry-date')?.textContent?.trim() || id,
            text,
            savedAt: new Date().toLocaleDateString('ru-RU'),
          };
          showToast('Заметка сохранена');
        } else {
          delete notes[noteKey];
        }
        writeJSON(STORAGE_KEYS.notes, notes);
        drawer.hidden = true;
        renderEntryState(entry);
      });
    }
    const notes = readJSON(STORAGE_KEYS.notes, {});
    const existing = notes[noteKey];
    drawer.querySelector('textarea').value = existing ? existing.text : '';
    drawer.querySelector('.delete-note-btn').hidden = !existing;
    drawer.hidden = false;
    drawer.querySelector('textarea').focus();
  };

  entries.forEach((entry) => {
    const bmBtn = entry.querySelector('.btn-bookmark');
    if (bmBtn) {
      bmBtn.addEventListener('click', () => {
        const id = entry.id;
        const bookmarks = readJSON(STORAGE_KEYS.bookmarks, []);
        const idx = bookmarks.findIndex((b) => b.page === page && b.id === id);
        if (idx >= 0) {
          bookmarks.splice(idx, 1);
          showToast('Закладка снята');
        } else {
          const title = entry.querySelector('.entry-date')?.textContent?.trim() || id;
          const firstP = entry.querySelector('p')?.textContent?.trim() || '';
          const excerpt = firstP.length > 150 ? firstP.slice(0, 148).trim() + '…' : firstP;
          bookmarks.unshift({
            page,
            id,
            monthLabel,
            dateTitle: title,
            excerpt,
            savedAt: new Date().toLocaleDateString('ru-RU'),
          });
          showToast('Добавлено в закладки');
        }
        writeJSON(STORAGE_KEYS.bookmarks, bookmarks);
        renderEntryState(entry);
      });
    }

    const noteBtn = entry.querySelector('.btn-note');
    if (noteBtn) {
      noteBtn.addEventListener('click', () => openNoteDrawer(entry));
    }

    renderEntryState(entry);
  });

  // TOC active scroll spy
  const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (obsEntries) => {
        obsEntries.forEach((obs) => {
          if (obs.isIntersecting) {
            const id = obs.target.id;
            tocLinks.forEach((a) =>
              a.classList.toggle('active', a.getAttribute('href') === `#${id}`)
            );
            const store = readJSON(STORAGE_KEYS.progress, { chapters: {} });
            store.lastEntryId = id;
            writeJSON(STORAGE_KEYS.progress, store);
          }
        });
      },
      { rootMargin: '-20% 0px -65% 0px' }
    );
    entries.forEach((el) => observer.observe(el));
  }

  // Interactive footnotes
  document.querySelectorAll('.fn-ref[data-fn-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.fnTarget);
      if (target) {
        const isHidden = target.hidden;
        target.hidden = !isHidden;
        btn.setAttribute('aria-expanded', String(isHidden));
      }
    });
  });
}

/* ─── Notes & Quotes Page Interactions ─── */
function initNotesPage() {
  const quotesContainer = document.getElementById('quotes-list');
  if (quotesContainer) {
    const filterButtons = document.querySelectorAll('[data-quote-filter]');
    const cards = Array.from(quotesContainer.querySelectorAll('[data-quote-theme]'));
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.dataset.quoteFilter;
        filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
        cards.forEach((card) => {
          card.style.display = theme === 'all' || card.dataset.quoteTheme === theme ? '' : 'none';
        });
      });
    });
  }

  const bmSlot = document.getElementById('saved-bookmarks-list');
  if (bmSlot) {
    const renderBookmarks = () => {
      const bookmarks = readJSON(STORAGE_KEYS.bookmarks, []);
      if (!bookmarks.length) {
        bmSlot.innerHTML = `<div style="padding:28px 20px;border:1px dashed var(--border-strong);border-radius:4px;color:var(--ink-muted);font-size:0.9rem;">У вас пока нет закладок. Отмечайте понравившиеся записи в дневнике кнопкой «Закладка».</div>`;
        return;
      }
      bmSlot.innerHTML = bookmarks
        .map(
          (b, idx) => `
          <div style="padding:20px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;gap:20px;align-items:flex-start;">
            <div>
              <div style="font-size:0.75rem;color:var(--ink-muted);margin-bottom:4px;">${escapeHtml(b.monthLabel)} · ${escapeHtml(b.savedAt || '')}</div>
              <a href="${b.page}#${b.id}" style="font-family:var(--font-display);font-size:1.4rem;color:var(--ink);text-decoration:none;font-weight:500;">${escapeHtml(b.dateTitle)}</a>
              <p style="margin:6px 0 0;font-family:var(--font-serif);font-size:0.92rem;color:var(--ink-secondary);line-height:1.6;">${escapeHtml(b.excerpt || '')}</p>
            </div>
            <button type="button" data-remove-bm="${idx}" class="entry-action-btn" style="flex-shrink:0;">Удалить</button>
          </div>`
        )
        .join('');

      bmSlot.querySelectorAll('[data-remove-bm]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const list = readJSON(STORAGE_KEYS.bookmarks, []);
          list.splice(Number(btn.dataset.removeBm), 1);
          writeJSON(STORAGE_KEYS.bookmarks, list);
          renderBookmarks();
          showToast('Закладка удалена');
        });
      });
    };
    renderBookmarks();
  }

  const notesSlot = document.getElementById('saved-notes-list');
  if (notesSlot) {
    const renderNotes = () => {
      const notesObj = readJSON(STORAGE_KEYS.notes, {});
      const list = Object.entries(notesObj);
      if (!list.length) {
        notesSlot.innerHTML = `<div style="padding:28px 20px;border:1px dashed var(--border-strong);border-radius:4px;color:var(--ink-muted);font-size:0.9rem;">Личных заметок пока нет. Нажмите «Заметка» рядом с любой датой в дневнике, чтобы сохранить свои размышления.</div>`;
        return;
      }
      notesSlot.innerHTML = list
        .map(
          ([key, n]) => `
          <div style="padding:20px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;gap:20px;align-items:flex-start;">
            <div>
              <div style="font-size:0.75rem;color:var(--ink-muted);margin-bottom:4px;">${escapeHtml(n.monthLabel)} · ${escapeHtml(n.savedAt || '')}</div>
              <a href="${n.page}#${n.id}" style="font-family:var(--font-display);font-size:1.35rem;color:var(--ink);text-decoration:none;font-weight:500;">${escapeHtml(n.dateTitle)}</a>
              <p style="margin:6px 0 0;font-size:0.92rem;color:var(--ink-secondary);line-height:1.6;">${escapeHtml(n.text)}</p>
            </div>
            <button type="button" data-remove-note="${escapeHtml(key)}" class="entry-action-btn" style="flex-shrink:0;">Удалить</button>
          </div>`
        )
        .join('');

      notesSlot.querySelectorAll('[data-remove-note]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const obj = readJSON(STORAGE_KEYS.notes, {});
          delete obj[btn.dataset.removeNote];
          writeJSON(STORAGE_KEYS.notes, obj);
          renderNotes();
          showToast('Заметка удалена');
        });
      });
    };
    renderNotes();
  }
}

/* ─── Stockholm Map Interactive Highlight (places.html) ─── */
function initPlacesMap() {
  const pins = document.querySelectorAll('[data-place-pin]');
  const cards = document.querySelectorAll('[data-place-card]');
  if (!pins.length || !cards.length) return;

  const activate = (id) => {
    pins.forEach((p) => p.classList.toggle('active', p.dataset.placePin === id));
    cards.forEach((c) => {
      const match = c.dataset.placeCard === id;
      c.style.borderColor = match ? 'var(--accent)' : 'var(--border)';
      c.style.backgroundColor = match ? 'var(--accent-soft)' : 'transparent';
    });
  };

  pins.forEach((p) => {
    p.addEventListener('click', () => {
      const id = p.dataset.placePin;
      activate(id);
      const card = document.querySelector(`[data-place-card="${id}"]`);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  cards.forEach((c) => {
    c.addEventListener('click', () => activate(c.dataset.placeCard));
  });
}

/* ─── Boot ─── */
document.addEventListener('DOMContentLoaded', () => {
  applyPrefs(getPrefs());
  injectOverlays();
  syncSettingsControls(getPrefs());
  initProgressTracking();
  initHomeProgress();
  initDiaryEntries();
  initNotesPage();
  initPlacesMap();
});
