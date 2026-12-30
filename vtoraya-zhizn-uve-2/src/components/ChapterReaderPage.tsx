import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Highlighter,
  MessageSquarePlus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CHAPTERS } from '../data/bookData';
import {
  BookmarkItem,
  BookChapter,
  ChapterProgress,
  HighlightColor,
  PageSlug,
  ReaderSettings,
} from '../types/reader';
import { HIGHLIGHT_COLOR_META } from '../utils/storage';

interface ChapterReaderPageProps {
  chapter: BookChapter;
  settings: ReaderSettings;
  progress?: ChapterProgress;
  bookmarks: BookmarkItem[];
  pendingAnchorId?: string | null;
  onClearPendingAnchor: () => void;
  onNavigate: (slug: PageSlug, anchorId?: string) => void;
  onToggleFocusMode: () => void;
  onUpsertBookmark: (item: BookmarkItem) => void;
  onRemoveBookmark: (id: string) => void;
  onToggleComplete: (slug: string, completed: boolean) => void;
}

const FONT_CLASS_MAP = {
  literata: 'font-literata',
  cormorant: 'font-display',
  'pt-serif': 'font-pt-serif',
  manrope: 'font-manrope',
  mono: 'font-mono-archive',
};

export const ChapterReaderPage: React.FC<ChapterReaderPageProps> = ({
  chapter,
  settings,
  progress,
  bookmarks,
  pendingAnchorId,
  onClearPendingAnchor,
  onNavigate,
  onToggleFocusMode,
  onUpsertBookmark,
  onRemoveBookmark,
  onToggleComplete,
}) => {
  const [activeParaKey, setActiveParaKey] = useState<string | null>(null);
  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const chapterIndex = CHAPTERS.findIndex((c) => c.slug === chapter.slug);
  const prevChapter = chapterIndex > 0 ? CHAPTERS[chapterIndex - 1] : null;
  const nextChapter =
    chapterIndex < CHAPTERS.length - 1 ? CHAPTERS[chapterIndex + 1] : null;

  const chapterBookmarks = useMemo(
    () => bookmarks.filter((b) => b.chapterSlug === chapter.slug),
    [bookmarks, chapter.slug]
  );

  useEffect(() => {
    setActiveParaKey(null);
    setEditingNoteKey(null);
  }, [chapter.slug]);

  useEffect(() => {
    if (!pendingAnchorId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(pendingAnchorId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      onClearPendingAnchor();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [pendingAnchorId, chapter.slug, onClearPendingAnchor]);

  const remainingMinutes = useMemo(() => {
    const pct = progress?.scrollPercent ?? 0;
    const rem = Math.max(
      1,
      Math.round(chapter.readingMinutes * (1 - Math.min(pct, 95) / 100))
    );
    return pct >= 92 ? 0 : rem;
  }, [chapter.readingMinutes, progress?.scrollPercent]);

  const findBookmark = (sectionId: string, paragraphIndex: number) =>
    chapterBookmarks.find(
      (b) => b.sectionId === sectionId && b.paragraphIndex === paragraphIndex
    );

  const handleToggleColor = (
    sectionId: string,
    sectionTitle: string,
    paragraphIndex: number,
    excerpt: string,
    color: HighlightColor
  ) => {
    const existing = findBookmark(sectionId, paragraphIndex);
    if (existing && existing.color === color && !existing.note) {
      onRemoveBookmark(existing.id);
      return;
    }
    onUpsertBookmark({
      id: existing?.id ?? `${chapter.slug}:${sectionId}:${paragraphIndex}`,
      chapterSlug: chapter.slug,
      chapterTitle: `${chapter.label}. ${chapter.title}`,
      sectionId,
      sectionTitle,
      paragraphIndex,
      excerpt,
      note: existing?.note ?? '',
      color,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    });
  };

  const handleOpenNoteEditor = (
    sectionId: string,
    paragraphIndex: number,
    excerpt: string
  ) => {
    const key = `${sectionId}:${paragraphIndex}`;
    const existing = findBookmark(sectionId, paragraphIndex);
    setEditingNoteKey(key);
    setNoteDraft(existing?.note ?? '');
    if (!existing) {
      onUpsertBookmark({
        id: `${chapter.slug}:${sectionId}:${paragraphIndex}`,
        chapterSlug: chapter.slug,
        chapterTitle: `${chapter.label}. ${chapter.title}`,
        sectionId,
        sectionTitle: sectionId,
        paragraphIndex,
        excerpt,
        note: '',
        color: 'amber',
        createdAt: new Date().toISOString(),
      });
    }
  };

  const handleSaveNote = (
    sectionId: string,
    sectionTitle: string,
    paragraphIndex: number,
    excerpt: string
  ) => {
    const existing = findBookmark(sectionId, paragraphIndex);
    onUpsertBookmark({
      id: existing?.id ?? `${chapter.slug}:${sectionId}:${paragraphIndex}`,
      chapterSlug: chapter.slug,
      chapterTitle: `${chapter.label}. ${chapter.title}`,
      sectionId,
      sectionTitle,
      paragraphIndex,
      excerpt,
      note: noteDraft.trim(),
      color: existing?.color ?? 'amber',
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    });
    setEditingNoteKey(null);
    setActiveParaKey(null);
  };

  const handleCopyQuote = async (key: string, text: string) => {
    const fullCitation = `«${text}» — Фредрик Бакман, «Вторая жизнь Уве» (${chapter.label})`;
    try {
      await navigator.clipboard.writeText(fullCitation);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const fontClass = FONT_CLASS_MAP[settings.fontFamily] || 'font-literata';

  return (
    <article className="animate-editorial-in pt-20 pb-10 sm:pt-24">
      {/* Chapter Opener Banner */}
      <header className="mx-auto max-w-5xl px-4 sm:px-6">
        <div
          className="overflow-hidden rounded-3xl shadow-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
            boxShadow: 'var(--shadow-editorial)',
          }}
        >
          {/* Illustration */}
          <div className="relative h-52 sm:h-64 md:h-72 overflow-hidden">
            <img
              src={chapter.illustration}
              alt={chapter.illustrationCaption}
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,28,42,0.16) 0%, rgba(16,28,42,0.45) 55%, rgba(16,24,34,0.92) 100%)',
              }}
            />
            <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <a
                  href="index.html"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('index.html');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-black/40 px-3 py-1.5 text-xs font-semibold text-[#F7F1E7] backdrop-blur-md transition-colors hover:bg-black/60"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  К оглавлению
                </a>
                <span
                  className="font-mono-archive rounded-lg px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm"
                  style={{ backgroundColor: chapter.accentHex }}
                >
                  {chapter.label}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleFocusMode}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3 py-1.5 text-xs font-semibold text-[#F7F1E7] backdrop-blur-md transition-colors cursor-pointer"
                  style={{
                    backgroundColor: settings.focusMode
                      ? 'rgba(116, 75, 163, 0.82)'
                      : 'rgba(0, 0, 0, 0.38)',
                  }}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{settings.focusMode ? 'Фокус вкл.' : 'Фокус'}</span>
                </button>
              </div>
            </div>

            <div className="absolute bottom-4 left-5 right-5 text-[#FBF7EF]">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#DDD5C9]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#E4A948]" />
                  {chapter.readingMinutes} мин чтения
                </span>
                {remainingMinutes > 0 ? (
                  <span className="font-mono-archive text-[#D4C0EE]">
                    · осталось ~{remainingMinutes} мин
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#7CE0B3]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Глава прочитана
                  </span>
                )}
                {chapterBookmarks.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[#F1B95B]">
                    <Bookmark className="h-3.5 w-3.5" />
                    Закладок: {chapterBookmarks.length}
                  </span>
                )}
              </div>
              <h1 className="font-display mt-1.5 text-3xl font-bold leading-tight sm:text-5xl">
                {chapter.title}
              </h1>
            </div>
          </div>

          {/* Subtitle, Epigraph & Section Jump Pills */}
          <div className="px-5 py-5 sm:px-8 sm:py-6">
            <p
              className="text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {chapter.subtitle}
            </p>

            {chapter.epigraph && (
              <blockquote
                className="font-display mt-4 border-l-2 pl-4 text-lg italic leading-snug sm:text-xl"
                style={{
                  borderColor: chapter.accentHex,
                  color: 'var(--ink-primary)',
                }}
              >
                {chapter.epigraph}
              </blockquote>
            )}

            {/* Sub-section quick jump bar */}
            <div className="mt-5 flex flex-wrap items-center gap-2 pt-4" style={{ borderTop: '1px solid var(--border-hairline)' }}>
              <span
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                Разделы главы:
              </span>
              {chapter.sections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    document
                      .getElementById(`sec-${sec.id}`)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {sec.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Book Reading Column */}
      <div
        className={`mx-auto mt-10 px-4 sm:px-6 ${
          settings.focusMode ? 'focus-reading-active' : ''
        }`}
        style={{ maxWidth: `${settings.contentWidth + 48}px` }}
      >
        {/* Helpful subtle hint about interactive margins */}
        <div
          className="mb-8 flex items-center justify-between rounded-xl px-4 py-2.5 text-xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px dashed var(--border-strong)',
            color: 'var(--ink-muted)',
          }}
        >
          <span className="inline-flex items-center gap-2">
            <Highlighter className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-brass)' }} />
            Нажмите на любой абзац, чтобы выделить цитату цветом или оставить личную заметку на полях.
          </span>
        </div>

        <div
          className={`book-prose-content ${fontClass} ${
            settings.justifyText ? 'align-justify' : 'align-left'
          } ${settings.paragraphIndent ? 'indent-enabled' : ''} ${
            settings.dropCaps ? 'dropcaps-enabled' : ''
          }`}
          style={{
            fontSize: `${settings.fontSize}px`,
            lineHeight: settings.lineHeight,
          }}
        >
          {chapter.sections.map((section, secIdx) => (
            <section
              key={section.id}
              id={`sec-${section.id}`}
              className="scroll-mt-24 mb-12"
            >
              {section.title && (
                <div className="mb-6 flex items-center gap-3">
                  <h2
                    className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
                    style={{
                      color: 'var(--ink-primary)',
                      textIndent: 0,
                    }}
                  >
                    {section.title}
                  </h2>
                  <div
                    className="h-px flex-1"
                    style={{
                      background: `linear-gradient(90deg, ${chapter.accentHex}55, transparent)`,
                    }}
                  />
                </div>
              )}

              {section.paragraphs.map((paragraph, pIdx) => {
                const key = `${section.id}:${pIdx}`;
                const bookmark = findBookmark(section.id, pIdx);
                const isHighlighted = Boolean(bookmark);
                const isFocused = activeParaKey === key;
                const hlMeta = bookmark
                  ? HIGHLIGHT_COLOR_META[bookmark.color]
                  : null;
                const isFirstInSection = pIdx === 0;

                return (
                  <div
                    key={key}
                    id={`para-${section.id}-${pIdx}`}
                    className={`paragraph-item scroll-mt-28 rounded-xl transition-all ${
                      isFocused ? 'is-active-focus' : ''
                    } ${isHighlighted ? 'is-highlighted' : ''}`}
                    style={{
                      marginBottom: `${settings.paragraphSpacing}em`,
                      backgroundColor: hlMeta ? hlMeta.bg : undefined,
                      borderLeft: hlMeta
                        ? `3px solid ${hlMeta.border}`
                        : '3px solid transparent',
                      paddingLeft: hlMeta ? '1rem' : '0.25rem',
                      paddingRight: hlMeta ? '0.9rem' : '0.25rem',
                      paddingTop: hlMeta ? '0.5rem' : 0,
                      paddingBottom: hlMeta ? '0.5rem' : 0,
                    }}
                  >
                    <p
                      onClick={() =>
                        setActiveParaKey(isFocused ? null : key)
                      }
                      className={`cursor-pointer rounded-md ${
                        isFirstInSection ? 'section-first-para' : ''
                      }`}
                    >
                      {paragraph}
                    </p>

                    {/* Saved personal note display */}
                    {bookmark?.note && editingNoteKey !== key && (
                      <div
                        className="mt-2.5 flex items-start gap-2 rounded-lg px-3 py-2 text-xs leading-relaxed"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)',
                          color: 'var(--ink-secondary)',
                          textIndent: 0,
                        }}
                      >
                        <Bookmark
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: hlMeta?.border ?? 'var(--accent-brass)' }}
                        />
                        <div className="flex-1">
                          <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                            Заметка на полях:{' '}
                          </span>
                          {bookmark.note}
                        </div>
                      </div>
                    )}

                    {/* Inline Margin Action Toolbar */}
                    {isFocused && (
                      <div
                        className="mt-3 rounded-xl p-3 shadow-md font-manrope"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                          textIndent: 0,
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {/* Color Highlight Buttons */}
                          <div className="flex items-center gap-1.5">
                            <span
                              className="mr-1 text-[11px] font-bold uppercase tracking-wider"
                              style={{ color: 'var(--ink-muted)' }}
                            >
                              Выделить:
                            </span>
                            {(
                              ['amber', 'lilac', 'falu', 'pine'] as HighlightColor[]
                            ).map((colorKey) => {
                              const meta = HIGHLIGHT_COLOR_META[colorKey];
                              const isSelected = bookmark?.color === colorKey;
                              return (
                                <button
                                  key={colorKey}
                                  type="button"
                                  title={meta.label}
                                  aria-label={`Выделить цветом: ${meta.label}`}
                                  onClick={() =>
                                    handleToggleColor(
                                      section.id,
                                      section.title ?? chapter.title,
                                      pIdx,
                                      paragraph,
                                      colorKey
                                    )
                                  }
                                  className="flex h-6 w-6 items-center justify-center rounded-full transition-transform hover:scale-110 cursor-pointer"
                                  style={{
                                    backgroundColor: meta.dot,
                                    boxShadow: isSelected
                                      ? `0 0 0 2px var(--bg-surface), 0 0 0 4px ${meta.dot}`
                                      : 'none',
                                  }}
                                >
                                  {isSelected && (
                                    <Check className="h-3.5 w-3.5 text-white" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {/* Note & Copy Actions */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenNoteEditor(section.id, pIdx, paragraph)
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                              style={{
                                backgroundColor: 'var(--accent-saab-soft)',
                                color: 'var(--accent-saab)',
                              }}
                            >
                              <MessageSquarePlus className="h-3.5 w-3.5" />
                              <span>{bookmark?.note ? 'Изменить заметку' : 'Заметка'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCopyQuote(key, paragraph)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                              style={{
                                backgroundColor: 'var(--bg-elevated)',
                                color: 'var(--ink-primary)',
                              }}
                            >
                              {copiedKey === key ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                                  <span>Скопировано</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Цитата</span>
                                </>
                              )}
                            </button>

                            {bookmark && (
                              <button
                                type="button"
                                onClick={() => {
                                  onRemoveBookmark(bookmark.id);
                                  setActiveParaKey(null);
                                }}
                                aria-label="Удалить выделение"
                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold cursor-pointer"
                                style={{
                                  backgroundColor: 'var(--accent-falu-soft)',
                                  color: 'var(--accent-falu)',
                                }}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Inline Note Textarea */}
                        {editingNoteKey === key && (
                          <div className="mt-3 space-y-2 pt-2" style={{ borderTop: '1px solid var(--border-hairline)' }}>
                            <textarea
                              rows={2}
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              placeholder="Запишите свою мысль об этом фрагменте..."
                              className="w-full rounded-lg p-2.5 text-xs leading-relaxed outline-none"
                              style={{
                                backgroundColor: 'var(--bg-elevated)',
                                color: 'var(--ink-primary)',
                                border: '1px solid var(--border-strong)',
                              }}
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingNoteKey(null)}
                                className="rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                                style={{ color: 'var(--ink-muted)' }}
                              >
                                Отмена
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSaveNote(
                                    section.id,
                                    section.title ?? chapter.title,
                                    pIdx,
                                    paragraph
                                  )
                                }
                                className="rounded-lg px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                                style={{ backgroundColor: 'var(--accent-saab)' }}
                              >
                                Сохранить заметку
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Section Pull Quote */}
              {section.pullQuote && (
                <figure
                  className="my-9 rounded-2xl px-6 py-6 sm:px-8"
                  style={{
                    background:
                      secIdx % 2 === 0
                        ? 'linear-gradient(135deg, var(--accent-saab-soft) 0%, var(--accent-lilac-soft) 100%)'
                        : 'linear-gradient(135deg, var(--accent-brass-soft) 0%, var(--accent-falu-soft) 100%)',
                    borderLeft: `4px solid ${chapter.accentHex}`,
                  }}
                >
                  <blockquote
                    className="font-display text-2xl italic leading-snug sm:text-[26px]"
                    style={{ color: 'var(--ink-primary)', textIndent: 0 }}
                  >
                    «{section.pullQuote.text}»
                  </blockquote>
                </figure>
              )}

              {/* Swedish Cultural Footnote Box */}
              {section.culturalNote && (
                <aside
                  className="my-8 rounded-2xl p-5 font-manrope"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    boxShadow: 'var(--shadow-card)',
                    textIndent: 0,
                  }}
                >
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--accent-saab)' }}>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Шведская заметка · Контекст эпохи</span>
                  </div>
                  <div className="font-display mt-1.5 text-xl font-bold">
                    {section.culturalNote.term}
                  </div>
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--ink-secondary)', textIndent: 0 }}
                  >
                    {section.culturalNote.text}
                  </p>
                </aside>
              )}
            </section>
          ))}
        </div>

        {/* Chapter Completion & Reflection Card */}
        <div
          className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-strong)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div>
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-pine)' }}>
              Завершение страницы · {chapter.label}
            </div>
            <div className="font-display mt-0.5 text-2xl font-bold">
              {progress?.completed
                ? 'Эта глава отмечена как прочитанная'
                : 'Закончили чтение этой главы?'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                onToggleComplete(chapter.slug, !progress?.completed)
              }
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer"
              style={{
                backgroundColor: progress?.completed
                  ? 'var(--accent-pine)'
                  : 'var(--accent-pine-soft)',
                color: progress?.completed ? '#F7FBF9' : 'var(--accent-pine)',
                border:
                  '1px solid color-mix(in srgb, var(--accent-pine) 40%, transparent)',
              }}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {progress?.completed ? 'Прочитано' : 'Отметить прочитанной'}
              </span>
            </button>

            <a
              href="journal.html"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('journal.html');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--ink-primary)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <Bookmark className="h-3.5 w-3.5" style={{ color: 'var(--accent-brass)' }} />
              <span>Мои закладки ({bookmarks.length})</span>
            </a>
          </div>
        </div>

        {/* Prev / Next Chapter .html Navigation Cards */}
        <nav
          aria-label="Переход между главами"
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {prevChapter ? (
            <a
              href={prevChapter.slug}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(prevChapter.slug as PageSlug);
              }}
              className="group flex flex-col justify-between rounded-2xl p-5 transition-all hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                <span>Предыдущая глава</span>
              </div>
              <div className="mt-2">
                <div className="text-xs font-semibold" style={{ color: prevChapter.accentHex }}>
                  {prevChapter.label}
                </div>
                <div className="font-display text-xl font-bold leading-snug group-hover:underline">
                  {prevChapter.title}
                </div>
              </div>
            </a>
          ) : (
            <a
              href="index.html"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('index.html');
              }}
              className="group flex flex-col justify-between rounded-2xl p-5 transition-all hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>На главную · Оглавление</span>
              </div>
              <div className="mt-2">
                <div className="font-display text-xl font-bold">
                  Обложка и оглавление издания
                </div>
              </div>
            </a>
          )}

          {nextChapter ? (
            <a
              href={nextChapter.slug}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(nextChapter.slug as PageSlug);
              }}
              className="group flex flex-col justify-between rounded-2xl p-5 text-right transition-all hover:-translate-y-0.5"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-saab-soft) 0%, var(--accent-falu-soft) 100%)',
                border:
                  '1px solid color-mix(in srgb, var(--accent-falu) 30%, transparent)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div
                className="inline-flex items-center justify-end gap-1.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--accent-falu)' }}
              >
                <span>Следующая глава</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
              <div className="mt-2">
                <div className="text-xs font-semibold" style={{ color: nextChapter.accentHex }}>
                  {nextChapter.label}
                </div>
                <div className="font-display text-xl font-bold leading-snug group-hover:underline">
                  {nextChapter.title}
                </div>
              </div>
            </a>
          ) : (
            <a
              href="characters.html"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('characters.html');
              }}
              className="group flex flex-col justify-between rounded-2xl p-5 text-right transition-all hover:-translate-y-0.5"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-lilac-soft) 0%, var(--accent-pine-soft) 100%)',
                border:
                  '1px solid color-mix(in srgb, var(--accent-pine) 30%, transparent)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div
                className="inline-flex items-center justify-end gap-1.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--accent-pine)' }}
              >
                <span>Послесловие издания</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
              <div className="mt-2">
                <div className="font-display text-xl font-bold leading-snug group-hover:underline">
                  Действующие лица и карта квартала
                </div>
              </div>
            </a>
          )}
        </nav>
      </div>
    </article>
  );
};
