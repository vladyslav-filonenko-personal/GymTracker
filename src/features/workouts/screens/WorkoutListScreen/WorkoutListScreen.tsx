import { Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from 'src/shared/components';

import { useStyles } from './styles';

export const WorkoutListScreen = () => {
  const { t } = useTranslation();
  const { top: topInset } = useSafeAreaInsets();

  const { styles } = useStyles({ topInset });

  return (
    <View style={styles.container}>
      <Header title={t('workout.title')} />

      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{t('workout.empty')}</Text>
      </View>
    </View>
  );
};
