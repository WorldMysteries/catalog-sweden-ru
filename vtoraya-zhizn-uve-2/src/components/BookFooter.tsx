import React from 'react';
import { ArrowUpRight, BookOpen, Compass, Library, Bookmark } from 'lucide-react';
import { PageSlug } from '../types/reader';

interface BookFooterProps {
  onNavigate: (slug: PageSlug) => void;
}

export const BookFooter: React.FC<BookFooterProps> = ({ onNavigate }) => {
  const quickLinks: { slug: PageSlug; label: string }[] = [
    { slug: 'index.html', label: 'Обложка и оглавление' },
    { slug: 'prologue.html', label: 'Пролог' },
    { slug: 'chapter-1.html', label: 'Глава I · Сааб и правила' },
    { slug: 'chapter-5.html', label: 'Глава V · Сиреневые глаза' },
    { slug: 'chapter-8.html', label: 'Глава VIII · Письмо на столе' },
    { slug: 'epilogue.html', label: 'Эпилог' },
  ];

  return (
    <footer
      className="mt-16"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderTop: '1px solid var(--border-strong)',
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Book Colophon */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl shadow-sm"
                style={{
                  background:
                    'linear-gradient(135deg, var(--accent-saab) 0%, var(--accent-falu) 100%)',
                  color: '#FBF7EF',
                }}
              >
                <BookOpen className="h-5 w-5" />
              </span>
              <div>
                <div className="font-display text-2xl font-bold leading-none">
                  Вторая жизнь Уве
                </div>
                <div
                  className="mt-1 text-xs font-medium"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Фредрик Бакман · En man som heter Ove
                </div>
              </div>
            </div>
            <p
              className="mt-4 max-w-md text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Многостраничное книжное издание для вдумчивого чтения с закладками,
              картой квартала, хронологией и примечаниями о шведских реалиях.
            </p>
          </div>

          {/* Quick Chapter Links */}
          <div className="lg:col-span-3">
            <div
              className="mb-3 text-xs font-bold uppercase tracking-widest"
              style={{ color: 'var(--ink-muted)' }}
            >
              Страницы издания
            </div>
            <ul className="space-y-2 text-sm">
              {quickLinks.map((link) => (
                <li key={link.slug}>
                  <a
                    href={link.slug}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.slug);
                    }}
                    className="inline-flex items-center gap-1.5 transition-colors hover:underline"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent-falu)' }}
                    />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Companion Sections */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-5">
            <div>
              <div
                className="mb-3 text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--ink-muted)' }}
              >
                Материалы книги
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href="characters.html"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('characters.html');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: 'var(--accent-saab-soft)',
                    color: 'var(--accent-saab)',
                    border:
                      '1px solid color-mix(in srgb, var(--accent-saab) 24%, transparent)',
                  }}
                >
                  <Compass className="h-3.5 w-3.5" />
                  Герои и карта квартала
                </a>
                <a
                  href="notes.html"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('notes.html');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: 'var(--accent-lilac-soft)',
                    color: 'var(--accent-lilac)',
                    border:
                      '1px solid color-mix(in srgb, var(--accent-lilac) 24%, transparent)',
                  }}
                >
                  <Library className="h-3.5 w-3.5" />
                  Хроника и реалии
                </a>
                <a
                  href="journal.html"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('journal.html');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: 'var(--accent-brass-soft)',
                    color: 'var(--accent-brass)',
                    border:
                      '1px solid color-mix(in srgb, var(--accent-brass) 28%, transparent)',
                  }}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  Читательский дневник
                </a>
              </div>
            </div>

            {/* Mandatory Untold Archive Attribution Card */}
            <div
              className="rounded-2xl p-4 shadow-sm"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-saab-soft) 0%, var(--accent-brass-soft) 52%, var(--accent-lilac-soft) 100%)',
                border:
                  '1px solid color-mix(in srgb, var(--accent-saab) 26%, transparent)',
              }}
            >
              <div
                className="text-[11px] font-bold uppercase tracking-widest"
                style={{ color: 'var(--accent-falu)' }}
              >
                Библиотечная коллекция
              </div>
              <p
                className="mt-1.5 text-sm leading-relaxed"
                style={{ color: 'var(--ink-primary)' }}
              >
                Из библиотеки{' '}
                <strong className="font-bold">Untold Archive</strong> — каталог
                нерассказанных историй: тайны, расследования, космос, кино.
              </p>
              <a
                href="https://UntoldArchive.com/ru"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-transform hover:-translate-y-0.5"
                style={{
                  background:
                    'linear-gradient(135deg, var(--accent-saab) 0%, var(--accent-falu) 100%)',
                }}
              >
                <span>UntoldArchive.com/ru</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div
          className="mt-10 flex flex-col items-start justify-between gap-3 pt-6 text-xs sm:flex-row sm:items-center"
          style={{
            borderTop: '1px solid var(--border-hairline)',
            color: 'var(--ink-muted)',
          }}
        >
          <div>
            Фредрик Бакман · «Вторая жизнь Уве» — литературное издание для чтения.
          </div>
          <div>
            Из библиотеки{' '}
            <a
              href="https://UntoldArchive.com/ru"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline decoration-dotted underline-offset-4"
              style={{ color: 'var(--accent-saab)' }}
            >
              Untold Archive (UntoldArchive.com/ru)
            </a>{' '}
            — каталог нерассказанных историй: тайны, расследования, космос, кино.
          </div>
        </div>
      </div>
    </footer>
  );
};
