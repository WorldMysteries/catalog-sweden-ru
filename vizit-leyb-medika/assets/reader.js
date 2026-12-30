/* ==========================================================================
   Интерактивный модуль чтения: темы, кегль, закладки, прогресс, фильтры,
   карта Копенгагена, сноски и единое выдвижное оглавление.
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_THEME = 'vl_theme';
  var STORAGE_SIZE = 'vl_font_size';
  var STORAGE_WIDE = 'vl_wide_measure';
  var STORAGE_BOOKMARKS = 'vl_bookmarks';
  var STORAGE_LAST = 'vl_last_read';

  var SIZE_MIN = 15;
  var SIZE_MAX = 23;
  var SIZE_DEFAULT = 18;

  var SITE_CHAPTERS = [
    { num: '01', title: 'Врач бедных в Альтоне', year: '1757–1768', href: '/01-altona.html' },
    { num: '02', title: 'Между безумием и короной', year: '1766–1768', href: '/02-court.html' },
    { num: '03', title: 'Визит лейб-медика', year: '1768–1770', href: '/03-royal-physician.html' },
    { num: '04', title: 'Лето в Хиршхольме', year: '1770', href: '/04-queen.html' },
    { num: '05', title: 'Год тысячи указов', year: '1770–1771', href: '/05-enlightenment.html' },
    { num: '06', title: 'Ночь маскарада', year: 'Январь 1772', href: '/06-conspiracy.html' },
    { num: '07', title: 'Двадцать восьмое апреля', year: 'Весна 1772', href: '/07-scaffold.html' }
  ];

  var SITE_SECTIONS = [
    { title: 'Главная страница', href: '/index.html' },
    { title: 'О романе и авторе', href: '/dossier.html' },
    { title: 'Действующие лица', href: '/characters.html' },
    { title: 'Хронология 1766–1775', href: '/timeline.html' },
    { title: 'Реформы и указы', href: '/decrees.html' },
    { title: 'Топография Копенгагена', href: '/copenhagen.html' },
    { title: 'Последствия и память', href: '/aftermath.html' },
    { title: 'Источники и закладки', href: '/bibliography.html' }
  ];

  function safeGet(key, fallback) {
    try {
      var val = localStorage.getItem(key);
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

  function getBookmarks() {
    try {
      var raw = safeGet(STORAGE_BOOKMARKS, '[]');
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveBookmarks(list) {
    safeSet(STORAGE_BOOKMARKS, JSON.stringify(list));
  }

  function normalizePath(path) {
    if (!path || path === '/') return '/index.html';
    return path.split('?')[0].split('#')[0];
  }

  var currentPath = normalizePath(window.location.pathname);

  /* ---- Применение темы, кегля и ширины колонки ---- */
  function applyTheme(theme) {
    var allowed = ['light', 'sepia', 'dark'];
    var t = allowed.indexOf(theme) !== -1 ? theme : 'light';
    document.documentElement.setAttribute('data-theme', t);
    safeSet(STORAGE_THEME, t);

    var buttons = document.querySelectorAll('[data-set-theme]');
    buttons.forEach(function (btn) {
      var active = btn.getAttribute('data-set-theme') === t;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
    });
  }

  function getCurrentSize() {
    var n = parseInt(safeGet(STORAGE_SIZE, String(SIZE_DEFAULT)), 10);
    if (isNaN(n)) return SIZE_DEFAULT;
    return Math.max(SIZE_MIN, Math.min(SIZE_MAX, n));
  }

  function applyFontSize(size) {
    var clamped = Math.max(SIZE_MIN, Math.min(SIZE_MAX, size));
    document.documentElement.style.setProperty('--reader-size', clamped + 'px');
    safeSet(STORAGE_SIZE, String(clamped));

    document.querySelectorAll('[data-size-readout]').forEach(function (el) {
      el.textContent = clamped + ' px';
    });
  }

  function applyWideMeasure(isWide) {
    document.body.classList.toggle('wide-measure', isWide);
    safeSet(STORAGE_WIDE, isWide ? '1' : '0');
    document.querySelectorAll('[data-toggle-measure]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', isWide ? 'true' : 'false');
      btn.classList.toggle('is-active', isWide);
      btn.textContent = isWide ? 'Широкая колонка' : 'Узкая колонка';
    });
  }

  /* ---- Закладки ---- */
  function getPageTitle() {
    var metaTitle = document.body.getAttribute('data-page-title');
    if (metaTitle) return metaTitle;
    var h1 = document.querySelector('h1');
    return h1 ? h1.textContent.trim() : document.title;
  }

  function isBookmarked(href) {
    return getBookmarks().some(function (item) {
      return normalizePath(item.href) === normalizePath(href);
    });
  }

  function toggleCurrentBookmark() {
    var list = getBookmarks();
    var idx = list.findIndex(function (item) {
      return normalizePath(item.href) === currentPath;
    });
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift({
        href: currentPath,
        title: getPageTitle(),
        savedAt: new Date().toLocaleDateString('ru-RU')
      });
    }
    saveBookmarks(list);
    updateBookmarkButtons();
    renderBookmarksLists();
  }

  function removeBookmark(href) {
    var list = getBookmarks().filter(function (item) {
      return normalizePath(item.href) !== normalizePath(href);
    });
    saveBookmarks(list);
    updateBookmarkButtons();
    renderBookmarksLists();
  }

  function updateBookmarkButtons() {
    var saved = isBookmarked(currentPath);
    document.querySelectorAll('[data-toggle-bookmark]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      btn.classList.toggle('is-active', saved);
      btn.textContent = saved ? 'В закладках' : 'Сохранить страницу';
    });
  }

  function renderBookmarksLists() {
    var list = getBookmarks();
    document.querySelectorAll('[data-bookmarks-container]').forEach(function (container) {
      container.innerHTML = '';
      if (list.length === 0) {
        var empty = document.createElement('p');
        empty.className = 'drawer-bookmarks-empty';
        empty.textContent = 'Сохранённых закладок пока нет.';
        container.appendChild(empty);
        return;
      }
      var ul = document.createElement('ul');
      ul.className = 'bookmarks-list';
      list.forEach(function (item) {
        var li = document.createElement('li');
        li.className = 'bookmark-item';

        var link = document.createElement('a');
        link.href = item.href;
        link.textContent = item.title;

        var rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'bookmark-remove';
        rm.setAttribute('aria-label', 'Удалить закладку ' + item.title);
        rm.textContent = '×';
        rm.addEventListener('click', function () {
          removeBookmark(item.href);
        });

        li.appendChild(link);
        li.appendChild(rm);
        ul.appendChild(li);
      });
      container.appendChild(ul);
    });
  }

  /* ---- Сохранение последнего места чтения ---- */
  function recordLastRead() {
    if (document.body.getAttribute('data-page-type') === 'chapter') {
      safeSet(STORAGE_LAST, JSON.stringify({
        href: currentPath,
        title: getPageTitle()
      }));
    }
  }

  function renderContinueBanner() {
    var banner = document.getElementById('continue-reading-banner');
    if (!banner) return;
    try {
      var raw = safeGet(STORAGE_LAST, '');
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || !data.href || !data.title) return;
      var titleEl = banner.querySelector('[data-continue-title]');
      var linkEl = banner.querySelector('[data-continue-link]');
      if (titleEl) titleEl.textContent = data.title;
      if (linkEl) linkEl.href = data.href;
      banner.classList.add('is-visible');
    } catch (e) {
      // игнорируем повреждённую запись
    }
  }

  /* ---- Полоса прогресса чтения ---- */
  function updateProgress() {
    var fill = document.querySelector('.reading-progress-fill');
    if (!fill) return;
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop;
    var maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    var pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
    fill.style.width = pct.toFixed(1) + '%';
  }

  /* ---- Единое выдвижное оглавление ---- */
  function buildDrawer() {
    if (document.getElementById('toc-drawer')) return;

    var backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    backdrop.id = 'drawer-backdrop';

    var drawer = document.createElement('aside');
    drawer.className = 'toc-drawer';
    drawer.id = 'toc-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Оглавление и настройки чтения');

    var chaptersHtml = SITE_CHAPTERS.map(function (ch) {
      var aria = normalizePath(ch.href) === currentPath ? ' aria-current="page"' : '';
      return '<li><a href="' + ch.href + '"' + aria + '><span>' + ch.title + '</span><span class="drawer-num">' + ch.num + '</span></a></li>';
    }).join('');

    var sectionsHtml = SITE_SECTIONS.map(function (sec) {
      var aria = normalizePath(sec.href) === currentPath ? ' aria-current="page"' : '';
      return '<li><a href="' + sec.href + '"' + aria + '><span>' + sec.title + '</span></a></li>';
    }).join('');

    drawer.innerHTML =
      '<div class="drawer-header">' +
        '<span class="drawer-title">Оглавление</span>' +
        '<button type="button" class="drawer-close" id="drawer-close-btn" aria-label="Закрыть оглавление">×</button>' +
      '</div>' +
      '<div class="drawer-body">' +
        '<div class="drawer-group">' +
          '<div class="drawer-group-label">Настройки чтения</div>' +
          '<div class="drawer-settings-row">' +
            '<span class="toolbar-label">Бумага</span>' +
            '<div class="toolbar-group">' +
              '<button type="button" class="tool-btn" data-set-theme="light">Светлая</button>' +
              '<button type="button" class="tool-btn" data-set-theme="sepia">Архив</button>' +
              '<button type="button" class="tool-btn" data-set-theme="dark">Ночь</button>' +
            '</div>' +
          '</div>' +
          '<div class="drawer-settings-row">' +
            '<span class="toolbar-label">Кегль</span>' +
            '<div class="toolbar-group">' +
              '<button type="button" class="tool-btn" data-font-dec aria-label="Уменьшить шрифт">A−</button>' +
              '<span class="tool-size-readout" data-size-readout>18 px</span>' +
              '<button type="button" class="tool-btn" data-font-inc aria-label="Увеличить шрифт">A+</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="drawer-group">' +
          '<div class="drawer-group-label">Главы хроники (1757–1772)</div>' +
          '<ul class="drawer-list">' + chaptersHtml + '</ul>' +
        '</div>' +
        '<div class="drawer-group">' +
          '<div class="drawer-group-label">Разделы издания</div>' +
          '<ul class="drawer-list">' + sectionsHtml + '</ul>' +
        '</div>' +
        '<div class="drawer-group">' +
          '<div class="drawer-group-label">Закладки</div>' +
          '<div data-bookmarks-container></div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    function openDrawer() {
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      var closeBtn = document.getElementById('drawer-close-btn');
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      backdrop.classList.remove('is-open');
      drawer.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-open-drawer]').forEach(function (btn) {
      btn.addEventListener('click', openDrawer);
    });
    backdrop.addEventListener('click', closeDrawer);
    var closeBtn = document.getElementById('drawer-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  /* ---- Привязка кнопок управления чтением ---- */
  function bindReaderControls() {
    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-set-theme'));
      });
    });

    document.querySelectorAll('[data-font-dec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFontSize(getCurrentSize() - 1);
      });
    });

    document.querySelectorAll('[data-font-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFontSize(getCurrentSize() + 1);
      });
    });

    document.querySelectorAll('[data-toggle-measure]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyWideMeasure(!document.body.classList.contains('wide-measure'));
      });
    });

    document.querySelectorAll('[data-toggle-bookmark]').forEach(function (btn) {
      btn.addEventListener('click', toggleCurrentBookmark);
    });
  }

  /* ---- Подсветка сносок при клике ---- */
  function bindFootnotes() {
    document.querySelectorAll('a.fn-ref').forEach(function (link) {
      link.addEventListener('click', function () {
        var id = link.getAttribute('href').replace('#', '');
        document.querySelectorAll('.footnotes-section li.is-highlighted').forEach(function (el) {
          el.classList.remove('is-highlighted');
        });
        var target = document.getElementById(id);
        if (target) {
          target.classList.add('is-highlighted');
          window.setTimeout(function () {
            target.classList.remove('is-highlighted');
          }, 3200);
        }
      });
    });
  }

  /* ---- Клавиатурные переходы ← / → между главами ---- */
  function bindChapterKeys() {
    var prevHref = document.body.getAttribute('data-prev');
    var nextHref = document.body.getAttribute('data-next');
    if (!prevHref && !nextHref) return;

    document.addEventListener('keydown', function (ev) {
      if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      var drawer = document.getElementById('toc-drawer');
      if (drawer && drawer.classList.contains('is-open')) return;

      if (ev.key === 'ArrowLeft' && prevHref) {
        window.location.href = prevHref;
      } else if (ev.key === 'ArrowRight' && nextHref) {
        window.location.href = nextHref;
      }
    });
  }

  /* ---- Универсальная фильтрация списков (персонажи, хронология, указы) ---- */
  function bindFilters() {
    document.querySelectorAll('[data-filter-group]').forEach(function (group) {
      var targetSelector = group.getAttribute('data-filter-target');
      var items = targetSelector ? document.querySelectorAll(targetSelector) : [];
      var buttons = group.querySelectorAll('[data-filter]');

      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var val = btn.getAttribute('data-filter');
          buttons.forEach(function (b) {
            b.classList.toggle('is-active', b === btn);
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });
          items.forEach(function (item) {
            var cats = (item.getAttribute('data-category') || '').split(/\s+/);
            var show = val === 'all' || cats.indexOf(val) !== -1;
            item.classList.toggle('is-hidden', !show);
          });
        });
      });
    });
  }

  /* ---- Интерактивная карта Копенгагена ---- */
  function bindCopenhagenMap() {
    var detailBox = document.getElementById('map-detail');
    if (!detailBox) return;

    var PLACES = {
      christiansborg: {
        kicker: 'Политический центр · 1768–1772',
        title: 'Дворец Кристиансборг',
        text: 'Огромная барочная резиденция на острове Слотсхольмен, где решалась судьба Датского королевства. Именно здесь король Кристиан VII принимал министров, здесь в январе 1772 года прошёл роковой бал-маскарад, а на рассвете заговорщики ворвались в спальню монарха, чтобы подписать ордер на арест Струэнзе и королевы.',
        fact: 'Построен в 1740 году; сгорел при пожаре 1794 года, на его месте сегодня стоит третий дворец (парламент Дании).'
      },
      hirsholm: {
        kicker: 'Летняя резиденция · 1770–1771',
        title: 'Замок Хиршхольм',
        text: 'Тихий дворец к северу от Копенгагена, окружённый водой и строгими садовыми аллеями. Летом 1770 года здесь сложился знаменитый дворцовый треугольник: король, его молодой английский врач и королева Каролина Матильда. Вдали от жёсткого этикета столицы именно в Хиршхольме зародились реформы и личная драма Струэнзе.',
        fact: 'Разрушен в 1810–1812 годах после падения королевы; на его месте ныне стоит кирха Хёрсхольм.'
      },
      kastellet: {
        kicker: 'Место заключения · Январь — апрель 1772',
        title: 'Цитадель Кастеллет',
        text: 'Звездообразная крепость у входа в гавань, куда в предрассветные часы 17 января 1772 года доставили арестованных Струэнзе и Брандта. В тесной сырой камере бывший всесильный министр провёл сто два дня в цепях, допрашиваемый специальной комиссией Ове Хёэга-Гульдберга и вдовствующей королевы Юлианы Марии.',
        fact: 'Укрепление сохранилось до наших дней и остаётся одной из лучше всего сохранившихся крепостей Северной Европы.'
      },
      osterfalled: {
        kicker: 'Место казни · 28 апреля 1772',
        title: 'Поле Эстерфэллед',
        text: 'Открытое восточное поле за городскими валами, где по приговору суда были казнены Иоганн Фридрих Струэнзе и Эневольд Брандт. Огромная толпа жителей Копенгагена собралась с раннего утра у деревянного эшафота. Казнь стала символическим актом восстановления старого порядка и предупреждением всем сторонникам Просвещения.',
        fact: 'Сегодня на месте исторического поля находится городской парк Фелледпаркен в районе Эстербро.'
      },
      kongenshave: {
        kicker: 'Городская реформа · 1770',
        title: 'Королевский сад и театр',
        text: 'Одним из самых заметных бытовых решений Струэнзе стало открытие Королевского сада у замка Росенборг для всех горожан, а не только для знати. Так идеи Просвещения обретали зримое пространство: Копенгаген впервые увидел, что парковые ворота могут быть открыты и для ремесленников, студентов и солдат.',
        fact: 'Королевский сад (Kongens Have) до сих пор остаётся старейшим публичным парком Дании.'
      },
      altona: {
        kicker: 'Пролог истории · 1757–1768',
        title: 'Альтона на Эльбе',
        text: 'Вольный по тем временам город в герцогстве Гольштейн, входивший в датскую корону, неподалёку от Гамбурга. Здесь молодой врач Струэнзе одиннадцать лет служил городским физиком, лечил бедняков, изучал Руссо и Вольтера и впервые встретился с юным королём Кристианом VII перед его большим европейским путешествием.',
        fact: 'Свободомыслие и терпимость Альтоны сформировали политические взгляды будущего реформатора сильнее, чем любой трактат.'
      }
    };

    var kickerEl = detailBox.querySelector('[data-map-kicker]');
    var titleEl = detailBox.querySelector('[data-map-title]');
    var textEl = detailBox.querySelector('[data-map-text]');
    var factEl = detailBox.querySelector('[data-map-fact]');

    function selectPlace(id) {
      var data = PLACES[id];
      if (!data) return;
      if (kickerEl) kickerEl.textContent = data.kicker;
      if (titleEl) titleEl.textContent = data.title;
      if (textEl) textEl.textContent = data.text;
      if (factEl) factEl.textContent = data.fact;

      document.querySelectorAll('[data-place-id]').forEach(function (el) {
        var active = el.getAttribute('data-place-id') === id;
        el.classList.toggle('is-active', active);
        if (el.tagName.toLowerCase() === 'button') {
          el.setAttribute('aria-pressed', active ? 'true' : 'false');
        }
      });
    }

    document.querySelectorAll('[data-place-id]').forEach(function (el) {
      el.addEventListener('click', function () {
        selectPlace(el.getAttribute('data-place-id'));
      });
      if (el.tagName.toLowerCase() === 'g') {
        el.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            selectPlace(el.getAttribute('data-place-id'));
          }
        });
      }
    });

    selectPlace('christiansborg');
  }

  /* ---- Устойчивая обработка ошибок изображений ---- */
  function bindImageFallbacks() {
    document.querySelectorAll('.media-frame img').forEach(function (img) {
      img.addEventListener('error', function () {
        if (img.parentElement) {
          img.parentElement.classList.add('is-error');
        }
      });
      if (img.complete && img.naturalWidth === 0 && img.parentElement) {
        img.parentElement.classList.add('is-error');
      }
    });
  }

  /* ---- Запуск ---- */
  function init() {
    buildDrawer();
    applyTheme(safeGet(STORAGE_THEME, 'light'));
    applyFontSize(getCurrentSize());
    applyWideMeasure(safeGet(STORAGE_WIDE, '0') === '1');
    updateBookmarkButtons();
    renderBookmarksLists();
    recordLastRead();
    renderContinueBanner();
    bindReaderControls();
    bindFootnotes();
    bindChapterKeys();
    bindFilters();
    bindCopenhagenMap();
    bindImageFallbacks();
    updateProgress();

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateProgress();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
