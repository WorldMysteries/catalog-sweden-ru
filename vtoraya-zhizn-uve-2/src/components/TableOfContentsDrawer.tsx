import React, { useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Library,
  X,
} from 'lucide-react';
import { CHAPTERS } from '../data/bookData';
import { BookmarkItem, ChapterProgress, PageSlug } from '../types/reader';

interface TableOfContentsDrawerProps {
  isOpen: boolean;
  currentPage: PageSlug;
  progressMap: Record<string, ChapterProgress>;
  bookmarks: BookmarkItem[];
  onClose: () => void;
  onNavigate: (slug: PageSlug) => void;
}

export const TableOfContentsDrawer: React.FC<TableOfContentsDrawerProps> = ({
  isOpen,
  currentPage,
  progressMap,
  bookmarks,
  onClose,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'chapters' | 'extras'>('all');

  if (!isOpen) return null;

  const completedCount = CHAPTERS.filter(
    (c) => progressMap[c.slug]?.completed
  ).length;

  const companionPages: {
    slug: PageSlug;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      slug: 'characters.html',
      title: 'Действующие лица и карта квартала',
      subtitle: 'Интерактивная схема улицы и досье героев',
      icon: <Compass className="h-4 w-4" />,
    },
    {
      slug: 'notes.html',
      title: 'Шведские реалии и хронология',
      subtitle: 'Словарь понятий, Saab vs Volvo и биография Уве',
      icon: <Library className="h-4 w-4" />,
    },
    {
      slug: 'journal.html',
      title: 'Читательский дневник',
      subtitle: 'Ваши закладки, цитаты и личные заметки',
      icon: <Bookmark className="h-4 w-4" />,
      badge: bookmarks.length > 0 ? `${bookmarks.length}` : undefined,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <aside
        aria-label="Оглавление книги"
        className="relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderRight: '1px solid var(--border-strong)',
          color: 'var(--ink-primary)',
        }}
      >
        {/* Header */}
        <div
          className="px-5 py-4"
          style={{
            borderBottom: '1px solid var(--border-hairline)',
            background:
              'linear-gradient(135deg, var(--accent-saab-soft) 0%, var(--accent-lilac-soft) 100%)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div
                className="text-[11px] font-bold uppercase tracking-widest"
                style={{ color: 'var(--accent-falu)' }}
              >
                Оглавление издания
              </div>
              <h2 className="font-display mt-0.5 text-2xl font-bold leading-tight">
                Вторая жизнь Уве
              </h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Прочитано глав: {completedCount} из {CHAPTERS.length}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть оглавление"
              className="rounded-lg p-2 transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--ink-secondary)',
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Filter Pills */}
          <div className="mt-3.5 flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Все страницы' },
                { id: 'chapters', label: 'Главы (10)' },
                { id: 'extras', label: 'Карта и заметки' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? 'var(--accent-saab)'
                      : 'var(--bg-surface)',
                    color: active ? '#F8F4EC' : 'var(--ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Page List */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
          {filter !== 'extras' && (
            <div className="space-y-1.5">
              <a
                href="index.html"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('index.html');
                }}
                className="flex items-center justify-between rounded-xl px-3.5 py-2.5 transition-all"
                style={{
                  backgroundColor:
                    currentPage === 'index.html'
                      ? 'var(--accent-falu-soft)'
                      : 'var(--bg-elevated)',
                  border:
                    currentPage === 'index.html'
                      ? '1px solid color-mix(in srgb, var(--accent-falu) 35%, transparent)'
                      : '1px solid var(--border-hairline)',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen
                    className="h-4 w-4"
                    style={{ color: 'var(--accent-falu)' }}
                  />
                  <div>
                    <div className="text-sm font-bold">
                      Обложка и главная страница
                    </div>
                    <div
                      className="text-[11px]"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      Титул издания и полный каталог глав
                    </div>
                  </div>
                </div>
                <span
                  className="text-[11px] font-semibold"
                  style={{ color: 'var(--accent-falu)' }}
                >
                  Титул
                </span>
              </a>

              {CHAPTERS.map((chapter) => {
                const isCurrent = currentPage === chapter.slug;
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
                    className="group block rounded-xl px-3.5 py-3 transition-all"
                    style={{
                      backgroundColor: isCurrent
                        ? 'var(--accent-saab-soft)'
                        : 'var(--bg-elevated)',
                      border: isCurrent
                        ? '1px solid color-mix(in srgb, var(--accent-saab) 40%, transparent)'
                        : '1px solid var(--border-hairline)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="font-mono-archive text-[11px] font-semibold uppercase tracking-wider"
                            style={{ color: chapter.accentHex }}
                          >
                            {chapter.label}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 text-[11px]"
                            style={{ color: 'var(--ink-muted)' }}
                          >
                            <Clock className="h-3 w-3" />
                            {chapter.readingMinutes} мин
                          </span>
                          {isDone && (
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              style={{ color: 'var(--accent-pine)' }}
                            />
                          )}
                        </div>
                        <div
                          className="mt-0.5 text-sm font-bold leading-snug group-hover:underline"
                          style={{
                            color: isCurrent
                              ? 'var(--accent-saab)'
                              : 'var(--ink-primary)',
                          }}
                        >
                          {chapter.title}
                        </div>
                      </div>
                      <span
                        className="font-mono-archive shrink-0 text-[10px] opacity-65"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {chapter.order}/{CHAPTERS.length}
                      </span>
                    </div>

                    {pct > 0 && (
                      <div className="mt-2 flex items-center gap-2">
                        <div
                          className="h-1 flex-1 overflow-hidden rounded-full"
                          style={{ backgroundColor: 'var(--bg-subtle)' }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: isDone
                                ? 'var(--accent-pine)'
                                : 'var(--accent-brass)',
                            }}
                          />
                        </div>
                        <span
                          className="font-mono-archive text-[10px]"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          {pct}%
                        </span>
                      </div>
                    )}
                  </a>
                );
              })}
            </div>
          )}

          {filter !== 'chapters' && (
            <div className="pt-3 space-y-1.5">
              <div
                className="px-1 text-[11px] font-bold uppercase tracking-widest"
                style={{ color: 'var(--ink-muted)' }}
              >
                Материалы издания
              </div>
              {companionPages.map((item) => {
                const isCurrent = currentPage === item.slug;
                return (
                  <a
                    key={item.slug}
                    href={item.slug}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.slug);
                    }}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3 transition-all"
                    style={{
                      backgroundColor: isCurrent
                        ? 'var(--accent-lilac-soft)'
                        : 'var(--bg-elevated)',
                      border: isCurrent
                        ? '1px solid color-mix(in srgb, var(--accent-lilac) 40%, transparent)'
                        : '1px solid var(--border-hairline)',
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--accent-lilac)',
                        }}
                      >
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-sm font-bold truncate">
                          <span>{item.title}</span>
                          {item.badge && (
                            <span
                              className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                              style={{
                                backgroundColor: 'var(--accent-falu)',
                                color: '#FFF9F2',
                              }}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <div
                          className="text-[11px] truncate"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <FileText
                      className="h-3.5 w-3.5 shrink-0 opacity-55"
                      style={{ color: 'var(--ink-muted)' }}
                    />
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Keyboard Hints */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-[11px]"
          style={{
            borderTop: '1px solid var(--border-hairline)',
            backgroundColor: 'var(--bg-elevated)',
            color: 'var(--ink-muted)',
          }}
        >
          <span>
            <kbd className="font-mono-archive rounded border px-1 py-0.5" style={{ borderColor: 'var(--border-strong)' }}>←</kbd>{' '}
            <kbd className="font-mono-archive rounded border px-1 py-0.5" style={{ borderColor: 'var(--border-strong)' }}>→</kbd>{' '}
            главы
          </span>
          <span>
            <kbd className="font-mono-archive rounded border px-1 py-0.5" style={{ borderColor: 'var(--border-strong)' }}>T</kbd>{' '}
            тема
          </span>
          <span>
            <kbd className="font-mono-archive rounded border px-1 py-0.5" style={{ borderColor: 'var(--border-strong)' }}>F</kbd>{' '}
            фокус
          </span>
          <span>
            <kbd className="font-mono-archive rounded border px-1 py-0.5" style={{ borderColor: 'var(--border-strong)' }}>/</kbd>{' '}
            поиск
          </span>
        </div>
      </aside>
    </div>
  );
};
