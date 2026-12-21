import { Text, View } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureDetector, GestureHandlerRootView, State } from 'react-native-gesture-handler';
import type { PanGesture } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { SHEET_ANIMATION_MS, SWIPE_CLOSE_DISTANCE, SWIPE_GESTURE_TEST_ID } from '../../constants';
import { useSwipeToClose } from '../use-swipe-to-close';

interface SheetProps {
  onClose: () => void;
  onFinish: () => void;
}

const Sheet = ({ onClose, onFinish }: SheetProps) => {
  const { swipeGesture, slideOut } = useSwipeToClose(onClose);

  return (
    <GestureHandlerRootView>
      <GestureDetector gesture={swipeGesture}>
        <View />
      </GestureDetector>

      <Text onPress={() => slideOut(onFinish)}>Slide out</Text>
    </GestureHandlerRootView>
  );
};

const advance = (ms: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });

const renderSheet = async () => {
  const onClose = jest.fn();
  const onFinish = jest.fn();

  render(<Sheet onClose={onClose} onFinish={onFinish} />);
  // Lets the sheet slide in.
  await advance(SHEET_ANIMATION_MS * 2);

  return { onClose, onFinish };
};

const swipe = (translationY: number, velocityY: number, endState: State = State.END) =>
  act(() => {
    fireGestureHandler<PanGesture>(getByGestureTestId(SWIPE_GESTURE_TEST_ID), [
      { state: State.BEGAN, translationY: 0, velocityY: 0 },
      { state: State.ACTIVE, translationY: 10, velocityY },
      { state: State.ACTIVE, translationY, velocityY },
      { state: endState, translationY, velocityY },
    ]);
  });

const tapSlideOut = () => fireEvent.press(screen.getByText('Slide out'));

describe('useSwipeToClose', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it.each([
    ['close on a long swipe', SWIPE_CLOSE_DISTANCE + 1, 0, State.END, 1],
    ['close on a short fast swipe', 30, 2000, State.END, 1],
    ['stay open on a short slow swipe', 30, 0, State.END, 0],
    ['stay open when the swipe is cancelled', 300, 2000, State.CANCELLED, 0],
  ])('should %s', async (_, translationY, velocityY, endState, closeCount) => {
    // Arrange
    const { onClose } = await renderSheet();

    // Act
    swipe(translationY, velocityY, endState);
    await advance(SHEET_ANIMATION_MS * 2);

    // Assert
    expect(onClose).toHaveBeenCalledTimes(closeCount);
  });

  it('should finish once, after the animation, when slideOut is called twice', async () => {
    // Arrange
    const { onFinish } = await renderSheet();

    // Act
    tapSlideOut();
    await advance(SHEET_ANIMATION_MS / 2);
    tapSlideOut();
    expect(onFinish).not.toHaveBeenCalled();
    await advance(SHEET_ANIMATION_MS * 2);

    // Assert
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['long', SWIPE_CLOSE_DISTANCE + 1],
    ['short', 30],
  ])(
    'should not be stopped or repeated by a %s swipe during the animation',
    async (_, distance) => {
      // Arrange
      const { onClose, onFinish } = await renderSheet();

      // Act
      tapSlideOut();
      await advance(SHEET_ANIMATION_MS / 2);
      swipe(distance, 0);
      await advance(SHEET_ANIMATION_MS * 2);

      // Assert
      expect(onFinish).toHaveBeenCalledTimes(1);
      expect(onClose).not.toHaveBeenCalled();
    },
  );

  it('should ignore slideOut after a swipe has started to close the sheet', async () => {
    // Arrange
    const { onClose, onFinish } = await renderSheet();

    // Act
    swipe(SWIPE_CLOSE_DISTANCE + 1, 0);
    await advance(SHEET_ANIMATION_MS / 2);
    tapSlideOut();
    await advance(SHEET_ANIMATION_MS * 2);

    // Assert
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onFinish).not.toHaveBeenCalled();
  });
});
