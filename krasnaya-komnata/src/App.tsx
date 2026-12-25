import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Home,
  Info,
  List,
  MapPin,
  Menu,
  Minus,
  Moon,
  Plus,
  Search,
  Sun,
  Type,
  Users,
  X,
  Check,
  ArrowRight,
  Eye,
  Download,
} from "lucide-react";
import { chapters, people, placesList } from "./data/book";

type Theme = "paper" | "night" | "red";
type View =
  | { kind: "catalog" }
  | { kind: "chapter"; id: string }
  | { kind: "characters" }
  | { kind: "about" };

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export default function App() {
  const [view, setView] = useState<View>({ kind: "catalog" });
  const [theme, setTheme] = useState<Theme>(() => load("rr-theme", "paper"));
  const [fontSize, setFontSize] = useState<number>(() => load("rr-font", 19));
  const [bookmarks, setBookmarks] = useState<string[]>(() => load("rr-bookmarks", []));
  const [read, setRead] = useState<string[]>(() => load("rr-read", []));
  const [tocOpen, setTocOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [query, setQuery] = useState("");
  const [scrollPct, setScrollPct] = useState(0);
  const [lastChapter, setLastChapter] = useState<string>(() => load("rr-last", "stockholm"));

  useEffect(() => save("rr-theme", theme), [theme]);
  useEffect(() => save("rr-font", fontSize), [fontSize]);
  useEffect(() => save("rr-bookmarks", bookmarks), [bookmarks]);
  useEffect(() => save("rr-read", read), [read]);
  useEffect(() => save("rr-last", lastChapter), [lastChapter]);

  // hash routing to mimic separate .html pages
  useEffect(() => {
    const parse = () => {
      const h = window.location.hash.replace(/^#\/?/, "");
      if (!h) return setView({ kind: "catalog" });
      if (h === "geroi") return setView({ kind: "characters" });
      if (h === "o-romane") return setView({ kind: "about" });
      const ch = chapters.find((c) => c.slug === h || c.id === h);
      if (ch) setView({ kind: "chapter", id: ch.id });
    };
    parse();
    window.addEventListener("hashchange", parse);
    return () => window.removeEventListener("hashchange", parse);
  }, []);

  const go = (v: View) => {
    if (v.kind === "catalog") window.location.hash = "";
    else if (v.kind === "characters") window.location.hash = "geroi";
    else if (v.kind === "about") window.location.hash = "o-romane";
    else {
      const ch = chapters.find((c) => c.id === v.id);
      window.location.hash = ch ? ch.slug : "";
      setLastChapter(v.id);
    }
    setView(v);
    setTocOpen(false);
    setMobileNav(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const currentChapter = view.kind === "chapter" ? chapters.find((c) => c.id === view.id) : null;
  const currentIdx = currentChapter ? chapters.findIndex((c) => c.id === currentChapter.id) : -1;
  const prevChapter = currentIdx > 0 ? chapters[currentIdx - 1] : null;
  const nextChapter = currentIdx >= 0 && currentIdx < chapters.length - 1 ? chapters[currentIdx + 1] : null;

  const overallPct = Math.round((read.length / chapters.length) * 100);

  // scroll progress in reader
  useEffect(() => {
    if (view.kind !== "chapter") {
      setScrollPct(0);
      return;
    }
    const onScroll = () => {
      const el = document.documentElement;
      const total = el.scrollHeight - el.clientHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
      setScrollPct(pct);
      if (pct > 92 && currentChapter && !read.includes(currentChapter.id)) {
        setRead((r) => [...r, currentChapter.id]);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [view, currentChapter, read]);

  const toggleBookmark = (id: string) =>
    setBookmarks((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]));

  const toggleRead = (id: string) =>
    setRead((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.characters.some((x) => x.toLowerCase().includes(q))
    );
  }, [query]);

  const lastCh = chapters.find((c) => c.id === lastChapter) || chapters[0];

  return (
    <div data-theme={theme} className="min-h-screen" style={{ background: "var(--paper)", color: "var(--ink)" }}>
      {/* top progress */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 progress-track">
        <div
          className="h-full progress-fill"
          style={{ width: `${view.kind === "chapter" ? scrollPct : overallPct}%` }}
        />
      </div>

      {/* header */}
      <header className="sticky top-1 z-40 border-b" style={{ background: "var(--paper)", borderColor: "var(--line)" }}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-3">
            <button onClick={() => go({ kind: "catalog" })} className="flex items-center gap-3 text-left">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg text-white" style={{ background: "var(--red)" }}>
                <BookOpen className="h-5 w-5" />
              </span>
              <span className="leading-tight">
                <span className="block font-serif-display text-[17px] font-bold tracking-tight">Красная комната</span>
                <span className="block text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--ink-soft)" }}>
                  Август Стриндберг · 1879
                </span>
              </span>
            </button>

            <nav className="hidden items-center gap-1 md:flex">
              <NavBtn active={view.kind === "catalog"} onClick={() => go({ kind: "catalog" })} icon={<Home className="h-4 w-4" />} label="Оглавление" />
              <NavBtn active={view.kind === "chapter"} onClick={() => go({ kind: "chapter", id: lastCh.id })} icon={<BookOpen className="h-4 w-4" />} label="Продолжить чтение" />
              <NavBtn active={view.kind === "characters"} onClick={() => go({ kind: "characters" })} icon={<Users className="h-4 w-4" />} label="Герои и места" />
              <NavBtn active={view.kind === "about"} onClick={() => go({ kind: "about" })} icon={<Info className="h-4 w-4" />} label="О романе" />
            </nav>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1 rounded-full border p-1 sm:flex" style={{ borderColor: "var(--line)" }}>
                <ThemeBtn active={theme === "paper"} onClick={() => setTheme("paper")} icon={<Sun className="h-4 w-4" />} label="Бумага" />
                <ThemeBtn active={theme === "night"} onClick={() => setTheme("night")} icon={<Moon className="h-4 w-4" />} label="Ночь" />
                <ThemeBtn active={theme === "red"} onClick={() => setTheme("red")} icon={<Eye className="h-4 w-4" />} label="Красная" />
              </div>
              <button
                onClick={() => setMobileNav((v) => !v)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border md:hidden"
                style={{ borderColor: "var(--line)" }}
                aria-label="Меню"
              >
                {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {mobileNav && (
            <div className="border-t pb-4 pt-3 md:hidden" style={{ borderColor: "var(--line)" }}>
              <div className="grid gap-1">
                <MobileNavBtn onClick={() => go({ kind: "catalog" })} label="Оглавление" />
                <MobileNavBtn onClick={() => go({ kind: "chapter", id: lastCh.id })} label="Продолжить чтение" />
                <MobileNavBtn onClick={() => go({ kind: "characters" })} label="Герои и места" />
                <MobileNavBtn onClick={() => go({ kind: "about" })} label="О романе" />
              </div>
              <div className="mt-3 flex items-center gap-1">
                <span className="text-xs" style={{ color: "var(--ink-soft)" }}>Тема:</span>
                <button onClick={() => setTheme("paper")} className="rounded-full border px-3 py-1 text-xs" style={{ borderColor: "var(--line)" }}>Бумага</button>
                <button onClick={() => setTheme("night")} className="rounded-full border px-3 py-1 text-xs" style={{ borderColor: "var(--line)" }}>Ночь</button>
                <button onClick={() => setTheme("red")} className="rounded-full border px-3 py-1 text-xs" style={{ borderColor: "var(--line)" }}>Красная</button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* main */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {view.kind === "catalog" && (
          <Catalog
            overallPct={overallPct}
            readCount={read.length}
            bookmarks={bookmarks}
            filtered={filtered}
            query={query}
            setQuery={setQuery}
            go={go}
            toggleBookmark={toggleBookmark}
            lastCh={lastCh}
          />
        )}

        {view.kind === "chapter" && currentChapter && (
          <Reader
            chapter={currentChapter}
            prev={prevChapter}
            next={nextChapter}
            fontSize={fontSize}
            setFontSize={setFontSize}
            bookmarked={bookmarks.includes(currentChapter.id)}
            onBookmark={() => toggleBookmark(currentChapter.id)}
            isRead={read.includes(currentChapter.id)}
            onToggleRead={() => toggleRead(currentChapter.id)}
            go={go}
            onOpenToc={() => setTocOpen(true)}
          />
        )}

        {view.kind === "characters" && <Characters go={go} />}
        {view.kind === "about" && <About go={go} />}
      </main>

      {/* footer */}
      <footer className="mt-16 border-t" style={{ borderColor: "var(--line)" }}>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-md">
              <p className="font-serif-display text-lg font-bold">Красная комната</p>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
                Август Стриндберг, 1879. Очерки из жизни художников и литераторов. Многостраничное издание: 29 глав, словарь героев и мест, лента прогресса, закладки и три темы оформления.
              </p>
              <p className="mt-3 text-xs" style={{ color: "var(--ink-soft)" }}>
                Прочитано глав: {read.length} из {chapters.length} · Закладок: {bookmarks.length}
              </p>
            </div>
            <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <button onClick={() => go({ kind: "catalog" })} className="link-red">Оглавление</button>
              <button onClick={() => go({ kind: "chapter", id: chapters[0].id })} className="link-red">Начало чтения</button>
              <button onClick={() => go({ kind: "characters" })} className="link-red">Герои и места</button>
              <button onClick={() => go({ kind: "about" })} className="link-red">О романе</button>
            </nav>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-xs" style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}>
            <span>«Красная комната» (Röda rummet) — Август Стриндберг, 1879.</span>
            <span>Каждая глава — отдельная страница · Работает автономно в любом браузере</span>
          </div>
        </div>
      </footer>

      {/* TOC drawer */}
      {tocOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setTocOpen(false)} />
          <aside
            className="relative flex h-full w-[320px] max-w-[88vw] flex-col border-r shadow-2xl"
            style={{ background: "var(--paper)", borderColor: "var(--line)" }}
          >
            <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: "var(--line)" }}>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <List className="h-4 w-4" /> Оглавление
              </p>
              <button onClick={() => setTocOpen(false)} className="rounded-lg border p-1.5" style={{ borderColor: "var(--line)" }} aria-label="Закрыть">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="toc-scroll flex-1 overflow-y-auto p-2">
              {chapters.map((c) => {
                const active = currentChapter?.id === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => go({ kind: "chapter", id: c.id })}
                    className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left"
                    style={{ background: active ? "var(--paper-2)" : "transparent" }}
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold" style={{ background: active ? "var(--red)" : "var(--paper-2)", color: active ? "#fff" : "var(--ink)" }}>
                      {c.num}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{c.title}</span>
                      <span className="block text-xs" style={{ color: "var(--ink-soft)" }}>{c.file}</span>
                    </span>
                    {read.includes(c.id) && <Check className="ml-auto mt-1 h-4 w-4 shrink-0" style={{ color: "var(--red)" }} />}
                    {bookmarks.includes(c.id) && <Bookmark className="ml-auto mt-1 h-4 w-4 shrink-0" style={{ color: "var(--red)" }} />}
                  </button>
                );
              })}
            </div>
            <div className="border-t p-3 text-xs" style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}>
              Прочитано: {read.length} / {chapters.length} · {overallPct}%
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function NavBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm"
      style={active ? { background: "var(--red)", color: "#fff" } : { color: "var(--ink-soft)" }}
    >
      {icon}
      {label}
    </button>
  );
}
function MobileNavBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} className="rounded-xl border px-4 py-2.5 text-left text-sm" style={{ borderColor: "var(--line)" }}>
      {label}
    </button>
  );
}
function ThemeBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="flex h-7 w-7 items-center justify-center rounded-full"
      style={active ? { background: "var(--red)", color: "#fff" } : { color: "var(--ink-soft)" }}
    >
      {icon}
    </button>
  );
}

