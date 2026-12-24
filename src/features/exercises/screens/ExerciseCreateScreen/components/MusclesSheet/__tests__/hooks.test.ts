import { act, renderHook } from '@testing-library/react-native';

import { SHEET_ANIMATION_MS } from 'src/shared/components';

import { useMusclesSheet } from '../hooks';

const finishAnimation = () =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(SHEET_ANIMATION_MS * 2);
  });

const muscleGroups = [
  { id: 1, name: 'Arms', muscles: [{ id: 2, name: 'Biceps', parentId: 1 }] },
  { id: 3, name: 'Neck', muscles: [] },
];

const renderSheet = async (selectedIds: ReadonlySet<number> = new Set([1])) => {
  const onConfirm = jest.fn();
  const onClose = jest.fn();
  const { result } = renderHook(() =>
    useMusclesSheet({ muscleGroups, selectedIds, onConfirm, onClose }),
  );

  await finishAnimation();

  return { result, selectedIds, onConfirm, onClose };
};

describe('useMusclesSheet', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should start from the selection of the form and never change it', async () => {
    // Arrange
    const { result, selectedIds } = await renderSheet();

    expect([...result.current.draftIds]).toEqual([1]);

    // Act
    act(() => result.current.toggleMuscle(2));
    act(() => result.current.toggleMuscle(1));

    // Assert
    expect([...result.current.draftIds]).toEqual([2]);
    expect([...selectedIds]).toEqual([1]);
  });

  it('should start with a group expanded only when its specific muscle is selected', async () => {
    // Arrange & Act
    const { result: withMuscle } = await renderSheet(new Set([2, 3]));
    const { result: withGroupOnly } = await renderSheet(new Set([1]));

    // Assert
    expect([...withMuscle.current.expandedGroupIds]).toEqual([1]);
    expect(withGroupOnly.current.expandedGroupIds.size).toBe(0);
  });

  it('should not expand or collapse groups when muscles are toggled', async () => {
    // Arrange
    const { result } = await renderSheet(new Set([2]));

    // Act
    act(() => result.current.toggleMuscle(2));

    // Assert
    expect([...result.current.expandedGroupIds]).toEqual([1]);
  });

  it('should expand and collapse a group', async () => {
    // Arrange
    const { result } = await renderSheet();

    // Act & Assert
    act(() => result.current.toggleGroupExpanded(1));
    expect([...result.current.expandedGroupIds]).toEqual([1]);
    act(() => result.current.toggleGroupExpanded(1));
    expect(result.current.expandedGroupIds.size).toBe(0);
  });

  it('should confirm the selection of the tap, after the animation', async () => {
    // Arrange
    const { result, onConfirm, onClose } = await renderSheet();

    act(() => result.current.toggleMuscle(2));

    // Act
    act(() => result.current.confirm());
    act(() => result.current.toggleMuscle(3));
    act(() => result.current.close());
    expect(onConfirm).not.toHaveBeenCalled();
    await finishAnimation();

    // Assert
    expect(onConfirm.mock.calls).toEqual([[new Set([1, 2])]]);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('should close without confirming', async () => {
    // Arrange
    const { result, onConfirm, onClose } = await renderSheet();

    act(() => result.current.toggleMuscle(2));

    // Act
    act(() => result.current.close());
    await finishAnimation();

    // Assert
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
