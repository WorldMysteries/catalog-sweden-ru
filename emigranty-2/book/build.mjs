// Сборка статических страниц: node book/build.mjs
// Результат: index.html (главная), public/*.html, public/assets/{search-index.js, fonts}.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { glossary } from './content/glossary.mjs';
import { chapters } from './content/chapters.mjs';
import { world } from './content/world.mjs';
import { around } from './content/around.mjs';
import { routeMap } from './map.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const ASSETS = path.join(PUBLIC, 'assets');

const ARCHIVE_URL = 'https://UntoldArchive.com/ru';
const PARTS = {
  1: { ordinal: 'Часть первая', name: 'Земля камней' },
  2: { ordinal: 'Часть вторая', name: 'Крестьяне в море' },
};

// ---------- страницы по порядку ----------
const pages = [
  ...chapters.map((p, i) => ({ ...p, group: `part${p.part}`, num: i + 1, kicker: `${PARTS[p.part].ordinal} · Глава ${i + 1}` })),
  ...world.map((p) => ({ ...p, group: 'world', kicker: 'Мир романа' })),
  ...around.map((p) => ({ ...p, group: 'around', kicker: p.badge ? `Вокруг книги · ${p.badge}` : 'Вокруг книги' })),
];
const HOME = { slug: 'index', title: 'Главная' };
const byGroup = (g) => pages.filter((p) => p.group === g);

// ---------- утилиты ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (html) =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<\/h\d>/g, ' · ')
    .replace(/<\/(p|li|div|td|th|dt|dd|article|figcaption)>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const minutesFor = (html) => Math.max(1, Math.round(plain(html).split(' ').length / 170));

// Русская типографика: неразрывные пробелы после коротких предлогов и перед тире.
function typograf(html) {
  return html
    .split(/(<[^>]+>)/)
    .map((chunk) => {
      if (chunk.startsWith('<')) return chunk;
      let t = chunk.replace(/ (—)/g, '\u00a0$1');
      const short = /(^|[\s(«\u00a0])(в|во|с|со|к|ко|о|об|у|и|а|но|на|по|за|из|от|до|не|ни|я|он)[ \t]+/gi;
      t = t.replace(short, '$1$2\u00a0').replace(short, '$1$2\u00a0');
      t = t.replace(/(\d) (?=января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря|год|век)/g, '$1\u00a0');
      return t.replace(/ (же|бы|ли)(?=[\s,.!?;:»)])/g, '\u00a0$1');
    })
    .join('');
}

function applyTerms(html) {
  return html.replace(/\[\[([a-z]+)\|([^\]]+)\]\]/g, (_, key, text) => {
    const g = glossary[key];
    if (!g) throw new Error(`Нет термина в словаре: ${key}`);
    return `<span class="term" role="button" tabindex="0" aria-expanded="false" data-term="${key}" data-title="${esc(`${g.term} · ${g.orig}`)}" data-def="${esc(g.def)}">${text}</span>`;
  });
}

function glossaryList() {
  const items = Object.entries(glossary).sort((a, b) => a[1].term.localeCompare(b[1].term, 'ru'));
  return `<dl class="glossary">${items
    .map(([key, g]) => `<div id="g-${key}"><dt>${g.term} <span lang="sv">${g.orig}</span></dt><dd>${g.def}</dd></div>`)
    .join('')}</dl>`;
}

const bodyOf = (p) =>
  typograf(applyTerms(p.body.replace('{{MAP}}', () => routeMap()).replace('{{GLOSSARY}}', () => glossaryList())));

// ---------- значки ----------
const svg = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
const ICON = {
  list: svg('<path d="M4 6h16M4 12h16M4 18h10"/>'),
  type: svg('<path d="M3 18l5.5-13L14 18M5 13.5h7M15 18l3-7 3 7M16 15.8h4"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>'),
  bookmark: svg('<path d="M7 4h10a1 1 0 011 1v15l-6-4-6 4V5a1 1 0 011-1z"/>'),
  up: svg('<path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/>'),
  ship: svg('<path d="M3 16h18l-2.5 4h-13zM12 16V3M12 4c4 2 6 5 7 9h-7M10 6c-2.5 2-4 4-4.6 7H10"/>'),
};

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%238e2f22'/%3E%3Cpath d='M10 40h44l-7 11H17zM30 40V11c11 4 17 13 19 24H30M26 17c-6 5-10 11-11 18h11z' fill='%23fbf3e6'/%3E%3C/svg%3E";