function Catalog({
  overallPct,
  readCount,
  bookmarks,
  filtered,
  query,
  setQuery,
  go,
  toggleBookmark,
  lastCh,
}: {
  overallPct: number;
  readCount: number;
  bookmarks: string[];
  filtered: typeof chapters;
  query: string;
  setQuery: (v: string) => void;
  go: (v: View) => void;
  toggleBookmark: (id: string) => void;
  lastCh: (typeof chapters)[number];
}) {
  return (
    <div className="pb-4">
      {/* hero */}
      <section className="grid gap-8 py-10 md:grid-cols-[1.2fr_0.8fr] md:py-14">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: "var(--red)" }}>
            Август Стриндберг · Röda rummet · 1879
          </p>
          <h1 className="mt-3 font-serif-display text-5xl font-black leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            Красная
            <br />
            комната
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--ink-soft)" }}>
            Очерки из жизни художников и литераторов. Многостраничное издание романа: двадцать девять глав — от Коллегии чиновничьих окладов до Красной комнаты ресторана Берна, — словарь героев и мест, лента прогресса, закладки и три темы оформления.
          </p>
          <blockquote className="mt-6 border-l-4 pl-4" style={{ borderColor: "var(--red)" }}>
            <p className="font-reading text-lg italic leading-relaxed">
              «Все свободные вечера эта нищая братия проводит в Красной комнате — зале ресторана Берна, — где встречается стокгольмская молодёжь, которая уже покинула родительский кров, но ещё не обзавелась собственной крышей над головой».
            </p>
          </blockquote>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={() => go({ kind: "chapter", id: chapters[0].id })} className="btn-red flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold">
              Начать чтение <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={() => go({ kind: "chapter", id: lastCh.id })} className="flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold" style={{ borderColor: "var(--line)" }}>
              <BookOpen className="h-4 w-4" /> Продолжить: {lastCh.title}
            </button>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3 max-w-lg">
            <Stat label="Глав" value="29" />
            <Stat label="Прочитано" value={`${readCount}`} />
            <Stat label="Закладок" value={`${bookmarks.length}`} />
          </div>
          <div className="mt-4 max-w-lg">
            <div className="flex items-center justify-between text-xs" style={{ color: "var(--ink-soft)" }}>
              <span>Общий прогресс</span>
              <span>{overallPct}%</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full progress-track">
              <div className="h-full progress-fill" style={{ width: `${overallPct}%` }} />
            </div>
          </div>
        </div>

        <aside className="card rounded-3xl p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--red)" }}>Как читать</p>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
            <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--red)" }} /> Каждая глава — отдельная страница. Переход — кнопками «Назад / Вперёд» внизу главы.</li>
            <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--red)" }} /> Размер шрифта, тема и закладки сохраняются в браузере и работают автономно.</li>
            <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--red)" }} /> В начале каждой главы — ключевая сцена и список действующих лиц.</li>
          </ul>
          <div className="mt-5 rounded-2xl p-4" style={{ background: "var(--paper-2)" }}>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>Навигация</p>
            <div className="mt-2 flex flex-wrap gap-2 text-sm">
              <button onClick={() => go({ kind: "catalog" })} className="link-red">оглавление</button>
              <span style={{ color: "var(--ink-soft)" }}>·</span>
              <button onClick={() => go({ kind: "chapter", id: chapters[0].id })} className="link-red">начало чтения</button>
              <span style={{ color: "var(--ink-soft)" }}>·</span>
              <button onClick={() => go({ kind: "characters" })} className="link-red">герои и места</button>
              <span style={{ color: "var(--ink-soft)" }}>·</span>
              <button onClick={() => go({ kind: "about" })} className="link-red">о романе</button>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs" style={{ color: "var(--ink-soft)" }}>
            <FileText className="h-4 w-4" />
            <span>29 страниц глав + герои + о романе · каждая глава — отдельный файл</span>
          </div>
        </aside>
      </section>

      {/* search */}
      <section className="card rounded-2xl p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex flex-1 items-center gap-2 rounded-xl border px-3 py-2.5" style={{ borderColor: "var(--line)", background: "var(--paper)" }}>
            <Search className="h-4 w-4 shrink-0" style={{ color: "var(--ink-soft)" }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти главу, героя или место…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--ink-soft)]"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Очистить" className="rounded-full p-1">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          <p className="text-xs" style={{ color: "var(--ink-soft)" }}>
            Найдено глав: {filtered.length}
          </p>
        </div>
      </section>

      {/* chapters */}
      <section className="mt-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif-display text-2xl font-bold sm:text-3xl">Роман — двадцать девять глав</h2>
            <p className="mt-1 text-sm" style={{ color: "var(--ink-soft)" }}>
              От Коллегии чиновничьих окладов до «Обзора». Каждая глава — отдельная страница с ключевой сценой.
            </p>
          </div>
          <span className="hidden rounded-full border px-3 py-1 text-xs sm:block" style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}>
            29 страниц чтения
          </span>
        </div>

        <ol className="mt-5 grid gap-3 md:grid-cols-2">
          {filtered.map((c) => {
            const bm = bookmarks.includes(c.id);
            return (
              <li key={c.id} className="card card-hover rounded-2xl p-4 sm:p-5">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: "var(--red)" }}>
                    {c.num}
                  </span>
                  <div className="min-w-0 flex-1">
                    <button onClick={() => go({ kind: "chapter", id: c.id })} className="text-left">
                      <span className="block text-base font-semibold leading-snug hover:underline" style={{ textUnderlineOffset: "4px" }}>
                        Глава {c.num}. {c.title}
                      </span>
                    </button>
                    <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>{c.desc}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs" style={{ color: "var(--ink-soft)" }}>
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {c.minutes} мин</span>
                      <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {c.characters.length}</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {c.places[0]}</span>
                      <span className="rounded-full border px-2 py-0.5 font-mono text-[11px]" style={{ borderColor: "var(--line)" }}>{c.file}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleBookmark(c.id)}
                    aria-label={bm ? "Убрать закладку" : "Добавить закладку"}
                    className="rounded-lg border p-2"
                    style={{ borderColor: "var(--line)", color: bm ? "var(--red)" : "var(--ink-soft)" }}
                  >
                    {bm ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
        {filtered.length === 0 && (
          <p className="mt-6 rounded-2xl border p-6 text-center text-sm" style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}>
            Ничего не найдено. Попробуйте другой запрос.
          </p>
        )}
      </section>

      {/* afterword */}
      <section className="mt-10 card rounded-3xl p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--red)" }}>Послесловие</p>
        <h3 className="mt-2 font-serif-display text-2xl font-bold">Судьба романа: приём, скандал, наследие</h3>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed sm:text-base" style={{ color: "var(--ink-soft)" }}>
          «Красная комната» вышла в 1879 году и была встречена в Швеции смешанно, а в Дании — с восторгом: Стриндберга назвали гением. Эдвард Брандес писал, что роман «заставляет читателя присоединиться к борьбе против лицемерия и реакции». В 1882 году издатель настоял на эпилоге о женитьбе Арвида. Роман считается первым современным шведским романом.
        </p>
        <button onClick={() => go({ kind: "about" })} className="link-red mt-4 inline-flex items-center gap-1 text-sm font-semibold">
          Читать послесловие <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card rounded-2xl px-4 py-3 text-center">
      <p className="font-serif-display text-2xl font-bold">{value}</p>
      <p className="text-xs uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>{label}</p>
    </div>
  );
}

