import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const root = process.cwd();
const tmpDir = path.join(root, '.tmp_emit');
fs.mkdirSync(tmpDir, { recursive: true });

await build({
  entryPoints: [
    path.join(root, 'src/data/bookData.ts'),
    path.join(root, 'src/data/charactersAndNotes.ts'),
  ],
  outdir: tmpDir,
  bundle: true,
  format: 'esm',
  platform: 'node',
});

const { CHAPTERS } = await import(path.join(tmpDir, 'bookData.js'));
const { CHARACTERS, SWEDISH_CONCEPTS, TIMELINE_EVENTS } = await import(
  path.join(tmpDir, 'charactersAndNotes.js')
);

const outDir = path.join(root, 'public');
fs.mkdirSync(outDir, { recursive: true });

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderLayout({
  title,
  subtitle = 'Фредрик Бакман · Вторая жизнь Уве',
  activeSlug,
  chapterSlug = '',
  chapterTitle = '',
  prevHref = '',
  nextHref = '',
  showToolbar = true,
  bodyHtml,
}) {
  return `<!doctype html>
<html lang="ru" data-theme="paper">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — Вторая жизнь Уве | Untold Archive</title>
  <link rel="stylesheet" href="assets/reader.css" />
</head>
<body
  data-chapter-slug="${escapeHtml(chapterSlug)}"
  data-chapter-title="${escapeHtml(chapterTitle)}"
  data-prev-href="${escapeHtml(prevHref)}"
  data-next-href="${escapeHtml(nextHref)}"
>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="index.html">
        <span class="brand-mark">У</span>
        <span>
          <div class="brand-title">Вторая жизнь Уве</div>
          <div class="brand-sub">${escapeHtml(subtitle)}</div>
        </span>
      </a>
      <nav class="header-nav" aria-label="Навигация издания">
        <a class="nav-pill ${activeSlug === 'index.html' ? 'active' : ''}" href="index.html">Оглавление</a>
        <a class="nav-pill ${activeSlug === 'characters.html' ? 'active' : ''}" href="characters.html">Герои и карта</a>
        <a class="nav-pill ${activeSlug === 'notes.html' ? 'active' : ''}" href="notes.html">Хроника и реалии</a>
        <a class="nav-pill ${activeSlug === 'journal.html' ? 'active' : ''}" href="journal.html">Дневник</a>
        <button id="btn-cycle-theme" type="button" class="ctrl-btn" onclick="window.oveCycleTheme()">Тема: Бумага</button>
      </nav>
    </div>
    <div class="progress-track"><div id="reading-progress-bar" class="progress-bar"></div></div>
  </header>

  ${
    showToolbar
      ? `<div class="reader-toolbar" role="region" aria-label="Панель комфортного чтения">
    <div class="toolbar-group">
      <span class="toolbar-label">Чтение:</span>
      <button type="button" class="ctrl-btn" onclick="window.oveChangeFontSize(-1)">A−</button>
      <button type="button" class="ctrl-btn" onclick="window.oveChangeFontSize(1)">A+</button>
      <button id="btn-cycle-font" type="button" class="ctrl-btn" onclick="window.oveCycleFont()">Шрифт: Literata</button>
      <button id="btn-focus-mode" type="button" class="ctrl-btn" onclick="window.oveToggleFocus()">Фокус</button>
    </div>
    <div class="toolbar-group">
      <span class="toolbar-label">Нажмите на абзац, чтобы поставить закладку</span>
    </div>
  </div>`
      : ''
  }

  <main class="chapter-shell">
    ${bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="footer-inner">
      <div>
        <div class="brand-title" style="font-size:26px;">Вторая жизнь Уве</div>
        <p style="font-size:14px; color: var(--ink-secondary); margin-top:8px;">
          Фредрик Бакман · Многостраничное книжное издание для вдумчивого чтения.
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; font-size:12px; font-weight:600;">
          <a class="nav-pill" href="index.html">Обложка</a>
          <a class="nav-pill" href="prologue.html">Пролог</a>
          <a class="nav-pill" href="chapter-5.html">Глава V</a>
          <a class="nav-pill" href="epilogue.html">Эпилог</a>
          <a class="nav-pill" href="characters.html">Герои</a>
          <a class="nav-pill" href="notes.html">Реалии</a>
          <a class="nav-pill" href="journal.html">Дневник</a>
        </div>
      </div>
      <div class="archive-box">
        <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:var(--accent-falu);">
          Библиотечная коллекция
        </div>
        <p style="margin:8px 0 0; font-size:14px; line-height:1.55;">
          Из библиотеки <strong>Untold Archive</strong> — каталог нерассказанных историй: тайны, расследования, космос, кино.
        </p>
        <a class="archive-link" href="https://UntoldArchive.com/ru" target="_blank" rel="noopener noreferrer">
          UntoldArchive.com/ru ↗
        </a>
      </div>
    </div>
    <div class="footer-bottom">
      <span>Фредрик Бакман · «Вторая жизнь Уве» — издание для чтения.</span>
      <span>Из библиотеки <a href="https://UntoldArchive.com/ru" target="_blank" rel="noopener noreferrer" style="color:var(--accent-saab); font-weight:700; text-decoration:underline;">Untold Archive (UntoldArchive.com/ru)</a> — каталог нерассказанных историй: тайны, расследования, космос, кино.</span>
    </div>
  </footer>
  <script src="assets/reader.js"></script>
</body>
</html>
`;
}

