import { ScrollView } from 'react-native';

import { useTranslation } from 'react-i18next';

import { BottomSheet, MuscleGroupCard } from 'src/shared/components';
import type { MuscleGroup } from 'src/shared/components';

import { useMusclesSheet } from './hooks';
import { useStyles } from './styles';

interface MusclesSheetProps {
  muscleGroups: MuscleGroup[];
  selectedIds: ReadonlySet<number>;
  onConfirm: (muscleIds: ReadonlySet<number>) => void;
  onClose: () => void;
}

export const MusclesSheet = ({
  muscleGroups,
  selectedIds,
  onConfirm,
  onClose,
}: MusclesSheetProps) => {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const {
    draftIds,
    expandedGroupIds,
    sheetAnimatedStyle,
    swipeGesture,
    toggleMuscle,
    toggleGroupExpanded,
    confirm,
    close,
  } = useMusclesSheet({ muscleGroups, selectedIds, onConfirm, onClose });

  return (
    <BottomSheet
      title={t('exercises.muscles')}
      closeAccessibilityLabel={t('exercises.closeSheet')}
      confirmLabel={t('exercises.confirmMuscles', { selected: draftIds.size })}
      onConfirm={confirm}
      onClose={close}
      sheetAnimatedStyle={sheetAnimatedStyle}
      swipeGesture={swipeGesture}
    >
      <ScrollView contentContainerStyle={styles.options} style={styles.list}>
        {muscleGroups.map(group => (
          <MuscleGroupCard
            key={group.id}
            group={group}
            selectedIds={draftIds}
            isExpanded={expandedGroupIds.has(group.id)}
            onToggleMuscle={toggleMuscle}
            onToggleExpanded={() => toggleGroupExpanded(group.id)}
          />
        ))}
      </ScrollView>
    </BottomSheet>
  );
};
