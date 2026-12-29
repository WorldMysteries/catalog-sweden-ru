import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  IMAGES,
  renderHead,
  renderHeader,
  renderReaderToolbar,
  renderFooter,
} from "./layout.mjs";
import { CHAPTERS_PART_1_2 } from "./chapters_part12.mjs";
import { CHAPTERS_PART_3_4 } from "./chapters_part34.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const ALL_CHAPTERS = [...CHAPTERS_PART_1_2, ...CHAPTERS_PART_3_4];

function writePage(filename, html) {
  fs.writeFileSync(path.join(ROOT, filename), html, "utf8");
}

function renderChapterPage(ch, idx) {
  const prev = idx > 0 ? ALL_CHAPTERS[idx - 1] : null;
  const next = idx < ALL_CHAPTERS.length - 1 ? ALL_CHAPTERS[idx + 1] : null;

  const bodyParts = [];
  bodyParts.push(`<p class="lead-paragraph">${ch.lead}</p>`);

  ch.sections.forEach((sec) => {
    if (sec.quote) {
      bodyParts.push(`<blockquote class="pull-quote">
        <p>«${sec.quote}»</p>
        <cite>${sec.cite}</cite>
      </blockquote>`);
      return;
    }
    if (sec.heading) {
      bodyParts.push(`<h2>${sec.heading}</h2>`);
    }
    (sec.paragraphs || []).forEach((p) => {
      bodyParts.push(`<p>${p}</p>`);
    });
  });

  if (ch.vignette) {
    bodyParts.push(`<aside class="vignette">
      <p class="vignette-title">${ch.vignette.title}</p>
      ${ch.vignette.paragraphs.map((p) => `<p>${p}</p>`).join("\n      ")}
    </aside>`);
  }

  if (ch.footnotes && ch.footnotes.length) {
    bodyParts.push(`<section class="footnotes-section" aria-label="Примечания">
      <h3>Примечания</h3>
      <ol class="footnotes-list">
        ${ch.footnotes.map((fn, i) => `<li id="fn-${i + 1}">${fn}</li>`).join("\n        ")}
      </ol>
    </section>`);
  }

  const figureHtml = ch.image
    ? `<figure class="chapter-figure">
      <div class="media-frame${ch.cropBorder ? " crop-border" : ""}">
        <img src="${ch.image}" alt="${ch.imageAlt}" referrerpolicy="no-referrer" />
      </div>
      <figcaption class="figure-caption">${ch.imageCaption}</figcaption>
    </figure>`
    : "";

  const marginNotesHtml = (ch.notes || [])
    .map((n) => `<p class="rail-note"><strong>${n.title}.</strong> ${n.text}</p>`)
    .join("\n        ");

  const tocLinksHtml = ALL_CHAPTERS.map((item) => {
    const cur = item.id === ch.id ? ' aria-current="page"' : "";
    return `<li><a href="${item.id}.html"${cur}><span class="tabular">${item.num}.</span> ${item.title}</a></li>`;
  }).join("\n          ");

  const prevHtml = prev
    ? `<a class="pager-link pager-link--prev" href="${prev.id}.html">
        <span class="pager-dir">← Предыдущая глава</span>
        <span class="pager-title">${prev.num}. ${prev.title}</span>
      </a>`
    : `<a class="pager-link pager-link--prev" href="contents.html">
        <span class="pager-dir">← К списку глав</span>
        <span class="pager-title">Полное оглавление</span>
      </a>`;

  const nextHtml = next
    ? `<a class="pager-link pager-link--next" href="${next.id}.html">
        <span class="pager-dir">Следующая глава →</span>
        <span class="pager-title">${next.num}. ${next.title}</span>
      </a>`
    : `<a class="pager-link pager-link--next" href="author.html">
        <span class="pager-dir">Далее →</span>
        <span class="pager-title">Вильхельм Муберг и тетралогия</span>
      </a>`;

  const html = `${renderHead({
    title: `Глава ${ch.num}. ${ch.title} — Вильхельм Муберг «Иммигранты»`,
    description: ch.deck,
  })}
<body data-chapter-id="${ch.id}">
${renderHeader({ activeNav: "contents", actionHref: "bookmarks.html", actionLabel: "Закладки" })}
${renderReaderToolbar({ showChapterActions: true })}
<main class="chapter-shell">
  <div class="container">
    <nav class="breadcrumbs" aria-label="Путь по изданию">
      <a href="index.html">Главная</a>
      <span class="sep" aria-hidden="true">/</span>
      <a href="contents.html">Оглавление</a>
      <span class="sep" aria-hidden="true">/</span>
      <span>Глава ${ch.num}</span>
    </nav>

    <header class="chapter-header">
      <div class="kicker">
        <span>${ch.partLabel}</span>
        <span class="sep" aria-hidden="true">·</span>
        <span>${ch.year}</span>
        <span class="sep" aria-hidden="true">·</span>
        <span class="tabular">${ch.minutes} мин чтения</span>
      </div>
      <h1 class="chapter-title">${ch.title}</h1>
      <p class="chapter-deck">${ch.deck}</p>
    </header>

    ${figureHtml}

    <div class="reading-layout">
      <article class="prose">
        ${bodyParts.join("\n        ")}

        <section class="chapter-note-box" aria-label="Личная заметка к главе">
          <label for="chapter-note-input">Личная заметка к главе ${ch.num}</label>
          <textarea id="chapter-note-input" placeholder="Запишите мысль, наблюдение или вопрос к этой главе — заметка сохранится в вашем браузере."></textarea>
          <div class="chapter-note-actions">
            <span class="note-status" id="chapter-note-status">Сохраняется локально</span>
            <button type="button" class="btn btn-secondary" id="chapter-note-save">Сохранить заметку</button>
          </div>
        </section>
      </article>

      <aside class="margin-rail" aria-label="Заметки на полях и главы">
        <div class="rail-block">
          <p class="rail-title">Заметки на полях</p>
          ${marginNotesHtml}
        </div>
        <div class="rail-block">
          <p class="rail-title">Все главы</p>
          <ul class="rail-list">
            ${tocLinksHtml}
          </ul>
        </div>
        <div class="rail-block">
          <p class="rail-title">Навигация с клавиатуры</p>
          <p class="rail-note">Используйте клавиши стрелок влево и вправо для быстрого перехода между главами.</p>
        </div>
      </aside>
    </div>

    <nav class="chapter-pager" aria-label="Переход между главами">
      ${prevHtml}
      ${nextHtml}
    </nav>
  </div>
</main>
${renderFooter()}`;

  writePage(`${ch.id}.html`, html);
}

