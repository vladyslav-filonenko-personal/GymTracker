import { act, renderHook } from '@testing-library/react-native';

import type { ExerciseWithDetails } from 'src/db/schema';
import { createEmptyFilters, getRowKey } from 'src/shared/components/ExercisesList/helpers';
import type { ExercisesListRow } from 'src/shared/components/ExercisesList/types';

import { useExercisesList } from '../use-exercises-list';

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

  describe('filters', () => {
    const cardioFilter = { ...createEmptyFilters(), discipline: new Set([1]) };
    const keys = (rows: ExercisesListRow[]) => rows.map(getRowKey);

    it('should show only matches in expanded sections and restore the earlier state', () => {
      // Arrange
      const { result } = renderList();

      act(() => result.current.toggleSection(2));

      // Act & Assert
      act(() => result.current.applyFilters(cardioFilter));
      expect(keys(result.current.rows)).toEqual(['section-1', 'exercise-1']);
      expect(result.current.rows[0]).toMatchObject({ count: 1, isExpanded: true });

      act(() => result.current.applyFilters(createEmptyFilters()));
      expect(keys(result.current.rows)).toEqual(['section-1', 'section-2', 'exercise-2']);
    });

    it('should require both the query and the filters, and clear both with showAll', () => {
      // Arrange
      const { result } = renderList();

      act(() => result.current.applyFilters(cardioFilter));

      // Act & Assert
      act(() => result.current.changeQuery('squat'));
      expect(result.current.rows).toEqual([]);

      act(() => result.current.showAll());
      expect(result.current).toMatchObject({ query: '', filtersCount: 0 });
      expect(keys(result.current.rows)).toEqual(['section-1', 'section-2']);
    });

    it('should keep a section collapsed by hand until the filters change', () => {
      // Arrange
      const { result } = renderList();

      act(() => result.current.applyFilters(cardioFilter));
      act(() => result.current.toggleSection(1));

      // Act & Assert
      act(() => result.current.applyFilters({ ...cardioFilter, discipline: new Set([1]) }));
      expect(keys(result.current.rows)).toEqual(['section-1']);

      act(() => result.current.applyFilters({ ...cardioFilter, equipment: new Set([1]) }));
      expect(keys(result.current.rows)).toEqual(['section-1', 'exercise-1']);
    });
  });

  describe('search', () => {
    const keys = (rows: ExercisesListRow[]) => rows.map(getRowKey);

    it('should show only matches, in expanded sections that count only matches', () => {
      // Arrange
      const { result, rerender } = renderList();

      rerender({ data: [...exercises, makeExercise(3, 'Trail run', 1, 'Cardio')] });

      // Act
      act(() => result.current.changeQuery(' TRAIL '));

      // Assert
      expect(result.current.query).toBe(' TRAIL ');
      expect(keys(result.current.rows)).toEqual(['section-1', 'exercise-3']);
      expect(result.current.rows[0]).toMatchObject({ count: 1, isExpanded: true });
    });

    it('should treat a query of only spaces as empty', () => {
      // Arrange
      const { result } = renderList();

      // Act
      act(() => result.current.changeQuery('   '));

      // Assert
      expect(keys(result.current.rows)).toEqual(['section-1', 'section-2']);
    });

    it('should return sections to their earlier state when the query is cleared', () => {
      // Arrange
      const { result } = renderList();

      act(() => result.current.toggleSection(2));
      act(() => result.current.changeQuery('u'));
      expect(result.current.rows).toHaveLength(4);
      act(() => result.current.toggleSection(2));

      // Act
      act(() => result.current.clearQuery());

      // Assert
      expect(result.current.query).toBe('');
      expect(keys(result.current.rows)).toEqual(['section-1', 'section-2', 'exercise-2']);
    });

    it('should keep a section collapsed by hand until the query changes', () => {
      // Arrange
      const { result, rerender } = renderList();

      act(() => result.current.changeQuery('ru'));
      act(() => result.current.toggleSection(1));
      expect(keys(result.current.rows)).toEqual(['section-1']);

      // Act & Assert
      rerender({ data: [...exercises, makeExercise(3, 'Trunk twist', 1, 'Cardio')] });
      expect(keys(result.current.rows)).toEqual(['section-1']);

      act(() => result.current.changeQuery('Ru '));
      expect(keys(result.current.rows)).toEqual(['section-1']);

      act(() => result.current.changeQuery('run'));
      expect(keys(result.current.rows)).toEqual(['section-1', 'exercise-1', 'exercise-3']);
    });

    it('should show a new exercise during a search only if it matches', () => {
      // Arrange
      const { result, rerender } = renderList();

      act(() => result.current.changeQuery('squat'));

      // Act
      rerender({
        data: [
          ...exercises,
          makeExercise(3, 'Bike', 1, 'Cardio'),
          makeExercise(4, 'Air squat', 3, 'CrossFit'),
        ],
      });

      // Assert
      expect(keys(result.current.rows)).toEqual([
        'section-3',
        'exercise-4',
        'section-2',
        'exercise-2',
      ]);
    });

    it('should return no rows when nothing matches', () => {
      // Arrange
      const { result } = renderList();

      // Act
      act(() => result.current.changeQuery('zzz'));

      // Assert
      expect(result.current.rows).toEqual([]);
    });

    it('should scroll to the top only when the matches can change', () => {
      // Arrange
      const { result } = renderList();
      const scrollToOffset = jest.fn();

      Object.assign(result.current.listRef, { current: { scrollToOffset } });

      // Act & Assert
      act(() => result.current.changeQuery(' '));
      expect(scrollToOffset).not.toHaveBeenCalled();

      act(() => result.current.changeQuery('r'));
      expect(scrollToOffset).toHaveBeenCalledTimes(1);
      expect(scrollToOffset).toHaveBeenCalledWith({ offset: 0, animated: false });
    });
  });
});
