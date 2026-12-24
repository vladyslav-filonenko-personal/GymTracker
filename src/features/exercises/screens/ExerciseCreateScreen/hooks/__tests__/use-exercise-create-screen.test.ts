import { useNavigation } from '@react-navigation/native';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import {
  disciplinesRepository,
  equipmentRepository,
  exercisesRepository,
  musclesRepository,
  trackingMetricsRepository,
} from 'src/db/repositories';
import type { Exercise } from 'src/db/schema';
import { useExercisesStore } from 'src/features/exercises/store';

import { createEmptyDraft } from '../../helpers';
import { useExerciseCreateScreen } from '../use-exercise-create-screen';

jest.mock('src/db/repositories', () => ({
  disciplinesRepository: { findAll: jest.fn() },
  equipmentRepository: { findAll: jest.fn() },
  musclesRepository: { findAll: jest.fn() },
  trackingMetricsRepository: { findAll: jest.fn() },
  exercisesRepository: { findAll: jest.fn(), createWithMuscles: jest.fn() },
}));

const fetchExercises = jest.fn();

const makeExercise = (name: string): Exercise => ({
  id: 1,
  name,
  disciplineId: 1,
  equipmentId: 2,
  trackingMetricId: 3,
  description: null,
  createdAt: 1,
  updatedAt: 1,
});

const renderLoadedHook = async () => {
  const rendered = renderHook(() => useExerciseCreateScreen());

  await waitFor(() => expect(rendered.result.current.isLoading).toBe(false));

  return rendered;
};

const renderFilledHook = async () => {
  const rendered = await renderLoadedHook();
  const { result } = rendered;

  act(() => result.current.setName('  Cable Fly  '));
  act(() => result.current.selectDiscipline(1));
  act(() => result.current.selectEquipment(2));
  act(() => result.current.selectTrackingMetric(3));
  expect(result.current.canSave).toBe(true);

  return rendered;
};

