import novel from "./content/novel.json";
import { AUTHOR, BOOK, PORTRAIT_SOURCE, RUSSIAN_TEXT, SWEDISH_TEXT, chapters, type Chapter } from "./content/chapters";

type Page = { kind: "home" | "about" | "characters"; slug: string } | { kind: "chapter"; slug: string; chapter: Chapter };

export const pages: Page[] = [
  { kind: "home", slug: "index" },
  { kind: "about", slug: "o-romane" },
  { kind: "characters", slug: "geroi-i-mesta" },
  ...chapters.map((chapter): Page => ({ kind: "chapter", slug: chapter.slug, chapter })),
];

const contentsUrl = "./index.html#oglavlenie";
const firstChapterUrl = "./glava-01.html";
const escape = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character] ?? character);

const glyphs = {
  book: '<path d="M12 5.7c-3-2.1-6.4-2.6-10-1.5v14.1c3.6-1.1 7-.6 10 1.5 3-2.1 6.4-2.6 10-1.5V4.2c-3.6-1.1-7-.6-10 1.5Zm0 0v14.1"/><path d="M5.1 8.3a8.1 8.1 0 0 1 3.7.6m-3.7 3.2a8.1 8.1 0 0 1 3.7.6m10.1-4.4a8.1 8.1 0 0 0-3.7.6m3.7 3.2a8.1 8.1 0 0 0-3.7.6"/>',
  bookmark: '<path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-4.1L6 21V4.75Z"/>',
  type: '<path d="M2.4 18.7h3.9m4.6 0h3.7M4.1 18.5 8.6 5.8l4.6 12.7m-7.8-3.8h6.3m4.7-1.1c.4-.9 1.3-1.5 2.5-1.5 1.5 0 2.4.8 2.4 2.2v3.4c0 .9.5 1.3 1.1 1m-1.2-3.3c-2.3-.2-5 .3-5 2 0 1 .7 1.5 1.9 1.5 1.2 0 2.4-.6 3.1-1.5"/>',
  right: '<path d="M3.5 12h16m-5.8-5.8 5.8 5.8-5.8 5.8"/>',
  left: '<path d="M20.5 12h-16m5.8-5.8L4.5 12l5.8 5.8"/>',
  down: '<path d="M12 4v15m-5.8-5.8L12 19l5.8-5.8"/>',
  up: '<path d="M12 20V5m-5.8 5.8L12 5l5.8 5.8"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 7.5h16M4 12h16M4 16.5h16"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M6 12h12M12 6v12"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  external: '<path d="M6 18 18 6m-8 0h8v8"/>',
};

function icon(name: keyof typeof glyphs, className = "") {
  return `<svg class="icon${className ? ` ${className}` : ""}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${glyphs[name]}</svg>`;
}

const ornament = `<svg class="ornament" width="100" height="16" viewBox="0 0 100 16" aria-hidden="true" fill="none"><path d="M0 8h36m28 0h36" stroke="currentColor" opacity=".5"/><path d="m50 1 7 7-7 7-7-7 7-7Z" stroke="currentColor"/><path d="m50 5 3 3-3 3-3-3 3-3Z" fill="currentColor"/></svg>`;

function brand() {
  return `<a class="brand" href="./index.html" aria-label="Переплёт, главная">${icon("book")}<span>Переплёт</span></a>`;
}

function navigation(page: Page) {
  return `<a href="${contentsUrl}">Оглавление</a>
    <a href="./geroi-i-mesta.html"${page.kind === "characters" ? ' aria-current="page"' : ""}>Герои и места</a>
    <a href="./o-romane.html"${page.kind === "about" ? ' aria-current="page"' : ""}>О романе</a>`;
}

function panelHeading(id: string, text: string) {
  return `<div class="popover-heading"><h2 id="${id}">${text}</h2><button type="button" class="icon-button close-button" data-close-panel aria-label="Закрыть">${icon("close")}</button></div>`;
}

