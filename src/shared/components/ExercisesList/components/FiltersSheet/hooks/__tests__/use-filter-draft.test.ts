import { act, renderHook } from '@testing-library/react-native';

import { createEmptyFilters } from 'src/shared/components/ExercisesList/helpers';

import { useFilterDraft } from '../use-filter-draft';

describe('useFilterDraft', () => {
  it('should start from the applied filters and never change them', () => {
    // Arrange
    const applied = { ...createEmptyFilters(), muscle: new Set([1]) };
    const { result } = renderHook(() => useFilterDraft(applied));

    // Act & Assert
    expect(result.current.draftCount).toBe(1);

    act(() => result.current.toggleValue('muscle', 1));
    act(() => result.current.toggleValue('equipment', 1));
    act(() => result.current.toggleValue('equipment', 2));
    expect(result.current.draft).toEqual({
      ...createEmptyFilters(),
      equipment: new Set([1, 2]),
    });
    expect(result.current.draftCount).toBe(2);
    expect(applied.muscle).toEqual(new Set([1]));
  });

  it('should clear the values of every type', () => {
    // Arrange
    const applied = {
      discipline: new Set([1]),
      muscle: new Set([1]),
      equipment: new Set([1]),
    };
    const { result } = renderHook(() => useFilterDraft(applied));

    // Act
    act(() => result.current.clearDraft());

    // Assert
    expect(result.current.draft).toEqual(createEmptyFilters());
    expect(result.current.draftCount).toBe(0);
  });
});
