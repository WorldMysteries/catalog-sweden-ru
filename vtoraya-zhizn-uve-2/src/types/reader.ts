export type ReadingThemeId = 'paper' | 'snow' | 'sepia' | 'night';

export type FontFamilyId = 'literata' | 'cormorant' | 'pt-serif' | 'manrope' | 'mono';

export type HighlightColor = 'amber' | 'lilac' | 'falu' | 'pine';

export interface ReaderSettings {
  theme: ReadingThemeId;
  fontFamily: FontFamilyId;
  fontSize: number; // 15 - 26
  lineHeight: number; // 1.45 - 2.15
  contentWidth: number; // 560 - 840
  paragraphSpacing: number; // 0.8 - 2.0 em
  paragraphIndent: boolean;
  justifyText: boolean;
  dropCaps: boolean;
  focusMode: boolean;
}

export interface BookmarkItem {
  id: string;
  chapterSlug: string;
  chapterTitle: string;
  sectionId: string;
  sectionTitle: string;
  paragraphIndex: number;
  excerpt: string;
  note: string;
  color: HighlightColor;
  createdAt: string;
}

export interface ChapterProgress {
  scrollPercent: number;
  completed: boolean;
  lastVisitedAt: string;
}

export interface ChapterSection {
  id: string;
  title?: string;
  paragraphs: string[];
  pullQuote?: {
    text: string;
    attribution?: string;
  };
  culturalNote?: {
    term: string;
    text: string;
  };
}

export interface BookChapter {
  slug: string;
  order: number;
  label: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  epigraph?: string;
  readingMinutes: number;
  illustration: string;
  illustrationCaption: string;
  accentHex: string;
  teaser: string;
  sections: ChapterSection[];
}

export type PageSlug =
  | 'index.html'
  | 'prologue.html'
  | 'chapter-1.html'
  | 'chapter-2.html'
  | 'chapter-3.html'
  | 'chapter-4.html'
  | 'chapter-5.html'
  | 'chapter-6.html'
  | 'chapter-7.html'
  | 'chapter-8.html'
  | 'epilogue.html'
  | 'characters.html'
  | 'notes.html'
  | 'journal.html';

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  accentHex: string;
  houseLabel: string;
  summary: string;
  details: string;
  signatureQuote: string;
  keyChapters: { slug: PageSlug; label: string }[];
  traits: string[];
}

export interface NeighborhoodLandmark {
  id: string;
  name: string;
  shortName: string;
  x: number;
  y: number;
  category: 'house' | 'landmark' | 'nature';
  characterId?: string;
  description: string;
  chapterSlug: PageSlug;
  chapterLabel: string;
}

export interface SwedishConcept {
  id: string;
  swedish: string;
  russian: string;
  category: 'Быт и техника' | 'Общество' | 'Культура' | 'Природа';
  description: string;
  context: string;
  relatedChapter: PageSlug;
  relatedLabel: string;
}

export interface TimelineEvent {
  yearLabel: string;
  ageLabel: string;
  era: 'early' | 'sonja' | 'neighborhood';
  title: string;
  description: string;
  chapterSlug: PageSlug;
  chapterLabel: string;
}
