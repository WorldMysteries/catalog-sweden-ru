import { useEffect, useState } from "react";

const CHAPTERS: { file: string; title: string; mins: number }[] = [
  { file: "predislovie.html", title: "Предисловие", mins: 14 },
  { file: "glava-1.html", title: "Глава I", mins: 24 },
  { file: "glava-2.html", title: "Глава II", mins: 28 },
  { file: "glava-3.html", title: "Глава III", mins: 54 },
  { file: "glava-4.html", title: "Глава IV", mins: 44 },
  { file: "glava-5.html", title: "Глава V", mins: 61 },
  { file: "glava-6.html", title: "Глава VI", mins: 12 },
  { file: "glava-7.html", title: "Глава VII", mins: 8 },
  { file: "glava-8.html", title: "Глава VIII", mins: 8 },
  { file: "glava-9.html", title: "Глава IX", mins: 5 },
  { file: "glava-10.html", title: "Глава X", mins: 10 },
  { file: "glava-11.html", title: "Глава XI", mins: 3 },
  { file: "glava-12.html", title: "Глава XII", mins: 9 },
  { file: "glava-13.html", title: "Глава XIII", mins: 11 },
];

const CHARACTERS = [
  {
    name: "Карлсон",
    role: "наёмный работник, главный герой",
    text: "«Маленький четырёхугольный южанин» с голубыми глазами. Приезжает на Хемсё вести хозяйство, полон планов и выдумок — и наживает себе врагов среди тех, кому приносит пользу.",
  },
  {
    name: "Госпожа Флод",
    role: "хозяйка мызы",
    text: "Вдова, оставшаяся после смерти мужа одна с детьми. Бережлива до скупости, но постепенно учится доверять новому работнику: «бросать деньги в море» — не её метод.",
  },
  {
    name: "Клара и Лотта",
    role: "дочери хозяйки",
    text: "Встречают лодку с Карлсоном в весенний вечер: «У тебя дыра в лодке! Заткни-ка!» Старшая — мечтательная, младшая — хозяйственная.",
  },
  {
    name: "Густав",
    role: "сын хозяйки",
    text: "Молодой хозяин и страстный охотник. Поначалу смотрит на Карлсона с подозрением, но постепенно сходится с работниками и приобщается к делу.",
  },
  {
    name: "Норман и Ида",
    role: "работник и служанка",
    text: "Норман ночует с Карлсоном в одной комнате и влюблён в капризную служанку Иду — «капризную, как в период перемены луны».",
  },
];

const QUOTES = [
  {
    text: "Все светлое и радостное в жизни обитателя шхер я попробовал описать в этом романе «Островитяне».",
    source: "Из предисловия автора",
  },
  {
    text: "Далеко, далеко, там, где звезды опускались в море, блеснули красный и зеленый глаза парохода; он тянул за собой длинную вереницу круглых огоньков.",
    source: "Глава V",
  },
  {
    text: "— И сети забрасывают в море, — возразил Карлсон. — И это следует делать, если желаешь что-нибудь приобрести.",
    source: "Глава III",
  },
];

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"];

function Stars() {
  const stars = [
    [8, 12, 1.6, 0], [18, 30, 1.2, 0.6], [27, 8, 1.4, 1.2], [35, 22, 1, 0.3],
    [46, 10, 1.8, 0.9], [55, 26, 1.2, 1.8], [63, 14, 1.5, 0.2], [72, 32, 1, 1.1],
    [81, 9, 1.7, 0.5], [90, 24, 1.3, 1.5], [95, 6, 1.1, 0.8], [40, 38, 1, 2],
  ];
  return (
    <>
      {stars.map(([x, y, r, d], i) => (
        <circle key={i} cx={`${x}%`} cy={`${y}%`} r={r} fill="#e8f4f6" className="star" style={{ animationDelay: `${d}s` }} />
      ))}
    </>
  );
}

