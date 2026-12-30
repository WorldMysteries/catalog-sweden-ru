import React, { useMemo } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Feather,
  Library,
  Quote,
  Sparkles,
} from 'lucide-react';
import { BOOK_META, CHAPTERS } from '../data/bookData';
import { BookmarkItem, ChapterProgress, PageSlug } from '../types/reader';

interface CoverPageProps {
  progressMap: Record<string, ChapterProgress>;
  bookmarks: BookmarkItem[];
  lastVisitedPage: PageSlug | null;
  onNavigate: (slug: PageSlug, anchorId?: string) => void;
}

const SNOW_MOTES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 96}%`,
  top: `${(i * 13) % 65}%`,
  size: 2.5 + (i % 3) * 1.4,
  duration: `${7 + (i % 5) * 2.4}s`,
  delay: `${(i % 6) * 0.9}s`,
}));

export const CoverPage: React.FC<CoverPageProps> = ({
  progressMap,
  bookmarks,
  lastVisitedPage,
  onNavigate,
}) => {
  const completedCount = useMemo(
    () => CHAPTERS.filter((c) => progressMap[c.slug]?.completed).length,
    [progressMap]
  );

  const resumeSlug = useMemo<PageSlug>(() => {
    if (
      lastVisitedPage &&
      lastVisitedPage !== 'index.html' &&
      CHAPTERS.some((c) => c.slug === lastVisitedPage)
    ) {
      return lastVisitedPage;
    }
    const firstIncomplete = CHAPTERS.find((c) => !progressMap[c.slug]?.completed);
    return (firstIncomplete?.slug ?? 'prologue.html') as PageSlug;
  }, [lastVisitedPage, progressMap]);

  const resumeChapter = CHAPTERS.find((c) => c.slug === resumeSlug) ?? CHAPTERS[0];
  const hasStarted = Object.keys(progressMap).length > 0;

  return (
    <div className="animate-editorial-in pt-16">
      {/* Atmospheric Nordic Hero */}
      <section className="nordic-hero-mesh relative overflow-hidden text-[#F7F2E9]">
        {/* Subtle drifting Nordic snow motes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {SNOW_MOTES.map((m) => (
            <span
              key={m.id}
              className="snow-mote absolute rounded-full bg-white/75"
              style={{
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                animationDuration: m.duration,
                animationDelay: m.delay,
              }}
            />
          ))}
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Editorial Title Column */}
            <div className="lg:col-span-6">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-md">
                <Feather className="h-3.5 w-3.5 text-[#F1B95B]" />
                <span>Фредрик Бакман</span>
                <span className="opacity-45">•</span>
                <span className="text-[#D6C2F0]">{BOOK_META.originalTitle}</span>
              </div>

              <h1 className="font-display mt-5 text-5xl font-bold leading-[1.03] tracking-tight text-[#FBF7EF] sm:text-6xl lg:text-7xl">
                Вторая жизнь Уве
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#E3DDD2] sm:text-lg">
                {BOOK_META.tagline}
              </p>

              {/* Metadata Strip */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#D6CEC2]">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-[#E4A948]" />
                  10 глав + карта и заметки
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#B48CE6]" />
                  ~{BOOK_META.totalReadingMinutes} минут чтения
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[#E06C62]" />
                  Режимы бумаги, шрифтов и закладок
                </span>
              </div>

              {/* Primary CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href={resumeSlug}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(resumeSlug);
                  }}
                  className="group inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-bold text-[#FBF7EF] shadow-lg transition-all hover:-translate-y-0.5"
                  style={{
                    background:
                      'linear-gradient(135deg, #B8392E 0%, #C88424 100%)',
                    boxShadow: '0 14px 30px -10px rgba(184, 57, 46, 0.55)',
                  }}
                >
                  <BookOpen className="h-4 w-4" />
                  <span>
                    {hasStarted
                      ? `Продолжить: ${resumeChapter.label}`
                      : 'Начать чтение · Пролог'}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </a>

                <a
                  href="characters.html"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('characters.html');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-[#FBF7EF] backdrop-blur-md transition-colors hover:bg-white/18"
                >
                  <Compass className="h-4 w-4 text-[#E4A948]" />
                  <span>Карта квартала и герои</span>
                </a>
              </div>

              {/* Quick Resume Hint */}
              {hasStarted && (
                <div className="mt-5 inline-flex items-center gap-3 rounded-xl border border-white/15 bg-black/20 px-4 py-2.5 text-xs text-[#E7DFD3] backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-[#57B08A]" />
                  <span>
                    Прочитано глав: <strong>{completedCount}</strong> из{' '}
                    <strong>{CHAPTERS.length}</strong>
                    {bookmarks.length > 0 && (
                      <>
                        {' '}
                        · Закладок: <strong>{bookmarks.length}</strong>
                      </>
                    )}
                  </span>
                </div>
              )}
            </div>

            {/* Illustrated Bookplate Frame */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-xl">
                {/* Decorative Lilac & Amber Frame Glow */}
                <div
                  className="pointer-events-none absolute -inset-3 rounded-3xl opacity-65 blur-2xl"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(180, 140, 230, 0.35), rgba(228, 169, 72, 0.28), rgba(158, 47, 38, 0.32))',
                  }}
                />
                <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-[#142334] shadow-2xl">
                  <img
                    src="./images/hero-nordic-street.jpg"
                    alt="Зимний шведский квартал таунхаусов и старый Сааб под навесом — иллюстрация к роману Вторая жизнь Уве"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(16,36,54,0.08) 0%, rgba(16,36,54,0.2) 55%, rgba(14,23,34,0.88) 100%)',
                    }}
                  />
                  <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-2 p-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <div className="font-mono-archive text-[10px] uppercase tracking-[0.22em] text-[#F1B95B]">
                        Жилой квартал · Без четверти восемь
                      </div>
                      <div className="font-display mt-0.5 text-xl font-semibold italic text-[#FBF7EF]">
                        «Запрещено ездить с машинами. Запрещено парковаться с прицепами.»
                      </div>
                    </div>
                    <a
                      href="prologue.html"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('prologue.html');
                      }}
                      className="shrink-0 rounded-lg border border-white/25 bg-white/12 px-3 py-1.5 text-xs font-semibold text-[#FBF7EF] backdrop-blur-sm transition-colors hover:bg-white/25"
                    >
                      Открыть пролог →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Iconic Quotes Strip */}
      <section
        className="border-b py-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-center justify-between">
            <div
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"
              style={{ color: 'var(--accent-falu)' }}
            >
              <Quote className="h-4 w-4" />
              <span>Ключевые мотивы романа</span>
            </div>
            <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              Нажмите на цитату, чтобы перейти к главе
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-4">
            {BOOK_META.notableQuotes.map((q, idx) => {
              const accents = [
                'var(--accent-lilac)',
                'var(--accent-saab)',
                'var(--accent-falu)',
                'var(--accent-pine)',
              ];
              const accent = accents[idx % accents.length];
              return (
                <a
                  key={idx}
                  href={q.chapterSlug}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(q.chapterSlug as PageSlug);
                  }}
                  className="group flex flex-col justify-between rounded-xl p-4 transition-all hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)',
                    borderTop: `3px solid ${accent}`,
                  }}
                >
                  <p
                    className="font-display text-base italic leading-snug"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {q.text}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs font-semibold">
                    <span style={{ color: accent }}>{q.chapterLabel}</span>
                    <span
                      className="inline-flex items-center gap-1 opacity-70 transition-transform group-hover:translate-x-0.5"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      Читать <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Complete Multi-Page Chapter Catalog */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div
              className="font-mono-archive text-xs font-semibold uppercase tracking-widest"
              style={{ color: 'var(--accent-saab)' }}
            >
              Полное содержание по страницам
            </div>
            <h2 className="font-display mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              Главы издания
            </h2>
            <p
              className="mt-1.5 max-w-2xl text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Каждая глава оформлена как отдельная страница для спокойного,
              вдумчивого чтения — с сохранением позиции, закладками и выбором
              типографики.
            </p>
          </div>

          <div
            className="font-mono-archive rounded-xl px-3.5 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--ink-secondary)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            Готово: {completedCount} / {CHAPTERS.length} глав
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CHAPTERS.map((chapter) => {
            const prog = progressMap[chapter.slug];
            const pct = prog?.scrollPercent ?? 0;
            const isDone = Boolean(prog?.completed);

            return (
              <a
                key={chapter.slug}
                href={chapter.slug}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(chapter.slug as PageSlug);
                }}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-1"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  {/* Chapter Illustration Header */}
                  <div className="relative h-36 overflow-hidden">
                    <img
                      src={chapter.illustration}
                      alt={chapter.illustrationCaption}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(16,26,38,0.12) 0%, rgba(16,26,38,0.72) 100%)',
                      }}
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span
                        className="font-mono-archive rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm"
                        style={{ backgroundColor: chapter.accentHex }}
                      >
                        {chapter.label}
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#2A6049]/90 px-2 py-0.5 text-[11px] font-semibold text-white">
                          <CheckCircle2 className="h-3 w-3" />
                          Прочитано
                        </span>
                      )}
                    </div>
                    <span className="font-mono-archive absolute right-3 bottom-2.5 rounded bg-black/55 px-2 py-0.5 text-[10px] text-[#F4ECE0] backdrop-blur-sm">
                      {chapter.order} / {CHAPTERS.length}
                    </span>
                  </div>

                  {/* Card Copy */}
                  <div className="p-5">
                    <h3
                      className="font-display text-2xl font-bold leading-snug transition-colors group-hover:underline"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {chapter.title}
                    </h3>
                    <p
                      className="mt-2 line-clamp-3 text-sm leading-relaxed"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {chapter.teaser}
                    </p>
                  </div>
                </div>

                {/* Card Footer */}
                <div
                  className="px-5 pb-4 pt-3"
                  style={{ borderTop: '1px solid var(--border-hairline)' }}
                >
                  {pct > 0 && (
                    <div className="mb-3 flex items-center gap-2">
                      <div
                        className="h-1.5 flex-1 overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--bg-subtle)' }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: isDone
                              ? 'var(--accent-pine)'
                              : chapter.accentHex,
                          }}
                        />
                      </div>
                      <span
                        className="font-mono-archive text-[11px]"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {pct}%
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span
                      className="inline-flex items-center gap-1.5"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      {chapter.readingMinutes} мин чтения
                    </span>
                    <span
                      className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5"
                      style={{ color: 'var(--accent-saab)' }}
                    >
                      Открыть главу <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Companion Apparatus Cards (Characters Map, Swedish Notes, Journal) */}
      <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <div
          className="mb-6 text-xs font-bold uppercase tracking-widest"
          style={{ color: 'var(--ink-muted)' }}
        >
          Навигация и справочные страницы издания
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <a
            href="characters.html"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('characters.html');
            }}
            className="group rounded-2xl p-6 transition-all hover:-translate-y-1"
            style={{
              background:
                'linear-gradient(145deg, var(--bg-surface) 0%, var(--accent-saab-soft) 100%)',
              border:
                '1px solid color-mix(in srgb, var(--accent-saab) 28%, transparent)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent-saab)' }}
            >
              <Compass className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-2xl font-bold">
              Герои и карта квартала
            </h3>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Интерактивная схема улицы таунхаусов: дом Уве, крыльцо Парване,
              сад Руне, велосипедный сарай и подробные досье персонажей.
            </p>
            <div
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold"
              style={{ color: 'var(--accent-saab)' }}
            >
              <span>Открыть карту квартала</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </a>

          <a
            href="notes.html"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('notes.html');
            }}
            className="group rounded-2xl p-6 transition-all hover:-translate-y-1"
            style={{
              background:
                'linear-gradient(145deg, var(--bg-surface) 0%, var(--accent-lilac-soft) 100%)',
              border:
                '1px solid color-mix(in srgb, var(--accent-lilac) 28%, transparent)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent-lilac)' }}
            >
              <Library className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-2xl font-bold">
              Хроника и шведские реалии
            </h3>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Хронологическая лента жизни Уве от 7 до 59 лет, значение спора
              «Saab против Volvo», «Боттильс», фалурёд и заметки об экранизациях.
            </p>
            <div
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold"
              style={{ color: 'var(--accent-lilac)' }}
            >
              <span>Открыть хронику и словарь</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </a>

          <a
            href="journal.html"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('journal.html');
            }}
            className="group rounded-2xl p-6 transition-all hover:-translate-y-1"
            style={{
              background:
                'linear-gradient(145deg, var(--bg-surface) 0%, var(--accent-brass-soft) 100%)',
              border:
                '1px solid color-mix(in srgb, var(--accent-brass) 30%, transparent)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent-brass)' }}
            >
              <Bookmark className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-2xl font-bold">
              Читательский дневник
            </h3>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Ваши сохранённые цитаты, цветные выделения, личные пометки на
              полях и выгрузка читательских заметок в текстовый файл.
            </p>
            <div
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold"
              style={{ color: 'var(--accent-brass)' }}
            >
              <span>
                Открыть дневник ({bookmarks.length})
              </span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </a>
        </div>
      </section>
    </div>
  );
};
