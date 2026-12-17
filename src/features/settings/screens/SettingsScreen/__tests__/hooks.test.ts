import { act, renderHook } from '@testing-library/react-native';

import { useThemeToggle } from '../hooks';

const mockSetTheme = jest.fn();

jest.mock('src/shared/theme', () => ({
  useTheme: () => ({ setTheme: mockSetTheme }),
}));

describe('useThemeToggle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should expose an animated thumb style', () => {
    // Arrange & Act
    const { result } = renderHook(() => useThemeToggle(true));

    // Assert
    expect(result.current.thumbAnimatedStyle).toBeDefined();
  });

  it('should switch to light when the dark theme is active', () => {
    // Arrange
    const { result } = renderHook(() => useThemeToggle(true));

    // Act
    act(() => result.current.toggleTheme());

    // Assert
    expect(mockSetTheme).toHaveBeenCalledWith('light');
  });

  it('should switch to dark when the light theme is active', () => {
    // Arrange
    const { result } = renderHook(() => useThemeToggle(false));

    // Act
    act(() => result.current.toggleTheme());

    // Assert
    expect(mockSetTheme).toHaveBeenCalledWith('dark');
  });
});
