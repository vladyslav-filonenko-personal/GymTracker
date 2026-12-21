import { fireEvent, render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { NoResults } from '../NoResults';

describe('NoResults', () => {
  it('should call onShowAll when the button is tapped', () => {
    // Arrange
    const onShowAll = jest.fn();

    render(<NoResults onShowAll={onShowAll} />);

    // Act
    fireEvent.press(screen.getByText('Show all exercises'));

    // Assert
    expect(onShowAll).toHaveBeenCalledTimes(1);
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(<NoResults onShowAll={jest.fn()} />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
