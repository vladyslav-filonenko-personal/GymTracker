import { useNavigation } from '@react-navigation/native';
import { act, renderHook } from '@testing-library/react-native';

import { exercisesRepository } from 'src/db/repositories';
import { useExercisesStore } from 'src/features/exercises/store';

import { useSaveExercise } from '../use-save-exercise';

jest.mock('src/db/repositories', () => ({
  exercisesRepository: { createWithMuscles: jest.fn() },
}));

const draft = {
  name: ' Plank ',
  disciplineId: 1,
  equipmentId: 2,
  muscleIds: new Set([4]),
  trackingMetricId: 3,
};

const created = {
  id: 1,
  name: 'Plank',
  disciplineId: 1,
  equipmentId: 2,
  trackingMetricId: 3,
  description: null,
  createdAt: 1,
  updatedAt: 1,
};

const fetchExercises = jest.fn();

const renderSaveHook = () => {
  const onNameTaken = jest.fn();
  const { result } = renderHook(() => useSaveExercise(onNameTaken));

  return { result, onNameTaken };
};

describe('useSaveExercise', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useExercisesStore.setState({ fetchExercises });
  });

  it('should save once for two taps, refresh, go back and stay locked', async () => {
    // Arrange
    jest.mocked(exercisesRepository.createWithMuscles).mockResolvedValue(created);
    const { result, onNameTaken } = renderSaveHook();

    // Act
    await act(async () => {
      await Promise.all([result.current.saveExercise(draft), result.current.saveExercise(draft)]);
    });

    // Assert
    expect(exercisesRepository.createWithMuscles).toHaveBeenCalledTimes(1);
    expect(exercisesRepository.createWithMuscles).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Plank' }),
      [4],
    );
    expect(fetchExercises).toHaveBeenCalledTimes(1);
    expect(useNavigation().goBack).toHaveBeenCalledTimes(1);
    expect(result.current.isSaving).toBe(true);
    expect(onNameTaken).not.toHaveBeenCalled();
  });

  it('should report a taken name without an error and unlock', async () => {
    // Arrange
    jest.mocked(exercisesRepository.createWithMuscles).mockResolvedValue(null);
    const { result, onNameTaken } = renderSaveHook();

    // Act
    await act(() => result.current.saveExercise(draft));

    // Assert
    expect(onNameTaken.mock.calls).toEqual([['Plank']]);
    expect(result.current).toMatchObject({ isSaving: false, hasSaveError: false });
    expect(fetchExercises).not.toHaveBeenCalled();
    expect(useNavigation().goBack).not.toHaveBeenCalled();
  });

  it('should set an error and unlock when saving fails', async () => {
    // Arrange
    jest.mocked(exercisesRepository.createWithMuscles).mockRejectedValue(new Error('db'));
    const { result, onNameTaken } = renderSaveHook();

    // Act
    await act(() => result.current.saveExercise(draft));

    // Assert
    expect(result.current).toMatchObject({ isSaving: false, hasSaveError: true });
    expect(onNameTaken).not.toHaveBeenCalled();
    expect(useNavigation().goBack).not.toHaveBeenCalled();
  });
});
