import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useTheme } from 'src/shared/theme';

import { THUMB_OFFSET_DARK, THUMB_OFFSET_LIGHT, TOGGLE_DURATION_MS } from './constants';

export const useThemeToggle = (isDark: boolean) => {
  const { setTheme } = useTheme();
  const thumbOffset = useSharedValue(isDark ? THUMB_OFFSET_DARK : THUMB_OFFSET_LIGHT);

  const thumbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbOffset.value }],
  }));

  const toggleTheme = (): void => {
    const nextTheme = isDark ? 'light' : 'dark';

    thumbOffset.value = withTiming(nextTheme === 'dark' ? THUMB_OFFSET_DARK : THUMB_OFFSET_LIGHT, {
      duration: TOGGLE_DURATION_MS,
    });
    setTheme(nextTheme);
  };

  return { thumbAnimatedStyle, toggleTheme };
};
