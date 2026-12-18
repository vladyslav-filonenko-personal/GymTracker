import { createContext, useState } from 'react';
import type { ReactNode } from 'react';

import { THEMES } from 'src/shared/constants';
import { MMKV_KEYS, storage } from 'src/shared/utils';

import { darkColors, lightColors } from './colors';
import { radius, spacing, typography } from './tokens';
import type { Theme, ThemeName } from './types';

const isThemeName = (value: unknown): value is ThemeName => THEMES.some(name => name === value);

const defaultTheme: Theme = {
  colors: darkColors,
  spacing,
  radius,
  typography,
  theme: 'dark',
  setTheme: () => undefined,
};

export const ThemeContext = createContext<Theme>(defaultTheme);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>(() => {
    const stored = storage.getString(MMKV_KEYS.THEME);

    return isThemeName(stored) ? stored : 'dark';
  });

  const setTheme = (theme: ThemeName) => {
    storage.set(MMKV_KEYS.THEME, theme);
    setCurrentTheme(theme);
  };

  const value: Theme = {
    colors: currentTheme === 'dark' ? darkColors : lightColors,
    spacing,
    radius,
    typography,
    theme: currentTheme,
    setTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
