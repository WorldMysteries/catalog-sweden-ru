import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Calendar,
  Film,
  Library,
  Sparkles,
} from 'lucide-react';
import {
  SWEDISH_CONCEPTS,
  TIMELINE_EVENTS,
} from '../data/charactersAndNotes';
import { PageSlug } from '../types/reader';

interface NotesPageProps {
  onNavigate: (slug: PageSlug) => void;
}

export const NotesPage: React.FC<NotesPageProps> = ({ onNavigate }) => {
  const [eraFilter, setEraFilter] = useState<'all' | 'early' | 'sonja' | 'neighborhood'>('all');
  const [conceptFilter, setConceptFilter] = useState<string>('Все');

  const filteredTimeline = TIMELINE_EVENTS.filter(
    (ev) => eraFilter === 'all' || ev.era === eraFilter
  );

  const categories = [
    'Все',
    ...Array.from(new Set(SWEDISH_CONCEPTS.map((c) => c.category))),
  ];
  const filteredConcepts = SWEDISH_CONCEPTS.filter(
    (c) => conceptFilter === 'Все' || c.category === conceptFilter
  );

  return (
    <div className="animate-editorial-in pt-20 pb-10 sm:pt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb */}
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
              backgroundColor: 'var(--accent-lilac-soft)',
              color: 'var(--accent-lilac)',
            }}
          >
            Контекст эпохи
          </span>
        </div>

        <header className="mt-5 max-w-3xl">
          <div
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest"
            style={{ color: 'var(--accent-lilac)' }}
          >
            <Library className="h-4 w-4" />
            <span>Литературный комментарий</span>
          </div>
          <h1 className="font-display mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Шведские реалии, хронология и заметки о романе
          </h1>
          <p
            className="mt-3 text-base leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          >
            Чтобы полнее прочувствовать интонацию Фредрика Бакмана, полезно
            понимать культурный код Швеции: от легендарного спора о марках
            автомобилей до устройства поселковых комитетов и хронологии жизни
            самого Уве.
          </p>
        </header>

        {/* Interactive Chronological Timeline */}
        <section className="mt-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--accent-saab)' }}
              >
                <Calendar className="h-4 w-4" />
                <span>Линия времени</span>
              </div>
              <h2 className="font-display mt-1 text-3xl font-bold">
                Хронология жизни Уве
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Все эпохи' },
                  { id: 'early', label: 'Юность' },
                  { id: 'sonja', label: 'Время с Соней' },
                  { id: 'neighborhood', label: 'Квартал и зима' },
                ] as const
              ).map((tab) => {
                const active = eraFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setEraFilter(tab.id)}
                    className="rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? 'var(--accent-saab)'
                        : 'var(--bg-surface)',
                      color: active ? '#FBF7EF' : 'var(--ink-secondary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative mt-7 space-y-4 pl-6 sm:pl-8">
            {/* Vertical spine */}
            <div
              className="absolute top-2 bottom-2 left-2 w-[2px] rounded-full sm:left-3"
              style={{
                background:
                  'linear-gradient(180deg, var(--accent-saab) 0%, var(--accent-lilac) 50%, var(--accent-falu) 100%)',
              }}
            />

            {filteredTimeline.map((ev, idx) => {
              const dotColor =
                ev.era === 'early'
                  ? 'var(--accent-saab)'
                  : ev.era === 'sonja'
                  ? 'var(--accent-lilac)'
                  : 'var(--accent-falu)';

              return (
                <div
                  key={idx}
                  className="relative rounded-2xl p-5 transition-all"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <span
                    className="absolute top-6 -left-[25px] h-3.5 w-3.5 rounded-full border-2 sm:-left-[29px]"
                    style={{
                      backgroundColor: dotColor,
                      borderColor: 'var(--bg-page)',
                    }}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="font-mono-archive rounded-md px-2 py-0.5 text-xs font-bold text-white"
                        style={{ backgroundColor: dotColor }}
                      >
                        {ev.yearLabel}
                      </span>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {ev.ageLabel}
                      </span>
                    </div>

                    <a
                      href={ev.chapterSlug}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(ev.chapterSlug);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold hover:underline"
                      style={{ color: 'var(--accent-saab)' }}
                    >
                      <span>{ev.chapterLabel}</span>
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  </div>

                  <h3 className="font-display mt-2 text-2xl font-bold leading-snug">
                    {ev.title}
                  </h3>
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {ev.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Swedish Cultural Glossary */}
        <section className="mt-16">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--accent-falu)' }}
              >
                <BookMarked className="h-4 w-4" />
                <span>Словарь контекста</span>
              </div>
              <h2 className="font-display mt-1 text-3xl font-bold">
                Ключевые шведские реалии романа
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => {
                const active = conceptFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setConceptFilter(cat)}
                    className="rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? 'var(--accent-falu)'
                        : 'var(--bg-surface)',
                      color: active ? '#FBF7EF' : 'var(--ink-secondary)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredConcepts.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl p-6"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono-archive rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                      style={{
                        backgroundColor: 'var(--accent-brass-soft)',
                        color: 'var(--accent-brass)',
                      }}
                    >
                      {item.category}
                    </span>
                    <span
                      className="font-mono-archive text-xs font-medium italic"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {item.swedish}
                    </span>
                  </div>
                  <h3 className="font-display mt-2.5 text-2xl font-bold">
                    {item.russian}
                  </h3>
                  <p
                    className="mt-2 text-sm leading-relaxed"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {item.description}
                  </p>
                  <div
                    className="mt-3 rounded-xl p-3 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    <strong style={{ color: 'var(--accent-saab)' }}>
                      В романе:{' '}
                    </strong>
                    {item.context}
                  </div>
                </div>

                <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--border-hairline)' }}>
                  <a
                    href={item.relatedChapter}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.relatedChapter);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline"
                    style={{ color: 'var(--accent-falu)' }}
                  >
                    <span>Встречается в: {item.relatedLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Literary & Screen Adaptation Context */}
        <section
          className="mt-14 overflow-hidden rounded-3xl p-6 sm:p-8"
          style={{
            background:
              'linear-gradient(135deg, var(--accent-saab-soft) 0%, var(--accent-lilac-soft) 55%, var(--accent-brass-soft) 100%)',
            border: '1px solid var(--border-strong)',
          }}
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest"
                style={{ color: 'var(--accent-saab)' }}
              >
                <Film className="h-4 w-4" />
                <span>О романе и экранизациях</span>
              </div>
              <h2 className="font-display mt-2 text-3xl font-bold">
                От блога в шведской газете до мировой классики
              </h2>
              <p
                className="mt-3 text-sm leading-relaxed sm:text-base"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Фредрик Бакман начинал рассказывать истории о ворчливом человеке
                по имени Уве в авторской колонке для шведской газеты Helsingborgs
                Dagblad. В 2012 году роман вышел отдельной книгой и стал одним из
                самых читаемых скандинавских произведений XXI века, переведённым
                более чем на сорок языков.
              </p>
              <p
                className="mt-3 text-sm leading-relaxed sm:text-base"
                style={{ color: 'var(--ink-secondary)' }}
              >
                В 2015 году шведский режиссёр Ханнес Хольм снял одноимённую
                экранизацию с Рольфом Лассгордом в роли Уве — картина получила
                две премии «Гульдбагге» и две номинации на премию «Оскар». В 2022
                году вышла англоязычная адаптация «Мой друг Уве» с Томом Хэнксом.
              </p>
            </div>

            <div
              className="flex flex-col justify-between rounded-2xl p-5 lg:col-span-5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div>
                <div
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--accent-falu)' }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Главные темы книги</span>
                </div>
                <ul
                  className="mt-3 space-y-2 text-sm"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  <li>• Скрытое благородство за внешней суровостью</li>
                  <li>• Сила любви, которая не исчезает после утраты</li>
                  <li>• Маленькое человеческое сообщество против бюрократии</li>
                  <li>• Наставничество и передача ремесла новому поколению</li>
                </ul>
              </div>
              <a
                href="prologue.html"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('prologue.html');
                }}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm"
                style={{
                  background:
                    'linear-gradient(135deg, var(--accent-saab) 0%, var(--accent-falu) 100%)',
                }}
              >
                <span>Вернуться к началу книги · Пролог</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
