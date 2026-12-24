import type { ReactNode } from 'react';

import { Modal, Pressable, Text, View } from 'react-native';

import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CheckIcon, CloseIcon } from 'src/shared/icons';

import type { UseSwipeToCloseResult } from './hooks';
import { useStyles } from './styles';

interface BottomSheetProps extends Omit<UseSwipeToCloseResult, 'slideOut'> {
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
  closeAccessibilityLabel: string;
  // The button at the bottom is shown only when it has a label.
  confirmLabel?: string;
  onConfirm?: () => void;
  onClose: () => void;
  children: ReactNode;
}

// Only the visual part. The consumer calls `useSwipeToClose`, so its own actions can slide the sheet out too.
export const BottomSheet = ({
  title,
  subtitle,
  headerAction,
  closeAccessibilityLabel,
  confirmLabel,
  onConfirm,
  onClose,
  sheetAnimatedStyle,
  swipeGesture,
  children,
}: BottomSheetProps) => {
  const { bottom: bottomInset } = useSafeAreaInsets();
  const { styles, colors } = useStyles({ bottomInset });

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
    >
      {/* A modal is a separate native root, so gestures need their own root view inside it. */}
      <GestureHandlerRootView style={styles.backdrop}>
        <Animated.View style={[styles.sheet, sheetAnimatedStyle]}>
          <GestureDetector gesture={swipeGesture}>
            <View collapsable={false} style={styles.header}>
              <View testID="sheet-drag-handle" style={styles.dragHandle} />

              <View style={styles.headerRow}>
                <View style={styles.headerInfo}>
                  <Text accessibilityRole="header" style={styles.title}>
                    {title}
                  </Text>

                  {subtitle !== undefined && <Text style={styles.subtitle}>{subtitle}</Text>}
                </View>

                {headerAction}

                <Pressable
                  accessibilityLabel={closeAccessibilityLabel}
                  accessibilityRole="button"
                  onPress={onClose}
                  style={styles.closeButton}
                >
                  <CloseIcon width={20} height={20} color={colors.text.primary} />
                </Pressable>
              </View>
            </View>
          </GestureDetector>

          {children}

          {confirmLabel !== undefined && (
            <View style={styles.footer}>
              <Pressable
                accessibilityRole="button"
                onPress={onConfirm}
                style={styles.confirmButton}
              >
                <CheckIcon width={20} height={20} color={colors.static.black} />

                <Text style={styles.confirmText}>{confirmLabel}</Text>
              </Pressable>
            </View>
          )}
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
};