function renderIndexPage() {
  const parts = [
    {
      title: "Часть I. Крестьянская община",
      meta: "Главы 01–04 · Смоланд, 1844–1849",
      desc: "Каменистая земля прихода Людер, неурожаи и пожар в Корпамуле, первые вести об Америке и борьба за свободу совести.",
      image: IMAGES.farm,
      alt: "Старая деревянная шведская усадьба в Смоланде",
      chapters: ALL_CHAPTERS.slice(0, 4),
    },
    {
      title: "Часть II. Сборы и прощание",
      meta: "Главы 05–07 · Весна 1850",
      desc: "Продажа семейного двора, укладка сундука «Америка-киста», дорога на возах в Карлсхамн и спуск в трюм брига «Шарлотта».",
      image: IMAGES.chest,
      alt: "Переселенческий деревянный сундук с компасом и книгой",
      chapters: ALL_CHAPTERS.slice(4, 7),
    },
    {
      title: "Часть III. Атлантический переход",
      meta: "Главы 08–10 · Апрель — июнь 1850",
      desc: "Семьдесят суток в океане: штормы, морская болезнь, вспышка цинги, утраты и долгожданный вход в гавань Нью-Йорка.",
      image: IMAGES.deck,
      alt: "Палуба парусного брига в штормовой Атлантике",
      cropBorder: true,
      chapters: ALL_CHAPTERS.slice(7, 10),
    },
    {
      title: "Часть IV. Новый берег",
      meta: "Главы 11–12 · Лето 1850",
      desc: "Шумные набережные Нью-Йорка, путь через Великие озёра и Миссисипи и первая зарубка на стволе дуба у озера Чисаго.",
      image: IMAGES.lake,
      alt: "Северное озеро в Миннесоте на закате",
      chapters: ALL_CHAPTERS.slice(10, 12),
    },
  ];

  const partsHtml = parts
    .map((p) => {
      const listHtml = p.chapters
        .map(
          (ch) => `<li>
            <a class="part-chapter-link" href="${ch.id}.html">
              <span><span class="part-chapter-num">${ch.num}.</span>${ch.title}</span>
              <span class="part-chapter-time">${ch.minutes} мин</span>
            </a>
          </li>`
        )
        .join("\n          ");

      return `<article class="part-card">
        <div class="media-frame part-media${p.cropBorder ? " crop-border" : ""}">
          <img src="${p.image}" alt="${p.alt}" referrerpolicy="no-referrer" />
        </div>
        <div class="part-heading">
          <div class="kicker"><span>${p.meta}</span></div>
          <h3 class="part-title"><a href="${p.chapters[0].id}.html">${p.title}</a></h3>
          <p class="part-desc">${p.desc}</p>
        </div>
        <ul class="part-chapter-list">
          ${listHtml}
        </ul>
      </article>`;
    })
    .join("\n      ");

  const html = `${renderHead({
    title: "Вильхельм Муберг — «Иммигранты» · Литературное издание",
    description: "Архивное многостраничное издание и путеводитель по роману Вильхельма Муберга «Иммигранты» (1949): двенадцать глав с комментариями, карта пути 1850 года, герои и словарь эпохи.",
  })}
<body>
${renderHeader({ actionHref: "ch-01.html", actionLabel: "Читать" })}
<main>
  <section class="hero">
    <div class="container">
      <div class="hero-grid">
        <div class="hero-text">
          <div class="kicker">
            <span>Вильхельм Муберг</span>
            <span class="sep" aria-hidden="true">·</span>
            <span>Швеция, 1949</span>
          </div>
          <h1 class="display-title">Иммигранты</h1>
          <p class="hero-subtitle">Хроника одного плавания, изменившего две страны</p>
          <p class="serif-lead">Двенадцать глав пересказа, исторических комментариев и литературного разбора первого романа тетралогии «Utvandrarna» — от каменистых полей Смоланда до тихого берега озера Чисаго в Миннесоте.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="ch-01.html">Начать чтение</a>
            <a class="btn btn-secondary" href="contents.html">Открыть оглавление</a>
          </div>
        </div>
        <figure class="hero-figure">
          <div class="media-frame hero-media">
            <img src="${IMAGES.hero}" alt="Деревянный парусный бриг в туманной шведской гавани Карлсхамн на рассвете" referrerpolicy="no-referrer" />
          </div>
          <figcaption class="figure-caption">Гавань Карлсхамна перед выходом брига «Шарлотта» в Северную Атлантику, апрель 1850 года.</figcaption>
        </figure>
      </div>

      <div class="edition-strip">
        <div>
          <div class="edition-stat-label">Год первого выхода</div>
          <div class="edition-stat-value">1949</div>
        </div>
        <div>
          <div class="edition-stat-label">Дней в океане</div>
          <div class="edition-stat-value">70</div>
        </div>
        <div>
          <div class="edition-stat-label">Глав в издании</div>
          <div class="edition-stat-value">12 глав · 4 части</div>
        </div>
        <div>
          <div class="edition-stat-label">Ориентир чтения</div>
          <div class="edition-stat-value">≈ 90 минут</div>
        </div>
      </div>
    </div>
  </section>

  <section class="continue-band" id="continue-band" hidden aria-label="Продолжить чтение">
    <div class="container continue-inner">
      <div class="continue-meta">
        Вы остановились на: <strong id="continue-title">—</strong>
        <span class="sep" aria-hidden="true">·</span>
        <span id="continue-count">Прочитано: 0 из 12</span>
      </div>
      <a class="btn btn-primary" id="continue-link" href="ch-01.html">Продолжить чтение</a>
    </div>
  </section>

  <section class="band">
    <div class="container">
      <div class="section-header">
        <div>
          <div class="kicker"><span>Структура романа</span></div>
          <h2 class="section-title">Четыре части пути</h2>
        </div>
        <a class="section-link" href="contents.html">Все 12 глав и поиск →</a>
      </div>
      <div class="parts-grid">
        ${partsHtml}
      </div>
    </div>
  </section>

  <section class="band band-tinted">
    <div class="container">
      <div class="editorial-split">
        <div>
          <div class="kicker">
            <span>Об авторе и замысле</span>
            <span class="sep" aria-hidden="true">·</span>
            <span>1898–1973</span>
          </div>
          <h2 class="section-title" style="margin:12px 0 20px;">Почему эта книга стала голосом целого поколения</h2>
          <p class="serif-lead" style="margin-bottom:18px;">Вильхельм Муберг вырос в той же провинции Смоланд, откуда вышли его герои. Чтобы написать «Иммигрантов», он изучил сотни церковных книг, судебных протоколов, судовых журналов и подлинных писем шведских переселенцев XIX века, а затем сам прошёл их путём по Америке.</p>
          <p class="serif-lead" style="margin-bottom:28px;">Его герои не похожи на плакатных первопроходцев: они сомневаются, тоскуют по дому, ошибаются и ссорятся в тесном трюме. Именно эта честность превратила историю одной крестьянской семьи в великую европейскую эпопею о свободе и цене нового дома.</p>
          <a class="btn btn-secondary" href="author.html">Биография и состав тетралогии</a>
        </div>
        <figure class="hero-figure">
          <div class="media-frame editorial-media">
            <img src="${IMAGES.study}" alt="Письменный стол исследователя с приходскими книгами, картой и чернильницей у окна" referrerpolicy="no-referrer" />
          </div>
          <figcaption class="figure-caption">Кабинет исследователя: переплеты приходских записей и старинная морская карта северных проливов.</figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section class="band">
    <div class="container">
      <div class="section-header">
        <div>
          <div class="kicker"><span>Справочные разделы</span></div>
          <h2 class="section-title">Дополнения к чтению</h2>
        </div>
      </div>
      <div class="companion-grid">
        <a class="companion-item" href="characters.html">
          <span class="kicker"><span>Энциклопедия</span></span>
          <h3>Действующие лица</h3>
          <p>Портреты Карла Оскара, Кристины, Роберта, Данеля, Ульрики и остальных путников «Шарлотты».</p>
        </a>
        <a class="companion-item" href="voyage.html">
          <span class="kicker"><span>Интерактивная карта</span></span>
          <h3>Маршрут 1850 года</h3>
          <p>Путь от Людера и Карлсхамна через Атлантику и Нью-Йорк до озера Чисаго с датами и расстояниями.</p>
        </a>
        <a class="companion-item" href="themes.html">
          <span class="kicker"><span>Разбор</span></span>
          <h3>Темы и символы</h3>
          <p>Земля, свобода совести, сундук, океан и имя — главные мотивы романа и их связь с историей.</p>
        </a>
        <a class="companion-item" href="glossary.html">
          <span class="kicker"><span>Лексикон</span></span>
          <h3>Словарь эпохи</h3>
          <p>Объяснение шведских понятий, крестьянского быта, законов и морских терминов XIX века.</p>
        </a>
      </div>
    </div>
  </section>
</main>
${renderFooter()}`;

  writePage("index.html", html);
}

