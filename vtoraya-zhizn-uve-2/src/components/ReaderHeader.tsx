import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Compass,
  Library,
  List,
  Moon,
  Search,
  SlidersHorizontal,
  Snowflake,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PageSlug, ReadingThemeId } from '../types/reader';

interface ReaderHeaderProps {
  currentPage: PageSlug;
  currentPageLabel: string;
  readingProgress: number;
  bookmarksCount: number;
  currentTheme: ReadingThemeId;
  focusMode: boolean;
  isAmbiencePlaying: boolean;
  onNavigate: (page: PageSlug) => void;
  onOpenToc: () => void;
  onOpenAtelier: () => void;
  onOpenSearch: () => void;
  onCycleTheme: () => void;
  onToggleAmbience: () => void;
}

export const ReaderHeader: React.FC<ReaderHeaderProps> = ({
  currentPage,
  currentPageLabel,
  readingProgress,
  bookmarksCount,
  currentTheme,
  focusMode,
  isAmbiencePlaying,
  onNavigate,
  onOpenToc,
  onOpenAtelier,
  onOpenSearch,
  onCycleTheme,
  onToggleAmbience,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems: { slug: PageSlug; label: string; icon: React.ReactNode }[] = [
    {
      slug: 'characters.html',
      label: 'Герои и карта',
      icon: <Compass className="h-3.5 w-3.5" />,
    },
    {
      slug: 'notes.html',
      label: 'Хроника и реалии',
      icon: <Library className="h-3.5 w-3.5" />,
    },
    {
      slug: 'journal.html',
      label: 'Дневник',
      icon: <Bookmark className="h-3.5 w-3.5" />,
    },
  ];

  const themeIcon =
    currentTheme === 'night' ? (
      <Moon className="h-4 w-4" />
    ) : currentTheme === 'snow' ? (
      <Snowflake className="h-4 w-4" />
    ) : (
      <Sun className="h-4 w-4" />
    );

  const themeLabel =
    currentTheme === 'paper'
      ? 'Бумага'
      : currentTheme === 'snow'
      ? 'Снег'
      : currentTheme === 'sepia'
      ? 'Сепия'
      : 'Ночь';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'backdrop-blur-md shadow-sm'
          : 'backdrop-blur-sm'
      }`}
      style={{
        backgroundColor: scrolled
          ? 'color-mix(in srgb, var(--bg-surface) 92%, transparent)'
          : 'color-mix(in srgb, var(--bg-surface) 82%, transparent)',
        borderBottom: '1px solid var(--border-hairline)',
      }}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 transition-all duration-300 ${
          focusMode && scrolled ? 'h-12' : 'h-16'
        }`}
      >
        {/* Left: Brand + Current Page Breadcrumb */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={onOpenToc}
            aria-label="Открыть оглавление"
            className="inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold transition-all cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-saab-soft)',
              color: 'var(--accent-saab)',
              border: '1px solid color-mix(in srgb, var(--accent-saab) 22%, transparent)',
            }}
          >
            <List className="h-4 w-4 shrink-0" />
            <span className="hidden md:inline">Оглавление</span>
          </button>

          <a
            href="index.html"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('index.html');
            }}
            className="group flex min-w-0 items-center gap-2.5 focus:outline-none"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg shadow-sm transition-transform group-hover:scale-105"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-saab) 0%, var(--accent-lilac) 100%)',
                color: '#F8F4EC',
              }}
            >
              <BookOpen className="h-4 w-4" />
            </span>
            <div className="min-w-0 leading-tight">
              <div
                className="font-display truncate text-lg font-bold tracking-tight sm:text-xl"
                style={{ color: 'var(--ink-primary)' }}
              >
                Вторая жизнь Уве
              </div>
              <div
                className="hidden truncate text-[11px] font-medium tracking-wide sm:block"
                style={{ color: 'var(--ink-muted)' }}
              >
                {currentPage === 'index.html'
                  ? 'Фредрик Бакман · Книжное издание'
                  : `Фредрик Бакман · ${currentPageLabel}`}
              </div>
            </div>
          </a>
        </div>

        {/* Center: Companion Page Links */}
        {!focusMode && (
          <nav
            aria-label="Разделы издания"
            className="hidden lg:flex items-center gap-1"
          >
            {navItems.map((item) => {
              const isActive = currentPage === item.slug;
              return (
                <a
                  key={item.slug}
                  href={item.slug}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.slug);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                  style={{
                    backgroundColor: isActive
                      ? 'var(--accent-falu-soft)'
                      : 'transparent',
                    color: isActive
                      ? 'var(--accent-falu)'
                      : 'var(--ink-secondary)',
                    border: isActive
                      ? '1px solid color-mix(in srgb, var(--accent-falu) 28%, transparent)'
                      : '1px solid transparent',
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.slug === 'journal.html' && bookmarksCount > 0 && (
                    <span
                      className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                      style={{
                        backgroundColor: 'var(--accent-falu)',
                        color: '#FFF9F2',
                      }}
                    >
                      {bookmarksCount}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
        )}

        {/* Right: Reading Comfort Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Поиск по книге"
            title="Поиск по тексту книги (/)"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--ink-primary)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <Search className="h-4 w-4" />
            <span className="hidden xl:inline">Поиск</span>
          </button>

          <button
            type="button"
            onClick={onCycleTheme}
            aria-label={`Тема чтения: ${themeLabel}`}
            title={`Сменить тему чтения (сейчас: ${themeLabel})`}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--accent-brass)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            {themeIcon}
            <span className="hidden sm:inline">{themeLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAtelier}
            aria-label="Настройки чтения и типографики"
            title="Настройки чтения: шрифт, размер, ширина, режим"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-falu-soft)',
              color: 'var(--accent-falu)',
              border: '1px solid color-mix(in srgb, var(--accent-falu) 26%, transparent)',
            }}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Чтение</span>
          </button>

          <button
            type="button"
            onClick={onToggleAmbience}
            aria-label={
              isAmbiencePlaying
                ? 'Выключить северный фон (метель и часы)'
                : 'Включить северный фон (метель и часы)'
            }
            title={
              isAmbiencePlaying
                ? 'Выключить северную атмосферу (метель и тиканье часов)'
                : 'Включить северную атмосферу (метель и тиканье часов)'
            }
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer"
            style={{
              backgroundColor: isAmbiencePlaying
                ? 'var(--accent-pine-soft)'
                : 'var(--bg-elevated)',
              color: isAmbiencePlaying
                ? 'var(--accent-pine)'
                : 'var(--ink-secondary)',
              border: isAmbiencePlaying
                ? '1px solid color-mix(in srgb, var(--accent-pine) 35%, transparent)'
                : '1px solid var(--border-hairline)',
            }}
          >
            {isAmbiencePlaying ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
            <span className="hidden xl:inline">
              {isAmbiencePlaying ? 'Атмосфера вкл.' : 'Тишина'}
            </span>
          </button>
        </div>
      </div>

      {/* Live Reading Progress Hairline */}
      <div
        className="h-[3px] w-full overflow-hidden"
        style={{ backgroundColor: 'var(--border-hairline)' }}
      >
        <div
          className="h-full transition-all duration-150"
          style={{
            width: `${currentPage === 'index.html' ? 0 : readingProgress}%`,
            background:
              'linear-gradient(90deg, var(--accent-falu) 0%, var(--accent-brass-bright) 55%, var(--accent-lilac) 100%)',
          }}
        />
      </div>
    </header>
  );
};
