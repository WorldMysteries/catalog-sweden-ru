import fs from "node:fs";
import path from "node:path";

const src = fs.readFileSync("src/data/book.ts", "utf8");
// strip types and exports to eval
let js = src
  .replace(/export type Chapter = \{[\s\S]*?\};/, "")
  .replace(/export type Person = \{[\s\S]*?\};/, "")
  .replace(/export const chapters: Chapter\[\]/, "const chapters")
  .replace(/export const people: Person\[\]/, "const people")
  .replace(/export const placesList/, "const placesList");

const fn = new Function(js + "\nreturn { chapters, people, placesList };");
const { chapters, people, placesList } = fn();

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function layout({ title, body, active }) {
  const nav = [
    ["oglavlenie.html", "Оглавление", active === "catalog"],
    [chapters[0].file, "Начало чтения", false],
    ["geroi.html", "Герои и места", active === "characters"],
    ["o-romane.html", "О романе", active === "about"],
  ];
  return `<!doctype html>
<html lang="ru" data-theme="paper">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)} — Красная комната — Август Стриндберг</title>
<style>
:root{--paper:#fdf8ee;--paper2:#f5ecd7;--ink:#1c1917;--soft:#57534e;--line:#e7ddd0;--red:#8b1e1e}
[data-theme="night"]{--paper:#141210;--paper2:#1f1c19;--ink:#ece5d8;--soft:#a8a29e;--line:#292524;--red:#d64545}
[data-theme="red"]{--paper:#2b1212;--paper2:#3a1a1a;--ink:#f5e6d3;--soft:#d6b8a8;--line:#4a2424;--red:#e8a598}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--red)}
.wrap{max-width:960px;margin:0 auto;padding:0 20px}
header{position:sticky;top:0;background:var(--paper);border-bottom:1px solid var(--line);z-index:10}
.bar{height:4px;background:var(--line)}
.bar i{display:block;height:100%;background:var(--red);width:0%}
.hrow{display:flex;align-items:center;justify-content:space-between;gap:12px;height:64px}
.logo{display:flex;gap:10px;align-items:center;text-decoration:none;color:var(--ink)}
.logo b{font-family:Georgia,serif;font-size:18px}
.logo small{display:block;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--soft)}
.badge{width:36px;height:36px;border-radius:10px;background:var(--red);color:#fff;display:grid;place-items:center;font-weight:800}
nav{display:flex;gap:6px;flex-wrap:wrap}
nav a{padding:7px 12px;border-radius:999px;text-decoration:none;color:var(--soft);font-size:14px}
nav a.on{background:var(--red);color:#fff}
.tools{display:flex;gap:6px;align-items:center}
.tools button{border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:999px;padding:7px 10px;cursor:pointer;font-size:13px}
.tools button.on{background:var(--red);color:#fff;border-color:var(--red)}
main{padding:32px 0 56px}
h1{font-family:Georgia,serif;font-size:44px;line-height:1.05;margin:10px 0}
.kicker{color:var(--red);font-size:12px;letter-spacing:.22em;text-transform:uppercase;font-weight:700}
.lead{color:var(--soft);font-size:18px;line-height:1.6;max-width:640px}
.key{background:var(--paper2);border-left:4px solid var(--red);border-radius:12px;padding:18px;margin:24px 0}
.key p{font-family:Georgia,serif;font-style:italic;font-size:18px;line-height:1.6;margin:8px 0 0}
.text{font-family:Georgia,serif;font-size:19px;line-height:1.85;max-width:720px;margin:0 auto}
.text p{margin:0 0 1.4em}
.text p:first-child::first-letter{font-size:3.2em;float:left;line-height:.85;margin:.08em .12em 0 0;color:var(--red);font-weight:900}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.chip{border:1px solid var(--line);background:var(--paper2);border-radius:999px;padding:5px 10px;font-size:12px}
.grid{display:grid;gap:12px}
@media(min-width:760px){.grid2{grid-template-columns:1fr 1fr}}
.card{border:1px solid var(--line);border-radius:16px;padding:18px;background:var(--paper)}
.card:hover{border-color:var(--red)}
.card a{text-decoration:none;color:var(--ink)}
.num{width:40px;height:40px;border-radius:999px;background:var(--red);color:#fff;display:grid;place-items:center;font-weight:800;flex:none}
.row{display:flex;gap:14px;align-items:flex-start}
.meta{color:var(--soft);font-size:12px;margin-top:8px;display:flex;gap:10px;flex-wrap:wrap}
.file{font-family:ui-monospace,monospace;border:1px solid var(--line);border-radius:999px;padding:2px 8px;font-size:11px}
.pn{display:grid;gap:12px;margin-top:28px}
@media(min-width:640px){.pn{grid-template-columns:1fr 1fr}}
.pn a{display:block;border:1px solid var(--line);border-radius:16px;padding:16px;text-decoration:none;color:var(--ink)}
.pn a:hover{border-color:var(--red)}
.pn small{color:var(--soft);text-transform:uppercase;letter-spacing:.14em;font-size:11px}
.pn b{display:block;font-family:Georgia,serif;font-size:20px;margin-top:6px}
footer{border-top:1px solid var(--line);padding:28px 0;color:var(--soft);font-size:13px}
footer nav a{color:var(--red)}
.search{width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink);font-size:15px}
ol{list-style:none;margin:20px 0 0;padding:0;display:grid;gap:12px}
@media(min-width:760px){ol{grid-template-columns:1fr 1fr}}
blockquote{border-left:4px solid var(--red);margin:20px 0;padding-left:16px;font-family:Georgia,serif;font-style:italic;font-size:18px;line-height:1.6}
.stat{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:520px;margin-top:20px}
.stat div{border:1px solid var(--line);border-radius:14px;padding:12px;text-align:center}
.stat b{font-family:Georgia,serif;font-size:26px;display:block}
.stat span{font-size:11px;text-transform:uppercase;letter-spacing:.14em;color:var(--soft)}
.btn{display:inline-block;background:var(--red);color:#fff!important;border-radius:999px;padding:12px 20px;font-weight:700;text-decoration:none;font-size:14px}
.btn2{display:inline-block;border:1px solid var(--line);color:var(--ink)!important;border-radius:999px;padding:12px 20px;font-weight:700;text-decoration:none;font-size:14px}
.person{display:flex;gap:12px}
.av{width:48px;height:48px;border-radius:999px;background:var(--red);color:#fff;display:grid;place-items:center;font-weight:800;flex:none}
</style>
</head>
<body>
<div class="bar"><i id="prog"></i></div>
<header><div class="wrap hrow">
<a class="logo" href="oglavlenie.html"><span class="badge">К</span><span><b>Красная комната</b><small>Стриндберг · 1879</small></span></a>
<nav>${nav.map(([h,l,on])=>`<a href="${h}" class="${on?"on":""}">${l}</a>`).join("")}</nav>
<div class="tools">
<button data-t="paper" title="Бумага">☀</button>
<button data-t="night" title="Ночь">☾</button>
<button data-t="red" title="Красная">◐</button>
</div>
</div></header>
<main><div class="wrap">${body}</div></main>
<footer><div class="wrap">
<nav><a href="oglavlenie.html">оглавление</a> · <a href="${chapters[0].file}">начало чтения</a> · <a href="geroi.html">герои и места</a> · <a href="o-romane.html">о романе</a></nav>
<p style="margin-top:14px">«Красная комната» (Röda rummet) — Август Стриндберг, 1879. Каждая глава — отдельная страница.</p>
</div></footer>
<script>
(function(){
  var t=localStorage.getItem('rr-theme')||'paper';
  document.documentElement.dataset.theme=t;
  function paint(){document.querySelectorAll('[data-t]').forEach(function(b){b.classList.toggle('on',b.dataset.t===t)})}
  document.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){t=b.dataset.t;localStorage.setItem('rr-theme',t);document.documentElement.dataset.theme=t;paint()}});
  paint();
  var fs=parseInt(localStorage.getItem('rr-font')||'19',10);
  var txt=document.getElementById('readerText');
  if(txt){txt.style.fontSize=fs+'px';
    var dec=document.getElementById('fdec'),inc=document.getElementById('finc'),lab=document.getElementById('flab');
    function upd(){txt.style.fontSize=fs+'px';if(lab)lab.textContent=fs;localStorage.setItem('rr-font',String(fs))}
    if(dec)dec.onclick=function(){fs=Math.max(17,fs-2);upd()};
    if(inc)inc.onclick=function(){fs=Math.min(23,fs+2);upd()};
    upd();
  }
  var bm=document.getElementById('bmBtn');
  if(bm){var id=bm.dataset.id;var list=[];try{list=JSON.parse(localStorage.getItem('rr-bookmarks')||'[]')}catch(e){}
    function updBm(){bm.textContent=list.includes(id)?'В закладках':'Закладка'}
    bm.onclick=function(){if(list.includes(id))list=list.filter(function(x){return x!==id});else list.push(id);localStorage.setItem('rr-bookmarks',JSON.stringify(list));updBm()};
    updBm();
  }
  var rd=document.getElementById('rdBtn');
  if(rd){var id2=rd.dataset.id;var r=[];try{r=JSON.parse(localStorage.getItem('rr-read')||'[]')}catch(e){}
    function updRd(){rd.textContent=r.includes(id2)?'Прочитано':'Прочитано?'}
    rd.onclick=function(){if(r.includes(id2))r=r.filter(function(x){return x!==id2});else r.push(id2);localStorage.setItem('rr-read',JSON.stringify(r));updRd()};
    updRd();
  }
  var q=document.getElementById('q');
  if(q){q.oninput=function(){var v=q.value.toLowerCase();document.querySelectorAll('[data-ch]').forEach(function(el){el.style.display=el.dataset.ch.includes(v)?'':'none'})}}
  function onScroll(){var h=document.documentElement;var max=h.scrollHeight-h.clientHeight;var p=max>0?Math.min(100,Math.max(0,window.scrollY/max*100)):0;var bar=document.getElementById('prog');if(bar)bar.style.width=p+'%'}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
})();
</script>
</body>
</html>`;
}