function Waves() {
  return (
    <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="wave-drift block h-[140px] w-[110%] md:h-[200px]" aria-hidden="true">
      <path
        fill="#0e2233"
        fillOpacity="0.9"
        d="M0,160 C240,220 480,100 720,160 C960,220 1200,100 1440,160 L1440,320 L0,320 Z"
      />
      <path
        fill="#123049"
        fillOpacity="0.85"
        d="M0,210 C240,150 480,260 720,210 C960,160 1200,260 1440,200 L1440,320 L0,320 Z"
      />
      <path
        fill="#0a1420"
        d="M0,260 C260,300 520,220 780,265 C1040,310 1240,240 1440,275 L1440,320 L0,320 Z"
      />
    </svg>
  );
}

function Nav({ cont }: { cont: { file: string; title: string } | null }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0a1420]/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 font-ui text-sm">
        <a href="index.html" className="mr-2 flex items-center gap-2 font-display text-lg font-semibold text-[#ece7d9]">
          <span aria-hidden="true">🌊</span> Хемсё
        </a>
        <nav className="hidden items-center gap-1 md:flex">
          <a className="rounded-lg px-3 py-2 text-[#b9c4cd] hover:bg-white/5 hover:text-white" href="oglavlenie.html">Оглавление</a>
          <a className="rounded-lg px-3 py-2 text-[#b9c4cd] hover:bg-white/5 hover:text-white" href="personazhi.html">Персонажи</a>
          <a className="rounded-lg px-3 py-2 text-[#b9c4cd] hover:bg-white/5 hover:text-white" href="ob-avtore.html">Об авторе</a>
        </nav>
        <a
          href={cont ? cont.file : "predislovie.html"}
          className="ml-auto rounded-full bg-[#d9a441] px-4 py-2 font-semibold text-[#0a1420] transition hover:bg-[#e8b95c]"
        >
          {cont ? `Продолжить: ${cont.title}` : "Читать роман"}
        </a>
      </div>
    </header>
  );
}

