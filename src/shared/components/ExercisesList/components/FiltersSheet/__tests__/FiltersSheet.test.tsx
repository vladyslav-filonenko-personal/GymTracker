import { Modal } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { disciplinesRepository, equipmentRepository, musclesRepository } from 'src/db/repositories';
import { SHEET_ANIMATION_MS } from 'src/shared/components/BottomSheet';
import { createEmptyFilters } from 'src/shared/components/ExercisesList/helpers';
import type { ExerciseFilters } from 'src/shared/components/ExercisesList/types';
import 'src/shared/localization';

import { FiltersSheet } from '../FiltersSheet';

jest.mock('src/db/repositories', () => ({
  disciplinesRepository: { findAll: jest.fn() },
  equipmentRepository: { findAll: jest.fn() },
  musclesRepository: { findAll: jest.fn() },
}));

const finishAnimation = () =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(SHEET_ANIMATION_MS * 2);
  });

const renderSheet = async (appliedFilters: ExerciseFilters = createEmptyFilters()) => {
  const onApply = jest.fn();
  const onClose = jest.fn();
  const view = render(
    <FiltersSheet appliedFilters={appliedFilters} onApply={onApply} onClose={onClose} />,
  );

  // Lets the filter values load and the sheet slide in.
  await finishAnimation();

  return { ...view, onApply, onClose };
};

const openTab = (name: string) => fireEvent.press(screen.getByRole('tab', { name }));

const tapValue = (name: string) => fireEvent.press(screen.getByRole('checkbox', { name }));

describe('FiltersSheet', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.mocked(disciplinesRepository.findAll).mockResolvedValue([{ id: 1, name: 'Cardio' }]);
    jest.mocked(equipmentRepository.findAll).mockResolvedValue([
      { id: 1, name: 'Barbell' },
      { id: 2, name: 'Dumbbell' },
    ]);
    jest.mocked(musclesRepository.findAll).mockResolvedValue([
      { id: 1, name: 'Arms', parentId: null },
      { id: 2, name: 'Biceps', parentId: 1 },
      { id: 3, name: 'Full Body', parentId: null },
    ]);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should show the handle, the title, the count and the actions', async () => {
    // Arrange & Act
    await renderSheet({ ...createEmptyFilters(), equipment: new Set([1, 2]) });

    // Assert
    expect(screen.getByTestId('sheet-drag-handle')).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Filters' })).toBeTruthy();
    expect(screen.getByText('2 active')).toBeTruthy();
    expect(screen.getByText('Clear all')).toBeTruthy();
    expect(screen.getByLabelText('Close filters')).toBeTruthy();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByText('Apply filters (2)')).toBeTruthy();
  });

  it('should apply the values selected in all tabs', async () => {
    // Arrange
    const { onApply } = await renderSheet();

    tapValue('Cardio');
    openTab('Muscles');
    fireEvent.press(screen.getByLabelText('Show specific muscles: Arms'));
    tapValue('Arms');
    tapValue('Biceps');
    openTab('Equipment');
    tapValue('Barbell');
    tapValue('Dumbbell');
    tapValue('Barbell');

    // Act
    fireEvent.press(screen.getByText('Apply filters (4)'));
    expect(onApply).not.toHaveBeenCalled();
    await finishAnimation();

    // Assert
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledWith({
      discipline: new Set([1]),
      muscle: new Set([1, 2]),
      equipment: new Set([2]),
    });
  });

  it('should unselect everything with "Clear all" without applying it', async () => {
    // Arrange
    const { onApply } = await renderSheet({
      discipline: new Set([1]),
      muscle: new Set([2]),
      equipment: new Set([1]),
    });

    // Act
    fireEvent.press(screen.getByText('Clear all'));

    // Assert
    expect(screen.getByText('0 active')).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Cardio', checked: false })).toBeTruthy();
    expect(onApply).not.toHaveBeenCalled();
  });

  it.each([
    ['X', () => fireEvent.press(screen.getByLabelText('Close filters'))],
    ['system back', () => fireEvent(screen.UNSAFE_getByType(Modal), 'requestClose')],
  ])('should slide out and then close without applying with %s', async (_, close) => {
    // Arrange
    const { onApply, onClose } = await renderSheet();

    tapValue('Cardio');

    // Act
    close();
    expect(onClose).not.toHaveBeenCalled();
    await finishAnimation();

    // Assert
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onApply).not.toHaveBeenCalled();
  });

  it('should show an error with a retry, and still allow applying', async () => {
    // Arrange
    jest.mocked(musclesRepository.findAll).mockRejectedValueOnce(new Error('DB error'));
    await renderSheet();
    expect(screen.getByText('Could not load exercise options.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Apply filters (0)' })).toBeEnabled();

    // Act
    await act(async () => {
      fireEvent.press(screen.getByText('Try again'));
    });

    // Assert
    expect(screen.queryByText('Could not load exercise options.')).toBeNull();
    expect(screen.getByRole('checkbox', { name: 'Cardio' })).toBeTruthy();
  });

  it('should match the snapshot', async () => {
    // Arrange & Act
    const { toJSON } = await renderSheet({ ...createEmptyFilters(), discipline: new Set([1]) });

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