// 1. Emit all 10 narrative chapters (.html)
CHAPTERS.forEach((ch, idx) => {
  const prev = idx > 0 ? CHAPTERS[idx - 1] : null;
  const next = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;
  let paraCounter = 0;

  const sectionsHtml = ch.sections
    .map((sec) => {
      const paras = sec.paragraphs
        .map((p) => {
          const pid = paraCounter++;
          return `<p data-para-id="${pid}">${escapeHtml(p)}</p>`;
        })
        .join('\n');

      const quoteHtml = sec.pullQuote
        ? `<blockquote class="pull-quote">«${escapeHtml(sec.pullQuote.text)}»</blockquote>`
        : '';

      const noteHtml = sec.culturalNote
        ? `<aside class="cultural-box">
            <div class="tag">Шведская заметка · Контекст эпохи</div>
            <h4>${escapeHtml(sec.culturalNote.term)}</h4>
            <p>${escapeHtml(sec.culturalNote.text)}</p>
          </aside>`
        : '';

      return `<section>
        ${sec.title ? `<h2 class="section-heading">${escapeHtml(sec.title)}</h2>` : ''}
        ${paras}
        ${quoteHtml}
        ${noteHtml}
      </section>`;
    })
    .join('\n');

  const pagerHtml = `<nav class="chapter-pager" aria-label="Переход между главами">
    <a class="pager-card" href="${prev ? prev.slug : 'index.html'}">
      <div class="pager-label">← ${prev ? 'Предыдущая глава' : 'На главную · Оглавление'}</div>
      <div class="pager-title">${prev ? `${escapeHtml(prev.label)}. ${escapeHtml(prev.title)}` : 'Обложка и оглавление'}</div>
    </a>
    <a class="pager-card" href="${next ? next.slug : 'characters.html'}">
      <div class="pager-label">${next ? 'Следующая глава →' : 'Послесловие издания →'}</div>
      <div class="pager-title">${next ? `${escapeHtml(next.label)}. ${escapeHtml(next.title)}` : 'Действующие лица и карта квартала'}</div>
    </a>
  </nav>`;

  const bodyHtml = `
    <header class="chapter-hero">
      <img src="${escapeHtml(ch.illustration)}" alt="${escapeHtml(ch.illustrationCaption)}" />
      <div class="chapter-hero-body">
        <span class="chapter-badge" style="background:${escapeHtml(ch.accentHex)}">${escapeHtml(ch.label)} · ${ch.readingMinutes} мин чтения</span>
        <h1 class="chapter-title">${escapeHtml(ch.title)}</h1>
        <p class="chapter-subtitle">${escapeHtml(ch.subtitle)}</p>
        ${ch.epigraph ? `<blockquote class="chapter-epigraph">${escapeHtml(ch.epigraph)}</blockquote>` : ''}
      </div>
    </header>
    <article class="prose-body">
      ${sectionsHtml}
    </article>
    ${pagerHtml}
  `;

  const html = renderLayout({
    title: `${ch.label}. ${ch.title}`,
    subtitle: `Фредрик Бакман · ${ch.label}`,
    activeSlug: ch.slug,
    chapterSlug: ch.slug,
    chapterTitle: `${ch.label}. ${ch.title}`,
    prevHref: prev ? prev.slug : 'index.html',
    nextHref: next ? next.slug : 'characters.html',
    showToolbar: true,
    bodyHtml,
  });

  fs.writeFileSync(path.join(outDir, ch.slug), html, 'utf8');
});