function Reader({
  chapter,
  prev,
  next,
  fontSize,
  setFontSize,
  bookmarked,
  onBookmark,
  isRead,
  onToggleRead,
  go,
  onOpenToc,
}: {
  chapter: (typeof chapters)[number];
  prev: (typeof chapters)[number] | null;
  next: (typeof chapters)[number] | null;
  fontSize: number;
  setFontSize: (n: number) => void;
  bookmarked: boolean;
  onBookmark: () => void;
  isRead: boolean;
  onToggleRead: () => void;
  go: (v: View) => void;
  onOpenToc: () => void;
}) {
  const sizes = [17, 19, 21, 23];
  const idx = sizes.indexOf(fontSize);
  const dec = () => setFontSize(sizes[Math.max(0, idx - 1)]);
  const inc = () => setFontSize(sizes[Math.min(sizes.length - 1, idx + 1)]);

  return (
    <div className="pb-6">
      {/* breadcrumbs + toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b py-4" style={{ borderColor: "var(--line)" }}>
        <nav className="flex flex-wrap items-center gap-1.5 text-sm" style={{ color: "var(--ink-soft)" }}>
          <button onClick={() => go({ kind: "catalog" })} className="link-red">оглавление</button>
          <span>/</span>
          <span>глава {chapter.num}</span>
          <span className="hidden font-mono text-xs sm:inline">· {chapter.file}</span>
        </nav>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={onOpenToc} className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: "var(--line)" }}>
            <List className="h-4 w-4" /> Оглавление
          </button>
          <div className="flex items-center gap-1 rounded-full border p-1" style={{ borderColor: "var(--line)" }}>
            <button onClick={dec} disabled={idx <= 0} className="flex h-7 w-7 items-center justify-center rounded-full disabled:opacity-40" aria-label="Меньше шрифт">
              <Minus className="h-4 w-4" />
            </button>
            <span className="flex items-center gap-1 px-1 text-xs font-semibold">
              <Type className="h-4 w-4" /> {fontSize}
            </span>
            <button onClick={inc} disabled={idx >= sizes.length - 1} className="flex h-7 w-7 items-center justify-center rounded-full disabled:opacity-40" aria-label="Больше шрифт">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button onClick={onBookmark} className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: "var(--line)", color: bookmarked ? "var(--red)" : "inherit" }}>
            {bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            {bookmarked ? "В закладках" : "Закладка"}
          </button>
          <button onClick={onToggleRead} className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: "var(--line)", color: isRead ? "var(--red)" : "inherit" }}>
            <Check className="h-4 w-4" /> {isRead ? "Прочитано" : "Прочитано?"}
          </button>
        </div>
      </div>

      {/* article */}
      <article className="mx-auto max-w-[720px] py-8 sm:py-10">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.28em]" style={{ color: "var(--red)" }}>
          Глава {chapter.num} из 29
        </p>
        <h1 className="mt-3 text-center font-serif-display text-4xl font-black leading-tight tracking-tight sm:text-5xl">
          {chapter.title}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-center text-base leading-relaxed" style={{ color: "var(--ink-soft)" }}>
          {chapter.desc}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs" style={{ color: "var(--ink-soft)" }}>
          <span className="chip flex items-center gap-1 rounded-full px-3 py-1"><Clock className="h-3.5 w-3.5" /> {chapter.minutes} мин чтения</span>
          <span className="chip flex items-center gap-1 rounded-full px-3 py-1"><Users className="h-3.5 w-3.5" /> {chapter.characters.join(", ")}</span>
          <span className="chip flex items-center gap-1 rounded-full px-3 py-1"><MapPin className="h-3.5 w-3.5" /> {chapter.places.join(" · ")}</span>
        </div>

        <div className="mt-8 rounded-2xl border-l-4 p-5" style={{ borderColor: "var(--red)", background: "var(--paper-2)" }}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--red)" }}>Ключевая сцена</p>
          <p className="mt-2 font-reading text-lg italic leading-relaxed">{chapter.keyScene}</p>
        </div>

        <div className="reader-body mt-8" style={{ fontSize: `${fontSize}px` }}>
          {chapter.paragraphs.map((p, i) => (
            <p key={i} className={i === 0 ? "dropcap" : ""}>{p}</p>
          ))}
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          <div className="card rounded-2xl p-4">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>Действующие лица</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {chapter.characters.map((n) => (
                <button key={n} onClick={() => go({ kind: "characters" })} className="chip rounded-full px-3 py-1 text-xs hover:underline">{n}</button>
              ))}
            </div>
          </div>
          <div className="card rounded-2xl p-4">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>Места</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {chapter.places.map((n) => (
                <span key={n} className="chip rounded-full px-3 py-1 text-xs">{n}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm" style={{ borderColor: "var(--line)" }}>
          <span className="flex items-center gap-2" style={{ color: "var(--ink-soft)" }}>
            <FileText className="h-4 w-4" /> Страница: <span className="font-mono text-xs">{chapter.file}</span>
          </span>
          <a href={`/${chapter.file}`} target="_blank" rel="noreferrer" className="link-red flex items-center gap-1 font-semibold">
            <Download className="h-4 w-4" /> Открыть как .html
          </a>
        </div>
      </article>

      {/* prev / next */}
      <nav className="mx-auto grid max-w-[720px] gap-3 pb-10 sm:grid-cols-2">
        {prev ? (
          <button onClick={() => go({ kind: "chapter", id: prev.id })} className="card card-hover rounded-2xl p-4 text-left">
            <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>
              <ChevronLeft className="h-4 w-4" /> Назад
            </span>
            <span className="mt-1 block font-serif-display text-lg font-bold leading-snug">
              Глава {prev.num}. {prev.title}
            </span>
            <span className="mt-1 block text-xs" style={{ color: "var(--ink-soft)" }}>{prev.file}</span>
          </button>
        ) : (
          <button onClick={() => go({ kind: "catalog" })} className="card card-hover rounded-2xl p-4 text-left">
            <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>
              <ChevronLeft className="h-4 w-4" /> К оглавлению
            </span>
            <span className="mt-1 block font-serif-display text-lg font-bold">Все 29 глав</span>
          </button>
        )}
        {next ? (
          <button onClick={() => go({ kind: "chapter", id: next.id })} className="card card-hover rounded-2xl p-4 text-right">
            <span className="flex items-center justify-end gap-1 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>
              Вперёд <ChevronRight className="h-4 w-4" />
            </span>
            <span className="mt-1 block font-serif-display text-lg font-bold leading-snug">
              Глава {next.num}. {next.title}
            </span>
            <span className="mt-1 block text-xs" style={{ color: "var(--ink-soft)" }}>{next.file}</span>
          </button>
        ) : (
          <button onClick={() => go({ kind: "about" })} className="card card-hover rounded-2xl p-4 text-right">
            <span className="flex items-center justify-end gap-1 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>
              К послесловию <ChevronRight className="h-4 w-4" />
            </span>
            <span className="mt-1 block font-serif-display text-lg font-bold">О романе</span>
          </button>
        )}
      </nav>
    </div>
  );
}

function Characters({ go }: { go: (v: View) => void }) {
  return (
    <div className="py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: "var(--red)" }}>Словарь героев и мест</p>
      <h1 className="mt-2 font-serif-display text-4xl font-black tracking-tight sm:text-5xl">Герои и места</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed" style={{ color: "var(--ink-soft)" }}>
        Кто есть кто в «Красной комнате»: художники, писатели, актёры и учёные, которые по вечерам собираются в зале ресторана Берна, — и места Стокгольма, где они пытаются выжить.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {people.map((p) => (
          <article key={p.name} className="card card-hover rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: "var(--red)" }}>
                {p.initials}
              </span>
              <div>
                <h3 className="font-serif-display text-lg font-bold leading-tight">{p.name}</h3>
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--red)" }}>{p.role}</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>{p.desc}</p>
          </article>
        ))}
      </div>

      <section className="mt-10 card rounded-3xl p-6 sm:p-8">
        <h2 className="font-serif-display text-2xl font-bold">Места романа</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {placesList.map((pl) => (
            <li key={pl} className="flex gap-2 text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--red)" }} />
              <span>{pl}</span>
            </li>
          ))}
        </ul>
        <button onClick={() => go({ kind: "chapter", id: chapters[0].id })} className="btn-red mt-6 flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold">
          Начать чтение <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}