function masthead(page: Page) {
  return `<a class="skip-link" href="#main">Перейти к содержанию</a>
  <header class="masthead${page.kind === "home" ? " masthead-cover" : ""}${page.kind === "chapter" ? " masthead-reading" : ""}" data-masthead>
    <div class="shell masthead-inner">
      ${brand()}
      <nav class="mast-nav" aria-label="Навигация по изданию">${navigation(page)}</nav>
      <div class="mast-actions" data-js>
        <button type="button" class="mast-button library-button" data-panel="bookmarks-panel" aria-controls="bookmarks-panel" aria-expanded="false" aria-label="Закладки">
          ${icon("bookmark")}<span class="library-label">Закладки</span> <span class="bookmark-count" data-bookmark-count hidden></span>
        </button>
        <span class="mast-separator" aria-hidden="true"></span>
        <button type="button" class="mast-button type-button" data-panel="settings-panel" aria-controls="settings-panel" aria-expanded="false" aria-label="Настройки чтения">${icon("type")}</button>
        <button type="button" class="mast-button menu-button" data-panel="menu-panel" aria-controls="menu-panel" aria-expanded="false" aria-label="Меню">${icon("menu")}</button>

        <div class="popover" id="bookmarks-panel" role="dialog" aria-labelledby="bookmarks-title" hidden>
          ${panelHeading("bookmarks-title", "Закладки")}
          ${page.kind === "chapter" ? `<button type="button" class="bookmark-toggle panel-bookmark" data-toggle-bookmark data-panel-bookmark aria-pressed="false">${icon("bookmark")}<span>Сохранить это место</span></button>` : ""}
          <div class="bookmarks-empty" data-bookmarks-empty>
            <p>Здесь будут ваши закладки.</p>
            <p>${page.kind === "chapter" ? "Сохраните текущий абзац, чтобы вернуться к нему позже." : "Откройте главу и нажмите «Закладка», чтобы сохранить место."}</p>
            <a class="text-link" href="${contentsUrl}">К оглавлению ${icon("right")}</a>
          </div>
          <ul class="bookmarks-list" data-bookmarks-list hidden></ul>
        </div>

        <div class="popover" id="settings-panel" role="dialog" aria-labelledby="settings-title" hidden>
          ${panelHeading("settings-title", "Настройки чтения")}
          <fieldset class="theme-field">
            <legend>Оформление</legend>
            <div class="theme-options">
              <button type="button" data-theme-choice="light" aria-pressed="true"><span class="theme-sample sample-light" aria-hidden="true">Аа</span>Светлая</button>
              <button type="button" data-theme-choice="sepia" aria-pressed="false"><span class="theme-sample sample-sepia" aria-hidden="true">Аа</span>Сепия</button>
              <button type="button" data-theme-choice="dark" aria-pressed="false"><span class="theme-sample sample-dark" aria-hidden="true">Аа</span>Тёмная</button>
            </div>
          </fieldset>
          <div class="type-settings" role="group" aria-label="Размер текста романа">
            <span>Размер текста</span>
            <div class="font-stepper">
              <button type="button" class="icon-button" data-size-step="-2" aria-label="Уменьшить шрифт">${icon("minus")}</button>
              <output data-font-size aria-live="polite">20</output>
              <button type="button" class="icon-button" data-size-step="2" aria-label="Увеличить шрифт">${icon("plus")}</button>
            </div>
          </div>
        </div>

        <div class="popover mobile-nav" id="menu-panel" role="dialog" aria-labelledby="menu-title" hidden>
          ${panelHeading("menu-title", "По книге")}
          <nav aria-label="Меню издания">${navigation(page)}</nav>
        </div>
      </div>
    </div>
    ${page.kind === "chapter" ? '<div class="reading-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Прогресс главы" data-reading-progress data-js><span></span></div>' : ""}
  </header>`;
}

function footer() {
  return `<footer class="site-footer">
    <div class="shell footer-inner">
      <div class="footer-imprint">${brand()}<p>Август Стриндберг. Красная комната, 1879.</p></div>
      <nav class="footer-nav" aria-label="Ссылки издания">
        <a href="${contentsUrl}">Оглавление</a>
        <a href="./o-romane.html#istochniki">Об издании</a>
        <a class="to-top" href="#top">Наверх ${icon("up")}</a>
      </nav>
    </div>
  </footer>`;
}

function minutes(chapter: Chapter) {
  const words = novel[chapter.number - 1].map(([, text]) => text.replace(/<[^>]+>/g, " ")).join(" ").trim().split(/\s+/).length;
  return Math.ceil(words / 220);
}

function tocEntry(chapter: Chapter) {
  return `<li><a class="toc-link" href="./${chapter.slug}.html" data-chapter-link="${chapter.slug}">
    <span class="toc-number" aria-hidden="true">${chapter.epilogue ? "&#10022;" : chapter.digits}</span>
    <span class="toc-title">${escape(chapter.title)}</span>
    <span class="toc-time">${minutes(chapter)} мин</span>
    ${icon("right", "toc-arrow")}${icon("check", "toc-check")}
  </a></li>`;
}