describe('useExerciseCreateScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useExercisesStore.setState({ fetchExercises });
    jest
      .mocked(disciplinesRepository.findAll)
      .mockResolvedValue([{ id: 1, name: 'Strength training' }]);
    jest.mocked(equipmentRepository.findAll).mockResolvedValue([
      { id: 2, name: 'TRX' },
      { id: 4, name: 'Treadmill' },
      { id: 5, name: 'my bench' },
    ]);
    jest.mocked(musclesRepository.findAll).mockResolvedValue([
      { id: 10, name: 'Arms', parentId: null },
      { id: 11, name: 'Biceps', parentId: 10 },
    ]);
    jest.mocked(trackingMetricsRepository.findAll).mockResolvedValue([{ id: 3, name: 'reps' }]);
    jest.mocked(exercisesRepository.findAll).mockResolvedValue([makeExercise('Push-Up')]);
  });

  it('should load the options and start with nothing selected', async () => {
    // Arrange & Act
    const { result } = await renderLoadedHook();

    // Assert
    expect(result.current.draft).toEqual(createEmptyDraft());
    expect(result.current.canSave).toBe(false);
    expect(result.current.options.disciplines).toEqual([{ id: 1, name: 'Strength training' }]);
    expect(result.current.options.trackingMetrics).toEqual([{ id: 3, name: 'reps' }]);
    expect(result.current.options.muscleGroups).toEqual([
      { id: 10, name: 'Arms', muscles: [{ id: 11, name: 'Biceps', parentId: 10 }] },
    ]);
  });

  it('should sort the equipment A-Z whatever the letter case', async () => {
    // Arrange & Act
    const { result } = await renderLoadedHook();

    // Assert
    expect(result.current.options.equipment.map(({ name }) => name)).toEqual([
      'my bench',
      'Treadmill',
      'TRX',
    ]);
  });

  it('should report a load error and keep saving disabled', async () => {
    // Arrange
    jest.mocked(musclesRepository.findAll).mockRejectedValue(new Error('db'));

    // Act
    const { result } = await renderLoadedHook();

    act(() => result.current.setName('Cable Fly'));

    // Assert
    expect(result.current.hasLoadError).toBe(true);
    expect(result.current.canSave).toBe(false);
  });

  it('should reject a taken name while typing and accept it again once it is unique', async () => {
    // Arrange
    const { result } = await renderFilledHook();

    // Act & Assert
    act(() => result.current.setName('  push-up '));
    expect(result.current.isDuplicateName).toBe(true);
    expect(result.current.canSave).toBe(false);

    act(() => result.current.setName('Push Up'));
    expect(result.current.isDuplicateName).toBe(false);
    expect(result.current.canSave).toBe(true);
  });

  it('should change the muscles and the equipment and close their sheets', async () => {
    // Arrange
    const { result } = await renderLoadedHook();

    // Act & Assert
    act(() => result.current.openSheet('muscles'));
    expect(result.current.openedSheet).toBe('muscles');
    act(() => result.current.confirmMuscles(new Set([10])));
    expect(result.current.openedSheet).toBeNull();
    expect(result.current.selectedMuscles).toEqual([{ id: 10, name: 'Arms', groupName: 'Arms' }]);

    act(() => result.current.openSheet('equipment'));
    act(() => result.current.selectEquipment(4));
    expect(result.current.openedSheet).toBeNull();
    expect(result.current.selectedEquipment).toEqual({ id: 4, name: 'Treadmill' });

    act(() => result.current.openSheet('equipment'));
    act(() => result.current.closeSheet());
    expect(result.current.openedSheet).toBeNull();
    expect(result.current.draft.equipmentId).toBe(4);
  });

  it('should go back without saving', async () => {
    // Arrange
    const { result } = await renderFilledHook();

    // Act
    act(() => result.current.goBack());

    // Assert
    expect(useNavigation().goBack).toHaveBeenCalledTimes(1);
    expect(exercisesRepository.createWithMuscles).not.toHaveBeenCalled();
  });

  describe('save', () => {
    it('should do nothing while the form is not complete', async () => {
      // Arrange
      const { result } = await renderLoadedHook();

      // Act
      await act(() => result.current.save());

      // Assert
      expect(exercisesRepository.createWithMuscles).not.toHaveBeenCalled();
    });

    it('should save the trimmed name with only the selected muscles, refresh and go back', async () => {
      // Arrange
      jest.spyOn(Date, 'now').mockReturnValue(1234);
      jest
        .mocked(exercisesRepository.createWithMuscles)
        .mockResolvedValue(makeExercise('Cable Fly'));
      const { result } = await renderFilledHook();

      act(() => result.current.confirmMuscles(new Set([10])));

      // Act
      await act(() => result.current.save());

      // Assert
      expect(exercisesRepository.createWithMuscles).toHaveBeenCalledWith(
        {
          name: 'Cable Fly',
          disciplineId: 1,
          equipmentId: 2,
          trackingMetricId: 3,
          createdAt: 1234,
          updatedAt: 1234,
        },
        [10],
      );
      expect(fetchExercises).toHaveBeenCalledTimes(1);
      expect(useNavigation().goBack).toHaveBeenCalledTimes(1);
    });

    it('should create one exercise for two taps, and stay locked after success', async () => {
      // Arrange
      jest
        .mocked(exercisesRepository.createWithMuscles)
        .mockResolvedValue(makeExercise('Cable Fly'));
      const { result } = await renderFilledHook();

      // Act
      await act(async () => {
        await Promise.all([result.current.save(), result.current.save()]);
      });
      await act(() => result.current.save());

      // Assert
      expect(exercisesRepository.createWithMuscles).toHaveBeenCalledTimes(1);
      expect(result.current.canSave).toBe(false);
      expect(result.current.isDuplicateName).toBe(false);
    });

    it('should show the duplicate error when the name was taken after the form had loaded', async () => {
      // Arrange
      jest.mocked(exercisesRepository.createWithMuscles).mockResolvedValue(null);
      const { result } = await renderFilledHook();

      // Act
      await act(() => result.current.save());

      // Assert
      expect(result.current.isDuplicateName).toBe(true);
      expect(result.current.hasSaveError).toBe(false);
      expect(useNavigation().goBack).not.toHaveBeenCalled();

      act(() => result.current.setName('Cable Fly 2'));
      expect(result.current.canSave).toBe(true);
    });

    it('should keep the values after an error and allow another try', async () => {
      // Arrange
      jest
        .mocked(exercisesRepository.createWithMuscles)
        .mockRejectedValueOnce(new Error('db'))
        .mockResolvedValueOnce(makeExercise('Cable Fly'));
      const { result } = await renderFilledHook();
      const { draft } = result.current;

      // Act & Assert
      await act(() => result.current.save());
      expect(result.current.hasSaveError).toBe(true);
      expect(result.current.draft).toEqual(draft);
      expect(useNavigation().goBack).not.toHaveBeenCalled();

      await act(() => result.current.save());
      expect(result.current.hasSaveError).toBe(false);
      expect(useNavigation().goBack).toHaveBeenCalledTimes(1);
    });

    it('should not go back a second time when the user has left during saving', async () => {
      // Arrange
      let finish = (): void => undefined;

      jest.mocked(exercisesRepository.createWithMuscles).mockReturnValue(
        new Promise(resolve => {
          finish = () => resolve(makeExercise('Cable Fly'));
        }),
      );
      const { result, unmount } = await renderFilledHook();

      act(() => void result.current.save());

      // Act
      unmount();
      await act(async () => finish());

      // Assert
      expect(fetchExercises).toHaveBeenCalledTimes(1);
      expect(useNavigation().goBack).not.toHaveBeenCalled();
    });
  });
});