// Применяем сохранённые настройки до отрисовки, чтобы не было «вспышки» темы.
const EARLY = `(function(){var d=document.documentElement;try{var s=JSON.parse(localStorage.getItem('emigr:settings'))||{};d.dataset.theme=s.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'night':'paper');d.dataset.font=s.font||'serif';d.dataset.width=s.width||'normal';d.dataset.align=s.align||'left';if(s.size)d.style.setProperty('--fs',s.size+'px')}catch(e){}d.classList.add('js')})();`;

// ---------- общие блоки ----------
const head = (title, description, prefix = '') => `<!doctype html>
<html lang="ru" data-theme="paper" data-font="serif" data-width="normal" data-align="left">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#f4efe4">
<link rel="icon" href="${FAVICON}">
<link rel="stylesheet" href="${prefix}assets/style.css">
<script>${EARLY}</script>
</head>`;

const topbar = (withBookmark) => `
<a class="skip-link" href="#content">Перейти к тексту</a>
<div class="progress" aria-hidden="true"><span></span></div>
<header class="topbar">
  <a class="brand" href="index.html" title="На главную">
    <span class="brand-mark">${ICON.ship}</span>
    <span class="brand-title">Эмигранты</span>
    <span class="brand-author">Вильхельм Муберг</span>
  </a>
  <div class="tools">${
      withBookmark
        ? `
    <button type="button" class="tool" data-bookmark aria-pressed="false" aria-label="Сохранить место в закладки">${ICON.bookmark}<span class="btn-label">Закладка</span></button>`
        : ''
    }
    <button type="button" class="tool" data-open="toc" aria-controls="toc" aria-expanded="false">${ICON.list}<span class="btn-label">Оглавление</span></button>
    <button type="button" class="tool" data-open="settings" aria-controls="settings" aria-expanded="false" aria-label="Настройки чтения">${ICON.type}<span class="btn-label">Вид</span></button>
  </div>
</header>`;

function drawer(current) {
  const item = (p) =>
    `<li><a href="${p.slug}.html" data-page="${p.slug}" data-title="${esc(p.title)}"${p.slug === current ? ' aria-current="page"' : ''}>${p.num ? `<span class="num">${p.num}</span>` : ''}<span>${p.title}</span></a></li>`;
  const group = (title, g) => `<h3>${title}</h3><ol>${byGroup(g).map(item).join('')}</ol>`;
  return `
<div class="scrim" data-close hidden></div>
<aside class="drawer" id="toc" aria-label="Оглавление">
  <div class="drawer-head">
    <strong>Оглавление</strong>
    <button type="button" class="icon-btn" data-close aria-label="Закрыть оглавление">${ICON.close}</button>
  </div>
  <label class="search">${ICON.search}<input type="search" placeholder="Поиск по сайту" data-search autocomplete="off"></label>
  <div class="search-results" data-results hidden></div>
  <nav class="drawer-nav" data-nav>
    <a class="home-link" href="index.html"${current === 'index' ? ' aria-current="page"' : ''}>Главная страница</a>
    <div data-bookmarks hidden><h3>Закладки</h3><ul></ul></div>
    ${group(`${PARTS[1].ordinal} · ${PARTS[1].name}`, 'part1')}
    ${group(`${PARTS[2].ordinal} · ${PARTS[2].name}`, 'part2')}
    ${group('Мир романа', 'world')}
    ${group('Вокруг книги', 'around')}
  </nav>
</aside>
<div class="settings" id="settings" role="dialog" aria-label="Настройки чтения" hidden>
  <p class="label">Тема</p>
  <div class="seg themes">
    <button type="button" data-set="theme" data-value="paper"><i></i>Бумага</button>
    <button type="button" data-set="theme" data-value="sepia"><i></i>Сепия</button>
    <button type="button" data-set="theme" data-value="night"><i></i>Ночь</button>
  </div>
  <p class="label">Размер шрифта</p>
  <div class="stepper">
    <button type="button" data-size="-1" aria-label="Меньше">А−</button>
    <output data-size-out>19</output>
    <button type="button" data-size="1" aria-label="Больше">А+</button>
  </div>
  <p class="label">Шрифт текста</p>
  <div class="seg">
    <button type="button" data-set="font" data-value="serif" class="f-serif">С засечками</button>
    <button type="button" data-set="font" data-value="sans">Без засечек</button>
  </div>
  <p class="label">Ширина колонки</p>
  <div class="seg">
    <button type="button" data-set="width" data-value="narrow">Узкая</button>
    <button type="button" data-set="width" data-value="normal">Средняя</button>
    <button type="button" data-set="width" data-value="wide">Широкая</button>
  </div>
  <p class="label">Выравнивание</p>
  <div class="seg">
    <button type="button" data-set="align" data-value="left">По левому краю</button>
    <button type="button" data-set="align" data-value="justify">По ширине</button>
  </div>
  <div class="settings-foot">
    <span class="hint"><kbd>←</kbd> <kbd>→</kbd> листать · <kbd>T</kbd> оглавление</span>
    <button type="button" class="link-btn" data-reset>Сбросить</button>
  </div>
</div>`;
}

