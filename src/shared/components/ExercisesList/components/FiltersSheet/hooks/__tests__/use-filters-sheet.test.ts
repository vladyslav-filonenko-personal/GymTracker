import { act, renderHook } from '@testing-library/react-native';

import { SHEET_ANIMATION_MS } from 'src/shared/components/BottomSheet';
import { createEmptyFilters } from 'src/shared/components/ExercisesList/helpers';

import { useFiltersSheet } from '../use-filters-sheet';

jest.mock('src/db/repositories', () => ({
  disciplinesRepository: { findAll: () => Promise.resolve([]) },
  equipmentRepository: { findAll: () => Promise.resolve([]) },
  musclesRepository: { findAll: () => Promise.resolve([]) },
}));

const finishAnimation = () =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(SHEET_ANIMATION_MS * 2);
  });

const renderSheet = async () => {
  const appliedFilters = createEmptyFilters();
  const onApply = jest.fn();
  const onClose = jest.fn();
  const { result } = renderHook(() => useFiltersSheet({ appliedFilters, onApply, onClose }));

  // Lets the values load and the sheet slide in.
  await finishAnimation();
  expect(result.current.isLoading).toBe(false);

  return { result, onApply, onClose };
};

describe('useFiltersSheet', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should start on the first tab with all groups collapsed', async () => {
    // Arrange & Act
    const { result } = await renderSheet();

    // Assert
    expect(result.current.activeTab).toBe('discipline');
    expect(result.current.expandedGroupIds.size).toBe(0);
  });

  it('should keep the selection and the expanded groups when the tab changes', async () => {
    // Arrange
    const { result } = await renderSheet();

    act(() => result.current.toggleValue('muscle', 1));
    act(() => result.current.toggleGroupExpanded(1));

    // Act
    act(() => result.current.setActiveTab('equipment'));

    // Assert
    expect(result.current.activeTab).toBe('equipment');
    expect(result.current.draftCount).toBe(1);
    expect([...result.current.expandedGroupIds]).toEqual([1]);

    act(() => result.current.toggleGroupExpanded(1));
    expect(result.current.expandedGroupIds.size).toBe(0);
  });

  it('should apply only after the animation, with the selection of the tap', async () => {
    // Arrange
    const { result, onApply, onClose } = await renderSheet();

    act(() => result.current.toggleValue('muscle', 1));

    // Act
    act(() => result.current.apply());
    act(() => result.current.toggleValue('muscle', 2));
    act(() => result.current.apply());
    act(() => result.current.close());
    expect(onApply).not.toHaveBeenCalled();
    await finishAnimation();

    // Assert
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledWith({ ...createEmptyFilters(), muscle: new Set([1]) });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('should close once and not apply when "apply" is tapped during the animation', async () => {
    // Arrange
    const { result, onApply, onClose } = await renderSheet();

    // Act
    act(() => result.current.close());
    act(() => result.current.close());
    act(() => result.current.apply());
    expect(onClose).not.toHaveBeenCalled();
    await finishAnimation();

    // Assert
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onApply).not.toHaveBeenCalled();
  });
});
