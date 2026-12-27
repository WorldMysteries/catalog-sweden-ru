(() => {
  'use strict';

  const key = 'pereplet:red-room:v1';
  const themes = ['light', 'sepia', 'dark'];
  const sizes = [16, 18, 20, 22, 24, 26, 28, 30];
  const isChapter = (value) => typeof value === 'string' && /^(?:glava-(?:0[1-9]|1[0-9]|2[0-9])|epilog)$/.test(value);
  const isLocation = (value) => value && isChapter(value.slug) && typeof value.title === 'string' && typeof value.label === 'string' &&
    typeof value.anchor === 'string' && /^(?:p-[1-9]\d{0,2})?$/.test(value.anchor) && Number.isInteger(value.percent) && value.percent >= 0 && value.percent <= 100;

  function readState() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(key)); } catch { /* The reader still works without storage. */ }
    return {
      theme: themes.includes(data?.theme) ? data.theme : 'light',
      size: sizes.includes(data?.size) ? data.size : 20,
      recent: isLocation(data?.recent) ? data.recent : null,
      bookmarks: Array.isArray(data?.bookmarks) ? data.bookmarks.filter(isLocation).slice(0, 30) : [],
      finished: Array.isArray(data?.finished) ? data.finished.filter(isChapter).slice(0, 30) : [],
    };
  }

  let state = readState();
  function saveState() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  const root = document.documentElement;
  const masthead = document.querySelector('[data-masthead]');
  const reader = document.querySelector('[data-reading]');
  const prose = document.querySelector('[data-chapter-text]');
  const paragraphs = [...document.querySelectorAll('[data-paragraph]')];
  const meter = document.querySelector('[data-reading-progress]');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const themeButtons = [...document.querySelectorAll('[data-theme-choice]')];
  const fontOutput = document.querySelector('[data-font-size]');
  const smaller = document.querySelector('[data-size-step="-2"]');
  const larger = document.querySelector('[data-size-step="2"]');
  const bookmarkButtons = [...document.querySelectorAll('[data-toggle-bookmark]')];
  const bookmarkCount = document.querySelector('[data-bookmark-count]');
  const libraryButton = bookmarkCount.closest('button');
  const bookmarkList = document.querySelector('[data-bookmarks-list]');
  const bookmarkEmpty = document.querySelector('[data-bookmarks-empty]');
  const notice = document.querySelector('[data-notification]');
  const jumpLinks = [...document.querySelectorAll('[data-start-reading]')];
  const chapterLinks = [...document.querySelectorAll('[data-chapter-link]')];

  let popover = null;
  let trigger = null;
  let noticeTimer;
  let recordTimer;
  let frame = 0;
  root.classList.add('has-js');

  function chapterHref(place) {
    return './' + place.slug + '.html' + (place.anchor ? '#' + place.anchor : '');
  }

  function syncPreferences() {
    root.dataset.theme = state.theme;
    root.style.setProperty('--reader-size', state.size + 'px');
    if (!masthead.classList.contains('masthead-cover')) {
      themeColor.content = getComputedStyle(root).getPropertyValue('--paper').trim();
    }
    themeButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === state.theme)));
    fontOutput.value = state.size;
    smaller.disabled = state.size <= sizes[0];
    larger.disabled = state.size >= sizes.at(-1);
  }

  function syncJumpLinks() {
    for (const link of jumpLinks) {
      if (state.recent) {
        link.href = chapterHref(state.recent);
        link.querySelector('span').textContent = 'Продолжить чтение';
        link.setAttribute('aria-label', 'Продолжить чтение: ' + state.recent.title);
      } else {
        link.href = './glava-01.html';
        link.querySelector('span').textContent = 'Начать чтение';
        link.removeAttribute('aria-label');
      }
    }
  }

  function syncFinished() {
    for (const link of chapterLinks) {
      const finished = state.finished.includes(link.dataset.chapterLink);
      link.toggleAttribute('data-finished', finished);
      if (finished) link.setAttribute('aria-description', 'Прочитано');
      else link.removeAttribute('aria-description');
    }
  }

  function syncBookmarks() {
    const saved = Boolean(reader && state.bookmarks.some((place) => place.slug === reader.dataset.chapter));
    for (const button of bookmarkButtons) {
      button.setAttribute('aria-pressed', String(saved));
      button.querySelector('span').textContent = button.hasAttribute('data-panel-bookmark')
        ? (saved ? 'Убрать закладку этой главы' : 'Сохранить это место')
        : (saved ? 'В закладках' : 'Закладка');
    }

    bookmarkCount.hidden = state.bookmarks.length === 0;
    bookmarkCount.textContent = state.bookmarks.length;
    libraryButton.setAttribute('aria-label', state.bookmarks.length ? 'Закладки ' + state.bookmarks.length : 'Закладки');
    bookmarkEmpty.hidden = state.bookmarks.length !== 0;
    bookmarkList.hidden = state.bookmarks.length === 0;
    bookmarkList.replaceChildren();

    for (const place of state.bookmarks) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      const info = document.createElement('small');
      const title = document.createElement('strong');
      const remove = document.createElement('button');
      link.className = 'bookmark-entry';
      link.href = chapterHref(place);
      info.textContent = place.label + (place.percent ? ' \u00b7 ' + place.percent + '%' : '');
      title.textContent = place.title;
      link.append(info, title);
      remove.type = 'button';
      remove.className = 'icon-button';
      remove.dataset.removeBookmark = place.slug;
      remove.setAttribute('aria-label', 'Удалить закладку: ' + place.title);
      remove.append(document.querySelector('#bookmarks-panel .close-button svg').cloneNode(true));
      item.append(link, remove);
      bookmarkList.append(item);
    }
  }

  function showNotice(message) {
    clearTimeout(noticeTimer);
    notice.textContent = message;
    notice.classList.add('is-visible');
    noticeTimer = setTimeout(() => {
      notice.classList.remove('is-visible');
      notice.textContent = '';
    }, 2700);
  }

  function closePanel(returnFocus = false) {
    if (!popover) return;
    popover.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) trigger.focus({ preventScroll: true });
    popover = null;
    trigger = null;
  }

  function openPanel(button) {
    const panel = document.getElementById(button.dataset.panel);
    if (!panel) return;
    if (panel === popover) {
      closePanel(true);
      return;
    }
    closePanel();
    trigger = button;
    popover = panel;
    button.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    panel.querySelector('[data-close-panel]').focus({ preventScroll: true });
  }

  function readingLocation() {
    const bounds = prose.getBoundingClientRect();
    const line = masthead.getBoundingClientRect().bottom + 26;
    const visibleHeight = Math.max(0, window.innerHeight - line - 44);
    const distance = Math.max(1, bounds.height - visibleHeight);
    const percent = Math.round(100 * Math.max(0, Math.min(1, (line - bounds.top) / distance)));
    let anchor = '';
    if (bounds.top <= line) {
      // Find the paragraph at the reading line without measuring the entire chapter.
      let first = 0;
      let last = paragraphs.length - 1;
      while (first <= last) {
        const middle = Math.floor((first + last) / 2);
        if (paragraphs[middle].getBoundingClientRect().top <= line) {
          anchor = paragraphs[middle].id;
          first = middle + 1;
        } else {
          last = middle - 1;
        }
      }
    }
    const { chapter: slug, title, label } = reader.dataset;
    return { slug, title, label, anchor, percent };
  }

  function recordLocation() {
    if (!reader) return;
    clearTimeout(recordTimer);
    const location = readingLocation();
    const previous = state.recent;
    const newlyFinished = location.percent >= 100 && !state.finished.includes(location.slug);
    if (newlyFinished) {
      state.finished.push(location.slug);
      syncFinished();
    }
    if (newlyFinished || previous?.slug !== location.slug || previous.anchor !== location.anchor || previous.percent !== location.percent) {
      state.recent = location;
      saveState();
    }
  }

  function onReaderScroll() {
    if (!reader || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const { percent } = readingLocation();
      meter.setAttribute('aria-valuenow', String(percent));
      meter.style.setProperty('--read-progress', percent / 100);
      clearTimeout(recordTimer);
      recordTimer = setTimeout(recordLocation, 160);
    });
  }

  function settleDeepLink() {
    const hash = window.location.hash;
    const type = performance.getEntriesByType('navigation')[0]?.type;
    if (!/^#p-[1-9]\d{0,2}$/.test(hash) || (type && type !== 'navigate')) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const interaction = new AbortController();
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(event, () => interaction.abort(), { signal: interaction.signal, passive: true });
    }
    // Webfonts can move the target after the browser's initial fragment scroll.
    Promise.resolve(document.fonts?.ready).then(() => {
      if (!interaction.signal.aborted && window.location.hash === hash) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
        onReaderScroll();
      }
      interaction.abort();
    });
  }

  function changePreferences(theme, size) {
    const location = reader ? readingLocation() : null;
    const anchor = location?.anchor ? document.getElementById(location.anchor) : null;
    const top = anchor?.getBoundingClientRect().top;
    state.theme = theme;
    state.size = size;
    syncPreferences();
    // Typography changes should not send the reader to another paragraph.
    if (anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - top, behavior: 'instant' });
    saveState();
    onReaderScroll();
  }

  function removeBookmark(slug) {
    state.bookmarks = state.bookmarks.filter((place) => place.slug !== slug);
    const stored = saveState();
    syncBookmarks();
    showNotice(stored ? 'Закладка удалена' : 'Закладка удалена на этой странице');
  }

  function toggleBookmark() {
    if (!reader) return;
    const place = readingLocation();
    if (state.bookmarks.some((bookmark) => bookmark.slug === place.slug)) {
      removeBookmark(place.slug);
    } else {
      state.recent = place;
      state.bookmarks.unshift(place);
      const stored = saveState();
      syncBookmarks();
      showNotice(stored ? 'Место сохранено в закладках' : 'Браузер не сохранил закладку между страницами');
    }
  }

  document.addEventListener('click', (event) => {
    const control = event.target.closest('button');
    if (control?.dataset.panel) openPanel(control);
    else if (control?.hasAttribute('data-close-panel')) closePanel(true);
    else if (control?.dataset.themeChoice) changePreferences(control.dataset.themeChoice, state.size);
    else if (control?.dataset.sizeStep) changePreferences(state.theme, Math.max(sizes[0], Math.min(sizes.at(-1), state.size + Number(control.dataset.sizeStep))));
    else if (control?.hasAttribute('data-toggle-bookmark')) toggleBookmark();
    else if (control?.dataset.removeBookmark) {
      const oldIndex = [...bookmarkList.querySelectorAll('button')].indexOf(control);
      removeBookmark(control.dataset.removeBookmark);
      const next = bookmarkList.querySelectorAll('button')[Math.min(oldIndex, state.bookmarks.length - 1)] || popover?.querySelector('[data-close-panel]');
      next?.focus({ preventScroll: true });
    } else if (popover && event.target.closest('a') && popover.contains(event.target)) {
      const samePage = event.target.closest('a').pathname === window.location.pathname;
      closePanel(samePage);
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (popover && !popover.contains(event.target) && !trigger.contains(event.target)) closePanel();
  });

  document.addEventListener('focusin', (event) => {
    if (popover && !popover.contains(event.target) && !trigger.contains(event.target)) closePanel();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && popover) {
      event.preventDefault();
      closePanel(true);
    }
  });

  function refresh() {
    syncPreferences();
    syncJumpLinks();
    syncBookmarks();
    syncFinished();
  }

  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      state = readState();
      refresh();
    }
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      state = readState();
      closePanel();
      refresh();
    }
    onReaderScroll();
  });

  if (reader) {
    const rail = document.querySelector('[data-chapter-rail]');
    const current = rail?.querySelector('[aria-current="page"]');
    if (current) rail.scrollTop = current.offsetTop - rail.offsetTop - 52;
    window.addEventListener('scroll', onReaderScroll, { passive: true });
    window.addEventListener('resize', onReaderScroll, { passive: true });
    window.addEventListener('pagehide', recordLocation);
    document.fonts?.ready.then(onReaderScroll);
    settleDeepLink();
  }

  window.matchMedia('(min-width: 741px)').addEventListener('change', () => {
    if (popover?.id === 'menu-panel') closePanel();
  });

  refresh();
  onReaderScroll();
})();