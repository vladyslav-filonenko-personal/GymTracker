import { useCallback, useEffect, useRef, useState } from 'react';

import { useNavigation } from '@react-navigation/native';
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

import type { Colors } from 'src/shared/theme';

import { useAuthStore } from '../../store';
import {
  DOT_CLEAR_DURATION_MS,
  DOT_FILL_DURATION_MS,
  MISMATCH_RESET_DELAY_MS,
  PIN_LENGTH,
  SHAKE_OFFSETS,
  SHAKE_RESET_DELAY_MS,
  SHAKE_STEP_DURATION_MS,
} from './constants';

const useDotStyle = (pinLength: SharedValue<number>, index: number, colors: Colors) =>
  useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      pinLength.value,
      [index, index + 1],
      ['transparent', colors.accent.primary],
    ),
    borderColor: interpolateColor(
      pinLength.value,
      [index, index + 1],
      [colors.overlay.border, colors.accent.primary],
    ),
  }));

export const usePincodeScreen = (colors: Colors) => {
  const navigation = useNavigation();
  const authStep = useAuthStore(state => state.authStep);
  const setAuthStep = useAuthStore(state => state.setAuthStep);
  const setupPin = useAuthStore(state => state.setupPin);
  const verifyPin = useAuthStore(state => state.verifyPin);
  const initAuth = useAuthStore(state => state.initAuth);

  const [pin, setPin] = useState('');
  const [firstPin, setFirstPin] = useState('');

  const shakeOffset = useSharedValue(0);
  const pinLength = useSharedValue(0);

  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void initAuth();

    return () => {
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);

      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);

      if (completeTimerRef.current) clearTimeout(completeTimerRef.current);
    };
  }, [initAuth]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeOffset.value }],
  }));

  const dot0Style = useDotStyle(pinLength, 0, colors);
  const dot1Style = useDotStyle(pinLength, 1, colors);
  const dot2Style = useDotStyle(pinLength, 2, colors);
  const dot3Style = useDotStyle(pinLength, 3, colors);
  const dotAnimatedStyles = [dot0Style, dot1Style, dot2Style, dot3Style];

  const resetPin = useCallback(() => {
    setPin('');
    pinLength.value = withTiming(0, { duration: DOT_CLEAR_DURATION_MS });
  }, [pinLength]);

  const triggerShake = useCallback(() => {
    shakeOffset.value = withSequence(
      ...SHAKE_OFFSETS.map(offset => withTiming(offset, { duration: SHAKE_STEP_DURATION_MS })),
    );
    shakeTimerRef.current = setTimeout(resetPin, SHAKE_RESET_DELAY_MS);
  }, [shakeOffset, resetPin]);

  const handlePinComplete = useCallback(
    async (completedPin: string) => {
      if (authStep === 'create') {
        setFirstPin(completedPin);
        setAuthStep('confirm');
        resetPin();
        return;
      }

      if (authStep === 'confirm') {
        if (completedPin === firstPin) {
          if (await setupPin(completedPin)) {
            navigation.navigate('App');
          } else {
            triggerShake();
          }

          return;
        }

        triggerShake();
        setFirstPin('');
        resetTimerRef.current = setTimeout(() => {
          setAuthStep('create');
          resetPin();
        }, MISMATCH_RESET_DELAY_MS);
        return;
      }

      if (await verifyPin(completedPin)) {
        navigation.navigate('App');
      } else {
        triggerShake();
      }
    },
    [authStep, firstPin, setupPin, verifyPin, navigation, triggerShake, resetPin, setAuthStep],
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (pin.length >= PIN_LENGTH) return;

      const newPin = pin + digit;

      setPin(newPin);
      pinLength.value = withTiming(newPin.length, { duration: DOT_FILL_DURATION_MS });

      if (newPin.length === PIN_LENGTH) {
        // Let the last dot finish filling before acting on the completed pin.
        completeTimerRef.current = setTimeout(() => {
          void handlePinComplete(newPin);
        }, DOT_FILL_DURATION_MS);
      }
    },
    [pin, pinLength, handlePinComplete],
  );

  const handleDelete = useCallback(() => {
    if (pin.length === 0) return;

    setPin(prev => prev.slice(0, -1));
    pinLength.value = withTiming(pin.length - 1, { duration: DOT_CLEAR_DURATION_MS });
  }, [pin, pinLength]);

  return {
    authStep,
    containerAnimatedStyle,
    dotAnimatedStyles,
    handleDigit,
    handleDelete,
  };
};
