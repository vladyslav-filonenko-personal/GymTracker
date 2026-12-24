import { Modal } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { SHEET_ANIMATION_MS } from 'src/shared/components';
import 'src/shared/localization';

import { MusclesSheet } from '../MusclesSheet';

const finishAnimation = () =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(SHEET_ANIMATION_MS * 2);
  });

const renderSheet = async (selectedIds: ReadonlySet<number> = new Set([1])) => {
  const onConfirm = jest.fn();
  const onClose = jest.fn();
  const view = render(
    <MusclesSheet
      muscleGroups={[{ id: 1, name: 'Arms', muscles: [{ id: 2, name: 'Biceps', parentId: 1 }] }]}
      selectedIds={selectedIds}
      onConfirm={onConfirm}
      onClose={onClose}
    />,
  );

  await finishAnimation();

  return { ...view, onConfirm, onClose };
};

describe('MusclesSheet', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should show the current selection', async () => {
    // Arrange & Act
    const { toJSON } = await renderSheet();

    // Assert
    expect(screen.getByRole('checkbox', { name: 'Arms', checked: true })).toBeTruthy();
    expect(toJSON()).toMatchSnapshot();
  });

  it('should show a selected specific muscle without expanding its group by hand', async () => {
    // Arrange & Act
    await renderSheet(new Set([2]));

    // Assert
    expect(screen.getByRole('checkbox', { name: 'Biceps', checked: true })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Arms', checked: false })).toBeTruthy();
  });

  it('should confirm the values selected in an expanded group', async () => {
    // Arrange
    const { onConfirm } = await renderSheet();

    fireEvent.press(screen.getByLabelText('Show specific muscles: Arms'));
    fireEvent.press(screen.getByRole('checkbox', { name: 'Biceps', checked: false }));

    // Act
    fireEvent.press(screen.getByText('Confirm (2)'));
    await finishAnimation();

    // Assert
    expect(onConfirm).toHaveBeenCalledWith(new Set([1, 2]));
  });

  it.each([
    ['X', () => fireEvent.press(screen.getByLabelText('Close'))],
    ['system back', () => fireEvent(screen.UNSAFE_getByType(Modal), 'requestClose')],
  ])('should discard the changes with %s', async (_, close) => {
    // Arrange
    const { onConfirm, onClose } = await renderSheet();

    fireEvent.press(screen.getByRole('checkbox', { name: 'Arms' }));

    // Act
    close();
    await finishAnimation();

    // Assert
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
