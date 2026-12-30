import React from 'react';
import {
  AlignJustify,
  AlignLeft,
  Eye,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Snowflake,
  Sparkles,
  Sun,
  BookOpen,
  X,
} from 'lucide-react';
import { FontFamilyId, ReaderSettings, ReadingThemeId } from '../types/reader';
import { DEFAULT_SETTINGS } from '../utils/storage';

interface ReadingAtelierProps {
  isOpen: boolean;
  settings: ReaderSettings;
  onClose: () => void;
  onUpdate: (partial: Partial<ReaderSettings>) => void;
  onReset: () => void;
}

const THEMES: {
  id: ReadingThemeId;
  name: string;
  desc: string;
  bg: string;
  ink: string;
  accent: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'paper',
    name: 'Бумага',
    desc: 'Тёплая книжная',
    bg: '#F5EFE4',
    ink: '#1F1A15',
    accent: '#9E2F26',
    icon: <Sun className="h-3.5 w-3.5" />,
  },
  {
    id: 'snow',
    name: 'Снег',
    desc: 'Утренний свет',
    bg: '#EEF3F7',
    ink: '#142230',
    accent: '#16486B',
    icon: <Snowflake className="h-3.5 w-3.5" />,
  },
  {
    id: 'sepia',
    name: 'Сепия',
    desc: 'Старый переплёт',
    bg: '#E9DEC8',
    ink: '#271E15',
    accent: '#8F2D22',
    icon: <BookOpen className="h-3.5 w-3.5" />,
  },
  {
    id: 'night',
    name: 'Полярная ночь',
    desc: 'Мягкая лампа',
    bg: '#11171F',
    ink: '#EBE4D8',
    accent: '#E4A948',
    icon: <Moon className="h-3.5 w-3.5" />,
  },
];

const FONTS: {
  id: FontFamilyId;
  name: string;
  sample: string;
  className: string;
}[] = [
  {
    id: 'literata',
    name: 'Literata',
    sample: 'Книжная антиква для долгого чтения',
    className: 'font-literata',
  },
  {
    id: 'cormorant',
    name: 'Cormorant',
    sample: 'Высокая классическая гарнитура',
    className: 'font-display',
  },
  {
    id: 'pt-serif',
    name: 'PT Serif',
    sample: 'Традиционная русская хрестоматия',
    className: 'font-pt-serif',
  },
  {
    id: 'manrope',
    name: 'Manrope',
    sample: 'Чистый современный гротеск',
    className: 'font-manrope',
  },
  {
    id: 'mono',
    name: 'JetBrains Mono',
    sample: 'Архивный моноширинный текст',
    className: 'font-mono-archive',
  },
];