function home() {
  return `<main id="main" tabindex="-1">
    <section class="cover" aria-labelledby="book-title">
      <picture class="cover-picture" aria-hidden="true">
        <source media="(max-width: 720px)" srcset="./media/stockholm-etching-small.webp" type="image/webp">
        <img src="./media/stockholm-etching.webp" alt="" width="2600" height="867" fetchpriority="high">
      </picture>
      <div class="shell cover-inner">
        <p class="kicker cover-kicker">${AUTHOR}</p>
        <h1 class="cover-title" id="book-title">Красная <em>комната</em></h1>
        <p class="cover-description">Стокгольмская богема, чиновники и газетчики в сатирическом романе 1879 года.</p>
        <div class="cover-actions">
          <a class="button button-cover" href="${firstChapterUrl}" data-start-reading><span>Начать чтение</span>${icon("right")}</a>
          <a class="cover-secondary" href="#oglavlenie">К оглавлению ${icon("down")}</a>
        </div>
      </div>
    </section>

    <section class="contents shell" id="oglavlenie" aria-labelledby="contents-title">
      <div class="contents-heading">
        <div>
          <p class="kicker">Полный текст</p>
          <h2 id="contents-title">Оглавление</h2>
        </div>
        <p class="contents-edition"><strong>29 глав и эпилог</strong><span>Перевод А. Койранского, 1909</span></p>
      </div>
      <ol class="toc-list" aria-label="Главы романа">
        ${chapters.map(tocEntry).join("\n        ")}
      </ol>
      <div class="contents-end">${ornament}</div>
    </section>
  </main>`;
}

function rail(current: Chapter) {
  return `<aside class="chapter-rail" aria-label="Главы романа">
    <a class="rail-heading" href="${contentsUrl}">Оглавление ${icon("right")}</a>
    <ol class="rail-list" data-chapter-rail>
      ${chapters.map((chapter) => `<li><a class="rail-link" href="./${chapter.slug}.html" data-chapter-link="${chapter.slug}"${chapter === current ? ' aria-current="page"' : ""}><span class="rail-number" aria-hidden="true">${chapter.epilogue ? "&#10022;" : chapter.digits}</span><span>${escape(chapter.title)}</span></a></li>`).join("\n      ")}
    </ol>
  </aside>`;
}

function chapterTurn(chapter: Chapter | undefined, direction: "prev" | "next") {
  const next = direction === "next";
  const label = chapter ? chapter.label : next ? "Конец книги" : BOOK;
  return `<a class="chapter-turn ${next ? "chapter-turn-next" : "chapter-turn-prev"}" href="${chapter ? `./${chapter.slug}.html` : contentsUrl}"${chapter ? ` rel="${direction}"` : ""}>
    ${icon(next ? "right" : "left")}
    <span><span class="turn-label">${escape(label)}</span><span class="turn-title">${escape(chapter ? chapter.title : "К оглавлению")}</span></span>
  </a>`;
}

function chapterPage(chapter: Chapter) {
  const text = novel[chapter.number - 1];
  const dropcap = text[0][0] === "text" && /^[А-ЯЁ]/.test(text[0][1]);
  let paragraph = 0;
  const story = text.map(([kind, content]) => {
    if (kind === "heading") return `<h2>${escape(content)}</h2>`;
    const className = kind === "text" ? "" : ` class="prose-${kind}"`;
    return `<p id="p-${++paragraph}" data-paragraph${className}>${content}</p>`;
  }).join("\n          ");

  return `<main class="shell reading-main" id="main" tabindex="-1">
    <div class="reading-toolbar">
      <a class="text-link back-link" href="${contentsUrl}">${icon("left")} К оглавлению</a>
      <span class="running-title">${BOOK}</span>
      <button type="button" class="bookmark-toggle" data-toggle-bookmark aria-pressed="false" data-js>${icon("bookmark")}<span>Закладка</span></button>
    </div>
    <div class="reading-layout">
      ${rail(chapter)}
      <article class="chapter" data-reading data-chapter="${chapter.slug}" data-title="${escape(chapter.title)}" data-label="${escape(chapter.label)}">
        <header class="chapter-heading" id="chapter-start">
          <p class="chapter-kicker">${chapter.label}</p>
          <h1>${escape(chapter.title)}</h1>
          <p class="chapter-time">${chapter.epilogue ? "1882 &middot; " : ""}${minutes(chapter)} мин чтения</p>
          ${ornament}
        </header>
        <div class="prose chapter-text${dropcap ? " has-dropcap" : ""}" data-chapter-text>
          ${story}
        </div>
        <div class="chapter-end" aria-hidden="true">${ornament}</div>
        <nav class="chapter-pagination" aria-label="Предыдущая и следующая главы">
          ${chapterTurn(chapters[chapter.number - 2], "prev")}
          ${chapterTurn(chapters[chapter.number], "next")}
        </nav>
      </article>
    </div>
  </main>`;
}

