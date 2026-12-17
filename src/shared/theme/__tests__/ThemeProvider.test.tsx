import { useContext } from 'react';
import type { ReactNode } from 'react';

import { act, renderHook } from '@testing-library/react-native';

import { MMKV_KEYS, storage } from 'src/shared/utils';

import { darkColors, lightColors } from '../colors';
import { ThemeContext, ThemeProvider } from '../ThemeProvider';

const wrapper = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

const renderTheme = () => renderHook(() => useContext(ThemeContext), { wrapper });

describe('ThemeProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    storage.delete(MMKV_KEYS.THEME);
  });

  it('should default to dark theme when no value is stored', () => {
    // Arrange
    // nothing stored

    // Act
    const { result } = renderTheme();

    // Assert
    expect(result.current.theme).toBe('dark');
    expect(result.current.colors).toEqual(darkColors);
  });

  it('should restore the light theme when stored value is "light"', () => {
    // Arrange
    storage.set(MMKV_KEYS.THEME, 'light');

    // Act
    const { result } = renderTheme();

    // Assert
    expect(result.current.theme).toBe('light');
    expect(result.current.colors).toEqual(lightColors);
  });

  it('should default to dark theme when the stored value is invalid', () => {
    // Arrange
    storage.set(MMKV_KEYS.THEME, 'not-a-theme');

    // Act
    const { result } = renderTheme();

    // Assert
    expect(result.current.theme).toBe('dark');
  });

  it('should persist the new theme and update context value when setTheme is called', () => {
    // Arrange
    storage.set(MMKV_KEYS.THEME, 'dark');
    const { result } = renderTheme();

    // Act
    act(() => {
      result.current.setTheme('light');
    });

    // Assert
    expect(storage.getString(MMKV_KEYS.THEME)).toBe('light');
    expect(result.current.theme).toBe('light');
    expect(result.current.colors).toEqual(lightColors);
  });
});