// catalog
const catalogBody = `
<p class="kicker">Август Стриндберг · Röda rummet · 1879</p>
<h1>Красная<br/>комната</h1>
<p class="lead">Очерки из жизни художников и литераторов. Многостраничное издание романа: двадцать девять глав — от Коллегии чиновничьих окладов до Красной комнаты ресторана Берна, — словарь героев и мест, лента прогресса, закладки и три темы оформления.</p>
<blockquote>«Все свободные вечера эта нищая братия проводит в Красной комнате — зале ресторана Берна, — где встречается стокгольмская молодёжь, которая уже покинула родительский кров, но ещё не обзавелась собственной крышей над головой».</blockquote>
<p><a class="btn" href="${chapters[0].file}">Начать чтение →</a> <a class="btn2" href="geroi.html">Герои и места</a> <a class="btn2" href="o-romane.html">О романе</a></p>
<div class="stat"><div><b>29</b><span>глав</span></div><div><b>1879</b><span>год</span></div><div><b>Стокгольм</b><span>место</span></div></div>
<p style="margin-top:22px"><input id="q" class="search" placeholder="Найти главу, героя или место…" /></p>
<ol>
${chapters.map(c=>`<li class="card" data-ch="${esc((c.title+" "+c.desc+" "+c.characters.join(" ")).toLowerCase())}"><a href="${c.file}"><div class="row"><span class="num">${c.num}</span><div><b>Глава ${c.num}. ${esc(c.title)}</b><p style="color:var(--soft);font-size:14px;line-height:1.55;margin:6px 0 0">${esc(c.desc)}</p><div class="meta"><span>${c.minutes} мин</span><span>${esc(c.places[0])}</span><span class="file">${c.file}</span></div></div></div></a></li>`).join("")}
</ol>
<div class="card" style="margin-top:28px"><p class="kicker">Послесловие</p><h2 style="font-family:Georgia,serif;margin:8px 0">Судьба романа: приём, скандал, наследие</h2><p style="color:var(--soft);line-height:1.6">«Красная комната» вышла в 1879 году и была встречена в Швеции смешанно, а в Дании — с восторгом. Роман считается первым современным шведским романом.</p><p><a href="o-romane.html">Читать послесловие →</a></p></div>
`;
fs.writeFileSync(path.join("public", "oglavlenie.html"), layout({ title: "Оглавление", body: catalogBody, active: "catalog" }));

