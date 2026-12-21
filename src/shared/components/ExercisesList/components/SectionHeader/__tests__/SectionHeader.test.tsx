import { fireEvent, render, screen } from '@testing-library/react-native';

import { ChevronDownIcon, ChevronUpIcon } from 'src/shared/icons';

import { SectionHeader } from '../SectionHeader';

jest.mock('src/shared/icons', () => ({
  ChevronDownIcon: () => null,
  ChevronUpIcon: () => null,
}));

describe('SectionHeader', () => {
  const defaultProps = { title: 'Cardio', count: 12, isExpanded: false, onPress: jest.fn() };

  it('should show the title and the count, and be collapsed', () => {
    // Arrange & Act
    render(<SectionHeader {...defaultProps} />);

    // Assert
    expect(screen.getByText('Cardio')).toBeTruthy();
    expect(screen.getByText('12')).toBeTruthy();
    expect(screen.getByRole('button', { expanded: false })).toBeTruthy();
  });

  it('should be marked as expanded when isExpanded is true', () => {
    // Arrange & Act
    render(<SectionHeader {...defaultProps} isExpanded />);

    // Assert
    expect(screen.getByRole('button', { expanded: true })).toBeTruthy();
  });

  it.each([
    [false, ChevronDownIcon, ChevronUpIcon],
    [true, ChevronUpIcon, ChevronDownIcon],
  ])('should show the matching chevron when isExpanded is %s', (isExpanded, shown, hidden) => {
    // Arrange & Act
    const { UNSAFE_queryByType } = render(
      <SectionHeader {...defaultProps} isExpanded={isExpanded} />,
    );

    // Assert
    expect(UNSAFE_queryByType(shown)).toBeTruthy();
    expect(UNSAFE_queryByType(hidden)).toBeNull();
  });

  it('should call onPress when tapped', () => {
    // Arrange
    const onPress = jest.fn();

    render(<SectionHeader {...defaultProps} onPress={onPress} />);

    // Act
    fireEvent.press(screen.getByRole('button'));

    // Assert
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(<SectionHeader {...defaultProps} />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
