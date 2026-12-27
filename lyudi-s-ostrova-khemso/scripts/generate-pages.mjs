// Генератор статических страниц книги «Люди с острова Хемсё» (Стриндберг).
// Запуск: node scripts/generate-pages.mjs  →  файлы появляются в public/
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const pub = path.join(root, "public");
mkdirSync(pub, { recursive: true });

const secs = JSON.parse(readFileSync(path.join(here, "hems_sections.json"), "utf8"));
const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII"];

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const chapters = secs.map((s, i) => {
  const title = s.title.replace(/\.+$/, "").trim();
  const chars = s.paras.join(" ").length;
  const mins = Math.max(1, Math.round(chars / 900));
  if (i === 0) {
    return { file: "predislovie.html", title: "Предисловие", label: "Предисловие", n: 0, mins, paras: s.paras };
  }
  return { file: `glava-${i}.html`, title, label: ROMAN[i - 1], n: i, roman: ROMAN[i - 1], mins, paras: s.paras };
});
const meta = chapters.map(({ file, title, label }) => ({ file, title, label }));
const chaptersJson = JSON.stringify(meta).replace(/<\//g, "<\\/");

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%F0%9F%8C%8A%3C/text%3E%3C/svg%3E";
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=PT+Serif:ital,wght@0,400;0,700;1,400&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap" rel="stylesheet">`;

const FOOTER = `  <footer class="footer">
    <div class="footer-inner">
      <p class="f-title">Август Стриндберг — «Люди с острова Хемсё»</p>
      <p class="f-note">Роман «Островитяне» (Hemsöborna, 1887); перевод Ады Владимировой (ПСС изд. В.&nbsp;М.&nbsp;Саблина, т.&nbsp;10, М., 1910) находится в общественном достоянии.</p>
      <p class="f-untold">Материал из библиотеки <a href="https://UntoldArchive.com/ru" target="_blank" rel="noopener">Untold Archive</a> — каталог нерассказанных историй: <em>тайны, расследования, космос, кино</em>.<br>
      <a class="f-link" href="https://UntoldArchive.com/ru" target="_blank" rel="noopener">UntoldArchive.com/ru</a></p>
    </div>
  </footer>`;

function chrome(title, desc, body) {
  return `<!doctype html>
<html lang="ru" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} — Люди с острова Хемсё</title>
  <meta name="description" content="${esc(desc)}">
  <meta property="og:title" content="${esc(title)} — Люди с острова Хемсё">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:type" content="book">
  <meta name="theme-color" content="#0c131b">
  <link rel="icon" href="${FAVICON}">
  ${FONTS}
  <link rel="stylesheet" href="assets/reader.css">
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="tb-left">
        <button class="icon-btn" id="tocBtn" title="Оглавление (клавиша T)" aria-label="Оглавление">☰</button>
        <a class="tb-home" href="index.html" title="На главную страницу">⌂ <span>Главная</span></a>
      </div>
      <a class="tb-book" href="oglavlenie.html">Люди с острова Хемсё</a>
      <div class="tb-right">
        <button class="icon-btn" id="fsMinus" title="Уменьшить шрифт" aria-label="Уменьшить шрифт">A−</button>
        <button class="icon-btn" id="fsPlus" title="Увеличить шрифт" aria-label="Увеличить шрифт">A+</button>
        <button class="icon-btn" id="themeBtn" title="Сменить тему оформления" aria-label="Сменить тему">◐</button>
      </div>
    </div>
    <div class="progress"><div class="progress-bar" id="progressBar"></div></div>
  </header>

  <div class="overlay" id="overlay"></div>
  <aside class="drawer" id="drawer" aria-hidden="true">
    <div class="drawer-head"><strong>Оглавление</strong>
      <button class="icon-btn" id="drawerClose" aria-label="Закрыть">✕</button>
    </div>
    <nav class="drawer-nav" id="drawerNav"></nav>
    <div class="drawer-foot">
      <a href="oglavlenie.html">Полное оглавление</a>
      <a href="ob-avtore.html">Об авторе и книге</a>
      <a href="personazhi.html">Персонажи романа</a>
      <a href="index.html">На главную страницу</a>
    </div>
  </aside>

  <main class="page">
${body}
  </main>

${FOOTER}
  <button id="toTop" aria-label="Наверх" title="Наверх">↑</button>
  <script type="application/json" id="chapters-data">${chaptersJson}</script>
  <script src="assets/reader.js" defer></script>
</body>
</html>
`;
}

/* ---------------- страницы глав ---------------- */
function chapterPage(ch, i) {
  const paras = ch.paras
    .map((p) => {
      const cls = /Текст издания:/.test(p) ? ' class="edition-note"' : "";
      return `    <p${cls}>${esc(p).replace(/\n/g, "<br>")}</p>`;
    })
    .join("\n");

  const prev = i > 0 ? chapters[i - 1] : null;
  const next = i < chapters.length - 1 ? chapters[i + 1] : null;
  const prevHtml = prev
    ? `<a class="chapnav-btn prev" href="${prev.file}"><span class="lbl">Назад</span><span class="ttl">${esc(prev.title)}</span></a>`
    : `<a class="chapnav-btn prev" href="oglavlenie.html"><span class="lbl">Начало книги</span><span class="ttl">Оглавление</span></a>`;
  const nextHtml = next
    ? `<a class="chapnav-btn next" href="${next.file}"><span class="lbl">Дальше</span><span class="ttl">${esc(next.title)}</span></a>`
    : `<a class="chapnav-btn next" href="oglavlenie.html"><span class="lbl">Конец книги</span><span class="ttl">Оглавление</span></a>`;

  const body = `    <article class="chapter">
      <p class="kicker">Август Стриндберг · Люди с острова Хемсё</p>
      <h1 class="chapter-title">${esc(ch.title)}</h1>
      <p class="chapter-meta">${ch.n === 0 ? "Предисловие" : `Глава ${ch.roman} из XIII`} · примерно ${ch.mins} мин чтения</p>
      <div class="chapter-body">
${paras}
      </div>
      <hr class="chapter-rule">
      <nav class="chapnav">
        ${prevHtml}
        <a class="chapnav-btn toc" href="oglavlenie.html">☰ Оглавление</a>
        ${nextHtml}
      </nav>
    </article>`;
  return chrome(
    ch.title,
    `Август Стриндберг, «Люди с острова Хемсё» — ${ch.title.toLowerCase()}. Читать онлайн бесплатно.`,
    body
  );
}

/* ---------------- оглавление ---------------- */
function tocPage() {
  const items = chapters
    .map(
      (c) => `    <li class="toc-item" data-file="${c.file}">
      <a href="${c.file}">
        <span class="rn">${esc(c.label)}</span>
        <span><span class="tt">${esc(c.title)}</span><span class="mm">≈ ${c.mins} мин чтения</span></span>
        <span class="st">ещё не читали</span>
        <span class="pbar"><i></i></span>
      </a>
    </li>`
    )
    .join("\n");
  const body = `    <header class="page-head">
      <p class="kicker">Август Стриндберг · 1887 · роман</p>
      <h1>Оглавление</h1>
      <p class="lede">«Люди с острова Хемсё» («Островитяне», Hemsöborna) — предисловие и тринадцать глав о жизни на стокгольмских шхерах.</p>
      <a class="continue" id="continueBox" href="predislovie.html" hidden></a>
    </header>
    <ol class="toc-list">
${items}
    </ol>
    <div class="cards">
      <a class="card" href="ob-avtore.html"><h3>Об авторе и книге</h3><p>Август Стриндберг, история романа и первого русского издания.</p></a>
      <a class="card" href="personazhi.html"><h3>Персонажи</h3><p>Карлсон, госпожа Флод, Клара, Лотта, Густав и другие обитатели Хемсё.</p></a>
      <a class="card" href="index.html"><h3>На главную</h3><p>Оформление, цитаты и краткое содержание книги.</p></a>
    </div>`;
  return chrome(
    "Оглавление",
    "Оглавление романа Августа Стриндберга «Люди с острова Хемсё»: предисловие и 13 глав с прогрессом чтения.",
    body
  );
}

/* ---------------- об авторе ---------------- */
function aboutPage() {
  const body = `    <header class="page-head">
      <p class="kicker">Контекст</p>
      <h1>Об авторе и книге</h1>
      <p class="lede">Кто такой Стриндберг, как возник роман о шхерах и почему он до сих пор читается как живой.</p>
    </header>
    <div class="prose">
      <h2>Август Стриндберг (1849–1912)</h2>
      <p>Юхан Август Стриндберг родился в Стокгольме 22 января 1849 года и умер там же 14 мая 1912 года. Писатель, драматург, публицист и художник — одна из самых влиятельных фигур скандинавской литературы: его пьесы предвосхитили театр абсурда и экспрессионизм, а проза — психологический реализм.</p>
      <p>Мировую известность ему принёла сатирическая повесть «Красная комната» (1879) о стокгольмском обществе. В 1880-х годах Стриндберг много жил за границей — во Франции, Швейцарии, Германии, Дании, — и в эти годы написал свои самые «светлые» книги, в том числе роман о шхерах.</p>
      <ul class="timeline">
        <li><span class="yr">1879</span><span>Выходит «Красная комната» — шумный успех и скандал одновременно.</span></li>
        <li><span class="yr">1883</span><span>Женитьба на Siri von Essen; начало автобиографической тетралогии «Сын служанки».</span></li>
        <li><span class="yr">1887</span><span>Пишется роман «Островитяне» (Hemsöborna) — «шхерная идиллия» о жизни на островах Стокгольмского архипелага.</span></li>
        <li><span class="yr">1897</span><span>Кризис и «Ад» (Inferno) — исповедальный роман парижского периода.</span></li>
        <li><span class="yr">1907</span><span>Открывается Intiman — собственный театр в Стокгольме, где идут его пьесы.</span></li>
        <li><span class="yr">1912</span><span>Смерть Стриндберга; его драматургия становится классикой мирового театра XX века.</span></li>
      </ul>
      <h2>О романе «Люди с острова Хемсё»</h2>
      <p>«Островитяне» — один из самых светлых и HUMANных романов Стриндберга. В предисловии автор пишет: «Все светлое и радостное в жизни обитателя шхер я попробовал описать в этом романе». Действие происходит на вымышленном острове Хемсё среди стокгольмских шхер: после смерти старого хозяина Флода мызой управляет его вдова, а хозяйство ведёт наёмный работник Карлсон — деятельный, изобретательный чужак, которого островитяне встречают с недоверием.</p>
      <p>Роман полон юмора и теплоты: здесь и быт islanders — рыбная ловля, покос, охота, — и тонкая сатира на мещанские нравы, и конфликт между силой природы и «буржуазной цивилизацией», и любовные истории молодых героев. Стриндберг знал шхеры не понаслышке: Стокгольм и его окрестности были его родными местами.</p>
      <h2>Первое русское издание</h2>
      <p>Роман впервые вышел на русском языке в 1910 году в Полном собрании сочинений Стриндберга, изданном В.&nbsp;М.&nbsp;Саблиным (том 10), в переводе Ады Владимировой — под названием «Островитяне». Именно этот перевод, перешедший в общественное достояние, представлен на страницах этого сайта.</p>
    </div>
    <div class="cards">
      <a class="card" href="oglavlenie.html"><h3>Оглавление</h3><p>Предисловие и 13 глав романа.</p></a>
      <a class="card" href="personazhi.html"><h3>Персонажи</h3><p>Герои острова Хемсё.</p></a>
      <a class="card" href="predislovie.html"><h3>Начать чтение</h3><p>С предисловия автора.</p></a>
    </div>`;
  return chrome(
    "Об авторе и книге",
    "Август Стриндберг (1849–1912): биография, история создания романа «Люди с острова Хемсё» и первого русского издания 1910 года.",
    body
  );
}

/* ---------------- персонажи ---------------- */
function charsPage() {
  const chars = [
    ["Карлсон", "Главный герой · наёмный работник", "Приезжает на остров Хемсё, чтобы вести поле и скот мызы. «Маленький четырёхугольный южанин» с голубыми глазами — деятельный, изобретательный и неистощимый на выдумки. Островитяне видят в нём чужака и проходимца, но именно ему мыза обязана порядком и достатком."],
    ["Госпожа Флод", "Хозяйка мызы Хемсё", "Вдова после смерти мужа Флода осталась одна на мызе с детьми. Бережлива до скупости: «бросать деньги в море» для неё немыслимо, — но постепенно учится доверять новому работнику."],
    ["Клара и Лотта", "Дочери хозяйки", "Сёстры, которые встречают Карлсона в лодке в Aprilский вечер: «Послушай-ка! — крикнул молодой лоцман. — У тебя дыра в лодке! Заткни-ка!» Клара старшая, Лотта хозяйственная и практичная."],
    ["Густав", "Сын хозяйки · молодой хозяин", "Страстный охотник, коротко стрижётся «ёжиком» и поначалу с недоверием относится к Карлсону. Постепенно сходится с работниками и учится делу."],
    ["Норман", "Работник мызы", "Ночует в одной комнате с Карлсоном, влюблён в служанку Иду. Спокойный, рассудительный — полная противоположность энергичному Карлсону."],
    ["Ида", "Служанка на мызе", "Капризная, «как в период перемены луны», девушка; её слова перехватывает Карлсон и возвращает ей «разукрашенными и расписанными»."],
    ["Рундквист", "Старый работник", "Пожилой рыбак и труженик острова; знает все порядки Хемсё и подсказывает новичкам, где и кому ночевать."],
    ["Пастор и Рапп", "Соседи по архипелагу", "Пастор — приходский священник, вечно занятый и в дурном настроении; Рапп — островитянин, устраивающий скандалы. Вместе с другими жителями они составляют хор комедии岛ного быта."],
  ];
  const grid = chars
    .map(
      ([nm, role, txt]) => `      <div class="char">
        <div class="nm">${esc(nm)}</div>
        <div class="role">${esc(role)}</div>
        <p>${esc(txt)}</p>
      </div>`
    )
    .join("\n");
  const body = `    <header class="page-head">
      <p class="kicker">Герои романа</p>
      <h1>Персонажи</h1>
      <p class="lede">Кратко о тех, кто населяет остров Хемсё, — от хозяйки мызы до соседского пастора.</p>
    </header>
    <div class="char-grid">
${grid}
    </div>
    <div class="cards">
      <a class="card" href="oglavlenie.html"><h3>Оглавление</h3><p>Предисловие и 13 глав романа.</p></a>
      <a class="card" href="ob-avtore.html"><h3>Об авторе</h3><p>Август Стриндберг и его эпоха.</p></a>
      <a class="card" href="glava-1.html"><h3>Читать роман</h3><p>Начать с главы I.</p></a>
    </div>`;
  return chrome(
    "Персонажи",
    "Персонажи романа «Люди с острова Хемсё»: Карлсон, госпожа Флод, Клара, Лотта, Густав, Норман, Ида и другие.",
    body
  );
}

/* ---------------- генерация ---------------- */
const outputs = [];
chapters.forEach((ch, i) => outputs.push([ch.file, chapterPage(ch, i)]));
outputs.push(["oglavlenie.html", tocPage()]);
outputs.push(["ob-avtore.html", aboutPage()]);
outputs.push(["personazhi.html", charsPage()]);

for (const [name, html] of outputs) {
  writeFileSync(path.join(pub, name), html, "utf8");
  console.log("✔", name, `(${html.length} байт)`);
}
console.log(`Готово: ${outputs.length} страниц в public/`);
