import { useEffect, useRef } from 'react';

import { useWindowDimensions } from 'react-native';
import type { ViewStyle } from 'react-native';

import { Gesture } from 'react-native-gesture-handler';
import type { PanGesture } from 'react-native-gesture-handler';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import type { AnimatedStyle } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import {
  SHEET_ANIMATION_MS,
  SWIPE_ACTIVATION_OFFSET,
  SWIPE_CLOSE_DISTANCE,
  SWIPE_CLOSE_VELOCITY,
  SWIPE_GESTURE_TEST_ID,
} from '../constants';

export interface UseSwipeToCloseResult {
  sheetAnimatedStyle: AnimatedStyle<ViewStyle>;
  swipeGesture: PanGesture;
  slideOut: (onFinish: () => void) => void;
}

// Slides the sheet in from the bottom, moves it with the finger and slides it out when it closes.
export const useSwipeToClose = (onClose: () => void): UseSwipeToCloseResult => {
  const { height } = useWindowDimensions();
  const translateY = useSharedValue(height);
  // The ref decides which tap or swipe closes the sheet: it changes at once, while a shared value
  // set here reaches the UI thread later. The shared value makes the gesture leave the sheet alone.
  const isClosingRef = useRef(false);
  const isClosing = useSharedValue(false);

  useEffect(() => {
    translateY.value = withTiming(0, { duration: SHEET_ANIMATION_MS });
  }, [translateY]);

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Only the first call counts; `onFinish` runs after the animation.
  const slideOut = (onFinish: () => void): void => {
    if (isClosingRef.current) return;

    isClosingRef.current = true;
    isClosing.value = true;
    translateY.value = withTiming(height, { duration: SHEET_ANIMATION_MS }, () => {
      scheduleOnRN(onFinish);
    });
  };

  const closeBySwipe = (): void => slideOut(onClose);

  const swipeGesture = Gesture.Pan()
    .activeOffsetY(SWIPE_ACTIVATION_OFFSET)
    .onUpdate(({ translationY }) => {
      if (isClosing.value) return;

      translateY.value = Math.max(translationY, 0);
    })
    // eslint-disable-next-line react-hooks/refs -- the ref is read when a swipe ends, not in render
    .onEnd(({ translationY, velocityY }, isSuccess) => {
      if (isClosing.value) return;

      if (isSuccess && (translationY > SWIPE_CLOSE_DISTANCE || velocityY > SWIPE_CLOSE_VELOCITY)) {
        scheduleOnRN(closeBySwipe);
        return;
      }

      translateY.value = withTiming(0, { duration: SHEET_ANIMATION_MS });
    })
    .withTestId(SWIPE_GESTURE_TEST_ID);

  return { sheetAnimatedStyle, swipeGesture, slideOut };
};