// chapters
chapters.forEach((c, i) => {
  const prev = i > 0 ? chapters[i-1] : null;
  const next = i < chapters.length-1 ? chapters[i+1] : null;
  const body = `
<p style="color:var(--soft);font-size:14px"><a href="oglavlenie.html">оглавление</a> / глава ${c.num} · <span style="font-family:monospace;font-size:12px">${c.file}</span></p>
<p style="margin-top:14px"><button id="fdec">A−</button> <span id="flab">19</span> <button id="finc">A+</button> <button id="bmBtn" data-id="${c.id}">Закладка</button> <button id="rdBtn" data-id="${c.id}">Прочитано?</button></p>
<div style="text-align:center;margin-top:18px">
<p class="kicker">Глава ${c.num} из 29</p>
<h1>${esc(c.title)}</h1>
<p class="lead" style="margin:0 auto">${esc(c.desc)}</p>
<div class="chips" style="justify-content:center"><span class="chip">${c.minutes} мин чтения</span><span class="chip">${esc(c.characters.join(", "))}</span><span class="chip">${esc(c.places.join(" · "))}</span></div>
</div>
<div class="key"><p class="kicker" style="margin:0">Ключевая сцена</p><p>${esc(c.keyScene)}</p></div>
<div class="text" id="readerText">${c.paragraphs.map(p=>`<p>${esc(p)}</p>`).join("")}</div>
<div class="grid grid2" style="margin-top:24px">
<div class="card"><p class="kicker" style="margin:0">Действующие лица</p><div class="chips">${c.characters.map(n=>`<a class="chip" href="geroi.html" style="text-decoration:none;color:var(--ink)">${esc(n)}</a>`).join("")}</div></div>
<div class="card"><p class="kicker" style="margin:0">Места</p><div class="chips">${c.places.map(n=>`<span class="chip">${esc(n)}</span>`).join("")}</div></div>
</div>
<p style="margin-top:18px;color:var(--soft);font-size:13px">Страница: <span style="font-family:monospace">${c.file}</span> · <a href="oglavlenie.html">← к оглавлению</a></p>
<div class="pn">
${prev?`<a href="${prev.file}"><small>← Назад</small><b>Глава ${prev.num}. ${esc(prev.title)}</b><small style="text-transform:none;letter-spacing:0">${prev.file}</small></a>`:`<a href="oglavlenie.html"><small>← К оглавлению</small><b>Все 29 глав</b></a>`}
${next?`<a href="${next.file}" style="text-align:right"><small>Вперёд →</small><b>Глава ${next.num}. ${esc(next.title)}</b><small style="text-transform:none;letter-spacing:0">${next.file}</small></a>`:`<a href="o-romane.html" style="text-align:right"><small>К послесловию →</small><b>О романе</b></a>`}
</div>`;
  fs.writeFileSync(path.join("public", c.file), layout({ title: `Глава ${c.num}. ${c.title}`, body, active: "chapter" }));
});