function Hero({ cont }: { cont: { file: string; title: string } | null }) {
  return (
    <section className="relative overflow-hidden pt-14">
      {/* небо: градиент, луна, звёзды */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(1200px_500px_at_70%_-10%,#16324a_0%,#0a1420_60%)]" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <Stars />
        <defs>
          <radialGradient id="moon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fdf6e3" />
            <stop offset="70%" stopColor="#e8dfc4" />
            <stop offset="100%" stopColor="#e8dfc4" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="82%" cy="16%" r="70" fill="url(#moon)" opacity="0.9" />
        <circle cx="82%" cy="16%" r="38" fill="#f4ecd6" />
      </svg>

      <div className="relative mx-auto max-w-6xl px-4 pb-40 pt-20 md:pt-28">
        <p className="font-ui text-xs font-semibold uppercase tracking-[0.25em] text-[#82c9d2]">
          Август Стриндберг · роман · 1887
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl font-bold leading-[1.05] text-[#f3eee0] md:text-7xl">
          Люди с&nbsp;острова <span className="italic text-[#d9a441]">Хемсё</span>
        </h1>
        <p className="mt-3 font-ui text-sm text-[#82c9d2]">«Островитяне» · Hemsöborna</p>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#c9d2d8]">
          После смерти старого Флода его вдова осталась одна на мызе среди стокгольмских шхер.
          На помощь нанимают Карлсона — деятельного чужака, которого островитяне принимают
          с недоверием. Юмористический и тёплый роман о море, труде, любви и человеческой
          природе: сатира мещанских нравов и идиллия архипелага в одном переплёте.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3 font-ui">
          <a
            href={cont ? cont.file : "predislovie.html"}
            className="rounded-full bg-[#d9a441] px-6 py-3 font-semibold text-[#0a1420] shadow-lg shadow-[#d9a441]/20 transition hover:bg-[#e8b95c]"
          >
            {cont ? `Продолжить чтение — ${cont.title} →` : "Начать чтение →"}
          </a>
          <a
            href="oglavlenie.html"
            className="rounded-full border border-white/20 px-6 py-3 text-[#ece7d9] transition hover:border-[#82c9d2] hover:text-[#82c9d2]"
          >
            Оглавление
          </a>
          <span className="ml-1 text-sm text-[#8fa0ab]">
            предисловие + 13 глав · около 5 часов чтения · перевод А.&nbsp;В. Владимировой, 1910
          </span>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0">
        <Waves />
      </div>
    </section>
  );
}

function SectionTitle({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="mb-10">
      <p className="font-ui text-xs font-semibold uppercase tracking-[0.25em] text-[#82c9d2]">{kicker}</p>
      <h2 className="mt-3 font-display text-3xl font-bold text-[#f3eee0] md:text-4xl">{title}</h2>
      {sub && <p className="mt-3 max-w-2xl text-[#b9c4cd]">{sub}</p>}
    </div>
  );
}

function About() {
  const cards = [
    {
      t: "Место действия",
      d: "Шхеры к востоку от Стокгольма — архипелаг из гранитных скал, сосен, бухт и островков, где весна приходит на две недели позже, а море всегда чисто и прозрачно.",
    },
    {
      t: "Сюжет",
      d: "Наёмный работник Карлсон приезжает на остров Хемсё и берётся за поле, скот и порядки. Островитяне — хозяйка-вдова, её дети и соседи — сначала видят в нём проходимца, но постепенно признают его правоту.",
    },
    {
      t: "Дух книги",
      d: "Сочетание идиллии и сатиры: комические сцены островного быта, конфликт «сил природы» и «буржуазной цивилизации», любовные линии молодых героев и quiet诗意 шхерной жизни.",
    },
  ];
  return (
    <section id="about" className="relative mx-auto max-w-6xl px-4 py-20">
      <SectionTitle kicker="О книге" title="Роман о шхерах, море и людях" sub="«Островитяне» (1887) — одна из самых светлых книг Стриндберга, написанная с любовью к архипелагу его детства." />
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <div key={c.t} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-[#82c9d2]/40">
            <h3 className="font-display text-xl font-semibold text-[#d9a441]">{c.t}</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#c9d2d8]">{c.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Quotes() {
  return (
    <section className="border-y border-white/10 bg-[#0d1a28]">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <SectionTitle kicker="Из книги" title="Несколько строк из романа" />
        <div className="grid gap-6 md:grid-cols-3">
          {QUOTES.map((q, i) => (
            <blockquote key={i} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="font-display text-lg italic leading-relaxed text-[#ece7d9]">«{q.text.replace(/^«|»$/g, "")}»</p>
              <footer className="mt-4 font-ui text-xs uppercase tracking-widest text-[#82c9d2]">— {q.source}</footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

function Characters() {
  return (
    <section id="chars" className="mx-auto max-w-6xl px-4 py-20">
      <SectionTitle
        kicker="Персонажи"
        title="Кто населяет остров Хемсё"
        sub="От хозяйки мызы до соседского пастора — все вместе они составляют хор островного быта."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CHARACTERS.map((c) => (
          <div key={c.name} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-[#d9a441]/40">
            <h3 className="font-display text-xl font-semibold text-[#f3eee0]">{c.name}</h3>
            <p className="mt-1 font-ui text-[11px] uppercase tracking-[0.15em] text-[#d9a441]">{c.role}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#c9d2d8]">{c.text}</p>
          </div>
        ))}
        <a
          href="personazhi.html"
          className="flex flex-col items-start justify-center rounded-2xl border border-dashed border-[#82c9d2]/40 p-6 font-ui text-[#82c9d2] transition hover:bg-[#82c9d2]/10"
        >
          <span className="font-display text-xl font-semibold">Все персонажи →</span>
          <span className="mt-2 text-sm">Карлсон, Флод, Рундквист, пастор, Рапп и другие</span>
        </a>
      </div>
    </section>
  );
}

function Toc() {
  return (
    <section id="toc" className="border-t border-white/10 bg-[#0d1a28]">
      <div className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <SectionTitle kicker="Содержание" title="Предисловие и тринадцать глав" />
          <a href="oglavlenie.html" className="rounded-full border border-white/20 px-5 py-2 font-ui text-sm text-[#ece7d9] hover:border-[#82c9d2] hover:text-[#82c9d2]">
            Полное оглавление с прогрессом чтения →
          </a>
        </div>
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CHAPTERS.map((c, i) => (
            <li key={c.file}>
              <a
                href={c.file}
                className="group flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 transition hover:border-[#d9a441]/50 hover:bg-white/[0.06]"
              >
                <span className="font-display text-lg font-semibold text-[#82c9d2]">
                  {i === 0 ? "✦" : ROMAN[i - 1]}
                </span>
                <span className="font-ui">
                  <span className="block text-sm font-semibold text-[#ece7d9] group-hover:text-white">{c.title}</span>
                  <span className="block text-xs text-[#8fa0ab]">≈ {c.mins} мин</span>
                </span>
                <span className="ml-auto text-[#d9a441] opacity-0 transition group-hover:opacity-100">→</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#081019]">
      <div className="mx-auto max-w-6xl px-4 py-12 font-ui text-sm text-[#8fa0ab]">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-md">
            <p className="font-display text-lg font-semibold text-[#f3eee0]">Август Стриндберг — «Люди с острова Хемсё»</p>
            <p className="mt-2 leading-relaxed">
              Роман «Островитяне» (Hemsöborna, 1887); перевод Ады Владимировой
              (ПСС изд. В.&nbsp;М.&nbsp;Саблина, т.&nbsp;10, М., 1910) — общественное достояние.
            </p>
          </div>
          <nav className="flex flex-col gap-2">
            <a className="hover:text-[#82c9d2]" href="oglavlenie.html">Оглавление</a>
            <a className="hover:text-[#82c9d2]" href="personazhi.html">Персонажи</a>
            <a className="hover:text-[#82c9d2]" href="ob-avtore.html">Об авторе и книге</a>
            <a className="hover:text-[#82c9d2]" href="predislovie.html">Начать чтение</a>
          </nav>
        </div>
        <div className="mt-8 rounded-xl border border-[#d9a441]/30 bg-[#d9a441]/10 p-4 text-[#e8dfc4]">
          <p>
            Материал из библиотеки{" "}
            <a
              className="font-semibold text-[#e8b95c] hover:underline"
              href="https://UntoldArchive.com/ru"
              target="_blank"
              rel="noopener"
            >
              Untold Archive
            </a>{" "}
            — каталог нерассказанных историй: <em>тайны, расследования, космос, кино</em>.
          </p>
          <a className="mt-1 inline-block font-bold text-[#e8b95c] hover:underline" href="https://UntoldArchive.com/ru" target="_blank" rel="noopener">
            UntoldArchive.com/ru
          </a>
        </div>
        <p className="mt-6 text-xs text-[#5f6f7a]">© Читальный зал острова Хемсё · текст произведения и перевода 1910 года — общественное достояние</p>
      </div>
    </footer>
  );
}

export default function App() {
  const [cont, setCont] = useState<{ file: string; title: string } | null>(null);
  useEffect(() => {
    try {
      const last = localStorage.getItem("hems:last");
      if (last) {
        const ch = CHAPTERS.find((c) => c.file === last);
        if (ch) setCont(ch);
      }
    } catch {
      /* localStorage недоступен */
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0a1420] font-body text-[#ece7d9]">
      <Nav cont={cont} />
      <Hero cont={cont} />
      <About />
      <Quotes />
      <Characters />
      <Toc />
      <Footer />
    </div>
  );
}
