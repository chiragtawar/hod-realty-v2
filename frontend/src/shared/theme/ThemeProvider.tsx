import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  AppearanceMode,
  applyThemeToDocument,
  cacheTheme,
  loadCachedTheme,
} from './themes';

interface ThemeContextValue {
  themeKey: string;
  appearanceMode: AppearanceMode;
  setTheme: (themeKey: string, appearanceMode: AppearanceMode, persistCache?: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themeKey: 'classic',
  appearanceMode: 'LIGHT',
  setTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = loadCachedTheme();
  const [themeKey, setThemeKey] = useState<string>(initial.themeKey);
  const [appearanceMode, setAppearanceMode] = useState<AppearanceMode>(initial.appearanceMode);

  useEffect(() => {
    applyThemeToDocument(themeKey, appearanceMode);
    if (appearanceMode === 'SYSTEM' && typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyThemeToDocument(themeKey, 'SYSTEM');
      mq.addEventListener('change', listener);
      return () => mq.removeEventListener('change', listener);
    }
  }, [themeKey, appearanceMode]);

  const setTheme = (nextKey: string, nextMode: AppearanceMode, persistCache = true) => {
    setThemeKey(nextKey);
    setAppearanceMode(nextMode);
    applyThemeToDocument(nextKey, nextMode);
    if (persistCache) {
      cacheTheme(nextKey, nextMode);
    }
  };

  return (
    <ThemeContext.Provider value={{ themeKey, appearanceMode, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
