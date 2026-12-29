(function () {
  var PAGES = [
    { href: 'index.html', title: 'Главная', nav: 'Главная' },
    { href: 'author.html', title: 'Вильхельм Муберг', nav: 'Автор' },
    { href: 'novel.html', title: 'О романе', nav: 'Роман' },
    { href: 'part-1.html', title: 'I. Земля камней', nav: null },
    { href: 'part-2.html', title: 'II. Решение уехать', nav: null },
    { href: 'part-3.html', title: 'III. Плавание на «Шарлотте»', nav: null },
    { href: 'part-4.html', title: 'IV. Берег Америки', nav: null },
    { href: 'immigrants.html', title: '«Иммигранты»: вторая книга', nav: 'Иммигранты' },
    { href: 'characters.html', title: 'Герои', nav: 'Герои' },
    { href: 'history.html', title: 'Великая эмиграция', nav: 'История' },
    { href: 'tetralogy.html', title: 'Эмигрантская тетралогия', nav: 'Тетралогия' },
    { href: 'adaptations.html', title: 'Экранизации и мюзикл', nav: 'Экранизации' },
    { href: 'timeline.html', title: 'Хронология', nav: 'Хронология' },
    { href: 'glossary.html', title: 'Словарь', nav: 'Словарь' }
  ];

  var store = {
    get: function (k, d) { try { return localStorage.getItem('emig-' + k) || d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('emig-' + k, v); } catch (e) {} }
  };

  function applySettings() {
    var root = document.documentElement;
    root.setAttribute('data-theme', store.get('theme', 'light'));
    root.setAttribute('data-font', store.get('font', 'serif'));
    root.style.setProperty('--fs', store.get('fs', '19') + 'px');
    root.style.setProperty('--measure', store.get('measure', '68') + 'ch');
  }
  applySettings();

  function current() {
    var p = location.pathname.split('/').pop();
    return p === '' ? 'index.html' : p;
  }

  function header() {
    var cur = current();
    var links = PAGES.filter(function (p) { return p.nav; }).map(function (p) {
      var active = p.href === cur || (p.href === 'novel.html' && /^part-/.test(cur));
      return '<a href="' + p.href + '"' + (active ? ' class="active"' : '') + '>' + p.nav + '</a>';
    }).join('');
    return '<div class="progress" id="progress"></div>' +
      '<header class="site-header"><div class="header-inner" style="position:relative">' +
      '<a class="brand" href="index.html">Эмигранты <span>· Муберг</span></a>' +
      '<button class="menu-btn" id="menuBtn" aria-label="Меню">☰ Меню</button>' +
      '<nav class="nav" id="nav">' + links + '</nav>' +
      '<button class="tools-btn" id="toolsBtn" aria-label="Настройки чтения">Аа</button>' +
      '<div class="tools-panel" id="tools">' +
      '<h4>Размер текста</h4><div class="tools-row"><button data-act="fs-">А−</button><button data-act="fs0">19</button><button data-act="fs+">А+</button></div>' +
      '<h4>Тема</h4><div class="tools-row"><button data-theme="light">Светлая</button><button data-theme="sepia">Сепия</button><button data-theme="dark">Ночь</button></div>' +
      '<h4>Шрифт</h4><div class="tools-row"><button data-font="serif">С засечками</button><button data-font="sans">Без засечек</button></div>' +
      '<h4>Ширина строки</h4><div class="tools-row"><button data-measure="58">Узко</button><button data-measure="68">Средне</button><button data-measure="80">Широко</button></div>' +
      '</div></div></header>';
  }

  function footer() {
    var parts = PAGES.slice(3, 7).map(function (p) { return '<li><a href="' + p.href + '">' + p.title + '</a></li>'; }).join('');
    var more = PAGES.slice(7).map(function (p) { return '<li><a href="' + p.href + '">' + p.title + '</a></li>'; }).join('');
    return '<footer class="site-footer"><div class="footer-inner">' +
      '<div><h4>«Эмигранты»</h4><p style="margin:0">Путеводитель по роману Вильхельма Муберга «Utvandrarna» (1949) — истории о крестьянах из Смоланда, которые в 1850 году покинули Швецию ради Америки. Пересказы, комментарии и исторический контекст для вдумчивого чтения.</p></div>' +
      '<div><h4>Роман по частям</h4><ul><li><a href="novel.html">О романе</a></li>' + parts + '</ul></div>' +
      '<div><h4>Материалы</h4><ul><li><a href="author.html">Об авторе</a></li>' + more + '</ul></div>' +
      '</div><div class="archive">Из библиотеки <a href="https://UntoldArchive.com/ru" target="_blank" rel="noopener">Untold Archive</a> — каталог нерассказанных историй: тайны, расследования, космос, кино.</div></footer>' +
      '<button class="to-top" id="toTop" aria-label="Наверх">↑</button>';
  }

  function pager() {
    var cur = current();
    var i = PAGES.map(function (p) { return p.href; }).indexOf(cur);
    if (i < 0) return '';
    var prev = PAGES[i - 1], next = PAGES[i + 1], html = '';
    if (prev) html += '<a class="prev" href="' + prev.href + '"><small>← Назад</small>' + prev.title + '</a>';
    if (next) html += '<a class="next" href="' + next.href + '"><small>Далее →</small>' + next.title + '</a>';
    return html;
  }

  function buildToc() {
    var holder = document.getElementById('toc');
    if (!holder) return;
    var hs = document.querySelectorAll('.reading h2');
    if (hs.length < 2) { holder.remove(); return; }
    var items = '';
    hs.forEach(function (h, i) {
      if (!h.id) h.id = 's' + (i + 1);
      items += '<li><a href="#' + h.id + '">' + h.textContent + '</a></li>';
    });
    holder.className = 'toc';
    holder.innerHTML = '<b>Содержание страницы</b><ol>' + items + '</ol>';
  }

  function markTools() {
    var t = document.getElementById('tools');
    if (!t) return;
    t.querySelectorAll('[data-theme]').forEach(function (b) { b.classList.toggle('on', b.dataset.theme === store.get('theme', 'light')); });
    t.querySelectorAll('[data-font]').forEach(function (b) { b.classList.toggle('on', b.dataset.font === store.get('font', 'serif')); });
    t.querySelectorAll('[data-measure]').forEach(function (b) { b.classList.toggle('on', b.dataset.measure === store.get('measure', '68')); });
    var fs0 = t.querySelector('[data-act="fs0"]'); if (fs0) fs0.textContent = store.get('fs', '19');
  }

  function init() {
    if (document.body.dataset.inited) return;
    document.body.dataset.inited = '1';
    var h = document.getElementById('site-header'), f = document.getElementById('site-footer'), pg = document.getElementById('pager');
    if (h) h.outerHTML = header();
    if (f) f.outerHTML = footer();
    if (pg) { pg.className = 'pager'; pg.innerHTML = pager(); }
    buildToc();
    markTools();

    var tools = document.getElementById('tools');
    document.getElementById('toolsBtn').addEventListener('click', function (e) { e.stopPropagation(); tools.classList.toggle('open'); });
    document.addEventListener('click', function (e) { if (!tools.contains(e.target)) tools.classList.remove('open'); });
    document.getElementById('menuBtn').addEventListener('click', function () { document.getElementById('nav').classList.toggle('open'); });

    tools.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var fs = parseInt(store.get('fs', '19'), 10);
      if (b.dataset.act === 'fs+') store.set('fs', Math.min(28, fs + 1));
      if (b.dataset.act === 'fs-') store.set('fs', Math.max(14, fs - 1));
      if (b.dataset.act === 'fs0') store.set('fs', 19);
      if (b.dataset.theme) store.set('theme', b.dataset.theme);
      if (b.dataset.font) store.set('font', b.dataset.font);
      if (b.dataset.measure) store.set('measure', b.dataset.measure);
      applySettings(); markTools();
    });

    var bar = document.getElementById('progress'), top = document.getElementById('toTop');
    function onScroll() {
      var d = document.documentElement, max = d.scrollHeight - d.clientHeight;
      bar.style.width = (max > 0 ? (d.scrollTop / max) * 100 : 0) + '%';
      top.classList.toggle('show', d.scrollTop > 600);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
    onScroll();

    // remember reading position on long pages
    var key = 'pos-' + current();
    if (document.querySelector('.reading')) {
      var saved = parseInt(store.get(key, '0'), 10);
      if (saved > 400 && !location.hash) window.scrollTo(0, saved);
      window.addEventListener('beforeunload', function () { store.set(key, String(window.scrollY)); });
    }

    document.addEventListener('keydown', function (e) {
      if (e.target.matches('input, textarea')) return;
      if (e.key === 'ArrowRight' && e.altKey) { var n = document.querySelector('.pager .next'); if (n) location.href = n.href; }
      if (e.key === 'ArrowLeft' && e.altKey) { var p = document.querySelector('.pager .prev'); if (p) location.href = p.href; }
    });
  }

  window.initSite = init;
  if (document.readyState !== 'loading') { if (document.getElementById('site-header')) init(); }
  else document.addEventListener('DOMContentLoaded', function () { if (document.getElementById('site-header')) init(); });
})();
