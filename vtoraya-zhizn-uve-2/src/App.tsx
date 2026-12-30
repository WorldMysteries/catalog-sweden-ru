import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { CHAPTERS, CHAPTER_BY_SLUG } from './data/bookData';
import {
  BookmarkItem,
  ChapterProgress,
  PageSlug,
  ReaderSettings,
  ReadingThemeId,
} from './types/reader';
import {
  DEFAULT_SETTINGS,
  loadBookmarks,
  loadLastVisitedPage,
  loadProgressMap,
  loadSettings,
  removeBookmarkById,
  saveSettings,
  updateChapterProgress,
  upsertBookmark,
} from './utils/storage';
import { nordicAmbience } from './utils/ambientAudio';
import { ReaderHeader } from './components/ReaderHeader';
import { ReadingAtelier } from './components/ReadingAtelier';
import { TableOfContentsDrawer } from './components/TableOfContentsDrawer';
import { SearchModal } from './components/SearchModal';
import { CoverPage } from './components/CoverPage';
import { ChapterReaderPage } from './components/ChapterReaderPage';
import { CharactersPage } from './components/CharactersPage';
import { NotesPage } from './components/NotesPage';
import { JournalPage } from './components/JournalPage';
import { BookFooter } from './components/BookFooter';

const VALID_PAGES: PageSlug[] = [
  'index.html',
  'prologue.html',
  'chapter-1.html',
  'chapter-2.html',
  'chapter-3.html',
  'chapter-4.html',
  'chapter-5.html',
  'chapter-6.html',
  'chapter-7.html',
  'chapter-8.html',
  'epilogue.html',
  'characters.html',
  'notes.html',
  'journal.html',
];

const THEME_CYCLE: ReadingThemeId[] = ['paper', 'snow', 'sepia', 'night'];

function parseInitialPage(): PageSlug {
  try {
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (VALID_PAGES.includes(hash as PageSlug)) {
      return hash as PageSlug;
    }
    const pathSeg = window.location.pathname.split('/').pop() || '';
    if (VALID_PAGES.includes(pathSeg as PageSlug)) {
      return pathSeg as PageSlug;
    }
  } catch {
    // Fallback to cover page
  }
  return 'index.html';
}

