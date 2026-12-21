import { ActivityIndicator, Text, View } from 'react-native';

import { FlashList } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';

import type { ExerciseWithDetails } from 'src/db/schema';
// Not from the src/shared/components barrel: it exports this component, which would be a cycle.
import { ExerciseListItem } from 'src/shared/components/ExerciseListItem';

import { FilterButton, FiltersSheet, NoResults, SearchInput, SectionHeader } from './components';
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
  const {
    listRef,
    rows,
    query,
    changeQuery,
    clearQuery,
    filters,
    filtersCount,
    isFiltersSheetOpen,
    openFiltersSheet,
    closeFiltersSheet,
    applyFilters,
    showAll,
    toggleSection,
  } = useExercisesList(exercises);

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
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <SearchInput value={query} onChangeText={changeQuery} onClear={clearQuery} />

        <FilterButton count={filtersCount} onPress={openFiltersSheet} />
      </View>

      <FlashList
        ref={listRef}
        automaticallyAdjustsScrollIndicatorInsets={false}
        scrollIndicatorInsets={{ bottom: bottomInset }}
        contentContainerStyle={styles.listContent}
        data={rows}
        getItemType={item => item.type}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        keyExtractor={getRowKey}
        ListEmptyComponent={<NoResults onShowAll={showAll} />}
        // Otherwise sections that return above the first visible one stay hidden above the viewport.
        maintainVisibleContentPosition={{ disabled: true }}
        renderItem={renderItem}
      />

      {/* Mounted only while open, so every opening starts from the applied filters. */}
      {isFiltersSheetOpen && (
        <FiltersSheet appliedFilters={filters} onApply={applyFilters} onClose={closeFiltersSheet} />
      )}
    </View>
  );
};