// characters
const charsBody = `
<p class="kicker">Словарь героев и мест</p>
<h1>Герои и места</h1>
<p class="lead">Кто есть кто в «Красной комнате»: художники, писатели, актёры и учёные, которые по вечерам собираются в зале ресторана Берна, — и места Стокгольма, где они пытаются выжить.</p>
<div class="grid grid2" style="margin-top:22px">
${people.map(p=>`<article class="card"><div class="person"><span class="av">${p.initials}</span><div><b style="font-family:Georgia,serif;font-size:19px">${esc(p.name)}</b><div style="color:var(--red);font-size:11px;text-transform:uppercase;letter-spacing:.14em;font-weight:700">${esc(p.role)}</div></div></div><p style="color:var(--soft);line-height:1.6;font-size:14px">${esc(p.desc)}</p></article>`).join("")}
</div>
<div class="card" style="margin-top:24px"><h2 style="font-family:Georgia,serif;margin:0 0 10px">Места романа</h2><ul style="color:var(--soft);line-height:1.7">${placesList.map(pl=>`<li>${esc(pl)}</li>`).join("")}</ul><p><a class="btn" href="${chapters[0].file}">Начать чтение →</a></p></div>
`;
fs.writeFileSync(path.join("public", "geroi.html"), layout({ title: "Герои и места", body: charsBody, active: "characters" }));

// about
const aboutBody = `
<p class="kicker">Послесловие издания</p>
<h1>О романе</h1>
<div class="text" id="readerText">
<p>«Красная комната» (Röda rummet) — роман Августа Стриндберга, впервые опубликованный в 1879 году. Это сатира на стокгольмское общество и, по словам критиков, первый современный шведский роман. Стриндберг писал его с февраля по ноябрь 1879 года, живя в бедности, — и отразил в нём собственный опыт.</p>
<p>Главный герой, молодой чиновник Арвид Фальк, бросает службу в Коллегии чиновничьих окладов ради литературы и журналистики. Он движется по различным социальным кругам — политика, издательское дело, театр, благотворительность, бизнес — и везде находит лицемерие и коррупцию. Убежище он находит в Красной комнате ресторана Берна, где по вечерам собирается богема.</p>
<p>Роман построен как серия эпизодов-спусков: каждая глава — новое «акционерное общество» (газетное, страховое, театральное), в котором Арвид обнаруживает, что «красивые слова» служат маской для хищнических интересов. Стриндберг считал произведение документальным: случаи и факты были заимствованы из реальной действительности, из газетной хроники и протоколов риксдага.</p>
<p>В Швеции роман был встречен смешанно, в Дании — с восторгом. Эдвард Брандес писал, что он «заставляет читателя присоединиться к борьбе против лицемерия и реакции». В 1882 году издатель настоял на эпилоге о женитьбе Арвида.</p>
<p>Последние главы писались по свежим следам сундсвальской стачки лесорубов. Стриндберг читал в это время «Манифест Коммунистической партии» и в черновике называл газету «Красный призрак».</p>
</div>
<div class="stat"><div><b>1879</b><span>первый выход</span></div><div><b>29</b><span>глав</span></div><div><b>1882</b><span>эпилог</span></div></div>
<p style="margin-top:20px"><a class="btn" href="oglavlenie.html">К оглавлению</a> <a class="btn2" href="geroi.html">Герои и места</a></p>
`;
fs.writeFileSync(path.join("public", "o-romane.html"), layout({ title: "О романе", body: aboutBody, active: "about" }));

console.log(`Generated ${chapters.length + 3} html files in public/`);
