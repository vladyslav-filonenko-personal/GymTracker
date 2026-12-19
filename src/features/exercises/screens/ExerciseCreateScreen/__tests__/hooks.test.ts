import { useNavigation } from '@react-navigation/native';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import {
  disciplinesRepository,
  equipmentRepository,
  exercisesRepository,
  musclesRepository,
  trackingMetricsRepository,
} from 'src/db/repositories';
import { useExercisesStore } from 'src/features/exercises/store';
import 'src/shared/localization';

import { WIZARD_STEPS } from '../constants';
import { useExerciseCreateScreen } from '../hooks';

jest.mock('src/db/repositories', () => ({
  disciplinesRepository: { findAll: jest.fn(), create: jest.fn() },
  equipmentRepository: { findAll: jest.fn(), create: jest.fn() },
  musclesRepository: { findAll: jest.fn() },
  trackingMetricsRepository: { findAll: jest.fn() },
  exercisesRepository: { createWithMuscles: jest.fn() },
}));

jest.mock('src/features/exercises/store', () => ({
  useExercisesStore: jest.fn(),
}));

const mockFetchExercises = jest.fn();

const DISCIPLINES = [{ id: 1, name: 'Strength training' }];
const EQUIPMENT = [{ id: 2, name: 'Barbell' }];
const MUSCLES = [
  { id: 10, name: 'Arms', parentId: null },
  { id: 11, name: 'Biceps', parentId: 10 },
  { id: 12, name: 'Triceps', parentId: 10 },
];
const TRACKING_METRICS = [{ id: 3, name: 'reps' }];

const renderLoadedHook = async () => {
  const rendered = renderHook(() => useExerciseCreateScreen());

  await waitFor(() => expect(rendered.result.current.isLoading).toBe(false));

  return rendered;
};