function About({ go }: { go: (v: View) => void }) {
  return (
    <div className="mx-auto max-w-[760px] py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: "var(--red)" }}>Послесловие издания</p>
      <h1 className="mt-2 font-serif-display text-4xl font-black tracking-tight sm:text-5xl">О романе</h1>

      <div className="reader-body mt-6" style={{ fontSize: "18px" }}>
        <p className="dropcap">
          «Красная комната» (Röda rummet) — роман Августа Стриндберга, впервые опубликованный в 1879 году. Это сатира на стокгольмское общество и, по словам критиков, первый современный шведский роман. Стриндберг писал его с февраля по ноябрь 1879 года, живя в бедности, — и отразил в нём собственный опыт.
        </p>
        <p>
          Главный герой, молодой чиновник Арвид Фальк, бросает службу в Коллегии чиновничьих окладов ради литературы и журналистики. Он движется по различным социальным кругам — политика, издательское дело, театр, благотворительность, бизнес — и везде находит лицемерие и коррупцию. Убежище он находит в Красной комнате ресторана Берна, где по вечерам собирается богема: художники, писатели, актёры и учёные.
        </p>
        <p>
          Роман построен как серия эпизодов-спусков: каждая глава — новое «акционерное общество» (газетное, страховое, театральное), в котором Арвид обнаруживает, что «красивые слова» служат маской для хищнических интересов. Стриндберг считал произведение документальным: случаи и факты были заимствованы из реальной действительности, из газетной хроники и протоколов риксдага.
        </p>
        <p>
          В Швеции роман был встречен смешанно, в Дании — с восторгом. Эдвард Брандес писал, что он «заставляет читателя присоединиться к борьбе против лицемерия и реакции». В 1882 году издатель, недовольный «нулевым финалом», настоял на эпилоге о женитьбе Арвида. Суть финала, по мнению критиков, — в «завесе перед неизвестным»: путь героя от универсального символа к реальному человеку.
        </p>
        <p>
          Последние главы писались по свежим следам сундсвальской стачки лесорубов. Стриндберг читал в это время «Манифест Коммунистической партии» и в черновике называл газету «Красный призрак». В 1880-х он начал изучение «Капитала» Маркса. Надежды Стриндберг возлагал на людей труда: «по сравнению с рабочим движением буржуазная политика гроша медного не стоит».
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="card rounded-2xl p-4 text-center">
          <p className="font-serif-display text-2xl font-bold">1879</p>
          <p className="text-xs uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>Первый выход</p>
        </div>
        <div className="card rounded-2xl p-4 text-center">
          <p className="font-serif-display text-2xl font-bold">29</p>
          <p className="text-xs uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>Глав</p>
        </div>
        <div className="card rounded-2xl p-4 text-center">
          <p className="font-serif-display text-2xl font-bold">1882</p>
          <p className="text-xs uppercase tracking-widest" style={{ color: "var(--ink-soft)" }}>Эпилог</p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border p-5" style={{ borderColor: "var(--line)", background: "var(--paper-2)" }}>
        <p className="text-sm leading-relaxed" style={{ color: "var(--ink-soft)" }}>
          Деление на главы — как в оригинале. Каждая страница этого издания — подробный пересказ главы с ключевой сценой и списком действующих лиц, сверенный с русским переводом К. Телятникова и справочными разборами. Темы оформления, размер шрифта и закладки сохраняются в вашем браузере и работают автономно.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button onClick={() => go({ kind: "catalog" })} className="btn-red flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
            <BookOpen className="h-4 w-4" /> К оглавлению
          </button>
          <button onClick={() => go({ kind: "characters" })} className="flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold" style={{ borderColor: "var(--line)" }}>
            <Users className="h-4 w-4" /> Герои и места
          </button>
        </div>
      </div>
    </div>
  );
}

// keep ref unused warning away
export const _useRef = useRef;