const footer = `
<footer class="site-footer">
  <span class="foot-mark">${ICON.ship}</span>
  <p class="from">Из библиотеки <a href="${ARCHIVE_URL}" target="_blank" rel="noopener">Untold Archive</a> — каталог нерассказанных историй: тайны, расследования, космос, кино.</p>
  <a class="archive-link" href="${ARCHIVE_URL}" target="_blank" rel="noopener">UntoldArchive.com/ru →</a>
  <p class="fine">Пересказ и комментарии — самостоятельный текст о романе. Роман «Utvandrarna» принадлежит правообладателям Вильхельма Муберга.</p>
</footer>`;

const tail = (prefix = '') => `
<button type="button" class="to-top" aria-label="Наверх">${ICON.up}</button>
<script src="${prefix}assets/reader.js" defer></script>
</body>
</html>
`;

// ---------- обычная страница ----------
function renderPage(p, prev, next) {
  const body = bodyOf(p);
  const isChapter = Boolean(p.part);
  const meta = [
    `<li>${minutesFor(body)} мин чтения</li>`,
    p.place && `<li>${p.place}</li>`,
    p.time && `<li>${p.time}</li>`,
    isChapter && '<li>пересказ со спойлерами</li>',
  ]
    .filter(Boolean)
    .join('');
  const figure = p.image
    ? `<figure class="plate"><img src="images/${p.image.src}" alt="${esc(p.image.alt)}" decoding="async"><figcaption>${typograf(p.image.caption)}</figcaption></figure>`
    : '';
  const link = (target, cls, label, attr) =>
    `<a class="${cls}" ${attr} href="${target.slug}.html"><small>${label}</small><strong>${target.slug === 'index' ? 'На главную' : target.title}</strong></a>`;

  return `${head(`${p.title} — «Эмигранты» Вильхельма Муберга`, p.lead)}
<body data-page="${p.slug}">
${topbar(true)}
${drawer(p.slug)}
<main id="content">
  <article class="article ${isChapter ? 'chapter' : 'info'}${p.wide ? ' wide' : ''}">
    <header class="chapter-head">
      <p class="kicker">${p.kicker}</p>
      <h1>${p.title}</h1>
      <p class="lead">${typograf(p.lead)}</p>
      <ul class="meta">${meta}</ul>
    </header>
    ${figure}
    <div class="prose">${body}</div>
  </article>
  <nav class="pager" aria-label="Соседние страницы">
    ${link(prev, 'prev', '← Назад', 'data-prev')}
    ${link(next, 'next', 'Дальше →', 'data-next')}
  </nav>
</main>
${footer}
${tail()}`;
}

