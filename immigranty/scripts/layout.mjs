// Common layout helpers for the multi-page literary edition of Vilhelm Moberg's "Иммигранты"

export const IMAGES = {
  hero: "/src/assets/images/hero_smaland_brig_1798547665590.jpg",
  farm: "/src/assets/images/chapter_smaland_farm_1798547667861.jpg",
  chest: "/src/assets/images/chapter_departure_chest_1798547666296.jpg",
  deck: "/src/assets/images/chapter_atlantic_deck_1798547667167.jpg",
  lake: "/src/assets/images/chapter_minnesota_lake_1798547666951.jpg",
  study: "/src/assets/images/portrait_moberg_study_1798547667518.jpg",
};

const NAV_ITEMS = [
  { href: "contents.html", label: "Оглавление", key: "contents" },
  { href: "characters.html", label: "Герои", key: "characters" },
  { href: "voyage.html", label: "Маршрут", key: "voyage" },
  { href: "themes.html", label: "Темы", key: "themes" },
  { href: "author.html", label: "Об авторе", key: "author" },
];

const ANTI_FOUC_SCRIPT = `<script>(function(){try{var t=localStorage.getItem("ua_emigrants_theme")||"light";var s=parseInt(localStorage.getItem("ua_emigrants_font_size")||"19",10);var f=localStorage.getItem("ua_emigrants_font_family")||"serif";var m=localStorage.getItem("ua_emigrants_measure")||"normal";if(isNaN(s)||s<15||s>25)s=19;var r=document.documentElement;r.setAttribute("data-theme",t);r.setAttribute("data-font",f);r.setAttribute("data-measure",m);r.style.setProperty("--reader-size",s+"px");}catch(e){}})();</script>`;

export function renderHead({ title, description, ogTitle }) {
  const safeTitle = title.replace(/"/g, "&quot;");
  const safeDesc = description.replace(/"/g, "&quot;");
  const safeOg = (ogTitle || title).replace(/"/g, "&quot;");
  return `<!doctype html>
<html lang="ru" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}" />
  <meta property="og:title" content="${safeOg}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Lora:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Manrope:wght@400;500;600&display=swap" rel="stylesheet" />
  ${ANTI_FOUC_SCRIPT}
  <link rel="stylesheet" href="css/style.css" />
</head>`;
}

export function renderHeader({ activeNav = "", actionHref = "ch-01.html", actionLabel = "Читать" }) {
  const navLinks = NAV_ITEMS.map((item) => {
    const current = activeNav === item.key ? ' aria-current="page"' : "";
    return `<a class="nav-link" href="${item.href}"${current}>${item.label}</a>`;
  }).join("\n        ");

  const mobileLinks = [
    ...NAV_ITEMS,
    { href: "glossary.html", label: "Словарь эпохи" },
    { href: "bookmarks.html", label: "Закладки и заметки" },
  ]
    .map((item) => `<a href="${item.href}">${item.label}</a>`)
    .join("\n      ");

  return `<div class="reading-progress" aria-hidden="true"><div class="reading-progress-fill" id="reading-progress-fill"></div></div>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand-mark" href="index.html">Иммигранты</a>
    <nav class="site-nav" aria-label="Основная навигация">
        ${navLinks}
    </nav>
    <div class="header-action">
      <a class="btn btn-primary" href="${actionHref}">${actionLabel}</a>
    </div>
    <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Открыть меню" aria-expanded="false" aria-controls="mobile-drawer">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
        <line x1="3" y1="7" x2="21" y2="7"></line>
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="17" x2="21" y2="17"></line>
      </svg>
    </button>
  </div>
  <div class="mobile-drawer" id="mobile-drawer">
    <div class="mobile-drawer-links">
      ${mobileLinks}
    </div>
  </div>
</header>`;
}

export function renderReaderToolbar({ showChapterActions = true }) {
  return `<div class="reader-toolbar-wrap">
  <div class="container reader-toolbar" role="region" aria-label="Настройки чтения">
    <div class="toolbar-group">
      <span class="toolbar-label">Фон</span>
      <div class="segmented" role="group" aria-label="Тема оформления">
        <button type="button" class="seg-btn is-active" data-set-theme="light" aria-pressed="true">Бумага</button>
        <button type="button" class="seg-btn" data-set-theme="sepia" aria-pressed="false">Сепия</button>
        <button type="button" class="seg-btn" data-set-theme="dark" aria-pressed="false">Ночь</button>
      </div>
      <div class="segmented" role="group" aria-label="Размер шрифта">
        <button type="button" class="seg-btn" id="font-dec" aria-label="Уменьшить шрифт">A−</button>
        <span class="font-size-readout" id="font-size-readout">19 пт</span>
        <button type="button" class="seg-btn" id="font-inc" aria-label="Увеличить шрифт">A+</button>
      </div>
      <div class="segmented" role="group" aria-label="Гарнитура">
        <button type="button" class="seg-btn is-active" data-set-font="serif" aria-pressed="true">Антиква</button>
        <button type="button" class="seg-btn" data-set-font="sans" aria-pressed="false">Гротеск</button>
      </div>
      <div class="segmented" role="group" aria-label="Ширина строки">
        <button type="button" class="seg-btn is-active" data-set-measure="normal" aria-pressed="true">Узкая</button>
        <button type="button" class="seg-btn" data-set-measure="wide" aria-pressed="false">Широкая</button>
      </div>
    </div>
    ${
      showChapterActions
        ? `<div class="toolbar-group">
      <button type="button" class="icon-btn" id="bookmark-toggle" aria-pressed="false">В закладки</button>
      <button type="button" class="icon-btn" id="read-toggle" aria-pressed="false">Отметить прочитанным</button>
      <button type="button" class="icon-btn" id="print-page">Печать</button>
    </div>`
        : ""
    }
  </div>
</div>`;
}

export function renderFooter() {
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <p class="footer-brand">Иммигранты</p>
        <p class="footer-text">Литературное издание и архивный путеводитель по первому роману тетралогии Вильхельма Муберга «Utvandrarna» (1949). Материал подготовлен в формате пересказа, исторического комментария и разбора глав без воспроизведения охраняемого авторским правом текста оригинала.</p>
      </div>
      <div>
        <p class="footer-heading">Разделы</p>
        <ul class="footer-links">
          <li><a href="contents.html">Полное оглавление</a></li>
          <li><a href="characters.html">Действующие лица</a></li>
          <li><a href="voyage.html">Карта и хроника пути</a></li>
          <li><a href="bookmarks.html">Мои закладки и заметки</a></li>
        </ul>
      </div>
      <div>
        <p class="footer-heading">Справочник</p>
        <ul class="footer-links">
          <li><a href="themes.html">Темы и символы</a></li>
          <li><a href="author.html">Вильхельм Муберг</a></li>
          <li><a href="glossary.html">Словарь понятий и эпохи</a></li>
          <li><a href="ch-01.html">Начать чтение с первой главы</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p class="archive-credit" style="margin:0;">Издание из библиотеки <a href="https://untoldarchive.com/ru" target="_blank" rel="noopener noreferrer">Untold Archive</a> — каталог нерассказанных историй: тайны, расследования, космос, кино. Официальный архив: <a href="https://untoldarchive.com/ru" target="_blank" rel="noopener noreferrer">UntoldArchive.com/ru</a></p>
      <p style="margin:0;">© Архивный выпуск «Иммигранты»</p>
    </div>
  </div>
</footer>
<script src="js/catalog.js"></script>
<script src="js/reader.js"></script>
</body>
</html>`;
}
