import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Home,
  MapPin,
  Quote,
  Users,
} from 'lucide-react';
import {
  CHARACTERS,
  NEIGHBORHOOD_LANDMARKS,
} from '../data/charactersAndNotes';
import { PageSlug } from '../types/reader';

interface CharactersPageProps {
  onNavigate: (slug: PageSlug) => void;
}

export const CharactersPage: React.FC<CharactersPageProps> = ({
  onNavigate,
}) => {
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string>(
    NEIGHBORHOOD_LANDMARKS[0].id
  );
  const [selectedCharId, setSelectedCharId] = useState<string>('ove');

  const activeLandmark =
    NEIGHBORHOOD_LANDMARKS.find((l) => l.id === selectedLandmarkId) ??
    NEIGHBORHOOD_LANDMARKS[0];

  const handleSelectLandmark = (landmarkId: string, charId?: string) => {
    setSelectedLandmarkId(landmarkId);
    if (charId) setSelectedCharId(charId);
  };

  return (
    <div className="animate-editorial-in pt-20 pb-10 sm:pt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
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
              backgroundColor: 'var(--accent-saab-soft)',
              color: 'var(--accent-saab)',
            }}
          >
            Справочник издания
          </span>
        </div>

        <header className="mt-5 max-w-3xl">
          <div
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest"
            style={{ color: 'var(--accent-falu)' }}
          >
            <Compass className="h-4 w-4" />
            <span>География и люди</span>
          </div>
          <h1 className="font-display mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Действующие лица и карта квартала
          </h1>
          <p
            className="mt-3 text-base leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          >
            Действие романа разворачивается на тихой шведской улочке таунхаусов,
            где расстояние от крыльца до крыльца — всего двенадцать шагов, но
            именно на этом пятачке решаются судьбы. Нажмите на любую точку
            карты, чтобы узнать её историю.
          </p>
        </header>

        {/* Interactive Neighborhood Map + Inspector */}
        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div
            className="overflow-hidden rounded-3xl p-4 sm:p-5 lg:col-span-7"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-strong)',
              boxShadow: 'var(--shadow-editorial)',
            }}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                Схема жилого квартала · Нажимайте на маркеры
              </div>
              <span className="font-mono-archive text-[11px]" style={{ color: 'var(--accent-saab)' }}>
                7 ключевых точек
              </span>
            </div>

            <div
              className="relative overflow-hidden rounded-2xl"
              style={{
                border: '1px solid var(--border-hairline)',
                background:
                  'linear-gradient(180deg, #DCE7F0 0%, #EDF2F6 52%, #E2EAE5 100%)',
              }}
            >
              <svg
                viewBox="0 0 680 430"
                className="h-auto w-full select-none"
                role="img"
                aria-label="Интерактивная карта шведского жилого квартала из романа Вторая жизнь Уве"
              >
                <defs>
                  <linearGradient id="roadGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#94A5B5" />
                    <stop offset="100%" stopColor="#7C8FA1" />
                  </linearGradient>
                  <pattern
                    id="snowDots"
                    width="24"
                    height="24"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="4" cy="6" r="1.2" fill="#FFFFFF" opacity="0.65" />
                    <circle cx="17" cy="18" r="1.4" fill="#FFFFFF" opacity="0.5" />
                  </pattern>
                </defs>

                {/* Snowy ground texture */}
                <rect width="680" height="430" fill="url(#snowDots)" />

                {/* Snowy pine & birch hedges along borders */}
                <g opacity="0.82">
                  <circle cx="34" cy="54" r="22" fill="#2A6049" />
                  <circle cx="58" cy="40" r="18" fill="#3B7A5E" />
                  <circle cx="635" cy="52" r="24" fill="#2A6049" />
                  <circle cx="608" cy="40" r="17" fill="#3B7A5E" />
                  <circle cx="630" cy="378" r="22" fill="#2A6049" />
                  <circle cx="595" cy="392" r="16" fill="#3B7A5E" />
                  <circle cx="44" cy="382" r="20" fill="#2A6049" />
                </g>

                {/* Residential Lane (Gravel & Snow Road) */}
                <path
                  d="M 24 222 L 642 222"
                  stroke="url(#roadGrad)"
                  strokeWidth="58"
                  strokeLinecap="round"
                />
                <path
                  d="M 48 222 L 620 222"
                  stroke="#F4F7FA"
                  strokeWidth="2.5"
                  strokeDasharray="12 12"
                  opacity="0.7"
                />

                {/* Footpaths to houses */}
                <path d="M 185 170 L 185 195" stroke="#A7B6C4" strokeWidth="14" />
                <path d="M 495 170 L 495 195" stroke="#A7B6C4" strokeWidth="14" />
                <path d="M 185 250 L 185 278" stroke="#A7B6C4" strokeWidth="14" />
                <path d="M 498 250 L 498 282" stroke="#A7B6C4" strokeWidth="14" />

                {/* House 1: Ove & Sonja (Falu Red + Nordic Slate Roof) */}
                <g>
                  <rect
                    x="110"
                    y="76"
                    width="150"
                    height="96"
                    rx="10"
                    fill="#9E2F26"
                    stroke="#5F1913"
                    strokeWidth="2"
                  />
                  <polygon points="104,82 185,44 266,82" fill="#1E3548" />
                  {/* Warm windows */}
                  <rect x="130" y="98" width="24" height="24" rx="3" fill="#F2BD62" stroke="#FBF7EF" strokeWidth="2" />
                  <rect x="172" y="98" width="24" height="24" rx="3" fill="#F2BD62" stroke="#FBF7EF" strokeWidth="2" />
                  <rect x="216" y="98" width="24" height="24" rx="3" fill="#F2BD62" stroke="#FBF7EF" strokeWidth="2" />
                  <rect x="175" y="138" width="20" height="34" rx="2" fill="#3C2419" />
                </g>

                {/* Carport + Vintage Silver-Blue Saab */}
                <g>
                  <rect
                    x="284"
                    y="92"
                    width="96"
                    height="68"
                    rx="8"
                    fill="#D8E1E8"
                    stroke="#1B4965"
                    strokeWidth="2"
                  />
                  <rect
                    x="302"
                    y="112"
                    width="60"
                    height="28"
                    rx="9"
                    fill="#1B4965"
                  />
                  <rect x="314" y="116" width="32" height="20" rx="4" fill="#9EC2D8" />
                </g>

                {/* House 3: Rune & Anita */}
                <g>
                  <rect
                    x="422"
                    y="76"
                    width="150"
                    height="96"
                    rx="10"
                    fill="#C28740"
                    stroke="#7C511E"
                    strokeWidth="2"
                  />
                  <polygon points="416,82 497,44 578,82" fill="#2A4054" />
                  <rect x="444" y="98" width="24" height="24" rx="3" fill="#F7D594" stroke="#FBF7EF" strokeWidth="2" />
                  <rect x="524" y="98" width="24" height="24" rx="3" fill="#F7D594" stroke="#FBF7EF" strokeWidth="2" />
                  <rect x="486" y="138" width="20" height="34" rx="2" fill="#472C1D" />
                </g>

                {/* House 2: Parvaneh & Patrick */}
                <g>
                  <rect
                    x="110"
                    y="276"
                    width="152"
                    height="96"
                    rx="10"
                    fill="#2E5B78"
                    stroke="#17384D"
                    strokeWidth="2"
                  />
                  <polygon points="104,282 186,320 268,282" fill="#1F3142" />
                  <rect x="132" y="330" width="26" height="24" rx="3" fill="#F6C873" stroke="#FBF7EF" strokeWidth="2" />
                  <rect x="212" y="330" width="26" height="24" rx="3" fill="#F6C873" stroke="#FBF7EF" strokeWidth="2" />
                  <rect x="176" y="276" width="20" height="30" rx="2" fill="#3B2316" />
                </g>

                {/* Bike Shed & Recycling House */}
                <g>
                  <rect
                    x="430"
                    y="284"
                    width="136"
                    height="74"
                    rx="9"
                    fill="#3E6E58"
                    stroke="#244737"
                    strokeWidth="2"
                  />
                  <rect x="448" y="304" width="22" height="30" rx="3" fill="#2563EB" opacity="0.8" />
                  <rect x="486" y="304" width="22" height="30" rx="3" fill="#16A34A" opacity="0.8" />
                  <rect x="524" y="304" width="22" height="30" rx="3" fill="#D97706" opacity="0.85" />
                </g>

                {/* Road Sign Text Banner */}
                <rect
                  x="18"
                  y="168"
                  width="98"
                  height="34"
                  rx="6"
                  fill="#FBF7EF"
                  stroke="#9E2F26"
                  strokeWidth="2"
                />
                <text
                  x="67"
                  y="183"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fill="#9E2F26"
                >
                  ЗАПРЕЩЕНО ЕЗДИТЬ
                </text>
                <text
                  x="67"
                  y="195"
                  textAnchor="middle"
                  fontSize="7.5"
                  fontWeight="600"
                  fill="#1B4965"
                >
                  С МАШИНАМИ
                </text>

                {/* Interactive Landmark Pins */}
                {NEIGHBORHOOD_LANDMARKS.map((lm) => {
                  const active = lm.id === activeLandmark.id;
                  const pinColor =
                    lm.category === 'house'
                      ? '#9E2F26'
                      : lm.category === 'nature'
                      ? '#C68627'
                      : '#1B4965';

                  return (
                    <g
                      key={lm.id}
                      transform={`translate(${lm.x}, ${lm.y})`}
                      onClick={() => handleSelectLandmark(lm.id, lm.characterId)}
                      style={{ cursor: 'pointer' }}
                      role="button"
                      tabIndex={0}
                    >
                      {active && (
                        <circle
                          r="24"
                          fill={pinColor}
                          opacity="0.22"
                        />
                      )}
                      <circle
                        r={active ? 14 : 11}
                        fill={active ? pinColor : '#182A3A'}
                        stroke="#FBF7EF"
                        strokeWidth="2.5"
                      />
                      <circle r="4" fill="#FBF7EF" />
                      <rect
                        x="-48"
                        y={active ? 18 : 15}
                        width="96"
                        height="20"
                        rx="6"
                        fill={active ? '#162838' : 'rgba(251,247,239,0.92)'}
                        stroke={active ? pinColor : '#B8C4CE'}
                        strokeWidth="1.2"
                      />
                      <text
                        x="0"
                        y={active ? 31 : 28}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="700"
                        fill={active ? '#FBF7EF' : '#1B2A38'}
                      >
                        {lm.shortName}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Active Landmark Details Panel */}
          <div
            className="flex flex-col justify-between rounded-3xl p-6 lg:col-span-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-strong)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--accent-falu-soft)',
                    color: 'var(--accent-falu)',
                  }}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Точка на карте
                </span>
                <span className="font-mono-archive text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  {activeLandmark.category === 'house'
                    ? 'Жилой дом'
                    : activeLandmark.category === 'nature'
                    ? 'Живая деталь'
                    : 'Объект квартала'}
                </span>
              </div>

              <h2 className="font-display mt-4 text-3xl font-bold leading-tight">
                {activeLandmark.name}
              </h2>

              <p
                className="mt-3 text-sm leading-relaxed sm:text-base"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {activeLandmark.description}
              </p>

              {/* Quick selector pills for all landmarks */}
              <div className="mt-6">
                <div
                  className="mb-2 text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Быстрый переход по точкам улицы
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {NEIGHBORHOOD_LANDMARKS.map((lm) => {
                    const isSel = lm.id === activeLandmark.id;
                    return (
                      <button
                        key={lm.id}
                        type="button"
                        onClick={() =>
                          handleSelectLandmark(lm.id, lm.characterId)
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer"
                        style={{
                          backgroundColor: isSel
                            ? 'var(--accent-saab)'
                            : 'var(--bg-elevated)',
                          color: isSel ? '#FBF7EF' : 'var(--ink-secondary)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        <Home className="h-3 w-3" />
                        {lm.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5" style={{ borderTop: '1px solid var(--border-hairline)' }}>
              <a
                href={activeLandmark.chapterSlug}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(activeLandmark.chapterSlug);
                }}
                className="inline-flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-95"
                style={{
                  background:
                    'linear-gradient(135deg, var(--accent-saab) 0%, var(--accent-falu) 100%)',
                }}
              >
                <span>Читать связанный фрагмент: {activeLandmark.chapterLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Character Dossiers */}
        <section className="mt-14">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent-saab)' }}>
            <Users className="h-4 w-4" />
            <span>Портреты героев</span>
          </div>
          <h2 className="font-display mt-1 text-3xl font-bold sm:text-4xl">
            Люди, населяющие историю
          </h2>

          {/* Character Selector Tabs */}
          <div className="mt-5 flex flex-wrap gap-2">
            {CHARACTERS.map((ch) => {
              const active = ch.id === selectedCharId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedCharId(ch.id)}
                  className="rounded-xl px-4 py-2 text-sm font-bold transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? ch.accentHex : 'var(--bg-surface)',
                    color: active ? '#FBF7EF' : 'var(--ink-primary)',
                    border: active
                      ? `1px solid ${ch.accentHex}`
                      : '1px solid var(--border-hairline)',
                    boxShadow: active ? '0 8px 18px -8px rgba(0,0,0,0.35)' : 'none',
                  }}
                >
                  {ch.name}
                </button>
              );
            })}
          </div>

          {/* Featured Character Dossier Card */}
          {CHARACTERS.filter((c) => c.id === selectedCharId).map((char) => (
            <div
              key={char.id}
              className="mt-5 overflow-hidden rounded-3xl"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-strong)',
                boxShadow: 'var(--shadow-editorial)',
              }}
            >
              <div
                className="h-2 w-full"
                style={{
                  background: `linear-gradient(90deg, ${char.accentHex}, var(--accent-brass-bright), var(--accent-lilac))`,
                }}
              />
              <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <div
                    className="font-mono-archive text-xs font-bold uppercase tracking-wider"
                    style={{ color: char.accentHex }}
                  >
                    {char.houseLabel}
                  </div>
                  <h3 className="font-display mt-1 text-4xl font-bold">
                    {char.name}
                  </h3>
                  <div
                    className="mt-1 text-sm font-semibold"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {char.role}
                  </div>

                  <p
                    className="mt-4 text-base leading-relaxed"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {char.summary}
                  </p>
                  <p
                    className="mt-3 text-sm leading-relaxed"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {char.details}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {char.traits.map((trait) => (
                      <span
                        key={trait}
                        className="rounded-lg px-3 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--ink-primary)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-5 lg:col-span-5">
                  <div
                    className="rounded-2xl p-5"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderLeft: `4px solid ${char.accentHex}`,
                    }}
                  >
                    <Quote
                      className="mb-2 h-5 w-5 opacity-75"
                      style={{ color: char.accentHex }}
                    />
                    <blockquote className="font-display text-xl italic leading-snug">
                      {char.signatureQuote}
                    </blockquote>
                  </div>

                  <div>
                    <div
                      className="mb-2.5 text-xs font-bold uppercase tracking-wider"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      Ключевые главы с этим героем
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {char.keyChapters.map((kc) => (
                        <a
                          key={kc.slug}
                          href={kc.slug}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(kc.slug);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all hover:-translate-y-0.5"
                          style={{
                            backgroundColor: 'var(--accent-saab-soft)',
                            color: 'var(--accent-saab)',
                            border:
                              '1px solid color-mix(in srgb, var(--accent-saab) 28%, transparent)',
                          }}
                        >
                          <span>{kc.label}</span>
                          <span className="opacity-70">→</span>
                          <ArrowRight className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Compact Grid of All Characters for Browsing */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CHARACTERS.map((char) => (
              <button
                key={char.id}
                type="button"
                onClick={() => setSelectedCharId(char.id)}
                className="rounded-2xl p-4 text-left transition-all hover:-translate-y-0.5 cursor-pointer"
                style={{
                  backgroundColor:
                    char.id === selectedCharId
                      ? 'var(--bg-elevated)'
                      : 'var(--bg-surface)',
                  border:
                    char.id === selectedCharId
                      ? `2px solid ${char.accentHex}`
                      : '1px solid var(--border-hairline)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl font-bold">
                    {char.name}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: char.accentHex }}
                  />
                </div>
                <div
                  className="mt-0.5 text-xs font-medium"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {char.role}
                </div>
                <p
                  className="mt-2 line-clamp-2 text-xs leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {char.summary}
                </p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