export function App() {
  const [currentPage, setCurrentPage] = useState<PageSlug>(() =>
    parseInitialPage()
  );
  const [settings, setSettings] = useState<ReaderSettings>(() =>
    loadSettings()
  );
  const [progressMap, setProgressMap] = useState<Record<string, ChapterProgress>>(
    () => loadProgressMap()
  );
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() =>
    loadBookmarks()
  );
  const [lastVisitedPage, setLastVisitedPage] = useState<PageSlug | null>(() =>
    loadLastVisitedPage()
  );

  const [tocOpen, setTocOpen] = useState(false);
  const [atelierOpen, setAtelierOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [pendingAnchorId, setPendingAnchorId] = useState<string | null>(null);
  const [liveScrollPct, setLiveScrollPct] = useState(0);
  const [showBackTop, setShowBackTop] = useState(false);
  const [isAmbiencePlaying, setIsAmbiencePlaying] = useState(false);

  const lastSavedProgressRef = useRef<number>(-1);

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    saveSettings(settings);
  }, [settings]);

  // Update document title cleanly per .html page
  useEffect(() => {
    const ch = CHAPTER_BY_SLUG[currentPage];
    if (ch) {
      document.title = `${ch.label}. ${ch.title} — Вторая жизнь Уве | Untold Archive`;
    } else if (currentPage === 'characters.html') {
      document.title =
        'Действующие лица и карта квартала — Вторая жизнь Уве | Untold Archive';
    } else if (currentPage === 'notes.html') {
      document.title =
        'Шведские реалии и хронология — Вторая жизнь Уве | Untold Archive';
    } else if (currentPage === 'journal.html') {
      document.title =
        'Читательский дневник — Вторая жизнь Уве | Untold Archive';
    } else {
      document.title =
        'Вторая жизнь Уве — Фредрик Бакман | Библиотека Untold Archive';
    }
  }, [currentPage]);

  // Browser hash navigation listener (back/forward buttons)
  useEffect(() => {
    const onHashChange = () => {
      const next = parseInitialPage();
      setCurrentPage(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Navigate cleanly between .html pages
  const navigate = useCallback((slug: PageSlug, anchorId?: string) => {
    setCurrentPage(slug);
    setLastVisitedPage(slug);
    setPendingAnchorId(anchorId ?? null);
    setTocOpen(false);
    try {
      window.localStorage.setItem('ove_reader_last_page_v1', slug);
      if (window.location.hash !== `#${slug}`) {
        window.history.replaceState(null, '', `#${slug}`);
      }
    } catch {
      // Safe in restricted iframe environments
    }
    if (!anchorId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Track reading scroll progress for active chapter
  useEffect(() => {
    const isChapter = Boolean(CHAPTER_BY_SLUG[currentPage]);
    lastSavedProgressRef.current = -1;

    const handleScroll = () => {
      const y = window.scrollY;
      setShowBackTop(y > 560);

      if (!isChapter) {
        setLiveScrollPct(0);
        return;
      }

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        docHeight > 0
          ? Math.min(100, Math.max(0, Math.round((y / docHeight) * 100)))
          : 100;
      setLiveScrollPct(pct);

      if (Math.abs(pct - lastSavedProgressRef.current) >= 5 || pct >= 92) {
        lastSavedProgressRef.current = pct;
        const nextMap = updateChapterProgress(currentPage, pct);
        setProgressMap(nextMap);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPage]);

  // Keyboard shortcuts for fluid book navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        setTocOpen(false);
        setAtelierOpen(false);
        setSearchOpen(false);
        return;
      }

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      if (e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') {
        setSettings((prev) => {
          const idx = THEME_CYCLE.indexOf(prev.theme);
          return {
            ...prev,
            theme: THEME_CYCLE[(idx + 1) % THEME_CYCLE.length],
          };
        });
        return;
      }

      if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') {
        setSettings((prev) => ({ ...prev, focusMode: !prev.focusMode }));
        return;
      }

      // Left / Right arrows move between narrative chapters
      if (
        e.key === 'ArrowRight' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !tocOpen &&
        !atelierOpen &&
        !searchOpen
      ) {
        const idx = CHAPTERS.findIndex((c) => c.slug === currentPage);
        if (idx >= 0 && idx < CHAPTERS.length - 1) {
          navigate(CHAPTERS[idx + 1].slug as PageSlug);
        } else if (currentPage === 'index.html') {
          navigate('prologue.html');
        }
      } else if (
        e.key === 'ArrowLeft' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !tocOpen &&
        !atelierOpen &&
        !searchOpen
      ) {
        const idx = CHAPTERS.findIndex((c) => c.slug === currentPage);
        if (idx > 0) {
          navigate(CHAPTERS[idx - 1].slug as PageSlug);
        } else if (idx === 0) {
          navigate('index.html');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentPage, navigate, tocOpen, atelierOpen, searchOpen]);

  // Cleanup ambient audio on unmount
  useEffect(() => {
    return () => {
      nordicAmbience.stop();
    };
  }, []);

  const handleUpdateSettings = useCallback(
    (partial: Partial<ReaderSettings>) => {
      setSettings((prev) => ({ ...prev, ...partial }));
    },
    []
  );

  const handleResetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const handleCycleTheme = useCallback(() => {
    setSettings((prev) => {
      const idx = THEME_CYCLE.indexOf(prev.theme);
      return {
        ...prev,
        theme: THEME_CYCLE[(idx + 1) % THEME_CYCLE.length],
      };
    });
  }, []);

  const handleToggleAmbience = useCallback(() => {
    if (isAmbiencePlaying) {
      nordicAmbience.stop();
      setIsAmbiencePlaying(false);
    } else {
      const ok = nordicAmbience.start(0.35);
      setIsAmbiencePlaying(ok);
    }
  }, [isAmbiencePlaying]);

  const handleUpsertBookmark = useCallback((item: BookmarkItem) => {
    setBookmarks((prev) => upsertBookmark(prev, item));
  }, []);

  const handleRemoveBookmark = useCallback((id: string) => {
    setBookmarks((prev) => removeBookmarkById(prev, id));
  }, []);

  const handleToggleComplete = useCallback((slug: string, completed: boolean) => {
    const currentPct = progressMap[slug]?.scrollPercent ?? (completed ? 100 : 0);
    const next = updateChapterProgress(slug, completed ? 100 : currentPct, completed);
    if (!completed && next[slug]) {
      next[slug] = { ...next[slug], completed: false };
      try {
        window.localStorage.setItem(
          'ove_reader_progress_v1',
          JSON.stringify(next)
        );
      } catch {
        // ignore
      }
    }
    setProgressMap(next);
  }, [progressMap]);

  const currentPageLabel = useMemo(() => {
    const ch = CHAPTER_BY_SLUG[currentPage];
    if (ch) return `${ch.label} · ${ch.title}`;
    if (currentPage === 'characters.html') return 'Герои и карта квартала';
    if (currentPage === 'notes.html') return 'Хроника и шведские реалии';
    if (currentPage === 'journal.html') return 'Читательский дневник';
    return 'Обложка и оглавление';
  }, [currentPage]);

  const activeChapter = CHAPTER_BY_SLUG[currentPage];

  return (
    <div className="paper-grain min-h-screen flex flex-col">
      <ReaderHeader
        currentPage={currentPage}
        currentPageLabel={currentPageLabel}
        readingProgress={liveScrollPct}
        bookmarksCount={bookmarks.length}
        currentTheme={settings.theme}
        focusMode={settings.focusMode}
        isAmbiencePlaying={isAmbiencePlaying}
        onNavigate={navigate}
        onOpenToc={() => setTocOpen(true)}
        onOpenAtelier={() => setAtelierOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onCycleTheme={handleCycleTheme}
        onToggleAmbience={handleToggleAmbience}
      />

      <main className="flex-1">
        {currentPage === 'index.html' && (
          <CoverPage
            progressMap={progressMap}
            bookmarks={bookmarks}
            lastVisitedPage={lastVisitedPage}
            onNavigate={navigate}
          />
        )}

        {activeChapter && (
          <ChapterReaderPage
            chapter={activeChapter}
            settings={settings}
            progress={progressMap[activeChapter.slug]}
            bookmarks={bookmarks}
            pendingAnchorId={pendingAnchorId}
            onClearPendingAnchor={() => setPendingAnchorId(null)}
            onNavigate={navigate}
            onToggleFocusMode={() =>
              handleUpdateSettings({ focusMode: !settings.focusMode })
            }
            onUpsertBookmark={handleUpsertBookmark}
            onRemoveBookmark={handleRemoveBookmark}
            onToggleComplete={handleToggleComplete}
          />
        )}

        {currentPage === 'characters.html' && (
          <CharactersPage onNavigate={navigate} />
        )}

        {currentPage === 'notes.html' && <NotesPage onNavigate={navigate} />}

        {currentPage === 'journal.html' && (
          <JournalPage
            bookmarks={bookmarks}
            progressMap={progressMap}
            onNavigate={navigate}
            onUpsertBookmark={handleUpsertBookmark}
            onRemoveBookmark={handleRemoveBookmark}
          />
        )}
      </main>

      <BookFooter onNavigate={navigate} />

      {/* Slide-over Drawers & Search Modal */}
      <TableOfContentsDrawer
        isOpen={tocOpen}
        currentPage={currentPage}
        progressMap={progressMap}
        bookmarks={bookmarks}
        onClose={() => setTocOpen(false)}
        onNavigate={navigate}
      />

      <ReadingAtelier
        isOpen={atelierOpen}
        settings={settings}
        onClose={() => setAtelierOpen(false)}
        onUpdate={handleUpdateSettings}
        onReset={handleResetSettings}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onJump={(slug, anchorId) => navigate(slug, anchorId)}
      />

      {/* Floating Scroll-to-Top Button */}
      {showBackTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Наверх страницы"
          className="fixed right-5 bottom-5 z-30 flex h-11 w-11 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-105 cursor-pointer"
          style={{
            backgroundColor: 'var(--accent-saab)',
            color: '#FBF7EF',
            border: '1px solid rgba(255,255,255,0.2)',
          }}
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

export default App;
