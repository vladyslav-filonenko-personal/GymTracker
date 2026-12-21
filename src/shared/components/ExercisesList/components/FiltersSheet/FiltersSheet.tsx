import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ExerciseFilters } from 'src/shared/components/ExercisesList/types';
import { CheckIcon, CloseIcon } from 'src/shared/icons';

import { FilterTabs, MuscleGroupCard, OptionRow } from './components';
import { useFiltersSheet } from './hooks';
import { useStyles } from './styles';

interface FiltersSheetProps {
  appliedFilters: ExerciseFilters;
  onApply: (filters: ExerciseFilters) => void;
  onClose: () => void;
}

export const FiltersSheet = ({ appliedFilters, onApply, onClose }: FiltersSheetProps) => {
  const { t } = useTranslation();
  const { bottom: bottomInset } = useSafeAreaInsets();
  const { styles, colors } = useStyles({ bottomInset });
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
    <Modal
      animationType="fade"
      navigationBarTranslucent
      onRequestClose={close}
      statusBarTranslucent
      transparent
    >
      {/* A modal is a separate native root, so gestures need their own root view inside it. */}
      <GestureHandlerRootView style={styles.backdrop}>
        <Animated.View style={[styles.sheet, sheetAnimatedStyle]}>
          <GestureDetector gesture={swipeGesture}>
            <View collapsable={false} style={styles.header}>
              <View testID="filters-drag-handle" style={styles.dragHandle} />

              <View style={styles.headerRow}>
                <View style={styles.headerInfo}>
                  <Text accessibilityRole="header" style={styles.title}>
                    {t('exercises.filters.title')}
                  </Text>

                  <Text style={styles.active}>
                    {t('exercises.filters.active', { selected: draftCount })}
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={clearDraft}
                  style={styles.clearButton}
                >
                  <Text style={styles.clearText}>{t('exercises.filters.clearAll')}</Text>
                </Pressable>

                <Pressable
                  accessibilityLabel={t('exercises.filters.close')}
                  accessibilityRole="button"
                  onPress={close}
                  style={styles.closeButton}
                >
                  <CloseIcon width={20} height={20} color={colors.text.primary} />
                </Pressable>
              </View>
            </View>
          </GestureDetector>

          <FilterTabs activeTab={activeTab} filters={draft} onChange={setActiveTab} />

          <View style={styles.content}>{renderContent()}</View>

          <View style={styles.footer}>
            <Pressable accessibilityRole="button" onPress={apply} style={styles.applyButton}>
              <CheckIcon width={20} height={20} color={colors.static.black} />

              <Text style={styles.applyText}>
                {t('exercises.filters.apply', { selected: draftCount })}
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
};
