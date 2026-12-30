import {
  BookmarkItem,
  ChapterProgress,
  HighlightColor,
  PageSlug,
  ReaderSettings,
} from '../types/reader';

export const STORAGE_KEYS = {
  settings: 'ove_reader_settings_v1',
  progress: 'ove_reader_progress_v1',
  bookmarks: 'ove_reader_bookmarks_v1',
  lastPage: 'ove_reader_last_page_v1',
};

export const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'paper',
  fontFamily: 'literata',
  fontSize: 19,
  lineHeight: 1.78,
  contentWidth: 700,
  paragraphSpacing: 1.3,
  paragraphIndent: true,
  justifyText: true,
  dropCaps: true,
  focusMode: false,
};

export function loadSettings(): ReaderSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: ReaderSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProgressMap(): Record<string, ChapterProgress> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.progress);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function updateChapterProgress(
  slug: string,
  scrollPercent: number,
  markCompleted?: boolean
): Record<string, ChapterProgress> {
  const current = loadProgressMap();
  const prev = current[slug];
  const clamped = Math.max(0, Math.min(100, Math.round(scrollPercent)));
  const completed = Boolean(prev?.completed || markCompleted || clamped >= 86);
  const next: Record<string, ChapterProgress> = {
    ...current,
    [slug]: {
      scrollPercent: Math.max(prev?.scrollPercent ?? 0, clamped),
      completed,
      lastVisitedAt: new Date().toISOString(),
    },
  };
  try {
    window.localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(next));
    window.localStorage.setItem(STORAGE_KEYS.lastPage, slug);
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function loadLastVisitedPage(): PageSlug | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.lastPage);
    return (raw as PageSlug) || null;
  } catch {
    return null;
  }
}

export function loadBookmarks(): BookmarkItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.bookmarks);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveBookmarks(bookmarks: BookmarkItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
  } catch {
    // Ignore storage errors
  }
}

export function upsertBookmark(
  bookmarks: BookmarkItem[],
  item: BookmarkItem
): BookmarkItem[] {
  const existingIdx = bookmarks.findIndex(
    (b) =>
      b.chapterSlug === item.chapterSlug &&
      b.sectionId === item.sectionId &&
      b.paragraphIndex === item.paragraphIndex
  );
  let next: BookmarkItem[];
  if (existingIdx >= 0) {
    next = [...bookmarks];
    next[existingIdx] = {
      ...next[existingIdx],
      ...item,
      id: next[existingIdx].id,
    };
  } else {
    next = [item, ...bookmarks];
  }
  saveBookmarks(next);
  return next;
}

export function removeBookmarkById(
  bookmarks: BookmarkItem[],
  id: string
): BookmarkItem[] {
  const next = bookmarks.filter((b) => b.id !== id);
  saveBookmarks(next);
  return next;
}

export function applyHighlightToParagraph(
  bookmarks: BookmarkItem[],
  bookmark: BookmarkItem | null,
  chapterSlug: string,
  sectionId: string,
  paragraphIndex: number
): BookmarkItem[] {
  if (!bookmark) {
    const next = bookmarks.filter(
      (b) =>
        !(
          b.chapterSlug === chapterSlug &&
          b.sectionId === sectionId &&
          b.paragraphIndex === paragraphIndex
        )
    );
    saveBookmarks(next);
    return next;
  }
  return upsertBookmark(bookmarks, bookmark);
}

export const HIGHLIGHT_COLOR_META: Record<
  HighlightColor,
  { label: string; bg: string; border: string; dot: string }
> = {
  amber: {
    label: 'Ламповый янтарь',
    bg: 'rgba(198, 134, 39, 0.16)',
    border: '#C68627',
    dot: '#D89734',
  },
  lilac: {
    label: 'Сирень Сони',
    bg: 'rgba(116, 75, 163, 0.16)',
    border: '#744BA3',
    dot: '#8B62BD',
  },
  falu: {
    label: 'Фалурёд',
    bg: 'rgba(158, 47, 38, 0.14)',
    border: '#9E2F26',
    dot: '#B3382E',
  },
  pine: {
    label: 'Северная сосна',
    bg: 'rgba(42, 96, 73, 0.15)',
    border: '#2A6049',
    dot: '#387A5E',
  },
};
