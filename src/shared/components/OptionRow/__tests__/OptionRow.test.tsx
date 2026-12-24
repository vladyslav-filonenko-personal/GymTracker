import { fireEvent, render, screen } from '@testing-library/react-native';

import { OptionRow } from '../OptionRow';

describe('OptionRow', () => {
  it.each([true, false])('should expose its selection when isSelected is %s', isSelected => {
    // Arrange & Act
    render(<OptionRow name="Barbell" isSelected={isSelected} onPress={jest.fn()} />);

    // Assert
    expect(screen.getByRole('checkbox', { name: 'Barbell', checked: isSelected })).toBeTruthy();
  });

  it('should be a radio button when only one row can be selected', () => {
    // Arrange & Act
    render(<OptionRow name="Barbell" accessibilityRole="radio" isSelected onPress={jest.fn()} />);

    // Assert
    expect(screen.getByRole('radio', { name: 'Barbell', checked: true })).toBeTruthy();
  });

  it('should call onPress when tapped', () => {
    // Arrange
    const onPress = jest.fn();

    render(<OptionRow name="Barbell" isSelected={false} onPress={onPress} />);

    // Act
    fireEvent.press(screen.getByText('Barbell'));

    // Assert
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(<OptionRow name="Barbell" isSelected onPress={jest.fn()} />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
