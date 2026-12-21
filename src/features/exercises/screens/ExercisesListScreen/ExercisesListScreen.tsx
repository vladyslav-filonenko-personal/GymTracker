import { View } from 'react-native';

import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExercisesList, Header } from 'src/shared/components';
import { HEADER_HEIGHT, TAB_BAR_HEIGHT } from 'src/shared/constants';

import { useExercisesListScreen } from './hooks';
import { useStyles } from './styles';

export const ExercisesListScreen = () => {
  const { t } = useTranslation();
  const { top: topInset, bottom: bottomInset } = useSafeAreaInsets();
  const { styles } = useStyles({ topInset });
  const { exercises, isLoading, error, openCreate } = useExercisesListScreen();

  return (
    <View style={styles.container}>
      <Header
        title={t('exercises.title')}
        onAddPress={openCreate}
        addAccessibilityLabel={t('exercises.create')}
      />

      <ExercisesList
        exercises={exercises}
        isLoading={isLoading}
        hasError={error !== null}
        topInset={HEADER_HEIGHT + topInset}
        bottomInset={TAB_BAR_HEIGHT + bottomInset}
      />
    </View>
  );
};
