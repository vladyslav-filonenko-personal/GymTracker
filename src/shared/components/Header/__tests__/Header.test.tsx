import { fireEvent, render, screen } from '@testing-library/react-native';

import { Header } from '../Header';

describe('Header', () => {
  it('should render the given title', () => {
    // Arrange
    // no additional arrangement needed

    // Act
    render(<Header title="Workouts" />);

    // Assert
    expect(screen.getByText('Workouts')).toBeTruthy();
  });

  it('should call onBackPress when the back button is pressed', () => {
    // Arrange
    const onBackPress = jest.fn();

    render(<Header title="Workouts" backAccessibilityLabel="Go back" onBackPress={onBackPress} />);

    // Act
    fireEvent.press(screen.getByLabelText('Go back'));

    // Assert
    expect(onBackPress).toHaveBeenCalledTimes(1);
  });

  it('should call onAddPress when the add button is pressed', () => {
    // Arrange
    const onAddPress = jest.fn();

    render(<Header title="Workouts" addAccessibilityLabel="Add" onAddPress={onAddPress} />);

    // Act
    fireEvent.press(screen.getByLabelText('Add'));

    // Assert
    expect(onAddPress).toHaveBeenCalledTimes(1);
  });

  it('should match the snapshot', () => {
    // Arrange
    // no additional arrangement needed

    // Act
    const { toJSON } = render(<Header title="Workouts" />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
