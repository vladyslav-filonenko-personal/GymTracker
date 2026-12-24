import { AppState } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { useWorkoutsStore } from 'src/features/workouts/store';

import { useWorkoutListScreen } from '../hooks';

jest.mock('src/db/repositories', () => ({ workoutsRepository: {} }));

const fetchWorkouts = jest.fn();
const remove = jest.fn();

describe('useWorkoutListScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useWorkoutsStore.setState({ workouts: [], isLoading: false, error: null, fetchWorkouts });
    jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove });
    jest.spyOn(Date, 'now').mockReturnValue(1000);
  });

  it('should fetch the workouts once on mount', () => {
    // Arrange
    const { rerender } = renderHook(() => useWorkoutListScreen());

    // Act
    rerender({});

    // Assert
    expect(fetchWorkouts).toHaveBeenCalledTimes(1);
  });

  it('should return the state of the store', () => {
    // Arrange
    useWorkoutsStore.setState({ isLoading: true, error: 'DB error' });

    // Act
    const { result } = renderHook(() => useWorkoutListScreen());

    // Assert
    expect(result.current).toMatchObject({ workouts: [], isLoading: true, error: 'DB error' });
  });

  it('should update the current date only when the app becomes active', () => {
    // Arrange
    const { result } = renderHook(() => useWorkoutListScreen());
    const onChange = jest.mocked(AppState.addEventListener).mock.calls[0][1];

    jest.spyOn(Date, 'now').mockReturnValue(2000);

    // Act
    act(() => onChange('background'));
    const nowInBackground = result.current.now;

    act(() => onChange('active'));

    // Assert
    expect(nowInBackground).toBe(1000);
    expect(result.current.now).toBe(2000);
  });

  it('should stop listening to the app state on unmount', () => {
    // Arrange
    const { unmount } = renderHook(() => useWorkoutListScreen());

    // Act
    unmount();

    // Assert
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
