import { fireEvent, render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { usePincodeScreen } from '../hooks';
import { PincodeScreen } from '../PincodeScreen';

jest.mock('../hooks', () => ({
  usePincodeScreen: jest.fn(),
}));

const mockHandleDigit = jest.fn();
const mockHandleDelete = jest.fn();

const mockHook = (authStep: 'create' | 'confirm' | 'verify') => {
  (usePincodeScreen as jest.Mock).mockReturnValue({
    authStep,
    containerAnimatedStyle: {},
    dotAnimatedStyles: [{}, {}, {}, {}],
    handleDigit: mockHandleDigit,
    handleDelete: mockHandleDelete,
  });
};

describe('PincodeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the "Create pincode" subtitle when authStep is "create"', () => {
    // Arrange
    mockHook('create');

    // Act
    render(<PincodeScreen />);

    // Assert
    expect(screen.getByText('Create pincode')).toBeTruthy();
    expect(screen.getByText('GymTracker')).toBeTruthy();
  });

  it('should render the "Confirm pincode" subtitle when authStep is "confirm"', () => {
    // Arrange
    mockHook('confirm');

    // Act
    render(<PincodeScreen />);

    // Assert
    expect(screen.getByText('Confirm pincode')).toBeTruthy();
  });

  it('should render the "Enter pincode" subtitle when authStep is "verify"', () => {
    // Arrange
    mockHook('verify');

    // Act
    render(<PincodeScreen />);

    // Assert
    expect(screen.getByText('Enter pincode')).toBeTruthy();
  });

  it('should render all numpad digit keys', () => {
    // Arrange
    mockHook('create');

    // Act
    render(<PincodeScreen />);

    // Assert
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].forEach(digit => {
      expect(screen.getByText(digit)).toBeTruthy();
    });
  });

  it('should call handleDigit with the pressed digit', () => {
    // Arrange
    mockHook('create');
    render(<PincodeScreen />);

    // Act
    fireEvent.press(screen.getByText('7'));

    // Assert
    expect(mockHandleDigit).toHaveBeenCalledWith('7');
  });

  it('should call handleDelete when the delete key is pressed', () => {
    // Arrange
    mockHook('create');
    render(<PincodeScreen />);

    // Act
    fireEvent.press(screen.getByText('⌫'));

    // Assert
    expect(mockHandleDelete).toHaveBeenCalledTimes(1);
  });

  it('should match the snapshot', () => {
    // Arrange
    mockHook('create');

    // Act
    const { toJSON } = render(<PincodeScreen />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
