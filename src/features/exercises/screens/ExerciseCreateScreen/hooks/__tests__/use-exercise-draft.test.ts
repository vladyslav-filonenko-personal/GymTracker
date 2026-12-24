import { act, renderHook } from '@testing-library/react-native';

import { createEmptyDraft } from '../../helpers';
import { useExerciseDraft } from '../use-exercise-draft';

describe('useExerciseDraft', () => {
  it('should start empty and keep the other values with every change', () => {
    // Arrange
    const { result } = renderHook(() => useExerciseDraft());

    expect(result.current.draft).toEqual(createEmptyDraft());

    // Act
    act(() => {
      result.current.setName('Plank');
      result.current.selectDiscipline(1);
      result.current.selectEquipment(2);
      result.current.selectMuscles(new Set([3]));
      result.current.selectTrackingMetric(4);
    });

    // Assert
    expect(result.current.draft).toEqual({
      name: 'Plank',
      disciplineId: 1,
      equipmentId: 2,
      muscleIds: new Set([3]),
      trackingMetricId: 4,
    });
  });

  it('should replace a value that is already selected', () => {
    // Arrange
    const { result } = renderHook(() => useExerciseDraft());

    act(() => result.current.selectDiscipline(1));

    // Act
    act(() => result.current.selectDiscipline(2));

    // Assert
    expect(result.current.draft.disciplineId).toBe(2);
  });
});
