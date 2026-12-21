import { act, renderHook } from '@testing-library/react-native';

import type { ExerciseWithDetails } from 'src/db/schema';

import { getRowKey } from '../helpers';
import { useExercisesList } from '../hooks';

const makeExercise = (
  id: number,
  name: string,
  disciplineId: number,
  disciplineName: string,
): ExerciseWithDetails => ({
  id,
  name,
  disciplineId,
  disciplineName,
  equipmentId: 1,
  equipmentName: 'Barbell',
  trackingMetricId: 1,
  description: null,
  createdAt: 1000,
  updatedAt: 1000,
  muscles: [],
});

const exercises = [
  makeExercise(1, 'Run', 1, 'Cardio'),
  makeExercise(2, 'Squat', 2, 'Strength training'),
];

const renderList = () =>
  renderHook(({ data }: { data: ExerciseWithDetails[] }) => useExercisesList(data), {
    initialProps: { data: exercises },
  });

describe('useExercisesList', () => {
  it('should start with all sections collapsed', () => {
    // Arrange & Act
    const { result } = renderList();

    // Assert
    expect(result.current.rows.map(getRowKey)).toEqual(['section-1', 'section-2']);
  });

  it('should expand and collapse a section without changing the others', () => {
    // Arrange
    const { result } = renderList();

    // Act & Assert
    act(() => result.current.toggleSection(1));
    expect(result.current.rows.map(getRowKey)).toEqual(['section-1', 'exercise-1', 'section-2']);

    act(() => result.current.toggleSection(2));
    expect(result.current.rows).toHaveLength(4);

    act(() => result.current.toggleSection(1));
    expect(result.current.rows.map(getRowKey)).toEqual(['section-1', 'section-2', 'exercise-2']);
  });

  it('should keep sections expanded when the exercises are refetched', () => {
    // Arrange
    const { result, rerender } = renderList();

    act(() => result.current.toggleSection(1));

    // Act
    rerender({ data: [...exercises, makeExercise(3, 'Bike', 1, 'Cardio')] });

    // Assert
    expect(result.current.rows.map(getRowKey)).toEqual([
      'section-1',
      'exercise-3',
      'exercise-1',
      'section-2',
    ]);
  });
});