function renderContentsPage() {
  const html = `${renderHead({
    title: "Оглавление — Вильхельм Муберг «Иммигранты»",
    description: "Полное оглавление, фильтр по частям, поиск по главам и личный прогресс чтения издания «Иммигранты».",
  })}
<body>
${renderHeader({ activeNav: "contents", actionHref: "bookmarks.html", actionLabel: "Закладки" })}
${renderReaderToolbar({ showChapterActions: false })}
<main class="chapter-shell">
  <div class="container">
    <header class="page-hero">
      <div class="kicker"><span>Навигатор по изданию</span><span class="sep" aria-hidden="true">·</span><span>12 глав</span></div>
      <h1 class="page-title" style="margin:10px 0 12px;">Полное оглавление</h1>
      <p class="serif-lead" style="max-width:65ch;">Выберите часть романа, найдите интересующую тему по ключевому слову или отслеживайте уже прочитанные главы.</p>
    </header>

    <div class="progress-summary" style="margin-top:28px;">
      <span id="progress-summary-text" class="tabular" style="font-size:14px;font-weight:500;">Прочитано глав: 0 из 12 (0%)</span>
      <div class="progress-bar-track" aria-hidden="true">
        <div class="progress-bar-inner" id="progress-bar-inner"></div>
      </div>
      <a class="section-link" href="bookmarks.html">Мои закладки и заметки →</a>
    </div>

    <div class="filter-bar">
      <div class="segmented" role="group" aria-label="Фильтр по частям">
        <button type="button" class="seg-btn is-active" data-part-filter="all">Все части</button>
        <button type="button" class="seg-btn" data-part-filter="part-1">Часть I</button>
        <button type="button" class="seg-btn" data-part-filter="part-2">Часть II</button>
        <button type="button" class="seg-btn" data-part-filter="part-3">Часть III</button>
        <button type="button" class="seg-btn" data-part-filter="part-4">Часть IV</button>
      </div>
      <input type="search" class="search-input" id="toc-search" placeholder="Поиск по названию, герою или месту..." aria-label="Поиск по главам" />
    </div>

    <div id="toc-container"></div>
  </div>
</main>
${renderFooter()}`;

  writePage("contents.html", html);
}

