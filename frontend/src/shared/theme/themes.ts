export type AppearanceMode = 'LIGHT' | 'DARK' | 'SYSTEM';

export interface ThemeTokens {
  appBackground: string;
  surfaceBackground: string;
  surfaceElevated: string;
  sidebarBackground: string;
  sidebarForeground: string;
  sidebarMuted: string;
  sidebarBorder: string;
  sidebarActiveBackground: string;
  sidebarActiveForeground: string;
  sidebarHoverBackground: string;
  headerBackground: string;
  navigationBackground: string;
  primary: string;
  primaryForeground: string;
  primaryHover: string;
  primarySoft: string;
  primarySoftText: string;
  secondary: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  borderColor: string;
  inputBackground: string;
  cardBackground: string;
  cardBorder: string;
  cardShadow: string;
  dialogBackground: string;
  chartColors: [string, string, string];
  focusRing: string;
}

export interface ThemePreset {
  key: string;
  name: string;
  description: string;
  isDarkDefault?: boolean;
  light: ThemeTokens;
  dark: ThemeTokens;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    key: 'classic',
    name: 'Classic – Default',
    description: 'Fresh light green sidebar, clean white cards & soft green-tinted surfaces',
    light: {
      appBackground: '#F5FAF7',
      surfaceBackground: '#F0F7F3',
      surfaceElevated: '#FFFFFF',
      sidebarBackground: '#E8F5EC',
      sidebarForeground: '#334155',
      sidebarMuted: '#64748B',
      sidebarBorder: '#DCE9E0',
      sidebarActiveBackground: '#CDEDD7',
      sidebarActiveForeground: '#166534',
      sidebarHoverBackground: '#DCF0E3',
      headerBackground: '#FFFFFF',
      navigationBackground: '#FFFFFF',
      primary: '#16A34A',
      primaryForeground: '#FFFFFF',
      primaryHover: '#15803D',
      primarySoft: '#DCFCE7',
      primarySoftText: '#166534',
      secondary: '#E8F5EC',
      accent: '#15803D',
      textPrimary: '#0F172A',
      textSecondary: '#334155',
      textMuted: '#64748B',
      borderColor: '#DCE9E0',
      inputBackground: '#FFFFFF',
      cardBackground: '#FFFFFF',
      cardBorder: '#DCE9E0',
      cardShadow: '0 2px 8px -2px rgba(22, 163, 74, 0.08), 0 1px 3px rgba(22, 163, 74, 0.04)',
      dialogBackground: '#FFFFFF',
      chartColors: ['#16A34A', '#D97706', '#2563EB'],
      focusRing: '#16A34A',
    },
    dark: {
      appBackground: '#0f172a',
      surfaceBackground: '#1e293b',
      surfaceElevated: '#1e293b',
      sidebarBackground: '#0b1120',
      sidebarForeground: '#e2e8f0',
      sidebarMuted: '#94a3b8',
      sidebarBorder: '#1e293b',
      sidebarActiveBackground: '#1e293b',
      sidebarActiveForeground: '#4ade80',
      sidebarHoverBackground: '#172033',
      headerBackground: '#111827',
      navigationBackground: '#111827',
      primary: '#22c55e',
      primaryForeground: '#052e16',
      primaryHover: '#16a34a',
      primarySoft: 'rgba(34, 197, 94, 0.16)',
      primarySoftText: '#86efac',
      secondary: '#1e293b',
      accent: '#38bdf8',
      textPrimary: '#f8fafc',
      textSecondary: '#cbd5e1',
      textMuted: '#94a3b8',
      borderColor: '#293548',
      inputBackground: '#111827',
      cardBackground: '#1e293b',
      cardBorder: '#334155',
      cardShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
      dialogBackground: '#1e293b',
      chartColors: ['#22c55e', '#f59e0b', '#38bdf8'],
      focusRing: '#22c55e',
    },
  },
  {
    key: 'emerald-forest',
    name: 'Emerald Forest',
    description: 'Deep forest green sidebar, soft mint backdrop & warm white cards',
    light: {
      appBackground: '#eef7f2',
      surfaceBackground: '#f4fbf7',
      surfaceElevated: '#fcfefd',
      sidebarBackground: '#113825',
      sidebarForeground: '#dcf2e6',
      sidebarMuted: '#8cc2a5',
      sidebarBorder: '#1c4f36',
      sidebarActiveBackground: '#1c573a',
      sidebarActiveForeground: '#ffffff',
      sidebarHoverBackground: '#174930',
      headerBackground: '#fcfefd',
      navigationBackground: '#fcfefd',
      primary: '#059669',
      primaryForeground: '#ffffff',
      primaryHover: '#047857',
      primarySoft: '#d1fae5',
      primarySoftText: '#065f46',
      secondary: '#e2f4ea',
      accent: '#0d9488',
      textPrimary: '#132a1f',
      textSecondary: '#2d4f3e',
      textMuted: '#567a68',
      borderColor: '#cde4d6',
      inputBackground: '#ffffff',
      cardBackground: '#fcfefd',
      cardBorder: '#cde4d6',
      cardShadow: '0 2px 8px -2px rgba(17, 56, 37, 0.08), 0 1px 3px rgba(17, 56, 37, 0.04)',
      dialogBackground: '#fcfefd',
      chartColors: ['#059669', '#d97706', '#0d9488'],
      focusRing: '#059669',
    },
    dark: {
      appBackground: '#0b1912',
      surfaceBackground: '#12261c',
      surfaceElevated: '#162f23',
      sidebarBackground: '#07120d',
      sidebarForeground: '#dcf2e6',
      sidebarMuted: '#7eb396',
      sidebarBorder: '#1a3829',
      sidebarActiveBackground: '#1c4732',
      sidebarActiveForeground: '#6ee7b7',
      sidebarHoverBackground: '#122e20',
      headerBackground: '#0e2017',
      navigationBackground: '#0e2017',
      primary: '#10b981',
      primaryForeground: '#022c22',
      primaryHover: '#059669',
      primarySoft: 'rgba(16, 185, 129, 0.16)',
      primarySoftText: '#6ee7b7',
      secondary: '#173325',
      accent: '#2dd4bf',
      textPrimary: '#ecfdf5',
      textSecondary: '#bfe8d3',
      textMuted: '#7eb396',
      borderColor: '#224534',
      inputBackground: '#0e2017',
      cardBackground: '#142b20',
      cardBorder: '#224534',
      cardShadow: '0 4px 14px rgba(0, 0, 0, 0.4)',
      dialogBackground: '#142b20',
      chartColors: ['#10b981', '#fbbf24', '#2dd4bf'],
      focusRing: '#10b981',
    },
  },
  {
    key: 'ocean-blue',
    name: 'Ocean Blue',
    description: 'Deep navy sidebar, ice-blue surfaces & royal blue actions',
    light: {
      appBackground: '#eff5fc',
      surfaceBackground: '#f5f9ff',
      surfaceElevated: '#ffffff',
      sidebarBackground: '#0f2544',
      sidebarForeground: '#dbeafe',
      sidebarMuted: '#93b4e0',
      sidebarBorder: '#1b3a66',
      sidebarActiveBackground: '#1d4ed8',
      sidebarActiveForeground: '#ffffff',
      sidebarHoverBackground: '#17345e',
      headerBackground: '#ffffff',
      navigationBackground: '#ffffff',
      primary: '#1d4ed8',
      primaryForeground: '#ffffff',
      primaryHover: '#1e40af',
      primarySoft: '#dbeafe',
      primarySoftText: '#1e3a8a',
      secondary: '#e5effc',
      accent: '#0284c7',
      textPrimary: '#0f1e36',
      textSecondary: '#2c4466',
      textMuted: '#5a7396',
      borderColor: '#cfe0f5',
      inputBackground: '#ffffff',
      cardBackground: '#ffffff',
      cardBorder: '#cfe0f5',
      cardShadow: '0 2px 8px -2px rgba(15, 37, 68, 0.08), 0 1px 3px rgba(15, 37, 68, 0.04)',
      dialogBackground: '#ffffff',
      chartColors: ['#1d4ed8', '#f59e0b', '#0284c7'],
      focusRing: '#2563eb',
    },
    dark: {
      appBackground: '#0a1220',
      surfaceBackground: '#111d33',
      surfaceElevated: '#16243d',
      sidebarBackground: '#070d18',
      sidebarForeground: '#dbeafe',
      sidebarMuted: '#89a7d1',
      sidebarBorder: '#1a2c4a',
      sidebarActiveBackground: '#1e3a8a',
      sidebarActiveForeground: '#93c5fd',
      sidebarHoverBackground: '#12213b',
      headerBackground: '#0e1729',
      navigationBackground: '#0e1729',
      primary: '#3b82f6',
      primaryForeground: '#ffffff',
      primaryHover: '#2563eb',
      primarySoft: 'rgba(59, 130, 246, 0.18)',
      primarySoftText: '#93c5fd',
      secondary: '#172745',
      accent: '#38bdf8',
      textPrimary: '#eff6ff',
      textSecondary: '#bfdbfe',
      textMuted: '#89a7d1',
      borderColor: '#223659',
      inputBackground: '#0d1626',
      cardBackground: '#132038',
      cardBorder: '#223659',
      cardShadow: '0 4px 14px rgba(0, 0, 0, 0.42)',
      dialogBackground: '#132038',
      chartColors: ['#3b82f6', '#fbbf24', '#38bdf8'],
      focusRing: '#3b82f6',
    },
  },
  {
    key: 'lavender-mist',
    name: 'Lavender Mist',
    description: 'Deep indigo sidebar, soft lavender background & violet cards',
    light: {
      appBackground: '#f5f2fc',
      surfaceBackground: '#f9f7fe',
      surfaceElevated: '#fcfaff',
      sidebarBackground: '#281b4b',
      sidebarForeground: '#ede9fe',
      sidebarMuted: '#b7a6e6',
      sidebarBorder: '#3b286b',
      sidebarActiveBackground: '#6d28d9',
      sidebarActiveForeground: '#ffffff',
      sidebarHoverBackground: '#372563',
      headerBackground: '#fcfaff',
      navigationBackground: '#fcfaff',
      primary: '#6d28d9',
      primaryForeground: '#ffffff',
      primaryHover: '#5b21b6',
      primarySoft: '#ede9fe',
      primarySoftText: '#5b21b6',
      secondary: '#ebe4fc',
      accent: '#9333ea',
      textPrimary: '#1f1638',
      textSecondary: '#3f3066',
      textMuted: '#6d5e94',
      borderColor: '#dfd6f7',
      inputBackground: '#ffffff',
      cardBackground: '#fcfaff',
      cardBorder: '#dfd6f7',
      cardShadow: '0 2px 8px -2px rgba(40, 27, 75, 0.08), 0 1px 3px rgba(40, 27, 75, 0.04)',
      dialogBackground: '#fcfaff',
      chartColors: ['#6d28d9', '#f59e0b', '#a855f7'],
      focusRing: '#7c3aed',
    },
    dark: {
      appBackground: '#120e1f',
      surfaceBackground: '#1b1530',
      surfaceElevated: '#221a3b',
      sidebarBackground: '#0c0817',
      sidebarForeground: '#ede9fe',
      sidebarMuted: '#a696d6',
      sidebarBorder: '#2a2047',
      sidebarActiveBackground: '#4c1d95',
      sidebarActiveForeground: '#ddd6fe',
      sidebarHoverBackground: '#1e1638',
      headerBackground: '#161026',
      navigationBackground: '#161026',
      primary: '#8b5cf6',
      primaryForeground: '#ffffff',
      primaryHover: '#7c3aed',
      primarySoft: 'rgba(139, 92, 246, 0.2)',
      primarySoftText: '#ddd6fe',
      secondary: '#241c40',
      accent: '#c084fc',
      textPrimary: '#f5f3ff',
      textSecondary: '#ddd6fe',
      textMuted: '#a696d6',
      borderColor: '#332854',
      inputBackground: '#151024',
      cardBackground: '#1e1736',
      cardBorder: '#332854',
      cardShadow: '0 4px 14px rgba(0, 0, 0, 0.45)',
      dialogBackground: '#1e1736',
      chartColors: ['#8b5cf6', '#fbbf24', '#c084fc'],
      focusRing: '#8b5cf6',
    },
  },
  {
    key: 'warm-sand',
    name: 'Warm Sand',
    description: 'Dark mocha sidebar, cream & ivory surfaces with terracotta accents',
    light: {
      appBackground: '#faf5ee',
      surfaceBackground: '#fdf9f3',
      surfaceElevated: '#fffdf9',
      sidebarBackground: '#36261e',
      sidebarForeground: '#f7ede4',
      sidebarMuted: '#c7b0a1',
      sidebarBorder: '#4f382c',
      sidebarActiveBackground: '#c2410c',
      sidebarActiveForeground: '#ffffff',
      sidebarHoverBackground: '#473227',
      headerBackground: '#fffdf9',
      navigationBackground: '#fffdf9',
      primary: '#c2410c',
      primaryForeground: '#ffffff',
      primaryHover: '#9a3412',
      primarySoft: '#ffedd5',
      primarySoftText: '#9a3412',
      secondary: '#f3e8da',
      accent: '#d97706',
      textPrimary: '#291c14',
      textSecondary: '#4f3a2e',
      textMuted: '#7a6355',
      borderColor: '#eadcc9',
      inputBackground: '#ffffff',
      cardBackground: '#fffdf9',
      cardBorder: '#eadcc9',
      cardShadow: '0 2px 8px -2px rgba(54, 38, 30, 0.08), 0 1px 3px rgba(54, 38, 30, 0.04)',
      dialogBackground: '#fffdf9',
      chartColors: ['#c2410c', '#d97706', '#0f766e'],
      focusRing: '#c2410c',
    },
    dark: {
      appBackground: '#18120e',
      surfaceBackground: '#241b15',
      surfaceElevated: '#2c211a',
      sidebarBackground: '#120c09',
      sidebarForeground: '#f7ede4',
      sidebarMuted: '#b89f8f',
      sidebarBorder: '#362820',
      sidebarActiveBackground: '#9a3412',
      sidebarActiveForeground: '#ffedd5',
      sidebarHoverBackground: '#291e17',
      headerBackground: '#1e1611',
      navigationBackground: '#1e1611',
      primary: '#ea580c',
      primaryForeground: '#ffffff',
      primaryHover: '#c2410c',
      primarySoft: 'rgba(234, 88, 12, 0.18)',
      primarySoftText: '#fed7aa',
      secondary: '#2e221b',
      accent: '#f59e0b',
      textPrimary: '#faf3eb',
      textSecondary: '#e6d5c5',
      textMuted: '#b89f8f',
      borderColor: '#3d2e24',
      inputBackground: '#1b1410',
      cardBackground: '#261c16',
      cardBorder: '#3d2e24',
      cardShadow: '0 4px 14px rgba(0, 0, 0, 0.45)',
      dialogBackground: '#261c16',
      chartColors: ['#ea580c', '#fbbf24', '#2dd4bf'],
      focusRing: '#ea580c',
    },
  },
  {
    key: 'midnight-slate',
    name: 'Midnight Slate',
    description: 'Deep charcoal dark mode with elevated slate cards & cyan-teal actions',
    isDarkDefault: true,
    light: {
      appBackground: '#111827',
      surfaceBackground: '#1a2232',
      surfaceElevated: '#1f293d',
      sidebarBackground: '#0b1019',
      sidebarForeground: '#e2e8f0',
      sidebarMuted: '#94a3b8',
      sidebarBorder: '#1f2a3d',
      sidebarActiveBackground: '#134e4a',
      sidebarActiveForeground: '#5eead4',
      sidebarHoverBackground: '#141c2b',
      headerBackground: '#141b29',
      navigationBackground: '#141b29',
      primary: '#14b8a6',
      primaryForeground: '#042f2e',
      primaryHover: '#0d9488',
      primarySoft: 'rgba(20, 184, 166, 0.18)',
      primarySoftText: '#5eead4',
      secondary: '#1f293d',
      accent: '#38bdf8',
      textPrimary: '#f1f5f9',
      textSecondary: '#cbd5e1',
      textMuted: '#94a3b8',
      borderColor: '#293548',
      inputBackground: '#111827',
      cardBackground: '#1a2232',
      cardBorder: '#293548',
      cardShadow: '0 4px 14px rgba(0, 0, 0, 0.35)',
      dialogBackground: '#1a2232',
      chartColors: ['#14b8a6', '#f59e0b', '#38bdf8'],
      focusRing: '#14b8a6',
    },
    dark: {
      appBackground: '#0b0f17',
      surfaceBackground: '#141b29',
      surfaceElevated: '#1a2232',
      sidebarBackground: '#070a10',
      sidebarForeground: '#e2e8f0',
      sidebarMuted: '#94a3b8',
      sidebarBorder: '#1c2536',
      sidebarActiveBackground: '#134e4a',
      sidebarActiveForeground: '#5eead4',
      sidebarHoverBackground: '#111724',
      headerBackground: '#101622',
      navigationBackground: '#101622',
      primary: '#2dd4bf',
      primaryForeground: '#042f2e',
      primaryHover: '#14b8a6',
      primarySoft: 'rgba(45, 212, 191, 0.18)',
      primarySoftText: '#5eead4',
      secondary: '#1a2232',
      accent: '#38bdf8',
      textPrimary: '#f8fafc',
      textSecondary: '#cbd5e1',
      textMuted: '#94a3b8',
      borderColor: '#263245',
      inputBackground: '#0e1420',
      cardBackground: '#141b29',
      cardBorder: '#263245',
      cardShadow: '0 6px 16px rgba(0, 0, 0, 0.48)',
      dialogBackground: '#141b29',
      chartColors: ['#2dd4bf', '#fbbf24', '#38bdf8'],
      focusRing: '#2dd4bf',
    },
  },
];