// 2. Emit characters.html
const charactersHtml = `
  <header class="chapter-hero">
    <div class="chapter-hero-body">
      <span class="chapter-badge" style="background:var(--accent-saab)">Справочник · География и люди</span>
      <h1 class="chapter-title">Действующие лица и карта квартала</h1>
      <p class="chapter-subtitle">Люди, населяющие тихую шведскую улочку таунхаусов, и главы, в которых раскрываются их судьбы.</p>
    </div>
  </header>
  <div class="card-grid">
    ${CHARACTERS.map(
      (c) => `<article class="info-card" style="border-top:4px solid ${escapeHtml(c.accentHex)}">
        <div style="font-size:11px; font-weight:700; color:${escapeHtml(c.accentHex)}; text-transform:uppercase;">${escapeHtml(c.houseLabel)}</div>
        <h2 style="font-family:'Cormorant Garamond',serif; font-size:28px; margin:6px 0 2px;">${escapeHtml(c.name)}</h2>
        <div style="font-size:13px; color:var(--ink-muted); margin-bottom:10px;">${escapeHtml(c.role)}</div>
        <p style="font-size:14px; color:var(--ink-secondary); margin:0 0 10px;">${escapeHtml(c.summary)}</p>
        <blockquote style="margin:0 0 12px; padding-left:12px; border-left:3px solid ${escapeHtml(c.accentHex)}; font-family:'Cormorant Garamond',serif; font-size:18px; font-style:italic;">
          ${escapeHtml(c.signatureQuote)}
        </blockquote>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          ${c.keyChapters
            .map(
              (kc) =>
                `<a class="nav-pill" href="${escapeHtml(kc.slug)}">${escapeHtml(kc.label)} →</a>`
            )
            .join('')}
        </div>
      </article>`
    ).join('\n')}
  </div>
`;

fs.writeFileSync(
  path.join(outDir, 'characters.html'),
  renderLayout({
    title: 'Действующие лица и карта квартала',
    activeSlug: 'characters.html',
    prevHref: 'epilogue.html',
    nextHref: 'notes.html',
    showToolbar: false,
    bodyHtml: charactersHtml,
  }),
  'utf8'
);

// 3. Emit notes.html
const notesHtml = `
  <header class="chapter-hero">
    <div class="chapter-hero-body">
      <span class="chapter-badge" style="background:var(--accent-lilac)">Контекст эпохи · Литературный комментарий</span>
      <h1 class="chapter-title">Шведские реалии и хронология</h1>
      <p class="chapter-subtitle">Ключевые культурные детали романа и хронология жизни Уве от детства до весны в квартале.</p>
    </div>
  </header>
  <h2 class="section-heading">Хронология жизни Уве</h2>
  <div class="card-grid">
    ${TIMELINE_EVENTS.map(
      (ev) => `<article class="info-card">
        <div style="font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:700; color:var(--accent-falu);">${escapeHtml(ev.yearLabel)} · ${escapeHtml(ev.ageLabel)}</div>
        <h3 style="font-family:'Cormorant Garamond',serif; font-size:24px; margin:6px 0;">${escapeHtml(ev.title)}</h3>
        <p style="font-size:14px; color:var(--ink-secondary); margin:0 0 12px;">${escapeHtml(ev.description)}</p>
        <a class="nav-pill" href="${escapeHtml(ev.chapterSlug)}">${escapeHtml(ev.chapterLabel)} →</a>
      </article>`
    ).join('\n')}
  </div>
  <h2 class="section-heading">Шведские реалии романа</h2>
  <div class="card-grid">
    ${SWEDISH_CONCEPTS.map(
      (item) => `<article class="info-card">
        <div style="font-family:'JetBrains Mono',monospace; font-size:11px; color:var(--accent-brass); font-weight:700;">${escapeHtml(item.category)} · ${escapeHtml(item.swedish)}</div>
        <h3 style="font-family:'Cormorant Garamond',serif; font-size:24px; margin:6px 0;">${escapeHtml(item.russian)}</h3>
        <p style="font-size:14px; color:var(--ink-secondary); margin:0 0 10px;">${escapeHtml(item.description)}</p>
        <p style="font-size:13px; margin:0 0 12px;"><strong>В романе:</strong> ${escapeHtml(item.context)}</p>
        <a class="nav-pill" href="${escapeHtml(item.relatedChapter)}">${escapeHtml(item.relatedLabel)} →</a>
      </article>`
    ).join('\n')}
  </div>
`;

