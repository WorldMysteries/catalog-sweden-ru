(function() {
  const STORE_KEY = 'transtromer17_prefs_v1';

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { theme: 'paper', size: 18, font: 'serif', wide: false, read: [], bookmarks: [] };
  }

  function saveState(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  let state = loadState();
  if (!Array.isArray(state.read)) state.read = [];
  if (!Array.isArray(state.bookmarks)) state.bookmarks = [];

  function showToast(msg) {
    let el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function applyPrefs() {
    document.body.setAttribute('data-theme', state.theme || 'paper');
    document.documentElement.style.setProperty('--reader-size', (state.size || 18) + 'px');
    document.documentElement.style.setProperty(
      '--reader-font',
      state.font === 'sans' ? 'var(--font-sans)' : 'var(--font-serif)'
    );
    document.documentElement.style.setProperty(
      '--reader-width',
      state.wide ? '860px' : '700px'
    );
    document.querySelectorAll('[data-set-theme]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-set-theme') === (state.theme || 'paper'));
    });
    document.querySelectorAll('[data-set-font]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-set-font') === (state.font || 'serif'));
    });
    const widthBtn = document.querySelector('[data-action="toggle-width"]');
    if (widthBtn) widthBtn.textContent = state.wide ? 'Уже' : 'Шире';
    syncPoemActions();
    syncProgressUI();
  }

  function syncPoemActions() {
    const poemId = document.body.getAttribute('data-poem-id');
    if (poemId) {
      const id = Number(poemId);
      const bmBtn = document.querySelector('[data-action="toggle-bookmark"]');
      if (bmBtn) {
        const saved = state.bookmarks.includes(id);
        bmBtn.classList.toggle('active', saved);
        bmBtn.textContent = saved ? '★ В закладках' : '☆ В закладки';
      }
      const rdBtn = document.querySelector('[data-action="toggle-read"]');
      if (rdBtn) {
        const done = state.read.includes(id);
        rdBtn.classList.toggle('active', done);
        rdBtn.textContent = done ? '✓ Прочитано' : 'Отметить прочитанным';
      }
    }
    document.querySelectorAll('.poem-card[data-card-id]').forEach(card => {
      const id = Number(card.getAttribute('data-card-id'));
      const slot = card.querySelector('.poem-card-badges');
      if (!slot) return;
      let html = '';
      if (state.read.includes(id)) html += '<span class="badge">Прочитано</span>';
      if (state.bookmarks.includes(id)) html += '<span class="badge">★</span>';
      slot.innerHTML = html;
    });
  }

  function syncProgressUI() {
    const total = 17;
    const count = state.read.length;
    const fill = document.getElementById('collectionProgressFill');
    const txt = document.getElementById('collectionProgressText');
    if (fill) fill.style.width = Math.round((count / total) * 100) + '%';
    if (txt) txt.textContent = count + ' из ' + total + ' прочитано';
  }

  function toggleDrawer(open) {
    const dr = document.getElementById('tocDrawer');
    const bd = document.getElementById('drawerBackdrop');
    if (!dr || !bd) return;
    dr.classList.toggle('open', open);
    bd.classList.toggle('open', open);
  }

  document.addEventListener('click', (e) => {
    const themeBtn = e.target.closest('[data-set-theme]');
    if (themeBtn) {
      state.theme = themeBtn.getAttribute('data-set-theme');
      saveState(state);
      applyPrefs();
      return;
    }
    const fontBtn = e.target.closest('[data-set-font]');
    if (fontBtn) {
      state.font = fontBtn.getAttribute('data-set-font');
      saveState(state);
      applyPrefs();
      return;
    }
    const actionBtn = e.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    if (action === 'font-dec') {
      state.size = Math.max(14, (state.size || 18) - 1);
      saveState(state); applyPrefs();
    } else if (action === 'font-inc') {
      state.size = Math.min(25, (state.size || 18) + 1);
      saveState(state); applyPrefs();
    } else if (action === 'toggle-width') {
      state.wide = !state.wide;
      saveState(state); applyPrefs();
    } else if (action === 'open-toc') {
      toggleDrawer(true);
    } else if (action === 'close-toc') {
      toggleDrawer(false);
    } else if (action === 'toggle-bookmark') {
      const id = Number(document.body.getAttribute('data-poem-id'));
      if (!id) return;
      if (state.bookmarks.includes(id)) {
        state.bookmarks = state.bookmarks.filter(x => x !== id);
        showToast('Удалено из закладок');
      } else {
        state.bookmarks.push(id);
        showToast('Добавлено в закладки');
      }
      saveState(state); applyPrefs();
    } else if (action === 'toggle-read') {
      const id = Number(document.body.getAttribute('data-poem-id'));
      if (!id) return;
      if (state.read.includes(id)) {
        state.read = state.read.filter(x => x !== id);
        showToast('Отметка снята');
      } else {
        state.read.push(id);
        showToast('Отмечено как прочитанное');
      }
      saveState(state); applyPrefs();
    } else if (action === 'reset-progress') {
      state.read = [];
      state.bookmarks = [];
      saveState(state); applyPrefs();
      showToast('Прогресс и закладки очищены');
    }
  });

  // Reading scroll bar
  window.addEventListener('scroll', () => {
    const bar = document.getElementById('readingProgress');
    if (!bar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
    bar.style.width = pct + '%';
  }, { passive: true });

  // Index filtering
  const filterPills = document.querySelectorAll('[data-filter-section]');
  const searchInput = document.getElementById('poemSearch');

  function applyFilters() {
    const activePill = document.querySelector('[data-filter-section].active');
    const sec = activePill ? activePill.getAttribute('data-filter-section') : 'all';
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();

    document.querySelectorAll('.section-block[data-section]').forEach(block => {
      let visibleInSection = 0;
      block.querySelectorAll('.poem-card[data-card-id]').forEach(card => {
        const id = Number(card.getAttribute('data-card-id'));
        const cardSec = card.getAttribute('data-section');
        const text = card.getAttribute('data-search') || '';
        const matchSec =
          sec === 'all' ||
          (sec === 'bookmarks' && state.bookmarks.includes(id)) ||
          (sec === 'unread' && !state.read.includes(id)) ||
          cardSec === sec;
        const matchQ = !q || text.includes(q);
        const show = matchSec && matchQ;
        card.style.display = show ? '' : 'none';
        if (show) visibleInSection++;
      });
      block.style.display = visibleInSection > 0 ? '' : 'none';
    });
  }

  filterPills.forEach(p => {
    p.addEventListener('click', () => {
      filterPills.forEach(x => x.classList.remove('active'));
      p.classList.add('active');
      applyFilters();
    });
  });
  if (searchInput) searchInput.addEventListener('input', applyFilters);

  // Keyboard navigation on poem pages
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleDrawer(false);
      return;
    }
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowLeft') {
      const prev = document.getElementById('navPrev');
      if (prev) window.location.href = prev.getAttribute('href');
    } else if (e.key === 'ArrowRight') {
      const next = document.getElementById('navNext');
      if (next) window.location.href = next.getAttribute('href');
    }
  });

  applyPrefs();
})();
