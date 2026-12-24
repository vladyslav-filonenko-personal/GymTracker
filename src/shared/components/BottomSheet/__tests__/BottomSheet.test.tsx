import { Modal, Text } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { BottomSheet } from '../BottomSheet';
import { useSwipeToClose } from '../hooks';

interface SheetProps {
  subtitle?: string;
  confirmLabel?: string;
  onConfirm?: () => void;
  onClose?: () => void;
}

const Sheet = ({ onClose = jest.fn(), ...props }: SheetProps) => {
  const { sheetAnimatedStyle, swipeGesture } = useSwipeToClose(onClose);

  return (
    <BottomSheet
      title="Muscles"
      closeAccessibilityLabel="Close"
      onClose={onClose}
      sheetAnimatedStyle={sheetAnimatedStyle}
      swipeGesture={swipeGesture}
      {...props}
    >
      <Text>Content</Text>
    </BottomSheet>
  );
};

describe('BottomSheet', () => {
  it('should show only the title, X and the content by default', () => {
    // Arrange & Act
    render(<Sheet />);

    // Assert
    expect(screen.getByRole('header', { name: 'Muscles' })).toBeTruthy();
    expect(screen.getByText('Content')).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('should show the subtitle and confirm with the button', () => {
    // Arrange
    const onConfirm = jest.fn();

    render(<Sheet subtitle="2 active" confirmLabel="Apply" onConfirm={onConfirm} />);

    // Act
    fireEvent.press(screen.getByRole('button', { name: 'Apply' }));

    // Assert
    expect(screen.getByText('2 active')).toBeTruthy();
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('should call onClose with X and with system back', () => {
    // Arrange
    const onClose = jest.fn();

    render(<Sheet onClose={onClose} />);

    // Act
    fireEvent.press(screen.getByLabelText('Close'));
    fireEvent(screen.UNSAFE_getByType(Modal), 'requestClose');

    // Assert
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
