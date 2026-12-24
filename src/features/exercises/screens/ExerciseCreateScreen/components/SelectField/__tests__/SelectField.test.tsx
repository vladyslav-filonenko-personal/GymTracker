import { Text } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { SelectField } from '../SelectField';

const defaultProps = {
  accessibilityLabel: 'Equipment',
  value: undefined,
  placeholder: 'Select an option',
  isDisabled: false,
  onPress: jest.fn(),
};

describe('SelectField', () => {
  it('should show the placeholder instead of the children without a value', () => {
    // Arrange & Act
    const { toJSON } = render(
      <SelectField {...defaultProps}>
        <Text>Badges</Text>
      </SelectField>,
    );

    // Assert
    expect(screen.getByText('Select an option')).toBeTruthy();
    expect(screen.queryByText('Badges')).toBeNull();
    expect(toJSON()).toMatchSnapshot();
  });

  it('should show the value as text, or the children that replace it', () => {
    // Arrange & Act
    const { rerender } = render(<SelectField {...defaultProps} value="Barbell" />);

    // Assert
    expect(screen.getByText('Barbell')).toBeTruthy();

    rerender(
      <SelectField {...defaultProps} value="Arms">
        <Text>Badges</Text>
      </SelectField>,
    );
    expect(screen.getByText('Badges')).toBeTruthy();
    expect(screen.queryByText('Arms')).toBeNull();
  });

  it.each([
    [false, 1],
    [true, 0],
  ])('should handle a tap when isDisabled is %s', (isDisabled, count) => {
    // Arrange
    const onPress = jest.fn();

    render(<SelectField {...defaultProps} isDisabled={isDisabled} onPress={onPress} />);

    // Act
    fireEvent.press(screen.getByRole('button', { name: 'Equipment' }));

    // Assert
    expect(onPress).toHaveBeenCalledTimes(count);
  });
});
