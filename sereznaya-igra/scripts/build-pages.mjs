// Генерирует все HTML-страницы из текстов в content/.
// Запуск: node scripts/build-pages.mjs && npm run build
import fs from 'node:fs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const read = (p) => fs.readFileSync(p, 'utf8').trim().split(/\n\s*\n/);
const isBreak = (p) => /^[*⁎\s]+$/.test(p);
const words = (a) => a.join(' ').split(/\s+/).length;
const minutes = (a) => `${Math.max(1, Math.round(words(a) / 180))} мин`;

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const PARTS = [
  ['«Мне невыносима мысль, что кто-то ходит и ждёт меня»', '”Jag tål inte den tanken, att någon går och väntar på mig”'],
  ['«Свою судьбу не выбирают…»', '”Man väljer inte sitt öde…”'],
  ['«Хоть раз в бедной своей жизни можно же поискать дорогу к своему Тауницкому озеру…»', '”…försöka leta sig fram till sin Taunitzer See…”'],
  ['«Меня можешь любить по-язычески»', '”Mig får du älska på hedniskt vis”'],
  ['«Ближе, Господь, к Тебе!»', '”Närmare, Gud, till dig!”'],
];

/* ---------- страницы русского перевода ---------- */
const ruTitles = ['Шхеры. Лето 1897 года', 'Капелла', 'Октябрь на Юргордене'];
const ru = ruTitles.map((title, i) => {
  const paras = read(`content/ru/${i + 1}.txt`);
  return { file: `ru-${i + 1}.html`, lang: 'ru', title, paras, kicker: 'Часть I · перевод на русский', note: minutes(paras) };
});

/* ---------- страницы оригинала ---------- */
const sv = [];
const LIMIT = 3600;
for (let part = 1; part <= 5; part++) {
  const sections = [[]];
  for (const p of read(`content/sv/${part}.txt`)) {
    if (isBreak(p)) sections.push([]);
    else sections.at(-1).push(p);
  }
  // Склеиваем короткие эпизоды и делим слишком длинные по границам абзацев
  const pages = [];
  let cur = [];
  for (const sec of sections.filter((s) => s.length)) {
    if (cur.length && words(cur) > 1500 && words(cur) + words(sec) > LIMIT) { pages.push(cur); cur = []; }
    if (cur.length) cur.push('***');
    cur.push(...sec);
    while (words(cur) > LIMIT * 1.25) {
      let n = 0, i = 0;
      while (i < cur.length && n < LIMIT * 0.85) n += words([cur[i++]]);
      pages.push(cur.slice(0, i));
      cur = cur.slice(i);
    }
  }
  if (cur.length) pages.push(cur);
  pages.forEach((paras, i) => sv.push({
    file: `sv-${part}-${i + 1}.html`, lang: 'sv', part, n: i + 1, paras,
    title: `Del ${ROMAN[part - 1]} · ${i + 1}`,
    ruTitle: `Часть ${ROMAN[part - 1]}, страница ${i + 1}`,
    kicker: PARTS[part - 1][1], note: minutes(paras),
  }));
}

/* ---------- общий каркас ---------- */
const fonts = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;1,7..72,400&family=PT+Sans:ital@0;1&display=swap';

const toc = (file) => {
  const link = (f, t) => `<a href="${f}"${f === file ? ' aria-current="page"' : ''}>${t}</a>`;
  return `<nav class="panel" id="toc" aria-label="Оглавление">
${link('index.html', 'Главная')}${link('o-romane.html', 'О романе и героях')}${link('avtor.html', 'Об авторе')}
<h4>На русском</h4>${ru.map((p) => link(p.file, p.title)).join('')}
${PARTS.map((t, i) => `<h4>Оригинал · часть ${ROMAN[i]}</h4>${sv.filter((p) => p.part === i + 1).map((p) => link(p.file, `Страница ${p.n}`)).join('')}`).join('')}
</nav>`;
};

const settings = `<div class="panel" id="settings" aria-label="Настройки чтения">
<h4>Тема</h4><div class="row"><button class="btn" data-set="theme:paper">Бумага</button><button class="btn" data-set="theme:sepia">Сепия</button><button class="btn" data-set="theme:night">Ночь</button></div>
<h4>Размер шрифта</h4><div class="row"><button class="btn" data-size="-1" aria-label="Уменьшить">А−</button><button class="btn" data-size="1" aria-label="Увеличить">А+</button></div>
<h4>Шрифт</h4><div class="row"><button class="btn" data-set="font:serif">С засечками</button><button class="btn" data-set="font:sans">Без засечек</button></div>
<h4>Ширина строки</h4><div class="row"><button class="btn" data-set="width:30">Узкая</button><button class="btn" data-set="width:36">Средняя</button><button class="btn" data-set="width:44">Широкая</button></div>
<h4>Интервал</h4><div class="row"><button class="btn" data-set="lh:1.55">Плотный</button><button class="btn" data-set="lh:1.72">Обычный</button><button class="btn" data-set="lh:1.95">Свободный</button></div>
<h4>Выравнивание</h4><div class="row"><button class="btn" data-set="align:left">По краю</button><button class="btn" data-set="align:justify">По ширине</button></div>
</div>`;

