import React from 'react';
import { Check } from 'lucide-react';
import { THEME_PRESETS, normalizeThemeKey } from '@/shared/theme/themes';

interface ThemePresetGridProps {
  selectedKey: string;
  onSelect: (key: string) => void;
  disabled?: boolean;
  compact?: boolean;
}

export const ThemePresetGrid: React.FC<ThemePresetGridProps> = ({
  selectedKey,
  onSelect,
  disabled = false,
  compact = false,
}) => {
  const normalizedSelected = normalizeThemeKey(selectedKey);

  return (
    <div className={`grid gap-3 ${compact ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
      {THEME_PRESETS.map((preset) => {
        const selected = normalizedSelected === preset.key;
        const t = preset.light;

        return (
          <button
            key={preset.key}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(preset.key)}
            className={`group text-left rounded-xl border p-3 transition-all focus:outline-none focus:ring-2 ${
              selected
                ? 'ring-2 ring-[var(--primary)] border-[var(--primary)] bg-[var(--surface-background)]'
                : 'border-[var(--border-color)] bg-[var(--card-background)] hover:border-[var(--primary)]/50'
            } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {/* Miniature Application Layout Preview */}
            <div
              className="w-full h-24 rounded-lg overflow-hidden border flex mb-2.5"
              style={{
                backgroundColor: t.appBackground,
                borderColor: t.borderColor,
              }}
            >
              {/* Mini Sidebar */}
              <div
                className="w-10 h-full p-1.5 flex flex-col gap-1.5 flex-shrink-0"
                style={{ backgroundColor: t.sidebarBackground }}
              >
                <div className="w-5 h-2 rounded-sm opacity-90" style={{ backgroundColor: t.primary }} />
                <div
                  className="w-full h-2 rounded-sm"
                  style={{ backgroundColor: t.sidebarActiveBackground }}
                />
                <div className="w-4/5 h-1.5 rounded-sm opacity-35" style={{ backgroundColor: t.sidebarForeground }} />
                <div className="w-3/5 h-1.5 rounded-sm opacity-35" style={{ backgroundColor: t.sidebarForeground }} />
              </div>

              {/* Mini Main Area */}
              <div className="flex-1 flex flex-col min-w-0">
                {/* Mini Header */}
                <div
                  className="h-4 px-2 border-b flex items-center justify-between"
                  style={{
                    backgroundColor: t.headerBackground,
                    borderColor: t.borderColor,
                  }}
                >
                  <div className="w-10 h-1.5 rounded-sm opacity-40" style={{ backgroundColor: t.textPrimary }} />
                  <div className="w-6 h-2 rounded-sm" style={{ backgroundColor: t.primary }} />
                </div>

                {/* Mini Dashboard Cards */}
                <div className="flex-1 p-1.5 grid grid-cols-2 gap-1.5">
                  <div
                    className="rounded p-1.5 border flex flex-col justify-between"
                    style={{
                      backgroundColor: t.cardBackground,
                      borderColor: t.cardBorder,
                      boxShadow: t.cardShadow,
                    }}
                  >
                    <div className="w-7 h-1 rounded-sm opacity-40" style={{ backgroundColor: t.textMuted }} />
                    <div className="w-9 h-2 rounded-sm" style={{ backgroundColor: t.textPrimary }} />
                  </div>
                  <div
                    className="rounded p-1.5 border flex flex-col justify-between"
                    style={{
                      backgroundColor: t.cardBackground,
                      borderColor: t.cardBorder,
                      boxShadow: t.cardShadow,
                    }}
                  >
                    <div className="w-6 h-1 rounded-sm opacity-40" style={{ backgroundColor: t.textMuted }} />
                    <div className="w-8 h-2 rounded-sm" style={{ backgroundColor: t.primary }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Theme Name & Status */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--text-primary)] truncate">{preset.name}</p>
                {!compact && (
                  <p className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                    {preset.description}
                  </p>
                )}
              </div>
              {selected && (
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-white"
                  style={{ backgroundColor: t.primary }}
                >
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};
