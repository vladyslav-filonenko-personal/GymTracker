import { Pressable, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { CountBadge } from 'src/shared/components/ExercisesList/components/CountBadge';
import { FILTER_TYPES } from 'src/shared/components/ExercisesList/constants';
import type { ExerciseFilters, FilterType } from 'src/shared/components/ExercisesList/types';

import { TAB_LABEL_KEYS } from './constants';
import { useStyles } from './styles';

interface FilterTabsProps {
  activeTab: FilterType;
  filters: ExerciseFilters;
  onChange: (tab: FilterType) => void;
}

export const FilterTabs = ({ activeTab, filters, onChange }: FilterTabsProps) => {
  const { t } = useTranslation();
  const { styles } = useStyles();

  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {FILTER_TYPES.map(type => {
        const isActive = type === activeTab;
        const count = filters[type].size;
        const label = t(TAB_LABEL_KEYS[type]);

        return (
          <Pressable
            key={type}
            accessibilityLabel={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityValue={count > 0 ? { text: String(count) } : undefined}
            onPress={() => onChange(type)}
            style={[styles.tab, isActive && styles.tabActive]}
          >
            <Text numberOfLines={1} style={[styles.label, isActive && styles.labelActive]}>
              {label}
            </Text>

            <CountBadge count={count} />
          </Pressable>
        );
      })}
    </View>
  );
};