// Backward-compatible alias map for any persisted legacy keys
const LEGACY_KEY_MAP: Record<string, string> = {
  classic: 'classic',
  emerald: 'emerald-forest',
  'emerald-forest': 'emerald-forest',
  'royal-blue': 'ocean-blue',
  'ocean-teal': 'ocean-blue',
  'ocean-blue': 'ocean-blue',
  indigo: 'lavender-mist',
  purple: 'lavender-mist',
  'lavender-mist': 'lavender-mist',
  'sunset-orange': 'warm-sand',
  rose: 'warm-sand',
  'warm-sand': 'warm-sand',
  slate: 'midnight-slate',
  'midnight-slate': 'midnight-slate',
};

export function normalizeThemeKey(key?: string | null): string {
  if (!key) return 'classic';
  return LEGACY_KEY_MAP[key] || 'classic';
}

export function getPreset(key?: string | null): ThemePreset {
  const normalized = normalizeThemeKey(key);
  return THEME_PRESETS.find((p) => p.key === normalized) || THEME_PRESETS[0];
}

// Keep getPalette alias for any existing callers (e.g. Receipt/Property preview)
export function getPalette(key?: string | null) {
  const preset = getPreset(key);
  return {
    key: preset.key,
    name: preset.name,
    primary: preset.light.primary,
    primaryHover: preset.light.primaryHover,
    primarySoft: preset.light.primarySoft,
    primarySoftText: preset.light.primarySoftText,
    swatch: preset.light.primary,
  };
}