export const ReadingAtelier: React.FC<ReadingAtelierProps> = ({
  isOpen,
  settings,
  onClose,
  onUpdate,
  onReset,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        aria-label="Настройки чтения"
        className="relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderLeft: '1px solid var(--border-strong)',
          color: 'var(--ink-primary)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: '1px solid var(--border-hairline)' }}
        >
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Настройки чтения
            </h2>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              Подберите комфортный ритм страниц под себя
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть панель настроек"
            className="rounded-lg p-2 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--ink-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Controls */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Theme Selection */}
          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                Освещение и бумага
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {THEMES.map((t) => {
                const active = settings.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onUpdate({ theme: t.id })}
                    className="flex items-center gap-3 rounded-xl p-3 text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: t.bg,
                      color: t.ink,
                      border: active
                        ? `2px solid ${t.accent}`
                        : '2px solid transparent',
                      boxShadow: active
                        ? `0 0 0 2px color-mix(in srgb, ${t.accent} 25%, transparent)`
                        : '0 2px 8px rgba(0,0,0,0.08)',
                    }}
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `${t.accent}22`,
                        color: t.accent,
                      }}
                    >
                      {t.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold leading-tight">
                        {t.name}
                      </div>
                      <div className="text-[11px] opacity-75 truncate">
                        {t.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Focus Reading Toggle */}
          <section>
            <button
              type="button"
              onClick={() => onUpdate({ focusMode: !settings.focusMode })}
              className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left transition-all cursor-pointer"
              style={{
                backgroundColor: settings.focusMode
                  ? 'var(--accent-lilac-soft)'
                  : 'var(--bg-elevated)',
                border: settings.focusMode
                  ? '1px solid color-mix(in srgb, var(--accent-lilac) 45%, transparent)'
                  : '1px solid var(--border-hairline)',
              }}
            >
              <div className="flex items-center gap-3">
                <Eye
                  className="h-4 w-4 shrink-0"
                  style={{
                    color: settings.focusMode
                      ? 'var(--accent-lilac)'
                      : 'var(--ink-secondary)',
                  }}
                />
                <div>
                  <div className="text-sm font-semibold">
                    Режим глубокого чтения
                  </div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    Приглушает соседние абзацы, оставляя фокус на текущем
                  </div>
                </div>
              </div>
              <span
                className="inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors"
                style={{
                  backgroundColor: settings.focusMode
                    ? 'var(--accent-lilac)'
                    : 'var(--bg-subtle)',
                }}
              >
                <span
                  className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    settings.focusMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          </section>

          {/* Font Family */}
          <section>
            <div className="mb-2.5 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
              Гарнитура текста
            </div>
            <div className="space-y-2">
              {FONTS.map((f) => {
                const active = settings.fontFamily === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onUpdate({ fontFamily: f.id })}
                    className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? 'var(--accent-saab-soft)'
                        : 'var(--bg-elevated)',
                      border: active
                        ? '1px solid color-mix(in srgb, var(--accent-saab) 42%, transparent)'
                        : '1px solid var(--border-hairline)',
                    }}
                  >
                    <div>
                      <div
                        className={`text-sm font-semibold ${f.className}`}
                        style={{
                          color: active
                            ? 'var(--accent-saab)'
                            : 'var(--ink-primary)',
                        }}
                      >
                        {f.name}
                      </div>
                      <div
                        className={`text-xs ${f.className}`}
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {f.sample}
                      </div>
                    </div>
                    {active && (
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: 'var(--accent-saab)' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Font Size Stepper */}
          <section>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                Кегль шрифта
              </span>
              <span className="font-mono-archive font-semibold" style={{ color: 'var(--accent-falu)' }}>
                {settings.fontSize} px
              </span>
            </div>
            <div
              className="flex items-center justify-between rounded-xl p-1.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <button
                type="button"
                onClick={() =>
                  onUpdate({ fontSize: Math.max(15, settings.fontSize - 1) })
                }
                aria-label="Уменьшить шрифт"
                className="flex h-9 w-12 items-center justify-center rounded-lg transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--ink-primary)',
                }}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-display text-lg font-bold">
                Уве проверял табличку...
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdate({ fontSize: Math.min(26, settings.fontSize + 1) })
                }
                aria-label="Увеличить шрифт"
                className="flex h-9 w-12 items-center justify-center rounded-lg transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--ink-primary)',
                }}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </section>

          {/* Line Height & Column Width & Paragraph Spacing Sliders */}
          <section className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                  Межстрочный интервал
                </span>
                <span className="font-mono-archive font-semibold">
                  {settings.lineHeight.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={1.45}
                max={2.15}
                step={0.05}
                value={settings.lineHeight}
                onChange={(e) =>
                  onUpdate({ lineHeight: parseFloat(e.target.value) })
                }
                className="atelier-slider"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                  Ширина книжной полосы
                </span>
                <span className="font-mono-archive font-semibold">
                  {settings.contentWidth} px
                </span>
              </div>
              <input
                type="range"
                min={560}
                max={840}
                step={20}
                value={settings.contentWidth}
                onChange={(e) =>
                  onUpdate({ contentWidth: parseInt(e.target.value, 10) })
                }
                className="atelier-slider"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                  Интервал между абзацами
                </span>
                <span className="font-mono-archive font-semibold">
                  {settings.paragraphSpacing.toFixed(1)} em
                </span>
              </div>
              <input
                type="range"
                min={0.8}
                max={2.0}
                step={0.1}
                value={settings.paragraphSpacing}
                onChange={(e) =>
                  onUpdate({ paragraphSpacing: parseFloat(e.target.value) })
                }
                className="atelier-slider"
              />
            </div>
          </section>

          {/* Book Formatting Toggles */}
          <section className="grid grid-cols-1 gap-2.5">
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
              Книжная вёрстка
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdate({ justifyText: true })}
                className="flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: settings.justifyText
                    ? 'var(--accent-saab-soft)'
                    : 'var(--bg-elevated)',
                  color: settings.justifyText
                    ? 'var(--accent-saab)'
                    : 'var(--ink-secondary)',
                  border: settings.justifyText
                    ? '1px solid color-mix(in srgb, var(--accent-saab) 36%, transparent)'
                    : '1px solid var(--border-hairline)',
                }}
              >
                <AlignJustify className="h-3.5 w-3.5" />
                По ширине
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ justifyText: false })}
                className="flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: !settings.justifyText
                    ? 'var(--accent-saab-soft)'
                    : 'var(--bg-elevated)',
                  color: !settings.justifyText
                    ? 'var(--accent-saab)'
                    : 'var(--ink-secondary)',
                  border: !settings.justifyText
                    ? '1px solid color-mix(in srgb, var(--accent-saab) 36%, transparent)'
                    : '1px solid var(--border-hairline)',
                }}
              >
                <AlignLeft className="h-3.5 w-3.5" />
                По левому краю
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdate({ paragraphIndent: !settings.paragraphIndent })
                }
                className="rounded-xl px-3 py-2.5 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: settings.paragraphIndent
                    ? 'var(--accent-pine-soft)'
                    : 'var(--bg-elevated)',
                  color: settings.paragraphIndent
                    ? 'var(--accent-pine)'
                    : 'var(--ink-secondary)',
                  border: settings.paragraphIndent
                    ? '1px solid color-mix(in srgb, var(--accent-pine) 36%, transparent)'
                    : '1px solid var(--border-hairline)',
                }}
              >
                Красная строка: {settings.paragraphIndent ? 'вкл.' : 'выкл.'}
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ dropCaps: !settings.dropCaps })}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: settings.dropCaps
                    ? 'var(--accent-falu-soft)'
                    : 'var(--bg-elevated)',
                  color: settings.dropCaps
                    ? 'var(--accent-falu)'
                    : 'var(--ink-secondary)',
                  border: settings.dropCaps
                    ? '1px solid color-mix(in srgb, var(--accent-falu) 36%, transparent)'
                    : '1px solid var(--border-hairline)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Буквицы: {settings.dropCaps ? 'вкл.' : 'выкл.'}
              </button>
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <div
          className="flex items-center justify-between gap-3 px-5 py-4"
          style={{
            borderTop: '1px solid var(--border-hairline)',
            backgroundColor: 'var(--bg-elevated)',
          }}
        >
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer"
            style={{
              color: 'var(--ink-secondary)',
              border: '1px solid var(--border-strong)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            По умолчанию
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-5 py-2 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: DEFAULT_SETTINGS.theme ? 'var(--accent-falu)' : '#9E2F26',
            }}
          >
            Готово
          </button>
        </div>
      </aside>
    </div>
  );
};
