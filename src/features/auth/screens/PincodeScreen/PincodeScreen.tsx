import { Pressable, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import Animated from 'react-native-reanimated';

import { DumbbellIcon } from 'src/shared/icons';

import type { AuthStep } from '../../types';
import { NUMPAD_DELETE_KEY, NUMPAD_EMPTY_KEY, NUMPAD_ROWS, PIN_LENGTH } from './constants';
import { usePincodeScreen } from './hooks';
import { useStyles } from './styles';

export const PincodeScreen = () => {
  const { t } = useTranslation();
  const { styles, colors } = useStyles();
  const { authStep, containerAnimatedStyle, dotAnimatedStyles, handleDigit, handleDelete } =
    usePincodeScreen(colors);

  const subtitles: Record<AuthStep, string> = {
    verify: t('auth.enterPin'),
    confirm: t('auth.confirmPin'),
    create: t('auth.createPin'),
  };

  const renderKey = (key: string, colIndex: number) => {
    if (key === NUMPAD_EMPTY_KEY) {
      return <View key={`empty-${colIndex}`} style={styles.numpadKeyEmpty} />;
    }

    if (key === NUMPAD_DELETE_KEY) {
      return (
        <Pressable key={key} style={styles.numpadKey} onPress={handleDelete}>
          <Text style={styles.numpadDeleteText}>⌫</Text>
        </Pressable>
      );
    }

    return (
      <Pressable key={key} style={styles.numpadKey} onPress={() => handleDigit(key)}>
        <Text style={styles.numpadKeyText}>{key}</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoArea}>
        <View style={styles.logoRow}>
          <DumbbellIcon width={24} height={24} color={colors.accent.primary} />

          <Text style={styles.logoText}>{t('auth.appName')}</Text>
        </View>

        <Text style={styles.subtitle}>{subtitles[authStep]}</Text>
      </View>

      <Animated.View style={[styles.dotsContainer, containerAnimatedStyle]}>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <Animated.View key={i} style={[styles.dot, dotAnimatedStyles[i]]} />
        ))}
      </Animated.View>

      <View style={styles.numpad}>
        {NUMPAD_ROWS.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.numpadRow}>
            {row.map((key, colIndex) => renderKey(key, colIndex))}
          </View>
        ))}
      </View>
    </View>
  );
};
