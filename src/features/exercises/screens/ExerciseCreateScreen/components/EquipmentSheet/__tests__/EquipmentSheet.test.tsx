import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { SHEET_ANIMATION_MS } from 'src/shared/components';
import 'src/shared/localization';

import { EquipmentSheet } from '../EquipmentSheet';

const finishAnimation = () =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(SHEET_ANIMATION_MS * 2);
  });

const renderSheet = async () => {
  const onSelect = jest.fn();
  const onClose = jest.fn();
  const view = render(
    <EquipmentSheet
      equipment={[
        { id: 1, name: 'Barbell' },
        { id: 2, name: 'Dumbbell' },
      ]}
      selectedId={1}
      onSelect={onSelect}
      onClose={onClose}
    />,
  );

  await finishAnimation();

  return { ...view, onSelect, onClose };
};

describe('EquipmentSheet', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should mark the current item and have no confirm button', async () => {
    // Arrange & Act
    const { toJSON } = await renderSheet();

    // Assert
    expect(screen.getByRole('radio', { name: 'Barbell', checked: true })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Dumbbell', checked: false })).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(toJSON()).toMatchSnapshot();
  });

  it('should select only the first tapped item, after the animation', async () => {
    // Arrange
    const { onSelect, onClose } = await renderSheet();

    // Act
    fireEvent.press(screen.getByText('Dumbbell'));
    fireEvent.press(screen.getByText('Barbell'));
    expect(onSelect).not.toHaveBeenCalled();
    await finishAnimation();

    // Assert
    expect(onSelect.mock.calls).toEqual([[2]]);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('should close without selecting with X', async () => {
    // Arrange
    const { onSelect, onClose } = await renderSheet();

    // Act
    fireEvent.press(screen.getByLabelText('Close'));
    await finishAnimation();

    // Assert
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