export const THEME_PALETTES = THEME_PRESETS.map((p) => ({
  key: p.key,
  name: p.name,
  primary: p.light.primary,
  primaryHover: p.light.primaryHover,
  primarySoft: p.light.primarySoft,
  primarySoftText: p.light.primarySoftText,
  swatch: p.light.primary,
}));

export function resolveIsDark(mode: AppearanceMode, preset?: ThemePreset): boolean {
  if (mode === 'DARK') return true;
  if (mode === 'LIGHT') return Boolean(preset?.isDarkDefault);
  return (
    Boolean(preset?.isDarkDefault) ||
    (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
}

export function applyThemeToDocument(themeKey: string, appearanceMode: AppearanceMode) {
  if (typeof document === 'undefined') return;
  const preset = getPreset(themeKey);
  const useDarkTokens =
    appearanceMode === 'DARK' ||
    (appearanceMode === 'SYSTEM' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const tokens = useDarkTokens ? preset.dark : preset.light;
  const isDarkClass = useDarkTokens || Boolean(preset.isDarkDefault);
  const root = document.documentElement;

  // Complete centralized design tokens
  root.style.setProperty('--app-background', tokens.appBackground);
  root.style.setProperty('--surface-background', tokens.surfaceBackground);
  root.style.setProperty('--surface-elevated', tokens.surfaceElevated);
  root.style.setProperty('--sidebar-background', tokens.sidebarBackground);
  root.style.setProperty('--sidebar-foreground', tokens.sidebarForeground);
  root.style.setProperty('--sidebar-muted', tokens.sidebarMuted);
  root.style.setProperty('--sidebar-border', tokens.sidebarBorder);
  root.style.setProperty('--sidebar-active-background', tokens.sidebarActiveBackground);
  root.style.setProperty('--sidebar-active-foreground', tokens.sidebarActiveForeground);
  root.style.setProperty('--sidebar-hover-background', tokens.sidebarHoverBackground);
  root.style.setProperty('--header-background', tokens.headerBackground);
  root.style.setProperty('--navigation-background', tokens.navigationBackground);
  root.style.setProperty('--primary', tokens.primary);
  root.style.setProperty('--primary-foreground', tokens.primaryForeground);
  root.style.setProperty('--primary-hover', tokens.primaryHover);
  root.style.setProperty('--secondary', tokens.secondary);
  root.style.setProperty('--accent', tokens.accent);
  root.style.setProperty('--text-primary', tokens.textPrimary);
  root.style.setProperty('--text-secondary', tokens.textSecondary);
  root.style.setProperty('--text-muted', tokens.textMuted);
  root.style.setProperty('--border-color', tokens.borderColor);
  root.style.setProperty('--input-background', tokens.inputBackground);
  root.style.setProperty('--card-background', tokens.cardBackground);
  root.style.setProperty('--card-border', tokens.cardBorder);
  root.style.setProperty('--card-shadow', tokens.cardShadow);
  root.style.setProperty('--dialog-background', tokens.dialogBackground);
  root.style.setProperty('--chart-colors', tokens.chartColors.join(', '));
  root.style.setProperty('--chart-color-1', tokens.chartColors[0]);
  root.style.setProperty('--chart-color-2', tokens.chartColors[1]);
  root.style.setProperty('--chart-color-3', tokens.chartColors[2]);
  root.style.setProperty('--focus-ring', tokens.focusRing);

  // Backward-compatible --hod-* aliases
  root.style.setProperty('--hod-primary', tokens.primary);
  root.style.setProperty('--hod-primary-hover', tokens.primaryHover);
  root.style.setProperty('--hod-primary-soft', tokens.primarySoft);
  root.style.setProperty('--hod-primary-soft-text', tokens.primarySoftText);
  root.style.setProperty('--hod-primary-fg', tokens.primaryForeground);
  root.style.setProperty('--hod-bg', tokens.appBackground);
  root.style.setProperty('--hod-card', tokens.cardBackground);
  root.style.setProperty('--hod-surface', tokens.surfaceBackground);
  root.style.setProperty('--hod-text', tokens.textPrimary);
  root.style.setProperty('--hod-muted', tokens.textMuted);
  root.style.setProperty('--hod-border', tokens.borderColor);

  if (isDarkClass) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function cacheTheme(themeKey: string, appearanceMode: AppearanceMode) {
  try {
    localStorage.setItem(
      'hod_theme_cache',
      JSON.stringify({ themeKey: normalizeThemeKey(themeKey), appearanceMode })
    );
  } catch {
    // ignore storage errors
  }
}

export function loadCachedTheme(): { themeKey: string; appearanceMode: AppearanceMode } {
  try {
    const raw = localStorage.getItem('hod_theme_cache');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        themeKey: normalizeThemeKey(parsed.themeKey),
        appearanceMode: parsed.appearanceMode || 'LIGHT',
      };
    }
  } catch {
    // ignore
  }
  return { themeKey: 'classic', appearanceMode: 'LIGHT' };
}
