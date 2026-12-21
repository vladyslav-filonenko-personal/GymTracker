import { StyleSheet } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import { darkColors } from 'src/shared/theme';

import { MuscleBadge } from '../MuscleBadge';

describe('MuscleBadge', () => {
  it('should show the muscle name in the colour of its main group', () => {
    // Arrange & Act
    render(<MuscleBadge name="Biceps" groupName="Arms" />);

    // Assert
    const { color } = StyleSheet.flatten(screen.getByText('Biceps').props.style);

    expect(color).toBe(darkColors.muscleGroup.arms);
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(<MuscleBadge name="Biceps" groupName="Arms" />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
