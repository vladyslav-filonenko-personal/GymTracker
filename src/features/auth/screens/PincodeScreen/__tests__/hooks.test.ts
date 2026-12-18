import { useNavigation } from '@react-navigation/native';
import { act, renderHook } from '@testing-library/react-native';

import { useAuthStore } from 'src/features/auth/store';
import { darkColors } from 'src/shared/theme/colors';

import { DOT_FILL_DURATION_MS, MISMATCH_RESET_DELAY_MS } from '../constants';
import { usePincodeScreen } from '../hooks';

jest.mock('src/features/auth/store', () => ({
  useAuthStore: jest.fn(),
}));

const mockInitAuth = jest.fn();
const mockSetAuthStep = jest.fn();
const mockSetupPin = jest.fn();
const mockVerifyPin = jest.fn();

let mockAuthStep: 'create' | 'confirm' | 'verify' = 'create';

const enterPin = async (
  result: { current: ReturnType<typeof usePincodeScreen> },
  digits: string,
) => {
  for (const digit of digits) {
    act(() => {
      result.current.handleDigit(digit);
    });
  }

  await act(async () => {
    jest.advanceTimersByTime(DOT_FILL_DURATION_MS);
  });
};

describe('usePincodeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuthStep = 'create';
    mockInitAuth.mockResolvedValue(undefined);
    mockSetupPin.mockResolvedValue(true);
    mockVerifyPin.mockResolvedValue(true);
    mockSetAuthStep.mockImplementation((step: typeof mockAuthStep) => {
      mockAuthStep = step;
    });
    (useAuthStore as unknown as jest.Mock).mockImplementation(
      (selector: (state: unknown) => unknown) =>
        selector({
          authStep: mockAuthStep,
          setAuthStep: mockSetAuthStep,
          setupPin: mockSetupPin,
          verifyPin: mockVerifyPin,
          initAuth: mockInitAuth,
        }),
    );
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should call initAuth on mount', () => {
    // Arrange & Act
    renderHook(() => usePincodeScreen(darkColors));

    // Assert
    expect(mockInitAuth).toHaveBeenCalledTimes(1);
  });

  it('should expose the current auth step and one animated style per dot', () => {
    // Arrange
    mockAuthStep = 'verify';

    // Act
    const { result } = renderHook(() => usePincodeScreen(darkColors));

    // Assert
    expect(result.current.authStep).toBe('verify');
    expect(result.current.dotAnimatedStyles).toHaveLength(4);
  });

  it('should move to the confirm step after the first full pin', async () => {
    // Arrange
    const { result } = renderHook(() => usePincodeScreen(darkColors));

    // Act
    await enterPin(result, '1234');

    // Assert
    expect(mockSetAuthStep).toHaveBeenCalledWith('confirm');
  });

  it('should save the pin and navigate when the confirmation matches', async () => {
    // Arrange
    const { result, rerender } = renderHook(() => usePincodeScreen(darkColors));

    await enterPin(result, '1234');
    rerender({});

    // Act
    await enterPin(result, '1234');

    // Assert
    expect(mockSetupPin).toHaveBeenCalledWith('1234');
    expect(useNavigation().navigate).toHaveBeenCalledWith('App');
  });

  it('should not navigate when saving the pin fails', async () => {
    // Arrange
    mockSetupPin.mockResolvedValue(false);
    const { result, rerender } = renderHook(() => usePincodeScreen(darkColors));

    await enterPin(result, '1234');
    rerender({});

    // Act
    await enterPin(result, '1234');

    // Assert
    expect(useNavigation().navigate).not.toHaveBeenCalled();
  });

  it('should reset to the create step when the confirmation does not match', async () => {
    // Arrange
    const { result, rerender } = renderHook(() => usePincodeScreen(darkColors));

    await enterPin(result, '1234');
    rerender({});

    // Act
    await enterPin(result, '5678');
    act(() => {
      jest.advanceTimersByTime(MISMATCH_RESET_DELAY_MS);
    });

    // Assert
    expect(mockSetupPin).not.toHaveBeenCalled();
    expect(mockSetAuthStep).toHaveBeenLastCalledWith('create');
  });

  it('should verify the pin and navigate on success', async () => {
    // Arrange
    mockAuthStep = 'verify';
    const { result } = renderHook(() => usePincodeScreen(darkColors));

    // Act
    await enterPin(result, '1234');

    // Assert
    expect(mockVerifyPin).toHaveBeenCalledWith('1234');
    expect(useNavigation().navigate).toHaveBeenCalledWith('App');
  });

  it('should not navigate when verification fails', async () => {
    // Arrange
    mockAuthStep = 'verify';
    mockVerifyPin.mockResolvedValue(false);
    const { result } = renderHook(() => usePincodeScreen(darkColors));

    // Act
    await enterPin(result, '1234');

    // Assert
    expect(useNavigation().navigate).not.toHaveBeenCalled();
  });

  it('should ignore delete when the pin is empty and remove the last digit otherwise', async () => {
    // Arrange
    mockAuthStep = 'verify';
    const { result } = renderHook(() => usePincodeScreen(darkColors));

    // Act
    act(() => result.current.handleDelete());
    await enterPin(result, '12');
    act(() => result.current.handleDelete());
    await enterPin(result, '934');

    // Assert
    expect(mockVerifyPin).toHaveBeenCalledWith('1934');
  });
});
