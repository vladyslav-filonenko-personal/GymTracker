import { useNavigation } from '@react-navigation/native';
import { act, renderHook } from '@testing-library/react-native';

import { useExercisesStore } from 'src/features/exercises/store';

import { useExercisesListScreen } from '../hooks';

jest.mock('src/features/exercises/store', () => ({
  useExercisesStore: jest.fn(),
}));

const mockFetchExercises = jest.fn();

const mockStore = (state: Record<string, unknown>) => {
  (useExercisesStore as unknown as jest.Mock).mockImplementation(
    (selector: (s: unknown) => unknown) =>
      selector({
        exercises: [],
        isLoading: false,
        error: null,
        fetchExercises: mockFetchExercises,
        ...state,
      }),
  );
};

describe('useExercisesListScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStore({});
  });

  it('should call fetchExercises on mount', () => {
    // Arrange & Act
    renderHook(() => useExercisesListScreen());

    // Assert
    expect(mockFetchExercises).toHaveBeenCalledTimes(1);
  });

  it('should return exercises, isLoading and error from store', () => {
    // Arrange
    const mockExercises = [{ id: 1, name: 'Bench Press', equipmentName: 'Barbell', muscles: [] }];

    mockStore({ exercises: mockExercises, isLoading: true, error: 'DB error' });

    // Act
    const { result } = renderHook(() => useExercisesListScreen());

    // Assert
    expect(result.current.exercises).toEqual(mockExercises);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.error).toBe('DB error');
  });

  it('should navigate to the create screen when openCreate is called', () => {
    // Arrange
    const { result } = renderHook(() => useExercisesListScreen());

    // Act
    act(() => {
      result.current.openCreate();
    });

    // Assert
    expect(useNavigation().navigate).toHaveBeenCalledWith('App', {
      screen: 'Exercises',
      params: { screen: 'ExerciseCreate' },
    });
  });
});
