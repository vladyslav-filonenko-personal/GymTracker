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
      selector({ exercises: [], isLoading: false, fetchExercises: mockFetchExercises, ...state }),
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

  it('should return exercises and isLoading from store', () => {
    // Arrange
    const mockExercises = [
      { id: 1, name: 'Bench Press', equipmentName: 'Barbell', muscleNames: [] },
    ];

    mockStore({ exercises: mockExercises, isLoading: true });

    // Act
    const { result } = renderHook(() => useExercisesListScreen());

    // Assert
    expect(result.current.exercises).toEqual(mockExercises);
    expect(result.current.isLoading).toBe(true);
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
