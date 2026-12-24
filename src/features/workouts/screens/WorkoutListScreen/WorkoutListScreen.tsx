import { ActivityIndicator, Text, View } from 'react-native';

import { FlashList } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from 'src/shared/components';
import { HEADER_HEIGHT, TAB_BAR_HEIGHT } from 'src/shared/constants';

import { WorkoutListItem } from './components';
import { useWorkoutListScreen } from './hooks';
import { useStyles } from './styles';

export const WorkoutListScreen = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const topInset = HEADER_HEIGHT + insets.top;
  const bottomInset = TAB_BAR_HEIGHT + insets.bottom;
  const { styles, colors } = useStyles({ topInset, bottomInset });
  const { workouts, isLoading, error, now, openCreate } = useWorkoutListScreen();

  const renderContent = () => {
    if (error !== null) {
      return (
        <View style={styles.messageContainer}>
          <Text style={styles.errorText}>{t('workout.listError')}</Text>
        </View>
      );
    }

    if (workouts.length > 0) {
      return (
        <FlashList
          automaticallyAdjustsScrollIndicatorInsets={false}
          scrollIndicatorInsets={{ top: topInset, bottom: bottomInset }}
          contentContainerStyle={styles.listContent}
          data={workouts}
          extraData={now}
          keyExtractor={workout => String(workout.id)}
          renderItem={({ item }) => <WorkoutListItem workout={item} now={now} />}
        />
      );
    }

    if (isLoading) {
      return <ActivityIndicator color={colors.accent.primary} style={styles.loader} />;
    }

    return (
      <View style={styles.messageContainer}>
        <Text style={styles.emptyText}>{t('workout.empty')}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title={t('workout.title')}
        onAddPress={openCreate}
        addAccessibilityLabel={t('workout.create')}
      />

      {renderContent()}
    </View>
  );
};