function about() {
  return `<main class="shell companion" id="main" tabindex="-1">
    <a class="text-link back-link" href="${contentsUrl}">${icon("left")} К оглавлению</a>
    <div class="about-layout">
      <div>
        <header class="companion-heading">
          <p class="kicker">Швеция &middot; 1879</p>
          <h1>О романе</h1>
          <p class="companion-lead">Как молодой писатель и его герои увидели Стокгольм из Красной комнаты.</p>
        </header>
        <div class="prose about-prose">
          <p>Арвид Фальк отказывается от чиновничьей службы и пробует зарабатывать литературой. В поисках работы он попадает в редакции, издательства и театры. Свободы там оказывается не больше, чем в канцелярии. Зато за столом в Красной комнате ресторана Бернса у Фалька появляются собеседники, с которыми можно говорить начистоту.</p>
          <p>Стриндберг знал этот мир изнутри: он работал журналистом и служил в Королевской библиотеке. В романе он показывает город через разговоры о жалованье, искусстве, выборах и обеде за чужой счёт. Едва начинается спор о высоком, кто-нибудь непременно вспоминает о деньгах.</p>
          <p>Роман вышел в 1879 году с подзаголовком «Очерки из жизни художников и литераторов» и принёс автору известность. Разговорная интонация и непочтительность к учреждениям выделялись на фоне шведской прозы того времени.</p>
          <h2 id="istochniki">Об издании</h2>
          <p>Здесь собраны все 29 глав и эпилог в переводе Александра Койранского. Перевод вышел в IV томе полного собрания сочинений Стриндберга у В. М. Саблина в Москве в 1909 году. Названия глав даны по шведскому оригиналу.</p>
          <p>Панорама Стокгольма на обложке представляет собой современную иллюстрацию в манере старинной гравюры.</p>
          <ul class="source-links">
            <li><a href="${RUSSIAN_TEXT}">Русский текст в Викитеке ${icon("external")}</a></li>
            <li><a href="${SWEDISH_TEXT}" lang="sv">Röda rummet, Projekt Runeberg ${icon("external")}</a></li>
          </ul>
        </div>
        <a class="button button-ink" href="${firstChapterUrl}" data-start-reading><span>Начать чтение</span>${icon("right")}</a>
      </div>
      <figure class="author-portrait">
        <img src="./media/strindberg-1879.jpg" width="600" height="936" alt="Фотопортрет Августа Стриндберга в 1879 году">
        <figcaption><strong>Август Стриндберг, 1879</strong><span>Кристиан и Ида дю Жарден. <a href="${PORTRAIT_SOURCE}">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</span></figcaption>
      </figure>
    </div>
  </main>`;
}

type Entry = [name: string, description: string, chapter: number];
const people: Entry[] = [
  ["Арвид Фальк", "Молодой чиновник, оставивший службу ради литературы. На его первых попытках найти работу строится завязка романа.", 1],
  ["Карл Николаус Фальк", "Старший брат Арвида, торговец льном. По его мнению, семейное имя и благополучие требуют осмотрительности, а не литературных амбиций.", 2],
  ["Струвэ", "Газетчик, к которому Арвид приходит за советом. Он умеет писать громовые статьи, но умеет и менять убеждения в зависимости от редакции.", 1],
  ["Селлен", "Пейзажист из компании Фалька. Пишет картины даже тогда, когда нечем платить за обед, и не теряет чувства юмора.", 3],
  ["Олэ Монтанус", "Скульптор и увлечённый спорщик, которому тесно в общепринятых взглядах на искусство, религию и общество.", 3],
  ["Борг", "Медик и завсегдатай Красной комнаты. Наблюдает за друзьями не без иронии и охотно сообщает о них в письмах.", 6],
  ["Ренгьельм", "Молодой барон, оказавшийся среди художников. Его увлечение театром уводит рассказ из Стокгольма в провинциальный город.", 3],
  ["Фаландер", "Опытный актёр, которого Ренгьельм встречает в провинции. Рядом с ним молодому человеку предстоит узнать, как устроена жизнь за сценой.", 14],
];

