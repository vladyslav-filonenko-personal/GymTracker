import { Keyboard } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { createEmptyFilters } from 'src/shared/components/ExercisesList/helpers';

import { useExerciseFilters } from '../use-exercise-filters';

const barbellFilter = { ...createEmptyFilters(), equipment: new Set([1]) };

const renderFilters = () => {
  const onMatchesChange = jest.fn();
  const { result } = renderHook(() => useExerciseFilters(onMatchesChange));

  return { result, onMatchesChange };
};

describe('useExerciseFilters', () => {
  it('should start with no filters and a closed sheet', () => {
    // Arrange & Act
    const { result } = renderFilters();

    // Assert
    expect(result.current).toMatchObject({ filtersCount: 0, isFiltersSheetOpen: false });
  });

  it('should hide the keyboard when the sheet opens', () => {
    // Arrange
    const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => undefined);
    const { result } = renderFilters();

    // Act
    act(() => result.current.openFiltersSheet());

    // Assert
    expect(result.current.isFiltersSheetOpen).toBe(true);
    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it('should close the sheet without changing the filters', () => {
    // Arrange
    const { result, onMatchesChange } = renderFilters();

    act(() => result.current.openFiltersSheet());

    // Act
    act(() => result.current.closeFiltersSheet());

    // Assert
    expect(result.current).toMatchObject({ filtersCount: 0, isFiltersSheetOpen: false });
    expect(onMatchesChange).not.toHaveBeenCalled();
  });

  it('should apply the filters, close the sheet and report the change', () => {
    // Arrange
    const { result, onMatchesChange } = renderFilters();

    act(() => result.current.openFiltersSheet());

    // Act
    act(() => result.current.applyFilters(barbellFilter));

    // Assert
    expect(result.current).toMatchObject({
      filters: barbellFilter,
      filtersCount: 1,
      isFiltersSheetOpen: false,
    });
    expect(onMatchesChange).toHaveBeenCalledTimes(1);
  });

  it('should close the sheet without reporting when the same filters are applied', () => {
    // Arrange
    const { result, onMatchesChange } = renderFilters();

    act(() => result.current.applyFilters(barbellFilter));
    act(() => result.current.openFiltersSheet());
    onMatchesChange.mockClear();

    // Act
    act(() => result.current.applyFilters({ ...barbellFilter, equipment: new Set([1]) }));

    // Assert
    expect(result.current.isFiltersSheetOpen).toBe(false);
    expect(onMatchesChange).not.toHaveBeenCalled();
  });

  it('should clear the filters and report it only when there were any', () => {
    // Arrange
    const { result, onMatchesChange } = renderFilters();

    // Act & Assert
    act(() => result.current.clearFilters());
    expect(onMatchesChange).not.toHaveBeenCalled();

    act(() => result.current.applyFilters(barbellFilter));
    act(() => result.current.clearFilters());
    expect(result.current.filtersCount).toBe(0);
    expect(onMatchesChange).toHaveBeenCalledTimes(2);
  });
});
