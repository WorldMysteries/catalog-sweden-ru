import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Download,
  Feather,
  Plus,
  Trash2,
} from 'lucide-react';
import { BOOK_META, CHAPTERS } from '../data/bookData';
import {
  BookmarkItem,
  ChapterProgress,
  HighlightColor,
  PageSlug,
} from '../types/reader';
import { HIGHLIGHT_COLOR_META } from '../utils/storage';

interface JournalPageProps {
  bookmarks: BookmarkItem[];
  progressMap: Record<string, ChapterProgress>;
  onNavigate: (slug: PageSlug, anchorId?: string) => void;
  onUpsertBookmark: (item: BookmarkItem) => void;
  onRemoveBookmark: (id: string) => void;
}

export const JournalPage: React.FC<JournalPageProps> = ({
  bookmarks,
  progressMap,
  onNavigate,
  onUpsertBookmark,
  onRemoveBookmark,
}) => {
  const [colorFilter, setColorFilter] = useState<'all' | HighlightColor>('all');
  const [newQuoteText, setNewQuoteText] = useState('');
  const [newQuoteNote, setNewQuoteNote] = useState('');
  const [newQuoteChapter, setNewQuoteChapter] = useState<string>('prologue.html');
  const [newQuoteColor, setNewQuoteColor] = useState<HighlightColor>('amber');

  const filteredBookmarks = useMemo(
    () =>
      bookmarks.filter(
        (b) => colorFilter === 'all' || b.color === colorFilter
      ),
    [bookmarks, colorFilter]
  );

  const completedChapters = CHAPTERS.filter(
    (c) => progressMap[c.slug]?.completed
  ).length;

  const pagesStarted = Object.keys(progressMap).length;

  const handleAddCustomNote = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newQuoteText.trim();
    if (!text) return;
    const chapterObj =
      CHAPTERS.find((c) => c.slug === newQuoteChapter) ?? CHAPTERS[0];
    const id = `custom-${Date.now()}`;
    onUpsertBookmark({
      id,
      chapterSlug: chapterObj.slug,
      chapterTitle: `${chapterObj.label}. ${chapterObj.title}`,
      sectionId: 'personal',
      sectionTitle: 'Личная запись читателя',
      paragraphIndex: 0,
      excerpt: text,
      note: newQuoteNote.trim(),
      color: newQuoteColor,
      createdAt: new Date().toISOString(),
    });
    setNewQuoteText('');
    setNewQuoteNote('');
  };

  const handleSeedSampleQuotes = () => {
    BOOK_META.notableQuotes.slice(0, 2).forEach((q, idx) => {
      onUpsertBookmark({
        id: `sample-quote-${idx}`,
        chapterSlug: q.chapterSlug,
        chapterTitle: `${q.chapterLabel} · Избранный фрагмент`,
        sectionId: 'featured',
        sectionTitle: 'Ключевой мотив романа',
        paragraphIndex: 0,
        excerpt: q.text.replace(/^«|»\s*$/g, '').trim(),
        note:
          idx === 0
            ? 'Главная мысль Сони о любви и человеческой близости.'
            : 'Точная формула характера Уве в первые минуты знакомства.',
        color: idx === 0 ? 'lilac' : 'amber',
        createdAt: new Date().toISOString(),
      });
    });
  };

  const handleExportNotes = () => {
    const lines: string[] = [
      'ЧИТАТЕЛЬСКИЙ ДНЕВНИК — Фредрик Бакман «Вторая жизнь Уве»',
      `Прочитано глав: ${completedChapters} из ${CHAPTERS.length}`,
      `Сохранённых заметок и цитат: ${bookmarks.length}`,
      'Из библиотеки Untold Archive — https://UntoldArchive.com/ru',
      '============================================================',
      '',
    ];

    bookmarks.forEach((b, i) => {
      lines.push(`${i + 1}. [${b.chapterTitle}]`);
      lines.push(`   «${b.excerpt}»`);
      if (b.note) {
        lines.push(`   Заметка: ${b.note}`);
      }
      lines.push('');
    });

    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vtoraya-zhizn-uve-journal.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-editorial-in pt-20 pb-10 sm:pt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="index.html"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('index.html');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--ink-secondary)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            К оглавлению
          </a>
          <span
            className="rounded-lg px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent-brass-soft)',
              color: 'var(--accent-brass)',
            }}
          >
            Личные записи
          </span>
        </div>

        <header className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest"
              style={{ color: 'var(--accent-brass)' }}
            >
              <Bookmark className="h-4 w-4" />
              <span>Личный архив читателя</span>
            </div>
            <h1 className="font-display mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              Читательский дневник
            </h1>
            <p
              className="mt-2 text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Все выделенные вами цитаты и пометки на полях собираются здесь
              автоматически и сохраняются между страницами книги.
            </p>
          </div>

          {bookmarks.length > 0 && (
            <button
              type="button"
              onClick={handleExportNotes}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95 cursor-pointer"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-saab) 0%, var(--accent-pine) 100%)',
              }}
            >
              <Download className="h-4 w-4" />
              <span>Скачать дневник (.txt)</span>
            </button>
          )}
        </header>

        {/* Reading Telemetry Cards */}
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div
            className="rounded-2xl p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-pine)' }}>
              Прочитано глав
            </div>
            <div className="font-display mt-1 text-4xl font-bold">
              {completedChapters}{' '}
              <span className="text-xl font-normal" style={{ color: 'var(--ink-muted)' }}>
                / {CHAPTERS.length}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--accent-pine)' }} />
              Открыто страниц: {pagesStarted}
            </div>
          </div>

          <div
            className="rounded-2xl p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-brass)' }}>
              Сохранённых цитат
            </div>
            <div className="font-display mt-1 text-4xl font-bold">
              {bookmarks.length}
            </div>
            <div className="mt-2 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              С личными заметками:{' '}
              {bookmarks.filter((b) => b.note.trim().length > 0).length}
            </div>
          </div>

          <div
            className="rounded-2xl p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-lilac)' }}>
              Быстрый старт
            </div>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              Сохраните две знаковые цитаты из романа или добавьте собственную
              запись в форму ниже.
            </p>
            <button
              type="button"
              onClick={handleSeedSampleQuotes}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-lilac-soft)',
                color: 'var(--accent-lilac)',
              }}
            >
              <Feather className="h-3.5 w-3.5" />
              <span>Добавить 2 знаковые цитаты</span>
            </button>
          </div>
        </section>

        {/* Main Grid: Saved Notes + Add Personal Note Form */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Saved Bookmarks Column */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold">
                Ваши закладки и выделения
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setColorFilter('all')}
                  className="rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor:
                      colorFilter === 'all'
                        ? 'var(--accent-saab)'
                        : 'var(--bg-surface)',
                    color:
                      colorFilter === 'all' ? '#FBF7EF' : 'var(--ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  Все ({bookmarks.length})
                </button>
                {(['amber', 'lilac', 'falu', 'pine'] as HighlightColor[]).map(
                  (c) => {
                    const meta = HIGHLIGHT_COLOR_META[c];
                    const active = colorFilter === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColorFilter(c)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: active
                            ? meta.dot
                            : 'var(--bg-surface)',
                          color: active ? '#FBF7EF' : 'var(--ink-secondary)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor: active ? '#FBF7EF' : meta.dot,
                          }}
                        />
                        <span className="hidden sm:inline">{meta.label}</span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {filteredBookmarks.length === 0 ? (
              <div
                className="rounded-3xl p-8 text-center"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px dashed var(--border-strong)',
                }}
              >
                <Bookmark
                  className="mx-auto h-9 w-9 opacity-45"
                  style={{ color: 'var(--accent-brass)' }}
                />
                <h3 className="font-display mt-3 text-2xl font-bold">
                  Пока нет сохранённых фрагментов
                </h3>
                <p
                  className="mx-auto mt-2 max-w-md text-sm leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  Во время чтения просто нажмите на любой абзац, чтобы выделить
                  его цветом или записать свою мысль — она сразу появится здесь.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <a
                    href="prologue.html"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('prologue.html');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white"
                    style={{ backgroundColor: 'var(--accent-falu)' }}
                  >
                    <span>Перейти к Прологу</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookmarks.map((item) => {
                  const hl = HIGHLIGHT_COLOR_META[item.color];
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl p-5 transition-all"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        borderLeft: `4px solid ${hl.border}`,
                        boxShadow: 'var(--shadow-card)',
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="text-xs font-bold"
                          style={{ color: hl.border }}
                        >
                          {item.chapterTitle}
                        </span>
                        <div className="flex items-center gap-2">
                          <a
                            href={item.chapterSlug}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(
                                item.chapterSlug as PageSlug,
                                item.sectionId !== 'personal' &&
                                  item.sectionId !== 'featured'
                                  ? `para-${item.sectionId}-${item.paragraphIndex}`
                                  : undefined
                              );
                            }}
                            className="inline-flex items-center gap-1 text-xs font-bold hover:underline"
                            style={{ color: 'var(--accent-saab)' }}
                          >
                            <span>К тексту</span>
                            <ArrowRight className="h-3 w-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => onRemoveBookmark(item.id)}
                            aria-label="Удалить запись"
                            className="rounded-md p-1 transition-colors cursor-pointer"
                            style={{ color: 'var(--accent-falu)' }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <blockquote
                        className="font-literata mt-3 text-sm leading-relaxed sm:text-base"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        «{item.excerpt}»
                      </blockquote>

                      {item.note && (
                        <div
                          className="mt-3 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          <strong style={{ color: 'var(--ink-primary)' }}>
                            Заметка:{' '}
                          </strong>
                          {item.note}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Add New Reflection Column */}
          <aside className="lg:col-span-4">
            <form
              onSubmit={handleAddCustomNote}
              className="rounded-3xl p-6"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-strong)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-saab)' }}>
                <Plus className="h-4 w-4" />
                <span>Новая запись на полях</span>
              </div>
              <h3 className="font-display mt-1 text-2xl font-bold">
                Записать цитату или мысль
              </h3>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label
                    className="mb-1 block text-xs font-semibold"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    Глава
                  </label>
                  <select
                    value={newQuoteChapter}
                    onChange={(e) => setNewQuoteChapter(e.target.value)}
                    className="w-full rounded-xl px-3 py-2 text-xs font-medium outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--ink-primary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {CHAPTERS.map((ch) => (
                      <option key={ch.slug} value={ch.slug}>
                        {ch.label}. {ch.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    className="mb-1 block text-xs font-semibold"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    Цитата или фрагмент
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={newQuoteText}
                    onChange={(e) => setNewQuoteText(e.target.value)}
                    placeholder="Введите строку из книги, которую хочется запомнить..."
                    className="w-full rounded-xl p-3 text-xs leading-relaxed outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--ink-primary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>

                <div>
                  <label
                    className="mb-1 block text-xs font-semibold"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    Ваш комментарий (необязательно)
                  </label>
                  <textarea
                    rows={2}
                    value={newQuoteNote}
                    onChange={(e) => setNewQuoteNote(e.target.value)}
                    placeholder="Почему этот момент важен для вас?"
                    className="w-full rounded-xl p-3 text-xs leading-relaxed outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--ink-primary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>

                <div>
                  <span
                    className="mb-1.5 block text-xs font-semibold"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    Цвет закладки
                  </span>
                  <div className="flex items-center gap-2">
                    {(['amber', 'lilac', 'falu', 'pine'] as HighlightColor[]).map(
                      (c) => {
                        const meta = HIGHLIGHT_COLOR_META[c];
                        const selected = newQuoteColor === c;
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setNewQuoteColor(c)}
                            title={meta.label}
                            className="h-7 w-7 rounded-full transition-transform cursor-pointer"
                            style={{
                              backgroundColor: meta.dot,
                              boxShadow: selected
                                ? `0 0 0 2px var(--bg-surface), 0 0 0 4px ${meta.dot}`
                                : 'none',
                            }}
                          />
                        );
                      }
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl py-2.5 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-95 cursor-pointer"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--accent-falu) 0%, var(--accent-brass) 100%)',
                  }}
                >
                  Сохранить в дневник
                </button>
              </div>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
};
