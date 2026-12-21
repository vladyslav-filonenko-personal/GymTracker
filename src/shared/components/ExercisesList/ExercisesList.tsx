import { ActivityIndicator, Text, View } from 'react-native';

import { FlashList } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';

import type { ExerciseWithDetails } from 'src/db/schema';
// Not from the src/shared/components barrel: it exports this component, which would be a cycle.
import { ExerciseListItem } from 'src/shared/components/ExerciseListItem';

import { SectionHeader } from './components';
import { getRowKey } from './helpers';
import { useExercisesList } from './hooks';
import { useStyles } from './styles';
import type { ExercisesListRow } from './types';

interface ExercisesListProps {
  exercises: ExerciseWithDetails[];
  isLoading?: boolean;
  hasError?: boolean;
  topInset?: number;
  bottomInset?: number;
  onExercisePress?: (exercise: ExerciseWithDetails) => void;
}

export const ExercisesList = ({
  exercises,
  isLoading = false,
  hasError = false,
  topInset = 0,
  bottomInset = 0,
  onExercisePress,
}: ExercisesListProps) => {
  const { t } = useTranslation();
  const { styles, colors } = useStyles({ topInset, bottomInset });
  const { rows, toggleSection } = useExercisesList(exercises);

  const renderItem = ({ item }: { item: ExercisesListRow }) =>
    item.type === 'section' ? (
      <SectionHeader
        title={item.title}
        count={item.count}
        isExpanded={item.isExpanded}
        onPress={() => toggleSection(item.disciplineId)}
      />
    ) : (
      <ExerciseListItem exercise={item.exercise} onPress={onExercisePress} />
    );

  // Loaded exercises stay visible while they are refetched, or when a refetch fails.
  if (exercises.length === 0) {
    if (isLoading) {
      return <ActivityIndicator color={colors.accent.primary} style={styles.loader} />;
    }

    return (
      <View style={styles.messageContainer}>
        <Text style={hasError ? styles.errorText : styles.emptyText}>
          {t(hasError ? 'exercises.listError' : 'exercises.empty')}
        </Text>
      </View>
    );
  }

  return (
    <FlashList
      automaticallyAdjustsScrollIndicatorInsets={false}
      scrollIndicatorInsets={{ top: topInset, bottom: bottomInset }}
      contentContainerStyle={styles.listContent}
      data={rows}
      getItemType={item => item.type}
      keyExtractor={getRowKey}
      renderItem={renderItem}
    />
  );
};