function renderCharactersPage() {
  const chars = [
    {
      group: "family",
      role: "Семья Нильссонов",
      name: "Карл Оскар Нильссон",
      meta: "26 лет · хозяин Корпамулы",
      desc: "Упрямый, трезвый и трудолюбивый крестьянин. Он первым решается продать отцовскую землю и взять на себя ответственность за судьбу семьи в неизвестной стране. Не склонен к красивым словам, но в критические часы становится опорой для всего отряда переселенцев.",
      link: "ch-02.html",
      linkLabel: "Глава 2. Карл Оскар и Кристина",
    },
    {
      group: "family",
      role: "Семья Нильссонов",
      name: "Кристина Юхансдоттер",
      meta: "25 лет · жена Карла Оскара",
      desc: "Мягкая, наблюдательная и глубоко верующая женщина, для которой дом в Людере связан с могилами предков и привычным миром. Соглашается на отъезд из любви к мужу и заботы о детях, но на протяжении всего пути ведёт тихую внутреннюю борьбу с тоской.",
      link: "ch-06.html",
      linkLabel: "Глава 6. Дорога в Карлсхамн",
    },
    {
      group: "family",
      role: "Семья Нильссонов",
      name: "Роберт Нильссон",
      meta: "18 лет · младший брат",
      desc: "Мечтатель и бунтарь, страдающий от грубости наёмного хозяина. Именно он приносит в Корпамулу первые газетные вырезки об Америке, учит английские слова на палубе и верит, что за океаном каждого ждёт свободная и яркая судьба.",
      link: "ch-03.html",
      linkLabel: "Глава 3. Голос из-за океана",
    },
    {
      group: "parish",
      role: "Путники из Людера",
      name: "Арвид Петтерссон",
      meta: "20 лет · друг Роберта",
      desc: "Добродушный и физически крепкий батрак, преданный Роберту всем сердцем. Не обладает живым умом друга, но искренне разделяет его мечту о стране, где работника не презирают и платят за честный труд.",
      link: "ch-03.html",
      linkLabel: "Глава 3. Голос из-за океана",
    },
    {
      group: "parish",
      role: "Путники из Людера",
      name: "Данель Андреассон",
      meta: "Дядя Кристины · глава общины «читателей»",
      desc: "Кроткий, непоколебимый в вере крестьянин, открывший свой дом для запрещённых властями молитвенных собраний. После судебных преследований продаёт хозяйство и ведёт единомышленников за океан ради свободы совести.",
      link: "ch-04.html",
      linkLabel: "Глава 4. Узники совести",
    },
    {
      group: "parish",
      role: "Путники из Людера",
      name: "Ульрика из Вестергёта",
      meta: "Бывшая приходская изгнанница",
      desc: "Один из самых сильных женских характеров романа. Отвергнутая добропорядочным обществом на родине, она оказывается самой смелой, прямой и заботливой женщиной в трюме «Шарлотты», спасая больных во время вспышки цинги.",
      link: "ch-09.html",
      linkLabel: "Глава 9. Цинга, молитвы и испытания",
    },
    {
      group: "parish",
      role: "Путники из Людера",
      name: "Инга-Лена Андреассон",
      meta: "Жена Данеля",
      desc: "Тихая и преданная спутница Данеля, следующая за мужем через все невзгоды. Её гибель посреди Атлантики становится самым болезненным испытанием для всего отряда земляков.",
      link: "ch-09.html",
      linkLabel: "Глава 9. Цинга, молитвы и испытания",
    },
    {
      group: "ship",
      role: "Приход и корабль",
      name: "Пастор Брузандер",
      meta: "Настоятель прихода Людер",
      desc: "Воплощение старого порядка и государственной опеки. Искренне убеждён, что частные молитвы разрушают основы общества, и без колебаний использует закон для подавления инакомыслия в приходе.",
      link: "ch-04.html",
      linkLabel: "Глава 4. Узники совести",
    },
    {
      group: "ship",
      role: "Приход и корабль",
      name: "Капитан Лоренц",
      meta: "Капитан брига «Шарлотта»",
      desc: "Суровый, закалённый моряк, привыкший отвечать за судно и груз. Относится к пассажирам жёстко и с дистанцией, но проявляет профессиональную выдержку во время затяжных штормов в Северной Атлантике.",
      link: "ch-07.html",
      linkLabel: "Глава 7. Бриг «Шарлотта»",
    },
    {
      group: "family",
      role: "Семья Нильссонов",
      name: "Нильс и Мэрта",
      meta: "Родители Карла Оскара и Роберта",
      desc: "Пожилое поколение, остающееся в Смоланде. В их образе сосредоточена вся тихая боль расставания: они понимают право сыновей искать лучшей доли, но знают, что прощаются с ними навсегда.",
      link: "ch-06.html",
      linkLabel: "Глава 6. Дорога в Карлсхамн",
    },
  ];

  const cardsHtml = chars
    .map(
      (c) => `<article class="character-entry" data-char-group="${c.group}">
      <div class="kicker"><span>${c.role}</span><span class="sep" aria-hidden="true">·</span><span>${c.meta}</span></div>
      <h2 class="character-name">${c.name}</h2>
      <p class="character-desc">${c.desc}</p>
      <div class="character-links"><a href="${c.link}">${c.linkLabel} →</a></div>
    </article>`
    )
    .join("\n      ");

  const html = `${renderHead({
    title: "Действующие лица — Вильхельм Муберг «Иммигранты»",
    description: "Галерея героев романа «Иммигранты»: семья Нильссонов, община Людера и экипаж брига «Шарлотта».",
  })}
<body>
${renderHeader({ activeNav: "characters", actionHref: "ch-01.html", actionLabel: "Читать" })}
${renderReaderToolbar({ showChapterActions: false })}
<main class="chapter-shell">
  <div class="container">
    <header class="page-hero">
      <div class="kicker"><span>Энциклопедия романа</span><span class="sep" aria-hidden="true">·</span><span>10 портретов</span></div>
      <h1 class="page-title" style="margin:10px 0 12px;">Действующие лица</h1>
      <p class="serif-lead" style="max-width:65ch;">В романе нет случайных статистов: каждый из шестнадцати путников приносит на борт «Шарлотты» свою обиду, веру и надежду.</p>
    </header>

    <div class="filter-bar">
      <div class="segmented" role="group" aria-label="Фильтр персонажей">
        <button type="button" class="seg-btn is-active" data-char-filter="all">Все герои</button>
        <button type="button" class="seg-btn" data-char-filter="family">Семья Нильссонов</button>
        <button type="button" class="seg-btn" data-char-filter="parish">Путники из Людера</button>
        <button type="button" class="seg-btn" data-char-filter="ship">Власти и корабль</button>
      </div>
    </div>

    <div class="characters-grid">
      ${cardsHtml}
    </div>
  </div>
</main>
${renderFooter()}`;

  writePage("characters.html", html);
}

