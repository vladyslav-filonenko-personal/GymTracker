import { fireEvent, render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { FilterButton } from '../FilterButton';

describe('FilterButton', () => {
  it('should show no count when no filters are applied', () => {
    // Arrange & Act
    render(<FilterButton count={0} onPress={jest.fn()} />);

    // Assert
    expect(screen.getByLabelText('Filters')).toBeTruthy();
    expect(screen.queryByText('0')).toBeNull();
  });

  it('should show the count and call onPress when tapped', () => {
    // Arrange
    const onPress = jest.fn();

    render(<FilterButton count={2} onPress={onPress} />);

    // Act
    fireEvent.press(screen.getByLabelText('Filters'));

    // Assert
    expect(screen.getByText('2')).toBeTruthy();
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(<FilterButton count={2} onPress={jest.fn()} />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
