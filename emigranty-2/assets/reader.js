/* Читалка: настройки вида, прогресс, закладки, поиск, подсказки словаря. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var body = document.body;
  var page = body.getAttribute('data-page');
  var isHome = page === 'index';
  var KEYS = { settings: 'emigr:settings', pos: 'emigr:pos', last: 'emigr:last', marks: 'emigr:marks' };

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  function load(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key));
      return v === null || v === undefined ? fallback : v;
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* приватный режим */ }
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  /* ---------- настройки вида ---------- */
  var SIZES = [15, 16, 17, 18, 19, 20, 22, 24, 26, 28];
  var settings = load(KEYS.settings, {});
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function currentTheme() { return settings.theme || (darkQuery && darkQuery.matches ? 'night' : 'paper'); }
  function currentSize() { return settings.size || parseInt(getComputedStyle(doc).getPropertyValue('--fs'), 10) || 19; }

  function applySettings() {
    var state = { theme: currentTheme(), font: settings.font || 'serif', width: settings.width || 'normal', align: settings.align || 'left' };
    Object.keys(state).forEach(function (k) { doc.setAttribute('data-' + k, state[k]); });
    if (settings.size) doc.style.setProperty('--fs', settings.size + 'px');
    else doc.style.removeProperty('--fs');
    $$('[data-set]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(state[b.getAttribute('data-set')] === b.getAttribute('data-value')));
    });
    var out = $('[data-size-out]');
    if (out) out.textContent = currentSize();
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(doc).getPropertyValue('--bg').trim());
  }

  // Сохраняем место чтения, когда меняется кегль или ширина колонки.
  function keepPlace(change) {
    var blocks = $$('.chapter-head, .prose > *');
    var anchor = null;
    for (var i = 0; i < blocks.length; i++) {
      var r = blocks[i].getBoundingClientRect();
      if (r.bottom > 90) { anchor = { el: blocks[i], top: r.top }; break; }
    }
    change();
    if (anchor && window.scrollY > 120) window.scrollBy({ top: anchor.el.getBoundingClientRect().top - anchor.top, behavior: 'instant' });
  }

  function updateSetting(key, value) {
    keepPlace(function () {
      settings[key] = value;
      save(KEYS.settings, settings);
      applySettings();
    });
  }

  $$('[data-set]').forEach(function (b) {
    b.addEventListener('click', function () { updateSetting(b.getAttribute('data-set'), b.getAttribute('data-value')); });
  });
  $$('[data-size]').forEach(function (b) {
    b.addEventListener('click', function () {
      var cur = currentSize();
      var i = SIZES.indexOf(cur);
      if (i < 0) i = SIZES.indexOf(19);
      i = Math.max(0, Math.min(SIZES.length - 1, i + Number(b.getAttribute('data-size'))));
      updateSetting('size', SIZES[i]);
    });
  });
  var reset = $('[data-reset]');
  if (reset) reset.addEventListener('click', function () {
    keepPlace(function () { settings = {}; save(KEYS.settings, settings); applySettings(); });
  });
  if (darkQuery && darkQuery.addEventListener) darkQuery.addEventListener('change', applySettings);
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { settings = load(KEYS.settings, {}); applySettings(); markRead(); renderBookmarks(); }
  });

  /* ---------- оглавление и панель настроек ---------- */
  var drawer = $('#toc');
  var panel = $('#settings');
  var scrim = $('.scrim');
  var opener = null;

  function setExpanded(name, open) {
    var btn = $('[data-open="' + name + '"]');
    if (btn) btn.setAttribute('aria-expanded', String(open));
  }
  function closeAll(restoreFocus) {
    var wasOpen = drawer.classList.contains('open') || !panel.hidden;
    drawer.classList.remove('open');
    panel.hidden = true;
    scrim.hidden = true;
    body.classList.remove('drawer-open');
    setExpanded('toc', false);
    setExpanded('settings', false);
    if (wasOpen && restoreFocus && opener) opener.focus();
  }
  function openDrawer() {
    closeAll(false);
    drawer.classList.add('open');
    scrim.hidden = false;
    body.classList.add('drawer-open');
    body.classList.remove('bar-hidden');
    setExpanded('toc', true);
    renderBookmarks();
    loadSearch();
    var current = $('.drawer-nav [aria-current="page"]');
    if (current) current.scrollIntoView({ block: 'center', behavior: 'instant' });
    setTimeout(function () { $('.icon-btn', drawer).focus({ preventScroll: true }); }, 50);
  }
  function openPanel() {
    closeAll(false);
    panel.hidden = false;
    body.classList.remove('bar-hidden');
    setExpanded('settings', true);
    applySettings();
  }

  $$('[data-open]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      opener = b;
      if (b.getAttribute('data-open') === 'toc') {
        if (drawer.classList.contains('open')) closeAll(true); else openDrawer();
      } else if (!panel.hidden) closeAll(true); else openPanel();
    });
  });
  $$('[data-close]').forEach(function (el) { el.addEventListener('click', function () { closeAll(true); }); });

  /* ---------- прогресс и место чтения ---------- */
  var article = $('.article');
  var bar = $('.progress span');
  var toTop = $('.to-top');
  var positions = load(KEYS.pos, {});
  var lastY = window.scrollY;
  var saveTimer = null;

  function readRatio() {
    if (!article) {
      var max = doc.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, window.scrollY / max) : 0;
    }
    var rect = article.getBoundingClientRect();
    var total = rect.height - window.innerHeight * 0.8;
    if (total <= 0) return 1;
    return Math.max(0, Math.min(1, -rect.top / total));
  }

  function storePosition() {
    if (isHome || !article) return;
    var r = readRatio();
    var prev = positions[page] || { max: 0 };
    positions = load(KEYS.pos, {});
    positions[page] = { r: r, max: Math.max(prev.max || 0, r) };
    save(KEYS.pos, positions);
    save(KEYS.last, page);
  }

  function onScroll() {
    var y = window.scrollY;
    if (bar) bar.style.transform = 'scaleX(' + readRatio() + ')';
    if (y > lastY + 8 && y > 160 && panel.hidden) body.classList.add('bar-hidden');
    else if (y < lastY - 8 || y < 160) body.classList.remove('bar-hidden');
    lastY = y;
    if (toTop) toTop.classList.toggle('show', y > 900);
    if (!saveTimer) saveTimer = setTimeout(function () { saveTimer = null; storePosition(); }, 250);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  var lastWidth = window.innerWidth;
  window.addEventListener('resize', function () {
    // Высота меняется, когда на телефоне прячется адресная строка, — подсказку из-за этого не закрываем.
    if (window.innerWidth !== lastWidth) { lastWidth = window.innerWidth; hidePop(); }
    onScroll();
  });
  window.addEventListener('pagehide', function () { if (window.scrollY > 0) storePosition(); });
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  function scrollToRatio(r, behavior) {
    if (!article) return;
    var total = article.offsetHeight - window.innerHeight * 0.8;
    var top = article.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, top + total * r), behavior: behavior || 'auto' });
  }

  /* ---------- уведомление ---------- */
  var toastEl = null;
  var toastTimer = null;
  function toast(text, actionLabel, action) {
    if (toastEl) toastEl.remove();
    clearTimeout(toastTimer);
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.innerHTML = '<span></span>';
    toastEl.firstChild.textContent = text;
    if (actionLabel) {
      var a = document.createElement('button');
      a.type = 'button';
      a.textContent = actionLabel;
      a.addEventListener('click', function () { action(); toastEl.remove(); });
      toastEl.appendChild(a);
    }
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'ghost';
    x.setAttribute('aria-label', 'Закрыть');
    x.textContent = '✕';
    x.addEventListener('click', function () { toastEl.remove(); });
    toastEl.appendChild(x);
    body.appendChild(toastEl);
    var el = toastEl;
    toastTimer = setTimeout(function () { el.remove(); }, actionLabel ? 9000 : 2600);
  }

  // Возврат к месту, где остановились.
  function restore() {
    if (isHome || !article) return;
    var saved = positions[page];
    var hash = window.location.hash;
    var m = hash.match(/^#at=([\d.]+)$/);
    if (m) { scrollToRatio(Number(m[1]), 'instant'); return; }
    if (!saved || saved.r < 0.08 || saved.r > 0.95) return;
    if (hash === '#resume') { scrollToRatio(saved.r, 'instant'); return; }
    if (hash) return;
    var r = saved.r;
    setTimeout(function () {
      if (readRatio() < r - 0.05) toast('Вы остановились на ' + Math.round(r * 100) + '%', 'Продолжить', function () { scrollToRatio(r); });
    }, 400);
  }

  /* ---------- отметки о прочитанном и «продолжить» ---------- */
  function markRead() {
    positions = load(KEYS.pos, {});
    Object.keys(positions).forEach(function (slug) {
      if ((positions[slug].max || 0) >= 0.92) {
        $$('a[data-page="' + slug + '"]').forEach(function (a) { a.classList.add('is-read'); });
      }
    });
    if (!isHome) return;
    var last = load(KEYS.last, null);
    var btn = $('[data-continue]');
    var link = last && $('#toc a[data-page="' + last + '"]');
    if (btn && link) {
      var r = (positions[last] && positions[last].r) || 0;
      btn.href = last + '.html#resume';
      btn.textContent = 'Продолжить: ' + link.getAttribute('data-title') + (r > 0.05 && r < 0.95 ? ' · ' + Math.round(r * 100) + '%' : '');
      btn.hidden = false;
    }
    var count = $('[data-read-count]');
    var read = $$('.chapter-list a.is-read').length;
    if (count && read) {
      count.textContent = 'Прочитано глав: ' + read + ' из ' + $$('.chapter-list a').length;
      count.hidden = false;
    }
  }

  /* ---------- закладки ---------- */
  var bookmarkBtn = $('[data-bookmark]');
  function marks() { return load(KEYS.marks, []); }

  function renderBookmarks() {
    var list = marks();
    if (bookmarkBtn) {
      var on = list.some(function (m) { return m.page === page; });
      bookmarkBtn.setAttribute('aria-pressed', String(on));
    }
    var box = $('[data-bookmarks]');
    if (!box) return;
    box.hidden = !list.length;
    var ul = $('ul', box);
    ul.innerHTML = '';
    list.forEach(function (m) {
      var li = document.createElement('li');
      li.className = 'bm-row';
      li.innerHTML = '<a href="' + encodeURIComponent(m.page) + '.html#at=' + Number(m.r || 0).toFixed(3) + '"><span>' +
        escapeHtml(m.title) + '</span><small>' + Math.round((m.r || 0) * 100) + '%</small></a>' +
        '<button type="button" aria-label="Удалить закладку">✕</button>';
      $('button', li).addEventListener('click', function () {
        save(KEYS.marks, marks().filter(function (x) { return x.page !== m.page; }));
        renderBookmarks();
      });
      $('a', li).addEventListener('click', function (e) {
        if (m.page === page) { e.preventDefault(); closeAll(false); scrollToRatio(m.r || 0); }
      });
      ul.appendChild(li);
    });
  }

  // Одна закладка на страницу: повторное нажатие на том же месте убирает её, на новом — переносит.
  if (bookmarkBtn) bookmarkBtn.addEventListener('click', function () {
    var r = window.scrollY < 200 ? 0 : readRatio();
    var list = marks();
    var old = list.filter(function (m) { return m.page === page; })[0];
    list = list.filter(function (m) { return m.page !== page; });
    if (old && Math.abs(old.r - r) < 0.04) {
      toast('Закладка удалена');
    } else {
      list.unshift({ page: page, r: r, title: $('h1').textContent });
      toast(old ? 'Закладка перенесена сюда' : 'Место сохранено — закладка в оглавлении');
    }
    save(KEYS.marks, list);
    renderBookmarks();
  });

  /* ---------- подсказки словаря ---------- */
  var pop = null;
  var popTerm = null;
  function hidePop() {
    if (!pop) return;
    pop.remove();
    pop = null;
    popTerm.setAttribute('aria-expanded', 'false');
    popTerm = null;
  }
  function showPop(term) {
    hidePop();
    popTerm = term;
    pop = document.createElement('div');
    pop.className = 'pop';
    pop.setAttribute('role', 'tooltip');
    pop.innerHTML = '<b></b><p></p><a href="slovar.html#g-' + encodeURIComponent(term.getAttribute('data-term')) + '">Открыть словарь →</a>';
    $('b', pop).textContent = term.getAttribute('data-title');
    $('p', pop).textContent = term.getAttribute('data-def');
    body.appendChild(pop);
    var r = term.getClientRects()[0] || term.getBoundingClientRect();
    var w = pop.offsetWidth;
    var left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, doc.clientWidth - w - 12));
    var top = r.bottom + 8;
    if (top + pop.offsetHeight > window.innerHeight - 12) top = r.top - pop.offsetHeight - 8;
    pop.style.left = left + window.scrollX + 'px';
    pop.style.top = top + window.scrollY + 'px';
    term.setAttribute('aria-expanded', 'true');
  }
  document.addEventListener('click', function (e) {
    var term = e.target.closest('.term');
    if (term) { if (term === popTerm) hidePop(); else showPop(term); return; }
    if (pop && !pop.contains(e.target)) hidePop();
    if (!panel.hidden && !panel.contains(e.target)) closeAll(false);
  });

  /* ---------- поиск ---------- */
  var input = $('[data-search]');
  var results = $('[data-results]');
  var nav = $('[data-nav]');
  var loading = false;

  function loadSearch() {
    if (window.SEARCH_INDEX || loading) return;
    loading = true;
    var s = document.createElement('script');
    s.src = 'assets/search-index.js';
    s.onload = runSearch;
    document.head.appendChild(s);
  }
  function norm(s) { return s.toLowerCase().replace(/ё/g, 'е'); }
  function mark(text, q) {
    var i = norm(text).indexOf(q);
    if (i < 0) return escapeHtml(text);
    return escapeHtml(text.slice(0, i)) + '<mark>' + escapeHtml(text.slice(i, i + q.length)) + '</mark>' + escapeHtml(text.slice(i + q.length));
  }
  function runSearch() {
    var q = norm(input.value.trim());
    if (q.length < 2) { results.hidden = true; nav.hidden = false; return; }
    nav.hidden = true;
    results.hidden = false;
    if (!window.SEARCH_INDEX) { results.innerHTML = '<p class="search-empty">Загрузка…</p>'; return; }
    var found = [];
    window.SEARCH_INDEX.forEach(function (p) {
      var inTitle = norm(p.t).indexOf(q) >= 0;
      var i = norm(p.x).indexOf(q);
      if (!inTitle && i < 0) return;
      var from = i < 0 ? 0 : Math.max(0, i - 50);
      if (from > 0) from = p.x.indexOf(' ', from) + 1;
      var snippet = (from > 0 ? '…' : '') + p.x.slice(from, from + 130).trim() + '…';
      found.push({ score: inTitle ? 0 : 1, html: '<a href="' + p.u + '"><small>' + escapeHtml(p.s) + '</small><strong>' + mark(p.t, q) + '</strong><span>' + mark(snippet, q) + '</span></a>' });
    });
    found.sort(function (a, b) { return a.score - b.score; });
    results.innerHTML = found.length ? found.map(function (f) { return f.html; }).join('') : '<p class="search-empty">Ничего не нашлось. Попробуйте другое слово.</p>';
  }
  if (input) {
    input.addEventListener('input', function () { loadSearch(); runSearch(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var first = $('a', results); if (first) window.location.href = first.href; }
    });
  }

  /* ---------- клавиатура ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (pop) hidePop(); else closeAll(true); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('term')) {
      e.preventDefault();
      if (e.target === popTerm) hidePop(); else showPop(e.target);
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var tag = e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.code === 'KeyT') {
      e.preventDefault();
      opener = $('[data-open="toc"]');
      if (drawer.classList.contains('open')) closeAll(true); else openDrawer();
      return;
    }
    if (drawer.classList.contains('open')) return;
    if (e.target.closest && e.target.closest('.map-scroll, .table-wrap')) return;
    var link = e.key === 'ArrowRight' ? $('[data-next]') : e.key === 'ArrowLeft' ? $('[data-prev]') : null;
    if (link) window.location.href = link.href;
  });

  /* ---------- запуск ---------- */
  applySettings();
  markRead();
  renderBookmarks();
  if (bar) bar.style.transform = 'scaleX(' + (window.scrollY ? readRatio() : 0) + ')';
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(restore);
  else window.addEventListener('load', restore);
})();
