import { workoutsRepository } from 'src/db/repositories';

import { useWorkoutsStore } from '../workouts-store';

jest.mock('src/db/repositories', () => ({
  workoutsRepository: { findAllWithDetails: jest.fn() },
}));

const findAllWithDetails = jest.mocked(workoutsRepository.findAllWithDetails);

const workout = {
  id: 1,
  name: 'Push Day',
  createdAt: 1000,
  updatedAt: 1000,
  exercisesCount: 5,
  lastStartedAt: null,
};

describe('useWorkoutsStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useWorkoutsStore.setState(useWorkoutsStore.getInitialState());
  });

  it('should be loading without workouts until the first fetch', () => {
    // Arrange & Act
    const state = useWorkoutsStore.getState();

    // Assert
    expect(state).toMatchObject({ workouts: [], isLoading: true, error: null });
  });

  it('should be loading and clear the old error while fetching, then store the workouts', async () => {
    // Arrange
    useWorkoutsStore.setState({ isLoading: false, error: 'old' });
    findAllWithDetails.mockResolvedValue([workout]);

    // Act
    const fetchPromise = useWorkoutsStore.getState().fetchWorkouts();
    const stateDuringFetch = useWorkoutsStore.getState();

    await fetchPromise;

    // Assert
    expect(stateDuringFetch).toMatchObject({ isLoading: true, error: null });
    expect(useWorkoutsStore.getState()).toMatchObject({
      workouts: [workout],
      isLoading: false,
      error: null,
    });
  });

  it('should store the message when the fetch throws an Error', async () => {
    // Arrange
    findAllWithDetails.mockRejectedValue(new Error('DB error'));

    // Act
    await useWorkoutsStore.getState().fetchWorkouts();

    // Assert
    expect(useWorkoutsStore.getState()).toMatchObject({ isLoading: false, error: 'DB error' });
  });

  it('should store "Unknown error" when the fetch throws a non-Error', async () => {
    // Arrange
    findAllWithDetails.mockRejectedValue('text');

    // Act
    await useWorkoutsStore.getState().fetchWorkouts();

    // Assert
    expect(useWorkoutsStore.getState().error).toBe('Unknown error');
  });
});