const footer = `<footer>
<p>Из библиотеки <a href="https://UntoldArchive.com/ru" target="_blank" rel="noopener">Untold Archive</a> — каталог нерассказанных историй: тайны, расследования, космос, кино.</p>
<p><a href="https://UntoldArchive.com/ru" target="_blank" rel="noopener">UntoldArchive.com/ru</a></p>
</footer>`;

function write(file, title, body, { reading = false, label = title } = {}) {
  // Главная лежит в корне (точка входа сборки), остальные страницы — в public/
  const home = file === 'index.html';
  const v = home ? ' vite-ignore' : '';
  const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — Яльмар Сёдерберг</title>
<meta name="description" content="Яльмар Сёдерберг, роман «Серьёзная игра»: читать онлайн.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="${fonts}">
<link rel="stylesheet" href="assets/style.css"${v}>
<script>try{document.documentElement.dataset.theme=localStorage.getItem('game.theme')||'paper'}catch(e){}</script>
</head>
<body data-page="${file}" data-title="${esc(label)}"${reading ? ' data-reading' : ''}>
<div id="progress"></div>
<header class="top">
<button class="btn" data-open="toc" aria-expanded="false">☰ Оглавление</button>
<a class="brand" href="index.html">Серьёзная игра</a>
<div class="tools"><button class="btn" data-open="settings" aria-expanded="false" aria-label="Настройки чтения">Аа</button></div>
</header>
${toc(file)}
${settings}
<main>
${body}
</main>
${footer}
<script src="assets/app.js" defer${v}></script>
</body>
</html>
`;
  fs.writeFileSync(home ? 'index.html' : `public/${file}`, html);
}

const format = (p) => esc(p).replace(/_([^_]+)_/g, '<em>$1</em>');
function text(paras, lang, anchor) {
  let first = true;
  return paras.map((p) => {
    if (isBreak(p)) return '<div class="break" aria-hidden="true">***</div>';
    const cls = p.includes('\n') && first === false ? 'verse' : first ? (/^[—”«]/.test(p) ? 'dialog-first' : 'first') : '';
    first = false;
    // эпиграф из нескольких строк в начале части тоже набираем как стихи
    const c = p.includes('\n') ? 'verse' : cls;
    return `<p${p === anchor ? ' id="continue" style="scroll-margin-top:5rem"' : ''}${c ? ` class="${c}"` : ''}${lang === 'sv' ? ' lang="sv"' : ''}>${format(p)}</p>`;
  }).join('\n');
}

function series(list, endLink) {
  list.forEach((p, i) => {
    const prev = list[i - 1], next = list[i + 1];
    const name = (x) => x.ruTitle || x.title;
    const a = (x, rel, label) => `<a class="${rel}" rel="${rel}" href="${x.file}"><small>${label}</small>${name(x)}</a>`;
    const body = `<article>
<header class="head"><small${p.lang === 'sv' ? ' lang="sv"' : ''}>${p.kicker}</small><h1>${name(p)}</h1><p>${p.lang === 'sv' ? 'Оригинал на шведском · ' : ''}${p.note} чтения</p></header>
${text(p.paras, p.lang, p.anchor)}
</article>
<nav class="pager" aria-label="Переход между страницами">
${prev ? a(prev, 'prev', '← Назад') : '<a class="prev" href="index.html"><small>←</small>К оглавлению</a>'}
${next ? a(next, 'next', 'Дальше →') : endLink}
</nav>`;
    write(p.file, name(p), body, { reading: true, label: `${p.lang === 'sv' ? 'Оригинал. ' : ''}${name(p)}` });
  });
}

fs.mkdirSync('public', { recursive: true });
// Место в оригинале, где заканчивается переведённый эпизод (после первого разделителя части I)
const first = read('content/sv/1.txt');
const nextPara = first[first.indexOf('***') + 1];
const cont = sv.find((p) => p.part === 1 && p.paras.includes(nextPara));
cont.anchor = nextPara;
series(ru, `<a class="next" href="${cont.file}#continue"><small>Дальше →</small>Продолжение в оригинале</a>`);
series(sv, '<a class="next" href="index.html"><small>Конец романа</small>На главную</a>');

/* ---------- главная и справочные страницы ---------- */
const item = (p, name) => `<li><a href="${p.file}"><span>${name}</span><span>${p.note}</span></a></li>`;

write('index.html', 'Серьёзная игра', `<section class="hero">
<div>
<p class="author">Яльмар Сёдерберг</p>
<h1>Серьёзная игра</h1>
<p class="lead">Стокгольм и шхеры на рубеже веков. Арвид и Лидия полюбили друг друга одним летом — и всю жизнь не могут ни быть вместе, ни забыть. Роман 1912 года.</p>
<div class="actions"><a class="cta" href="ru-1.html">Читать по-русски</a><a class="cta ghost" href="sv-1-1.html">Оригинал целиком</a></div>
<p id="resume">Вы остановились здесь: <a href="#"></a></p>
</div>
<figure><img src="images/cover.jpg"${' vite-ignore'} width="1024" height="1536" alt="Девушка в синем платье на скалистом берегу смотрит на уплывающую лодку"></figure>
</section>

<section class="section" id="ru">
<h2>На русском языке</h2>
<p>Новый перевод со шведского, сделанный для этого сайта при помощи ИИ. Переведён первый эпизод части I — это начало романа, а не весь текст.</p>
<ol class="list">${ru.map((p) => item(p, p.title)).join('')}</ol>
</section>

<section class="section" id="sv">
<h2>Весь роман в оригинале</h2>
<p>Пять частей на шведском по изданию 1912 года. Текст: <a href="https://sv.wikisource.org/wiki/Den_allvarsamma_leken">шведская Викитека</a>.</p>
${PARTS.map((t, i) => `<h3 class="part">${ROMAN[i]}. ${t[0]}</h3><ol class="list">${sv.filter((p) => p.part === i + 1).map((p) => item(p, `Страница ${p.n}`)).join('')}</ol>`).join('')}
</section>

<section class="section prose">
<h2>Полный русский перевод</h2>
<p>Весь роман по-русски выходил в переводе Е. Суриц (первое издание — 1971). Этот перевод охраняется авторским правом, поэтому здесь не размещён: его можно найти в библиотеках и легальных книжных сервисах.</p>
</section>`);

const simple = (file, title, html) => write(file, title, `<article class="prose">
<header class="head"><h1>${title}</h1></header>
${html}
</article>`);

simple('o-romane.html', 'О романе', `<p>«Серьёзная игра» (Den allvarsamma leken) вышла в ноябре 1912 года. Это история любви, растянувшаяся на много лет: чувство возвращается, когда оба уже связаны другими браками. Одна из главных тем названа в эпиграфе ко второй части: свою судьбу не выбирают.</p>
<p>Действие разворачивается в шхерах, в редакции большой газеты, на стокгольмских улицах и в наёмных комнатах. Считается, что в романе отразились отношения писателя с Марией фон Платен.</p>
<p><strong>Арвид Шернблум</strong> — кандидат философии из Вермланда, затем газетчик и музыкальный критик.</p>
<p><strong>Лидия Стилле</strong> — дочь художника-пейзажиста.</p>
<p><strong>Художник Стилле, Филип и Отто</strong> — отец и братья Лидии.</p>
<p><strong>Барон Фрейтигер</strong> — сосед по шхерам, путешественник и неутомимый выдумщик.</p>
<p><strong>Нотариус Ловен</strong> — обладатель могучего тенора.</p>
<p>Роман экранизировали в Швеции в 1945 году, в 1977 году (режиссёр Анья Брейен) и в 2016 году (режиссёр Пернилла Аугуст).</p>`);

simple('avtor.html', 'Об авторе', `<p><strong>Яльмар Сёдерберг</strong> (Hjalmar Söderberg) родился 2 июля 1869 года в Стокгольме и умер 14 октября 1941 года в Копенгагене. Прозаик, драматург и журналист, один из главных шведских писателей начала XX века.</p>
<p>Среди его книг — «Заблуждения» (1895), «Юность Мартина Бирка» (1901), «Доктор Глас» (1905), пьеса «Гертруда» (1906) и «Серьёзная игра» (1912).</p>
<p>Его прозу ценят за ясный, сдержанный слог, иронию и точный образ Стокгольма.</p>`);

console.log(`Готово: ${ru.length} страниц перевода, ${sv.length} страниц оригинала.`);