function renderVoyagePage() {
  const stops = [
    { id: "ljuder", label: "Людер", x: 560, y: 120, dx: 10, dy: 4 },
    { id: "karlshamn", label: "Карлсхамн", x: 545, y: 162, dx: 10, dy: 6 },
    { id: "north-sea", label: "Ла-Манш", x: 472, y: 196, dx: -16, dy: 20 },
    { id: "atlantic", label: "Атлантика", x: 332, y: 222, dx: -28, dy: 22 },
    { id: "new-york", label: "Нью-Йорк", x: 205, y: 245, dx: -26, dy: 22 },
    { id: "buffalo", label: "Баффало", x: 158, y: 192, dx: -18, dy: -12 },
    { id: "chisago", label: "оз. Чисаго", x: 92, y: 152, dx: -30, dy: -12 },
  ];

  const stopsSvg = stops
    .map(
      (s) => `<g class="map-stop" data-stop-id="${s.id}" tabindex="0" role="button" aria-label="Точка маршрута: ${s.label}">
      <circle cx="${s.x}" cy="${s.y}" r="14" fill="transparent" />
      <circle class="stop-dot" cx="${s.x}" cy="${s.y}" r="5.5" />
      <text x="${s.x + s.dx}" y="${s.y + s.dy}">${s.label}</text>
    </g>`
    )
    .join("\n          ");

  const timeline = [
    { date: "Апрель 1850", title: "Отъезд из прихода Людер", desc: "Обоз с сундуками и провизией преодолевает около 95 км до южного порта Карлсхамн.", link: "ch-06.html" },
    { date: "14 апреля 1850", title: "Выход брига «Шарлотта»", desc: "После досмотра и прощания с родным берегом парусник берёт курс на Балтику и Каттегат.", link: "ch-07.html" },
    { date: "Конец апреля — май", title: "Северное море и Атлантика", desc: "Первые штормы, морская болезнь, суровая норма воды и теснота общего трюма.", link: "ch-08.html" },
    { date: "Май — июнь 1850", title: "Испытания посреди океана", desc: "Вспышка цинги, гибель Инги-Лены, похороны в море и стойкость Ульрики.", link: "ch-09.html" },
    { date: "23 июня 1850", title: "Прибытие в Нью-Йорк", desc: "После 70 суток плавания корабль бросает якорь в гавани Нового Света.", link: "ch-10.html" },
    { date: "Июль 1850", title: "Путь на запад", desc: "Гудзон, канал Эри, пароходы по Великим озёрам и подъём по Миссисипи.", link: "ch-12.html" },
    { date: "Конец июля 1850", title: "Берег озера Чисаго", desc: "Выбор земли близ Тейлорс-Фоллс и символическая зарубка на стволе дуба.", link: "ch-12.html" },
  ];

  const timelineHtml = timeline
    .map(
      (t) => `<div class="timeline-row">
      <div class="timeline-date">${t.date}</div>
      <div class="timeline-body">
        <h3>${t.title}</h3>
        <p>${t.desc}</p>
      </div>
      <a class="section-link" href="${t.link}">К главе →</a>
    </div>`
    )
    .join("\n      ");

  const html = `${renderHead({
    title: "Карта и хроника пути 1850 года — «Иммигранты»",
    description: "Интерактивная схема трансатлантического маршрута от прихода Людер в Швеции до озера Чисаго в Миннесоте.",
  })}
<body>
${renderHeader({ activeNav: "voyage", actionHref: "ch-07.html", actionLabel: "На борт" })}
${renderReaderToolbar({ showChapterActions: false })}
<main class="chapter-shell">
  <div class="container">
    <header class="page-hero">
      <div class="kicker"><span>Хроника переселения</span><span class="sep" aria-hidden="true">·</span><span>≈ 8 800 км</span></div>
      <h1 class="page-title" style="margin:10px 0 12px;">Маршрут 1850 года</h1>
      <p class="serif-lead" style="max-width:65ch;">Нажимайте на отмеченные точки карты, чтобы узнать даты, расстояния и описание каждого этапа дороги из Смоланда в Миннесоту.</p>
    </header>

    <section class="voyage-layout" style="margin-top:32px;">
      <div class="map-frame">
        <svg class="map-svg" viewBox="0 0 650 320" role="img" aria-label="Схема пути из Швеции в Миннесоту через Атлантический океан">
          <rect x="0" y="0" width="650" height="320" rx="2" fill="var(--map-water)" />
          <!-- Simplified atmospheric continents (North America & Europe) -->
          <path d="M 18 70 L 145 68 L 195 110 L 210 155 L 222 185 L 218 228 L 204 252 L 192 292 L 140 298 L 65 296 L 18 265 Z" fill="var(--map-land)" stroke="var(--map-land-stroke)" stroke-width="1.2" />
          <path d="M 468 188 L 486 164 L 512 130 L 538 82 L 580 55 L 628 65 L 638 195 L 615 248 L 542 256 L 492 240 L 474 218 Z" fill="var(--map-land)" stroke="var(--map-land-stroke)" stroke-width="1.2" />
          <!-- Graticule lines -->
          <line x1="0" y1="160" x2="650" y2="160" stroke="var(--border)" stroke-width="0.6" stroke-dasharray="3 4" />
          <line x1="0" y1="240" x2="650" y2="240" stroke="var(--border)" stroke-width="0.6" stroke-dasharray="3 4" />
          <line x1="330" y1="0" x2="330" y2="320" stroke="var(--border)" stroke-width="0.6" stroke-dasharray="3 4" />
          <!-- Route path -->
          <path class="map-route-line" d="M 560 120 L 545 162 Q 510 185 472 196 Q 402 215 332 222 Q 268 232 205 245 Q 178 222 158 192 Q 124 170 92 152" />
          ${stopsSvg}
          <text x="275" y="295" fill="var(--ink-muted)" font-size="11" font-family="var(--ui-font)">Северная Атлантика</text>
          <text x="48" y="96" fill="var(--ink-muted)" font-size="11" font-family="var(--ui-font)">Северная Америка</text>
          <text x="546" y="42" fill="var(--ink-muted)" font-size="11" font-family="var(--ui-font)">Швеция</text>
        </svg>
      </div>

      <div class="map-detail" id="map-detail" aria-live="polite">
        <div class="kicker"><span>Апрель 1850</span></div>
        <h2>Выберите точку маршрута</h2>
        <p>Нажмите на любой узел схемы слева, чтобы прочитать краткую справку об этом отрезке путешествия.</p>
      </div>
    </section>

    <section class="timeline-list" aria-label="Хронология перехода">
      ${timelineHtml}
    </section>
  </div>
</main>
${renderFooter()}`;

  writePage("voyage.html", html);
}