const places: Entry[] = [
  ["Моисеева гора", "Мосебакке на южном берегу. Вид на город и гавань из здешнего сада открывает первую главу.", 1],
  ["Лилль-Янс", "Окраина Стокгольма, где в скромном жилище собирается колония художников.", 3],
  ["Красная комната", "Зал ресторана Бернса, куда друзья приходят обедать, спорить и рассказывать новости. Ресторан, как и зал, существовал в Стокгольме.", 6],
  ["Белые горы", "Район на Сёдермальме. Здесь разговоры о городской бедности уступают место встрече с ней лицом к лицу.", 16],
];

function directory(entries: Entry[], title: string, id: string) {
  return `<section class="directory" aria-labelledby="${id}">
    <h2 id="${id}">${title}</h2>
    <dl>${entries.map(([name, description, chapter]) => `<div class="directory-entry">
      <dt>${escape(name)}</dt><dd><p>${escape(description)}</p><a class="text-link" href="./${chapters[chapter - 1].slug}.html">${chapters[chapter - 1].label} ${icon("right")}</a></dd>
    </div>`).join("\n    ")}</dl>
  </section>`;
}

function characters() {
  return `<main class="shell companion directory-page" id="main" tabindex="-1">
    <a class="text-link back-link" href="${contentsUrl}">${icon("left")} К оглавлению</a>
    <header class="companion-heading">
      <p class="kicker">Путеводитель по роману</p>
      <h1>Герои и места</h1>
      <p class="companion-lead">К кому обращается Фальк и где собираются его друзья. Без сюжетных развязок.</p>
    </header>
    ${directory(people, "Действующие лица", "personazhi")}
    ${directory(places, "Стокгольм романа", "mesta")}
  </main>`;
}

export default function App(page: Page) {
  const heading = page.kind === "chapter" ? (page.chapter.epilogue ? "Эпилог" : `${page.chapter.label}: ${page.chapter.title}`) : page.kind === "about" ? "О романе" : page.kind === "characters" ? "Герои и места" : BOOK;
  const title = page.kind === "home" ? `${BOOK} | ${AUTHOR}` : `${heading} | ${BOOK}`;
  const description = page.kind === "chapter" ? `${page.chapter.label} романа Августа Стриндберга «${BOOK}». Перевод Александра Койранского.` : "«Красная комната» Августа Стриндберга. Полный текст романа в переводе Александра Койранского, оглавление и путеводитель по книге.";
  const keepAsset = page.kind === "home" ? " vite-ignore" : "";
  return `<!doctype html>
<html lang="ru" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="${page.kind === "home" ? "#3a181e" : "#faf5ec"}">
  <meta name="description" content="${escape(description)}">
  <title>${escape(title)}</title>
  <link rel="icon" href="./media/monogram.svg" type="image/svg+xml">
  <link rel="preload" href="./fonts/cormorant-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
  ${page.kind === "home" ? '<link rel="preload" href="./fonts/cormorant-italic-cyrillic.woff2" as="font" type="font/woff2" crossorigin>' : ""}
  ${page.kind === "chapter" ? '<link rel="preload" href="./fonts/literata-cyrillic.woff2" as="font" type="font/woff2" crossorigin>\n  <link rel="preload" href="./fonts/literata-latin.woff2" as="font" type="font/woff2" crossorigin>' : ""}
  <link rel="stylesheet" href="./edition.css"${keepAsset}>
  <script>try{const d=JSON.parse(localStorage.getItem('pereplet:red-room:v1'));if(['light','sepia','dark'].includes(d?.theme))document.documentElement.dataset.theme=d.theme;if([16,18,20,22,24,26,28,30].includes(d?.size))document.documentElement.style.setProperty('--reader-size',d.size+'px')}catch{}</script>
  <script defer src="./reader.js"${keepAsset}></script>
</head>
<body id="top" class="page-${page.kind}">
  ${masthead(page)}
  ${page.kind === "chapter" ? chapterPage(page.chapter) : page.kind === "about" ? about() : page.kind === "characters" ? characters() : home()}
  ${footer()}
  <div class="notification" role="status" aria-live="polite" data-notification data-js></div>
</body>
</html>
`;
}