import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { CHAPTERS } from '../data/bookData';
import { CHARACTERS, SWEDISH_CONCEPTS } from '../data/charactersAndNotes';
import { PageSlug } from '../types/reader';

interface SearchResult {
  id: string;
  slug: PageSlug;
  pageLabel: string;
  title: string;
  snippet: string;
  kind: 'Глава' | 'Герой' | 'Реалии';
  anchorId?: string;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJump: (slug: PageSlug, anchorId?: string) => void;
}

const SUGGESTED_QUERIES = [
  'Сааб',
  'Соня',
  'Парване',
  'Боттильс',
  'кот',
  'калитка',
  'розовые цветы',
  'пандус',
];

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onJump,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const matches: SearchResult[] = [];

    for (const ch of CHAPTERS) {
      const hayTitle = `${ch.label} ${ch.title} ${ch.subtitle} ${ch.teaser}`.toLowerCase();
      if (hayTitle.includes(q)) {
        matches.push({
          id: `ch-title-${ch.slug}`,
          slug: ch.slug as PageSlug,
          pageLabel: ch.label,
          title: ch.title,
          snippet: ch.teaser,
          kind: 'Глава',
        });
      }
      for (const sec of ch.sections) {
        for (let i = 0; i < sec.paragraphs.length; i++) {
          const text = sec.paragraphs[i];
          const idx = text.toLowerCase().indexOf(q);
          if (idx !== -1) {
            const start = Math.max(0, idx - 60);
            const end = Math.min(text.length, idx + q.length + 90);
            const snippet =
              (start > 0 ? '…' : '') +
              text.slice(start, end) +
              (end < text.length ? '…' : '');
            matches.push({
              id: `p-${ch.slug}-${sec.id}-${i}`,
              slug: ch.slug as PageSlug,
              pageLabel: ch.label,
              title: `${ch.title}${sec.title ? ` — ${sec.title}` : ''}`,
              snippet,
              kind: 'Глава',
              anchorId: `para-${sec.id}-${i}`,
            });
            if (matches.length >= 24) break;
          }
        }
        if (matches.length >= 24) break;
      }
      if (matches.length >= 24) break;
    }

    for (const char of CHARACTERS) {
      const hay = `${char.name} ${char.role} ${char.summary} ${char.details}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push({
          id: `char-${char.id}`,
          slug: 'characters.html',
          pageLabel: 'Герои',
          title: `${char.name} — ${char.role}`,
          snippet: char.summary,
          kind: 'Герой',
        });
      }
    }

    for (const concept of SWEDISH_CONCEPTS) {
      const hay = `${concept.swedish} ${concept.russian} ${concept.description}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push({
          id: `concept-${concept.id}`,
          slug: 'notes.html',
          pageLabel: 'Шведские реалии',
          title: `${concept.swedish} — ${concept.russian}`,
          snippet: concept.description,
          kind: 'Реалии',
        });
      }
    }

    return matches.slice(0, 24);
  }, [query]);

  if (!isOpen) return null;

  const highlightMatch = (text: string) => {
    const q = query.trim();
    if (!q) return text;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
    return parts.map((part, idx) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <mark
          key={idx}
          className="rounded px-0.5 font-semibold"
          style={{
            backgroundColor: 'var(--accent-brass-soft)',
            color: 'var(--ink-primary)',
          }}
        >
          {part}
        </mark>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-label="Поиск по тексту книги"
        className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-strong)',
          color: 'var(--ink-primary)',
        }}
      >
        {/* Input Row */}
        <div
          className="flex items-center gap-3 px-4 py-3.5"
          style={{ borderBottom: '1px solid var(--border-hairline)' }}
        >
          <Search
            className="h-5 w-5 shrink-0"
            style={{ color: 'var(--accent-saab)' }}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Найти слово, героя, цитату или главу (например: Сааб, Соня, калитка)..."
            className="w-full bg-transparent text-sm font-medium outline-none sm:text-base"
            style={{ color: 'var(--ink-primary)' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-md px-2 py-1 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--ink-muted)',
              }}
            >
              Стереть
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть поиск"
            className="rounded-lg p-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--ink-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results / Suggestions */}
        <div className="max-h-[60vh] overflow-y-auto p-4">
          {!query.trim() ? (
            <div>
              <div
                className="mb-2.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                Часто ищут в романе
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUERIES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--ink-primary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center">
              <BookOpen
                className="mx-auto mb-2 h-8 w-8 opacity-45"
                style={{ color: 'var(--ink-muted)' }}
              />
              <div className="text-sm font-semibold">
                По запросу «{query}» ничего не найдено
              </div>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                Попробуйте поискать по имени героя или ключевой детали: «Уве», «Соня», «Руне», «Сааб».
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div
                className="mb-2 text-xs font-semibold"
                style={{ color: 'var(--ink-muted)' }}
              >
                Найдено совпадений: {results.length}
              </div>
              {results.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => {
                    onJump(res.slug, res.anchorId);
                    onClose();
                  }}
                  className="group flex w-full items-start justify-between gap-3 rounded-xl p-3 text-left transition-all cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                        style={{
                          backgroundColor: 'var(--accent-falu-soft)',
                          color: 'var(--accent-falu)',
                        }}
                      >
                        {res.pageLabel}
                      </span>
                      <span
                        className="text-[11px] font-medium"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {res.kind}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-bold leading-snug">
                      {highlightMatch(res.title)}
                    </div>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {highlightMatch(res.snippet)}
                    </p>
                  </div>
                  <ArrowRight
                    className="mt-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                    style={{ color: 'var(--accent-saab)' }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