fs.writeFileSync(
  path.join(outDir, 'notes.html'),
  renderLayout({
    title: 'Шведские реалии и хронология',
    activeSlug: 'notes.html',
    prevHref: 'characters.html',
    nextHref: 'journal.html',
    showToolbar: false,
    bodyHtml: notesHtml,
  }),
  'utf8'
);

// 4. Emit journal.html
const journalHtml = `
  <header class="chapter-hero">
    <div class="chapter-hero-body">
      <span class="chapter-badge" style="background:var(--accent-brass)">Личный архив читателя</span>
      <h1 class="chapter-title">Читательский дневник</h1>
      <p class="chapter-subtitle">Ваши сохранённые закладки и цитаты из глав книги.</p>
    </div>
  </header>
  <div id="journal-list" class="card-grid"></div>
  <script>
    document.addEventListener('DOMContentLoaded', function () {
      var container = document.getElementById('journal-list');
      var items = [];
      try { items = JSON.parse(localStorage.getItem('ove_reader_bookmarks_v1') || '[]'); } catch (e) {}
      if (!items.length) {
        container.innerHTML = '<div class="info-card" style="grid-column:1/-1;"><h3 style="font-family:Cormorant Garamond,serif;font-size:26px;margin:0 0 8px;">Пока нет сохранённых цитат</h3><p style="margin:0 0 14px;color:var(--ink-secondary);">Нажмите на любой абзац во время чтения главы, чтобы сохранить его в свой читательский дневник.</p><a class="archive-link" href="prologue.html">Перейти к Прологу →</a></div>';
        return;
      }
      container.innerHTML = items.map(function (item) {
        return '<article class="info-card" style="border-left:4px solid var(--accent-brass);">' +
          '<div style="font-size:12px;font-weight:700;color:var(--accent-saab);margin-bottom:8px;">' + item.chapterTitle + '</div>' +
          '<blockquote style="margin:0 0 10px;font-family:Literata,serif;font-size:15px;">«' + item.excerpt + '»</blockquote>' +
          (item.note ? '<p style="font-size:13px;color:var(--ink-secondary);margin:0 0 10px;"><strong>Заметка:</strong> ' + item.note + '</p>' : '') +
          '<a class="nav-pill" href="' + item.chapterSlug + '">Открыть главу →</a>' +
        '</article>';
      }).join('');
    });
  </script>
`;

fs.writeFileSync(
  path.join(outDir, 'journal.html'),
  renderLayout({
    title: 'Читательский дневник',
    activeSlug: 'journal.html',
    prevHref: 'notes.html',
    nextHref: 'index.html',
    showToolbar: false,
    bodyHtml: journalHtml,
  }),
  'utf8'
);

// Remove temp folder
fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(
  `Emitted ${CHAPTERS.length + 3} standalone .html pages into public/:`,
  [...CHAPTERS.map((c) => c.slug), 'characters.html', 'notes.html', 'journal.html'].join(', ')
);
