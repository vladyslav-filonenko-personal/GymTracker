import { Pressable, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { Checkbox } from 'src/shared/components/ExercisesList/components/FiltersSheet/components/Checkbox';
import { OptionRow } from 'src/shared/components/ExercisesList/components/FiltersSheet/components/OptionRow';
import type { MuscleGroup } from 'src/shared/components/ExercisesList/components/FiltersSheet/types';
import { MuscleBadge } from 'src/shared/components/MuscleBadge';
import { ChevronDownIcon, ChevronUpIcon } from 'src/shared/icons';

import { useStyles } from './styles';

interface MuscleGroupCardProps {
  group: MuscleGroup;
  selectedIds: ReadonlySet<number>;
  isExpanded: boolean;
  onToggleMuscle: (id: number) => void;
  onToggleExpanded: () => void;
}

export const MuscleGroupCard = ({
  group,
  selectedIds,
  isExpanded,
  onToggleMuscle,
  onToggleExpanded,
}: MuscleGroupCardProps) => {
  const { t } = useTranslation();
  const { styles, colors } = useStyles();
  const { id: groupId, name: groupName, muscles } = group;
  const isGroupSelected = selectedIds.has(groupId);
  const ChevronIcon = isExpanded ? ChevronUpIcon : ChevronDownIcon;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isGroupSelected }}
          onPress={() => onToggleMuscle(groupId)}
          style={styles.group}
        >
          <Checkbox isChecked={isGroupSelected} groupName={groupName} />

          <MuscleBadge name={groupName} groupName={groupName} />
        </Pressable>

        {muscles.length > 0 && (
          <Pressable
            accessibilityLabel={t(
              isExpanded ? 'exercises.filters.collapseGroup' : 'exercises.filters.expandGroup',
              { name: groupName },
            )}
            accessibilityRole="button"
            accessibilityState={{ expanded: isExpanded }}
            onPress={onToggleExpanded}
            style={styles.expandButton}
          >
            <ChevronIcon width={16} height={16} color={colors.text.secondary} />
          </Pressable>
        )}
      </View>

      {isExpanded && (
        <View style={styles.muscles}>
          {muscles.map(({ id, name }) => (
            <OptionRow
              key={id}
              name={name}
              groupName={groupName}
              isSelected={selectedIds.has(id)}
              onPress={() => onToggleMuscle(id)}
            />
          ))}
        </View>
      )}
    </View>
  );
};