describe('useExerciseCreateScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useExercisesStore as unknown as jest.Mock).mockImplementation(
      (selector: (s: unknown) => unknown) => selector({ fetchExercises: mockFetchExercises }),
    );
    (disciplinesRepository.findAll as jest.Mock).mockResolvedValue(DISCIPLINES);
    (equipmentRepository.findAll as jest.Mock).mockResolvedValue(EQUIPMENT);
    (musclesRepository.findAll as jest.Mock).mockResolvedValue(MUSCLES);
    (trackingMetricsRepository.findAll as jest.Mock).mockResolvedValue(TRACKING_METRICS);
  });

  it('should load the options and finish loading', async () => {
    // Arrange & Act
    const { result } = await renderLoadedHook();

    // Assert
    expect(result.current.disciplines).toEqual(DISCIPLINES);
    expect(result.current.equipment).toEqual(EQUIPMENT);
    expect(result.current.muscles).toEqual(MUSCLES);
    expect(result.current.trackingMetrics).toEqual(TRACKING_METRICS);
    expect(result.current.mainMuscles).toEqual([MUSCLES[0]]);
    expect(result.current.step).toBe(WIZARD_STEPS.NAME);
    expect(result.current.error).toBeNull();
  });

  it('should set a translated error when loading fails', async () => {
    // Arrange
    (musclesRepository.findAll as jest.Mock).mockRejectedValue(new Error('db'));

    // Act
    const { result } = await renderLoadedHook();

    // Assert
    expect(result.current.error).toBe('Could not load exercise options.');
  });

  it('should not advance from the name step until a name is entered', async () => {
    // Arrange
    const { result } = await renderLoadedHook();

    // Act
    act(() => result.current.submit());

    // Assert
    expect(result.current.canContinue).toBe(false);
    expect(result.current.step).toBe(WIZARD_STEPS.NAME);
  });

  it('should advance to the next step once the step is valid', async () => {
    // Arrange
    const { result } = await renderLoadedHook();

    act(() => result.current.setName('Cable Fly'));

    // Act
    act(() => result.current.submit());

    // Assert
    expect(result.current.step).toBe(WIZARD_STEPS.DISCIPLINE);
    expect(result.current.canContinue).toBe(false);
  });

  it('should navigate back when going back from the first step', async () => {
    // Arrange
    const { result } = await renderLoadedHook();

    // Act
    act(() => result.current.goBack());

    // Assert
    expect(useNavigation().goBack).toHaveBeenCalledTimes(1);
  });

  it('should go to the previous step when going back from a later step', async () => {
    // Arrange
    const { result } = await renderLoadedHook();

    act(() => result.current.setName('Cable Fly'));
    act(() => result.current.submit());

    // Act
    act(() => result.current.goBack());

    // Assert
    expect(result.current.step).toBe(WIZARD_STEPS.NAME);
    expect(useNavigation().goBack).not.toHaveBeenCalled();
  });

  it('should toggle a single muscle on and off', async () => {
    // Arrange
    const { result } = await renderLoadedHook();

    // Act
    act(() => result.current.toggleMuscle(11));
    const afterAdd = result.current.draft.muscleIds;

    act(() => result.current.toggleMuscle(11));

    // Assert
    expect(afterAdd).toEqual([11]);
    expect(result.current.draft.muscleIds).toEqual([]);
  });

  it('should deselect a group together with its children', async () => {
    // Arrange
    const { result } = await renderLoadedHook();

    act(() => result.current.toggleMuscleGroup(10));
    act(() => result.current.toggleMuscle(11));

    // Act
    act(() => result.current.toggleMuscleGroup(10));

    // Assert
    expect(result.current.draft.muscleIds).toEqual([]);
  });

  it('should clear all selected muscles', async () => {
    // Arrange
    const { result } = await renderLoadedHook();

    act(() => result.current.toggleMuscle(11));

    // Act
    act(() => result.current.clearMuscles());

    // Assert
    expect(result.current.selectedMuscles).toEqual([]);
  });

  it('should reject a duplicate discipline name', async () => {
    // Arrange
    const { result } = await renderLoadedHook();

    act(() => result.current.setNewDiscipline('strength training'));

    // Act
    await act(() => result.current.addDiscipline());

    // Assert
    expect(result.current.error).toBe('This name already exists');
    expect(disciplinesRepository.create).not.toHaveBeenCalled();
  });

  it('should add and select a new discipline', async () => {
    // Arrange
    const created = { id: 5, name: 'Yoga' };

    (disciplinesRepository.create as jest.Mock).mockResolvedValue(created);
    const { result } = await renderLoadedHook();

    act(() => result.current.setNewDiscipline(' Yoga '));

    // Act
    await act(() => result.current.addDiscipline());

    // Assert
    expect(disciplinesRepository.create).toHaveBeenCalledWith('Yoga');
    expect(result.current.disciplines).toContainEqual(created);
    expect(result.current.selectedDiscipline).toEqual(created);
    expect(result.current.newDiscipline).toBe('');
  });

  it('should set an error when adding a discipline fails', async () => {
    // Arrange
    (disciplinesRepository.create as jest.Mock).mockRejectedValue(new Error('db'));
    const { result } = await renderLoadedHook();

    act(() => result.current.setNewDiscipline('Yoga'));

    // Act
    await act(() => result.current.addDiscipline());

    // Assert
    expect(result.current.error).toBe('Could not add this item. Please try again.');
  });

  it('should add and select new equipment', async () => {
    // Arrange
    const created = { id: 6, name: 'Sandbag' };

    (equipmentRepository.create as jest.Mock).mockResolvedValue(created);
    const { result } = await renderLoadedHook();

    act(() => result.current.setNewEquipment('Sandbag'));

    // Act
    await act(() => result.current.addEquipment());

    // Assert
    expect(result.current.selectedEquipment).toEqual(created);
  });

  it('should set an error when adding equipment fails', async () => {
    // Arrange
    (equipmentRepository.create as jest.Mock).mockRejectedValue(new Error('db'));
    const { result } = await renderLoadedHook();

    act(() => result.current.setNewEquipment('Sandbag'));

    // Act
    await act(() => result.current.addEquipment());

    // Assert
    expect(result.current.error).toBe('Could not add this item. Please try again.');
  });

  describe('save', () => {
    const fillAndReachReview = async () => {
      const rendered = await renderLoadedHook();
      const { result } = rendered;

      act(() => result.current.setName('  Cable Fly  '));
      act(() => result.current.submit());
      act(() => result.current.selectDiscipline(1));
      act(() => result.current.submit());
      act(() => result.current.toggleMuscle(11));
      act(() => result.current.submit());
      act(() => result.current.selectEquipment(2));
      act(() => result.current.submit());
      act(() => result.current.selectTrackingMetric(3));
      act(() => result.current.submit());

      return rendered;
    };

    it('should save the exercise, refresh the list and navigate back', async () => {
      // Arrange
      jest.spyOn(Date, 'now').mockReturnValue(1234);
      (exercisesRepository.createWithMuscles as jest.Mock).mockResolvedValue({ id: 1 });
      const { result } = await fillAndReachReview();

      // Act
      await act(async () => result.current.submit());

      // Assert
      expect(result.current.isLastStep).toBe(true);
      expect(exercisesRepository.createWithMuscles).toHaveBeenCalledWith(
        {
          name: 'Cable Fly',
          disciplineId: 1,
          equipmentId: 2,
          trackingMetricId: 3,
          description: null,
          createdAt: 1234,
          updatedAt: 1234,
        },
        [11],
      );
      expect(mockFetchExercises).toHaveBeenCalledTimes(1);
      expect(useNavigation().goBack).toHaveBeenCalledTimes(1);
      expect(result.current.isSaving).toBe(false);
    });

    it('should set a translated error and stay on the screen when saving fails', async () => {
      // Arrange
      (exercisesRepository.createWithMuscles as jest.Mock).mockRejectedValue(new Error('db'));
      const { result } = await fillAndReachReview();

      // Act
      await act(async () => result.current.submit());

      // Assert
      expect(result.current.error).toBe('Could not save exercise. Please try again.');
      expect(useNavigation().goBack).not.toHaveBeenCalled();
      expect(result.current.isSaving).toBe(false);
    });
  });
});
