import { exercisesRepository } from 'src/db/repositories';

import { useExercisesStore } from '../exercises-store';

jest.mock('src/db/repositories', () => ({
  exercisesRepository: {
    findAllWithDetails: jest.fn(),
  },
}));

describe('useExercisesStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useExercisesStore.setState({ exercises: [], isLoading: false, error: null });
  });

  it('should have correct initial state', () => {
    // Arrange & Act
    const state = useExercisesStore.getState();

    // Assert
    expect(state.exercises).toEqual([]);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should set isLoading true while fetching, then resolve with data', async () => {
    // Arrange
    const mockExercises = [
      {
        id: 1,
        name: 'Bench Press',
        disciplineId: 1,
        equipmentId: 1,
        trackingMetricId: 1,
        description: null,
        createdAt: 1000,
        updatedAt: 1000,
        disciplineName: 'Strength training',
        equipmentName: 'Barbell',
        muscles: [{ id: 11, name: 'Upper Chest', parentId: 10, groupName: 'Chest' }],
      },
    ];

    (exercisesRepository.findAllWithDetails as jest.Mock).mockResolvedValue(mockExercises);

    // Act
    const fetchPromise = useExercisesStore.getState().fetchExercises();
    const isLoadingDuringFetch = useExercisesStore.getState().isLoading;

    await fetchPromise;

    // Assert
    const state = useExercisesStore.getState();

    expect(isLoadingDuringFetch).toBe(true);
    expect(state.isLoading).toBe(false);
    expect(state.exercises).toEqual(mockExercises);
    expect(state.error).toBeNull();
  });

  it('should set error state when fetch throws an Error', async () => {
    // Arrange
    (exercisesRepository.findAllWithDetails as jest.Mock).mockRejectedValue(new Error('DB error'));

    // Act
    await useExercisesStore.getState().fetchExercises();

    // Assert
    const state = useExercisesStore.getState();

    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('DB error');
    expect(state.exercises).toEqual([]);
  });

  it('should set "Unknown error" when fetch throws a non-Error', async () => {
    // Arrange
    (exercisesRepository.findAllWithDetails as jest.Mock).mockRejectedValue('some string error');

    // Act
    await useExercisesStore.getState().fetchExercises();

    // Assert
    expect(useExercisesStore.getState().error).toBe('Unknown error');
  });
});
