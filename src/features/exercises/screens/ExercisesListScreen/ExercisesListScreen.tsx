import { ActivityIndicator, Text, View } from 'react-native';

import { FlashList } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ExerciseWithDetails } from 'src/db/schema';
import { ExerciseCard } from 'src/features/exercises/components';
import { Header } from 'src/shared/components';
import { HEADER_HEIGHT, TAB_BAR_HEIGHT } from 'src/shared/constants';

import { useExercisesListScreen } from './hooks';
import { useStyles } from './styles';

export const ExercisesListScreen = () => {
  const { t } = useTranslation();
  const { top: topInset, bottom: bottomInset } = useSafeAreaInsets();
  const { styles, colors } = useStyles({ topInset, bottomInset });
  const { exercises, isLoading, openCreate } = useExercisesListScreen();

  const renderItem = ({ item }: { item: ExerciseWithDetails }) => (
    <ExerciseCard name={item.name} muscles={item.muscleNames} equipment={item.equipmentName} />
  );

  const renderContent = () => {
    if (isLoading) {
      return <ActivityIndicator color={colors.accent.primary} style={styles.loader} />;
    }

    if (exercises.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('exercises.empty')}</Text>
        </View>
      );
    }

    return (
      <FlashList
        automaticallyAdjustsScrollIndicatorInsets={false}
        scrollIndicatorInsets={{
          top: HEADER_HEIGHT + topInset,
          bottom: TAB_BAR_HEIGHT + bottomInset,
        }}
        contentContainerStyle={styles.listContent}
        data={exercises}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
      />
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title={t('exercises.title')}
        onAddPress={openCreate}
        addAccessibilityLabel={t('exercises.create')}
      />

      {renderContent()}
    </View>
  );
};