function renderThemesPage() {
  const html = `${renderHead({
    title: "Темы и символы — Вильхельм Муберг «Иммигранты»",
    description: "Литературный разбор ключевых тем и образов романа: земля, свобода совести, сундук переселенца, океан и цена нового дома.",
  })}
<body>
${renderHeader({ activeNav: "themes", actionHref: "ch-01.html", actionLabel: "Читать" })}
${renderReaderToolbar({ showChapterActions: false })}
<main class="chapter-shell">
  <div class="container">
    <header class="page-hero">
      <div class="kicker"><span>Литературный разбор</span><span class="sep" aria-hidden="true">·</span><span>Поэтика романа</span></div>
      <h1 class="page-title" style="margin:10px 0 12px;">Темы, символы и язык</h1>
      <p class="serif-lead" style="max-width:65ch;">Почему скромная хроника шестнадцати крестьян читается как универсальная книга о достоинстве, разлуке и смелости начать жизнь заново.</p>
    </header>

    <div class="reading-layout" style="margin-top:36px;">
      <article class="prose">
        <p class="lead-paragraph">Сила «Иммигрантов» кроется в отсутствии романтического пафоса. Муберг не возвеличивает своих героев и не рисует Америку земным раем. Напротив, он сталкивает две тяжёлые реальности — бедную, тесную, сословную родину и огромную, равнодушную, но открытую новую землю — и заставляет читателя увидеть цену каждого шага между ними.</p>

        <h2>1. Земля как судьба</h2>
        <p>В первой части романа главным антагонистом выступает сам ландшафт Смоланда: каменистая почва, выталкивающая валуны каждую весну. В финале первого тома пейзаж меняется зеркально — у озера Чисаго земля оказывается мягкой, чёрной и глубокой. Таким образом, весь сюжет замкнут между двумя прикосновениями к почве: борьбой за скудный клок и выбором свободного поля.</p>

        <h2>2. Сундук «Америка-киста»</h2>
        <p>Железно окованный деревянный сундук — главный бытовой символ книги. В него умещается всё, что человек может взять из прошлого: одежда, инструмент, семена, Библия и память. По дороге сундук служит и скамьёй, и столом, и стеной, отделяющей одну семью от другой в темноте трюма.</p>

        <blockquote class="pull-quote">
          <p>«Переселение — это не перемена адреса. Это попытка перенести целый мир в одном деревянном ящике и посадить его в чужую землю.»</p>
          <cite>Из разбора образного строя «Иммигрантов»</cite>
        </blockquote>

        <h2>3. Вера против предписаний</h2>
        <p>Через линию Данеля Андреассона и пастора Брузандера роман ставит вопрос о свободе совести. Муберг показывает, что подлинная нравственность рождается не из слепого подчинения указу, а из милосердия — именно поэтому отвергнутая приходом Ульрика оказывается духовно выше своих судей.</p>

        <h2>4. Океан как чистилище</h2>
        <p>Десятинедельный переход на бриге «Шарлотта» выполняет роль границы между старой и новой жизнью. Посреди Атлантики обнуляются прежние статусы: здесь бессилен закон прихода, но властвуют выдержка, сострадание и воля выжить. Выходя в Нью-Йорке, герои уже не те люди, что прощались с родителями в апреле.</p>

        <h2>5. Разлом между поколениями и полами</h2>
        <p>Контраст между решительностью Карла Оскара и тихой тоской Кристины проходит через всю тетралогию. Муберг не осуждает ни одного из них: для мужчины родина — там, где растут дети и шумит собственный хлеб; для женщины память о матери и родном кладбище остаётся раной до конца дней.</p>
      </article>

      <aside class="margin-rail">
        <div class="rail-block">
          <p class="rail-title">Ключевые мотивы</p>
          <p class="rail-note"><strong>Камень и суглинок.</strong> Контраст скудной родины и щедрого фронтира.</p>
          <p class="rail-note"><strong>Семена ржи.</strong> Надежда, что корни приживутся на другом континенте.</p>
          <p class="rail-note"><strong>Зарубка на дубе.</strong> Начало новой семейной истории в финале книги.</p>
        </div>
        <div class="rail-block">
          <p class="rail-title">Перейти к главам</p>
          <ul class="rail-list">
            <li><a href="ch-01.html">01. Земля камней и ржи</a></li>
            <li><a href="ch-04.html">04. Узники совести</a></li>
            <li><a href="ch-05.html">05. Продажа очага</a></li>
            <li><a href="ch-09.html">09. Цинга, молитвы и испытания</a></li>
            <li><a href="ch-12.html">12. Озеро Чисаго</a></li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</main>
${renderFooter()}`;

  writePage("themes.html", html);
}