// ---------- главная ----------
function renderHome() {
  const chapterItem = (p) => `
      <li><a href="${p.slug}.html" data-page="${p.slug}">
        <span class="num">${p.num}</span>
        <span class="ch-text"><strong>${p.title}</strong><em>${typograf(p.short)}</em></span>
        <span class="ch-min">${minutesFor(bodyOf(p))} мин</span>
      </a></li>`;
  const card = (p) => `
      <a class="card${p.badge ? ' card-accent' : ''}" href="${p.slug}.html" data-page="${p.slug}">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
        <h3>${p.title}</h3>
        <p>${typograf(p.short)}</p>
      </a>`;
  const part = (n) => `
    <h3 class="part-title"><span>${PARTS[n].ordinal}</span>${PARTS[n].name}</h3>
    <ol class="chapter-list">${byGroup(`part${n}`).map(chapterItem).join('')}
    </ol>`;

  return `${head(
    '«Эмигранты» Вильхельма Муберга — читать пересказ и путеводитель по роману',
    'Роман Вильхельма Муберга «Эмигранты»: подробный пересказ по главам, герои, история шведской эмиграции, маршрут и экранизации.',
    '/',
  )}
<body data-page="index" class="home">
${topbar(false)}
${drawer('index')}
<main id="content">
  <section class="hero">
    <div class="hero-text">
      <p class="kicker">Вильхельм Муберг · 1949</p>
      <h1>Эмигранты</h1>
      <p class="orig" lang="sv">Utvandrarna</p>
      <p class="hero-lead">${typograf('Весной 1850 года шестнадцать человек из шведского прихода Юдер уходят за океан — от камней и голода, от хозяев, пробста и дурной молвы. Подробный пересказ романа по главам и путеводитель по его миру.')}</p>
      <div class="actions">
        <a class="btn primary" href="glava-01.html">Начать читать</a>
        <a class="btn" href="glava-01.html" data-continue hidden>Продолжить</a>
      </div>
      <p class="read-count" data-read-count hidden></p>
    </div>
    <figure class="hero-art"><img src="/images/hero.jpg" alt="Бриг с переселенцами уходит от шведского берега на рассвете" width="1280" height="720"></figure>
  </section>

  <ul class="stats">
    <li><b>1949</b><span>год выхода романа</span></li>
    <li><b>4</b><span>книги в тетралогии</span></li>
    <li><b>≈1,2&nbsp;млн</b><span>шведов уехали в Америку к 1930 году</span></li>
    <li><b>10</b><span>недель пути через океан</span></li>
  </ul>

  <section class="contents" id="pereskaz">
    <header class="section-head">
      <h2>Пересказ романа</h2>
      <p>${typograf('Десять глав, которые читаются подряд, с пояснениями к шведским словам и историческими заметками.')}</p>
    </header>
    ${part(1)}
    ${part(2)}
  </section>

  <section class="shelf">
    <header class="section-head"><h2>Мир романа</h2></header>
    <div class="cards">${byGroup('world').map(card).join('')}
    </div>
  </section>

  <section class="shelf">
    <header class="section-head"><h2>Вокруг книги</h2></header>
    <div class="cards">${byGroup('around').map(card).join('')}
    </div>
  </section>

  <section class="honest">
    <p>${typograf('Здесь не текст романа, а самостоятельный пересказ и комментарии к нему. Сам роман защищён авторским правом.')}</p>
    <a href="gde-chitat.html">Где прочитать оригинал и перевод →</a>
  </section>
</main>
${footer}
${tail('/')}`;
}

// ---------- запись ----------
function copyFonts() {
  const fonts = {
    literata: ['cyrillic-wght-normal', 'cyrillic-wght-italic', 'latin-wght-normal', 'latin-wght-italic'],
    'golos-text': ['cyrillic-wght-normal', 'latin-wght-normal'],
    'cormorant-garamond': ['cyrillic-wght-normal', 'cyrillic-wght-italic', 'latin-wght-normal', 'latin-wght-italic'],
  };
  const dest = path.join(ASSETS, 'fonts');
  fs.mkdirSync(dest, { recursive: true });
  for (const [family, files] of Object.entries(fonts)) {
    for (const f of files) {
      const name = `${family}-${f}.woff2`;
      fs.copyFileSync(path.join(ROOT, 'node_modules/@fontsource-variable', family, 'files', name), path.join(dest, name));
    }
  }
}

function build() {
  fs.mkdirSync(ASSETS, { recursive: true });
  copyFonts();

  pages.forEach((p, i) => {
    const prev = pages[i - 1] || HOME;
    const next = pages[i + 1] || HOME;
    fs.writeFileSync(path.join(PUBLIC, `${p.slug}.html`), renderPage(p, prev, next));
  });
  fs.writeFileSync(path.join(ROOT, 'index.html'), renderHome());

  const index = pages.map((p) => ({
    u: `${p.slug}.html`,
    t: p.title,
    s: p.part ? `Глава ${p.num}` : p.group === 'world' ? 'Мир романа' : 'Вокруг книги',
    x: plain(`<p>${p.lead}</p> ${bodyOf(p)}`),
  }));
  fs.writeFileSync(path.join(ASSETS, 'search-index.js'), `window.SEARCH_INDEX=${JSON.stringify(index)};\n`);

  console.log(`Готово: ${pages.length + 1} HTML-страниц.`);
}

build();
