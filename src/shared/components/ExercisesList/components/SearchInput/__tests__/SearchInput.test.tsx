import { fireEvent, render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { SearchInput } from '../SearchInput';

describe('SearchInput', () => {
  const defaultProps = { value: '', onChangeText: jest.fn(), onClear: jest.fn() };

  it('should not show the clear button when the value is empty', () => {
    // Arrange & Act
    render(<SearchInput {...defaultProps} />);

    // Assert
    expect(screen.queryByLabelText('Clear search')).toBeNull();
  });

  it.each(['press', ' '])('should show the clear button when the value is "%s"', value => {
    // Arrange
    const onClear = jest.fn();

    render(<SearchInput {...defaultProps} value={value} onClear={onClear} />);

    // Act
    fireEvent.press(screen.getByLabelText('Clear search'));

    // Assert
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('should pass the typed text to onChangeText', () => {
    // Arrange
    const onChangeText = jest.fn();

    render(<SearchInput {...defaultProps} onChangeText={onChangeText} />);

    // Act
    fireEvent.changeText(screen.getByLabelText('Search exercises'), 'press');

    // Assert
    expect(onChangeText).toHaveBeenCalledWith('press');
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(<SearchInput {...defaultProps} value="press" />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