function renderAuthorPage() {
  const html = `${renderHead({
    title: "Вильхельм Муберг и тетралогия — «Иммигранты»",
    description: "Биография Вильхельма Муберга, его работа с историческими архивами и обзор всех четырёх романов знаменитой тетралогии.",
  })}
<body>
${renderHeader({ activeNav: "author", actionHref: "ch-01.html", actionLabel: "Читать" })}
${renderReaderToolbar({ showChapterActions: false })}
<main class="chapter-shell">
  <div class="container">
    <header class="page-hero">
      <div class="kicker"><span>Об авторе</span><span class="sep" aria-hidden="true">·</span><span>1898–1973</span></div>
      <h1 class="page-title" style="margin:10px 0 12px;">Вильхельм Муберг</h1>
      <p class="serif-lead" style="max-width:65ch;">Сын солдата и крестьянки из Смоланда, превративший историю шведской эмиграции в главный национальный эпос XX века.</p>
    </header>

    <div class="editorial-split" style="margin-top:40px;">
      <article class="prose">
        <p class="lead-paragraph">Карл Артур Вильхельм Муберг родился 20 августа 1898 года в приходе Альгуцбода — совсем рядом с местами, которые позднее обессмертит в образе Людера. В его собственной семье почти все родственники со стороны отца и матери уехали в Америку; в детстве он сам едва не оказался среди тех, кто поднялся на борт переселенческого судна.</p>

        <h2>Десять лет в архивах</h2>
        <p>Замысел тетралогии об эмигрантах созревал у Муберга долгие годы. В конце 1940-х он начал кропотливую исследовательскую работу: изучал приходские книги регистрации выбывших, списки пассажиров в портах, газетные объявления 1850-х годов, старинные руководства для переселенцев и сотни личных писем, сохранившихся в шведских и американских библиотеках.</p>
        <p>В 1948 году писатель переехал с семьёй в Соединённые Штаты и объехал места первых шведских поселений в Миннесоте, беседуя с потомками пионеров. Именно сочетание строгой документальной опоры и живого человеческого сочувствия сделало «Иммигрантов» книгой необычайной силы.</p>

        <h2>Состав тетралогии</h2>
        <p>Вся сага о Карле Оскаре, Кристине и их спутниках охватывает четыре романа, выходивших с 1949 по 1959 год:</p>

        <table class="archival-table">
          <thead>
            <tr>
              <th>№</th>
              <th>Оригинал</th>
              <th>Русское название</th>
              <th>Год</th>
              <th>Период</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="num">I</td>
              <td><em>Utvandrarna</em></td>
              <td>Иммигранты (Эмигранты)</td>
              <td class="num">1949</td>
              <td class="num">1844–1850</td>
            </tr>
            <tr>
              <td class="num">II</td>
              <td><em>Invandrarna</em></td>
              <td>Поселенцы (В новом свете)</td>
              <td class="num">1952</td>
              <td class="num">1850–1854</td>
            </tr>
            <tr>
              <td class="num">III</td>
              <td><em>Nybyggarna</em></td>
              <td>Новосёлы</td>
              <td class="num">1956</td>
              <td class="num">1854–1865</td>
            </tr>
            <tr>
              <td class="num">IV</td>
              <td><em>Sista brevet till Sverige</em></td>
              <td>Последнее письмо в Швецию</td>
              <td class="num">1959</td>
              <td class="num">1865–1890</td>
            </tr>
          </tbody>
        </table>

        <h2>Экранная жизнь и наследие</h2>
        <p>В 1971 году режиссёр Ян Труэль поставил знаменитую экранизацию «Эмигрантов» с Максом фон Сюдовым и Лив Ульман в главных ролях. Фильм был номинирован на премию «Оскар» и принёс истории Муберга всемирную известность, а позже сага вдохновила авторов мюзикла «Кристина из Дувемолы».</p>
        <p>В самой Швеции «Иммигранты» регулярно входят в списки величайших книг национальной литературы — как честное напоминание о времени, когда страна была бедной и отпускала своих детей искать хлеб и свободу за океаном.</p>
      </article>

      <figure class="hero-figure">
        <div class="media-frame editorial-media">
          <img src="${IMAGES.study}" alt="Архивные книги и морская карта на столе писателя" referrerpolicy="no-referrer" />
        </div>
        <figcaption class="figure-caption">Архивные журналы, записи переписи и карты проливов — основа документальной точности тетралогии.</figcaption>
      </figure>
    </div>
  </div>
</main>
${renderFooter()}`;

  writePage("author.html", html);
}

