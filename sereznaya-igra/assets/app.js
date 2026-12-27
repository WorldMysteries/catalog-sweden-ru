(function () {
  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem('game.' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('game.' + k, v); } catch (e) {} }
  };
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var defaults = { theme: 'paper', font: 'serif', align: 'left', size: '20', width: '36', lh: '1.72' };
  var state = {};
  Object.keys(defaults).forEach(function (k) { state[k] = store.get(k) || defaults[k]; });

  function apply() {
    root.dataset.theme = state.theme;
    root.dataset.font = state.font;
    root.dataset.align = state.align;
    if (store.get('size')) root.style.setProperty('--size', state.size + 'px');
    else root.style.removeProperty('--size');
    root.style.setProperty('--measure', state.width + 'rem');
    root.style.setProperty('--lh', state.lh);
    $$('[data-set]').forEach(function (b) {
      var p = b.dataset.set.split(':');
      b.setAttribute('aria-pressed', String(state[p[0]] === p[1]));
    });
  }
  function set(k, v) { state[k] = String(v); store.set(k, v); apply(); }

  function closePanels() {
    $$('.panel').forEach(function (p) { p.classList.remove('open'); });
    $$('[data-open]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }

  document.addEventListener('click', function (e) {
    var open = e.target.closest('[data-open]');
    var opt = e.target.closest('[data-set]');
    var size = e.target.closest('[data-size]');
    if (open) {
      var panel = document.getElementById(open.dataset.open);
      var was = panel.classList.contains('open');
      closePanels();
      if (!was) { panel.classList.add('open'); open.setAttribute('aria-expanded', 'true'); }
    } else if (opt) {
      var p = opt.dataset.set.split(':');
      set(p[0], p[1]);
    } else if (size) {
      var current = parseFloat(getComputedStyle(root).getPropertyValue('--size')) || 20;
      set('size', Math.min(30, Math.max(15, current + Number(size.dataset.size))));
    } else if (!e.target.closest('.panel')) {
      closePanels();
    }
  });

  var page = document.body.dataset.page;
  var reading = document.body.hasAttribute('data-reading');
  var bar = $('#progress');

  function ratio() {
    var max = root.scrollHeight - innerHeight;
    return max > 0 ? Math.min(1, scrollY / max) : 0;
  }
  var timer;
  addEventListener('scroll', function () {
    if (bar) bar.style.width = ratio() * 100 + '%';
    if (!reading) return;
    clearTimeout(timer);
    timer = setTimeout(function () {
      store.set('last', JSON.stringify({ page: page, title: document.body.dataset.title, pos: ratio() }));
    }, 200);
  }, { passive: true });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') return closePanels();
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var link = e.key === 'ArrowRight' ? $('a[rel="next"]') : e.key === 'ArrowLeft' ? $('a[rel="prev"]') : null;
    if (link) location.href = link.getAttribute('href');
  });

  apply();

  var last = null;
  try { last = JSON.parse(store.get('last')); } catch (e) {}
  if (reading) {
    if (last && last.page === page && location.hash === '#resume') {
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
        scrollTo({ top: last.pos * (root.scrollHeight - innerHeight), behavior: 'auto' });
      });
    } else {
      store.set('last', JSON.stringify({ page: page, title: document.body.dataset.title, pos: 0 }));
    }
  }
  var resume = $('#resume');
  if (resume && last && last.page) {
    var a = resume.querySelector('a');
    a.href = last.page + '#resume';
    a.textContent = last.title;
    resume.style.display = 'block';
  }
})();
