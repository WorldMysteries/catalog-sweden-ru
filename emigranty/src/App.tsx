import { useEffect } from "react";

declare global {
  interface Window {
    initSite?: () => void;
  }
}

const parts = [
  { n: "I", href: "part-1.html", t: "Земля камней", d: "Приход Льюдер в Смоланде, 1840-е. Карл Оскар и Кристина начинают жизнь на скудном хуторе Корпамуэн." },
  { n: "II", href: "part-2.html", t: "Решение уехать", d: "Неурожаи, голод, смерть дочери Анны. Беглецы, сектанты и мечтатели собираются в путь." },
  { n: "III", href: "part-3.html", t: "Плавание на «Шарлотте»", d: "Десять недель на тесном бриге через Атлантику: шторма, болезни, смерть и неожиданная близость." },
  { n: "IV", href: "part-4.html", t: "Берег Америки", d: "Гавань Нью-Йорка: эмигранты сходят на берег чужой страны, оставив позади родину и тех, кого потеряли." },
  { n: "Кн. 2", href: "immigrants.html", t: "«Иммигранты»", d: "Вторая книга: путь на запад, озеро Ки-Чи-Сага в Миннесоте, Новая Дувемола и первая суровая зима." },
];

const more = [
  { href: "characters.html", t: "Герои", d: "Карл Оскар, Кристина, Роберт, Арвид, Ульрика, Даниэль — портреты всех ключевых персонажей." },
  { href: "history.html", t: "Великая эмиграция", d: "Почему более миллиона шведов покинули родину в XIX веке." },
  { href: "tetralogy.html", t: "Тетралогия", d: "«Эмигранты», «Иммигранты», «Поселенцы» и «Последнее письмо в Швецию»." },
  { href: "adaptations.html", t: "Экранизации и мюзикл", d: "Фильмы Яна Труэля и мюзикл «Кристина из Дувемолы»." },
  { href: "timeline.html", t: "Хронология", d: "События романа и жизни автора — по годам." },
  { href: "glossary.html", t: "Словарь", d: "Шведские слова и понятия эпохи: от «статара» до «конвентикля»." },
];

export default function App() {
  useEffect(() => {
    window.initSite?.();
  }, []);

  return (
    <>
      <div id="site-header" />
      <section className="hero">
        <img src="images/hero.jpg" alt="Бриг посреди штормовой Атлантики" />
        <div className="hero-inner">
          <div className="kicker">Вильхельм Муберг · 1949</div>
          <h1>Эмигранты</h1>
          <p>
            Весной 1850 года шестнадцать крестьян из бедного смоландского прихода поднимаются на борт брига
            «Шарлотта». Впереди — океан, неизвестность и Америка. Позади — камни, голод и родная земля.
          </p>
          <a className="btn" href="novel.html">Начать чтение</a>
          <a className="btn ghost" href="characters.html">Герои романа</a>
        </div>
      </section>

      <section className="section">
        <div className="split">
          <div>
            <h2 className="section-title">Эпос о тех, кто уехал</h2>
            <p className="dropcap">
              «Эмигранты» — первая книга знаменитой тетралогии Вильхельма Муберга, которую в Швеции не раз называли
              главным романом XX века. Это история Карла Оскара Нильссона и его жены Кристины, решившихся покинуть
              скудную землю прихода Льюдер ради свободной земли за океаном.
            </p>
            <p>
              Муберг писал о людях, которых история обычно не замечает: о батраках, мелких хуторянах, гонимых
              сектантах и женщинах «с прошлым». Здесь вы найдёте подробный пересказ по частям, портреты героев и
              исторический контекст — всё для неспешного и вдумчивого чтения.
            </p>
          </div>
          <div className="facts">
            <div className="fact"><b>1949</b><span>год первого издания</span></div>
            <div className="fact"><b>1850</b><span>год, когда начинается путь</span></div>
            <div className="fact"><b>16</b><span>эмигрантов из Льюдера</span></div>
            <div className="fact"><b>4</b><span>романа в цикле</span></div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="section">
          <h2 className="section-title">Роман по частям</h2>
          <p className="section-sub">Подробный пересказ сюжета с комментариями — от смоландского хутора до берегов озера в Миннесоте.</p>
          <div className="grid">
            {parts.map((p) => (
              <a key={p.href} className="card" href={p.href}>
                <div className="num">{p.n}</div>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
                <div className="more">Читать →</div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Материалы</h2>
        <p className="section-sub">Автор, эпоха, продолжения и экранизации.</p>
        <div className="grid">
          <a className="card" href="author.html">
            <h3>Вильхельм Муберг</h3>
            <p>Сын солдата из Смоланда, ставший голосом шведского крестьянства и неутомимым борцом с властью.</p>
            <div className="more">Об авторе →</div>
          </a>
          {more.map((m) => (
            <a key={m.href} className="card" href={m.href}>
              <h3>{m.t}</h3>
              <p>{m.d}</p>
              <div className="more">Открыть →</div>
            </a>
          ))}
        </div>
      </section>

      <section className="band">
        <div className="section" style={{ maxWidth: 820, textAlign: "center" }}>
          <p style={{ fontFamily: "var(--display)", fontSize: "1.9rem", lineHeight: 1.35, fontStyle: "italic", margin: 0 }}>
            Чтобы писать об эмигрантах, Муберг сам переплыл океан, годами жил в Америке и читал тысячи писем,
            которые шведские переселенцы отправляли домой.
          </p>
        </div>
      </section>

      <div id="site-footer" />
    </>
  );
}