function renderGlossaryPage() {
  const terms = [
    { term: "Utvandrarna", origin: "швед. «уходящие из страны»", def: "Оригинальное название первого романа тетралогии (1949), закрепившееся в русском переводе как «Иммигранты» или «Эмигранты»." },
    { term: "Америка-киста", origin: "швед. Amerika-kista", def: "Прочный деревянный сундук с железными полосами и замком, в котором семья перевозила всё необходимое имущество, одежду, семена и семейные книги." },
    { term: "Американская лихорадка", origin: "швед. Amerikafeber", def: "Массовое увлечение переездом за океан, охватившее южную Швецию в конце 1840-х годов под влиянием писем земляков и газетных рассказов." },
    { term: "Бриг", origin: "морской термин", def: "Двухмачтовое парусное судно с прямым парусным вооружением на обеих мачтах. «Шарлотта» принадлежала именно к этому распространённому типу грузовых судов." },
    { term: "Конвентикельплакат", origin: "швед. Konventikelplakatet (1726–1858)", def: "Государственный указ, запрещавший частные религиозные собрания вне официальной лютеранской церкви. Один из главных поводов эмиграции Данеля Андреассона." },
    { term: "Ленсман", origin: "швед. länsman", def: "Местный полицейский и судебный чиновник, следивший за порядком, налогами, арестами и исполнением приходских предписаний." },
    { term: "Людер", origin: "швед. Ljuder", def: "Реально существующий приход в области Смоланд, который Муберг сделал малой родиной главных героев романа." },
    { term: "Торпаре", origin: "швед. torpare", def: "Безземельный крестьянин-арендатор, получавший небольшой участок и хижину за обязательную отработку на земле владельца." },
    { term: "Хусфёрхёр", origin: "швед. husförhör", def: "Ежегодное приходское испытание: пастор обходил дворы, проверяя грамотность и знание Библии у взрослых и детей и делая отметки в церковных книгах." },
    { term: "Цинга", origin: "мед. скорбут", def: "Тяжёлое заболевание от острого недостатка витамина C, часто поражавшее пассажиров парусников во время многонедельных переходов без свежих овощей." },
    { term: "Читатели", origin: "швед. läsare", def: "Неформальное движение благочестивых крестьян, собиравшихся по домам для самостоятельного чтения и толкования Библии в обход официальной церкви." },
    { term: "Чисаго", origin: "англ. Chisago Lake", def: "Озеро в штате Миннесота, на берегу которого в финале первого романа Карл Оскар выбирает землю для нового поселения." },
  ];

  const itemsHtml = terms
    .map(
      (t) => `<div class="glossary-item">
      <div class="glossary-term">${t.term}<span class="glossary-origin">${t.origin}</span></div>
      <p class="glossary-def">${t.def}</p>
    </div>`
    )
    .join("\n      ");

  const html = `${renderHead({
    title: "Словарь понятий и эпохи — «Иммигранты»",
    description: "Справочник исторических, шведских и морских терминов, встречающихся в романе Вильхельма Муберга «Иммигранты».",
  })}
<body>
${renderHeader({ activeNav: "", actionHref: "contents.html", actionLabel: "Оглавление" })}
${renderReaderToolbar({ showChapterActions: false })}
<main class="chapter-shell">
  <div class="container">
    <header class="page-hero">
      <div class="kicker"><span>Лексикон</span><span class="sep" aria-hidden="true">·</span><span>12 понятий</span></div>
      <h1 class="page-title" style="margin:10px 0 12px;">Словарь эпохи</h1>
      <p class="serif-lead" style="max-width:65ch;">Быт, право, вера и морская терминология Швеции и Атлантики середины девятнадцатого века.</p>
    </header>

    <div class="filter-bar">
      <input type="search" class="search-input" id="glossary-search" placeholder="Найти термин или объяснение..." aria-label="Поиск по словарю" />
    </div>

    <div class="glossary-list">
      ${itemsHtml}
    </div>
    <div class="empty-state" id="glossary-empty" hidden style="margin-top:24px;">
      <p>Термины по вашему запросу не найдены.</p>
    </div>
  </div>
</main>
${renderFooter()}`;

  writePage("glossary.html", html);
}

function renderBookmarksPage() {
  const html = `${renderHead({
    title: "Мои закладки и заметки — «Иммигранты»",
    description: "Сохранённые главы, личные заметки и прогресс чтения архивного издания «Иммигранты».",
  })}
<body>
${renderHeader({ activeNav: "", actionHref: "contents.html", actionLabel: "Оглавление" })}
${renderReaderToolbar({ showChapterActions: false })}
<main class="chapter-shell">
  <div class="container">
    <header class="page-hero">
      <div class="kicker"><span>Читательский кабинет</span><span class="sep" aria-hidden="true">·</span><span>Хранится на вашем устройстве</span></div>
      <h1 class="page-title" style="margin:10px 0 12px;">Закладки и заметки</h1>
      <p class="serif-lead" style="max-width:65ch;">Все сохранённые главы, отметки о прочтении и личные заметки остаются только в вашем браузере.</p>
    </header>

    <div class="progress-summary" style="margin-top:28px;">
      <span id="bookmarks-summary" class="tabular" style="font-size:14px;font-weight:500;">Прочитано: 0 из 12 · Закладок: 0</span>
      <button type="button" class="btn btn-secondary" id="clear-progress-btn">Очистить всё</button>
    </div>

    <section style="margin-top:36px;">
      <h2 class="section-title" style="margin-bottom:18px;">Сохранённые главы</h2>
      <div id="bookmarks-list"></div>
    </section>

    <section style="margin-top:52px;">
      <h2 class="section-title" style="margin-bottom:18px;">Личные заметки к главам</h2>
      <div id="notes-list"></div>
    </section>
  </div>
</main>
${renderFooter()}`;

  writePage("bookmarks.html", html);
}

// Generate all 20 HTML pages
renderIndexPage();
renderContentsPage();
ALL_CHAPTERS.forEach((ch, idx) => renderChapterPage(ch, idx));
renderCharactersPage();
renderVoyagePage();
renderThemesPage();
renderAuthorPage();
renderGlossaryPage();
renderBookmarksPage();

console.log(`Generated ${ALL_CHAPTERS.length + 7} HTML pages successfully.`);
