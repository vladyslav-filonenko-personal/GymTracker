import type { ReactNode } from 'react';

import { StyleSheet } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import { CheckIcon } from 'src/shared/icons';
import { darkColors, lightColors, ThemeProvider } from 'src/shared/theme';
import { MMKV_KEYS, storage } from 'src/shared/utils';

import { Checkbox } from '../Checkbox';

const wrapper = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

const getFill = () => StyleSheet.flatten(screen.root.props.style).backgroundColor;

describe('Checkbox', () => {
  afterEach(() => {
    storage.delete(MMKV_KEYS.THEME);
  });

  it('should be empty when it is not checked', () => {
    // Arrange & Act
    render(<Checkbox isChecked={false} groupName="Arms" />);

    // Assert
    expect(getFill()).toBe('transparent');
    expect(screen.UNSAFE_queryByType(CheckIcon)).toBeNull();
  });

  it.each([
    ['dark', 'Arms', darkColors.muscleGroup.arms, darkColors.static.black],
    ['dark', undefined, darkColors.accent.primary, darkColors.static.black],
    ['light', 'Arms', lightColors.muscleGroup.arms, lightColors.static.white],
    ['light', undefined, lightColors.accent.primary, lightColors.static.black],
  ])('should be filled in the %s theme for the group %s', (theme, groupName, fill, check) => {
    // Arrange
    storage.set(MMKV_KEYS.THEME, theme);

    // Act
    render(<Checkbox isChecked groupName={groupName} />, { wrapper });

    // Assert
    expect(getFill()).toBe(fill);
    expect(screen.UNSAFE_getByType(CheckIcon).props.color).toBe(check);
  });
});
