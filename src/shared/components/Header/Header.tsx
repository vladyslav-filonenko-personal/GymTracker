import { Pressable, Text, View } from 'react-native';

import { LiquidGlassView } from '@callstack/liquid-glass';
import { ProgressiveBlurView } from '@sbaiahmed1/react-native-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronLeftIcon, PlusIcon } from 'src/shared/icons';

import { useStyles } from './styles';

interface HeaderProps {
  title: string;
  onBackPress?: () => void;
  onAddPress?: () => void;
  backAccessibilityLabel?: string;
  addAccessibilityLabel?: string;
}

export const Header = ({
  title,
  onBackPress,
  onAddPress,
  backAccessibilityLabel,
  addAccessibilityLabel,
}: HeaderProps) => {
  const { top: topInset } = useSafeAreaInsets();
  const { styles, colors } = useStyles({ topInset });

  return (
    <ProgressiveBlurView
      blurType="dark"
      blurAmount={30}
      direction="blurredTopClearBottom"
      startOffset={0}
      style={styles.header}
    >
      <View style={styles.headerContent}>
        {onBackPress && (
          <Pressable
            accessibilityLabel={backAccessibilityLabel}
            onPress={onBackPress}
            style={styles.backButton}
          >
            <LiquidGlassView style={styles.buttonGlass} effect="regular" interactive>
              <ChevronLeftIcon width={24} height={24} color={colors.static.white} />
            </LiquidGlassView>
          </Pressable>
        )}

        <LiquidGlassView style={styles.headerTitle} effect="regular">
          <Text style={styles.headerTitleText}>{title}</Text>
        </LiquidGlassView>

        {onAddPress && (
          <Pressable
            accessibilityLabel={addAccessibilityLabel}
            onPress={onAddPress}
            style={styles.addButton}
          >
            <LiquidGlassView style={styles.buttonGlass} effect="regular" interactive>
              <PlusIcon width={24} height={24} color={colors.static.white} />
            </LiquidGlassView>
          </Pressable>
        )}
      </View>
    </ProgressiveBlurView>
  );
};
