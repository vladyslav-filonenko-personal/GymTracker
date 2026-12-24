import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { BottomSheet } from 'src/shared/components/BottomSheet';
import type { ExerciseFilters } from 'src/shared/components/ExercisesList/types';
import { MuscleGroupCard } from 'src/shared/components/MuscleGroupCard';
import { OptionRow } from 'src/shared/components/OptionRow';

import { FilterTabs } from './components';
import { useFiltersSheet } from './hooks';
import { useStyles } from './styles';

interface FiltersSheetProps {
  appliedFilters: ExerciseFilters;
  onApply: (filters: ExerciseFilters) => void;
  onClose: () => void;
}

export const FiltersSheet = ({ appliedFilters, onApply, onClose }: FiltersSheetProps) => {
  const { t } = useTranslation();
  const { styles, colors } = useStyles();
  const {
    draft,
    draftCount,
    toggleValue,
    clearDraft,
    options,
    isLoading,
    hasError,
    retry,
    sheetAnimatedStyle,
    swipeGesture,
    activeTab,
    setActiveTab,
    expandedGroupIds,
    toggleGroupExpanded,
    apply,
    close,
  } = useFiltersSheet({ appliedFilters, onApply, onClose });

  const renderOptions = () => {
    if (activeTab === 'muscle') {
      return options.muscleGroups.map(group => (
        <MuscleGroupCard
          key={group.id}
          group={group}
          selectedIds={draft.muscle}
          isExpanded={expandedGroupIds.has(group.id)}
          onToggleMuscle={id => toggleValue('muscle', id)}
          onToggleExpanded={() => toggleGroupExpanded(group.id)}
        />
      ));
    }

    const values = activeTab === 'discipline' ? options.disciplines : options.equipment;

    return values.map(({ id, name }) => (
      <OptionRow
        key={id}
        name={name}
        isSelected={draft[activeTab].has(id)}
        onPress={() => toggleValue(activeTab, id)}
      />
    ));
  };

  const renderContent = () => {
    if (isLoading) {
      return <ActivityIndicator color={colors.accent.primary} style={styles.loader} />;
    }

    if (hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{t('exercises.loadError')}</Text>

          <Pressable accessibilityRole="button" onPress={retry} style={styles.retryButton}>
            <Text style={styles.retryText}>{t('exercises.filters.retry')}</Text>
          </Pressable>
        </View>
      );
    }

    return (
      // The key makes each tab start from the top.
      <ScrollView key={activeTab} contentContainerStyle={styles.options}>
        {renderOptions()}
      </ScrollView>
    );
  };

  return (
    <BottomSheet
      title={t('exercises.filters.title')}
      subtitle={t('exercises.filters.active', { selected: draftCount })}
      closeAccessibilityLabel={t('exercises.filters.close')}
      headerAction={
        <Pressable accessibilityRole="button" onPress={clearDraft} style={styles.clearButton}>
          <Text style={styles.clearText}>{t('exercises.filters.clearAll')}</Text>
        </Pressable>
      }
      confirmLabel={t('exercises.filters.apply', { selected: draftCount })}
      onConfirm={apply}
      onClose={close}
      sheetAnimatedStyle={sheetAnimatedStyle}
      swipeGesture={swipeGesture}
    >
      <FilterTabs activeTab={activeTab} filters={draft} onChange={setActiveTab} />

      <View style={styles.content}>{renderContent()}</View>
    </BottomSheet>
  );
};
