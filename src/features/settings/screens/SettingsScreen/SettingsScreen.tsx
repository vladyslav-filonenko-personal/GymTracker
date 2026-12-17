import { Pressable, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from 'src/shared/components';

import { useThemeToggle } from './hooks';
import { useStyles } from './styles';

export const SettingsScreen = () => {
  const { t } = useTranslation();
  const { top: topInset } = useSafeAreaInsets();
  const { styles, isDark } = useStyles({ topInset });
  const { thumbAnimatedStyle, toggleTheme } = useThemeToggle(isDark);

  return (
    <View style={styles.container}>
      <Header title={t('settings.title')} />

      <View style={styles.content}>
        <Text style={styles.sectionHeader}>{t('settings.preferences')}</Text>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>{t('settings.darkMode')}</Text>

          <Pressable testID="theme-toggle" onPress={toggleTheme} style={styles.toggle}>
            <Animated.View style={[styles.toggleThumb, thumbAnimatedStyle]} />
          </Pressable>
        </View>
      </View>
    </View>
  );
};
