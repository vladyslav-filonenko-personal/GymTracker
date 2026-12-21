import { Pressable } from 'react-native';

import { useTranslation } from 'react-i18next';

import { CountBadge } from 'src/shared/components/ExercisesList/components/CountBadge';
import { FilterIcon } from 'src/shared/icons';

import { useStyles } from './styles';

interface FilterButtonProps {
  count: number;
  onPress: () => void;
}

export const FilterButton = ({ count, onPress }: FilterButtonProps) => {
  const { t } = useTranslation();
  const { styles, colors } = useStyles();

  return (
    <Pressable
      accessibilityLabel={t('exercises.filters.title')}
      accessibilityRole="button"
      accessibilityValue={count > 0 ? { text: String(count) } : undefined}
      onPress={onPress}
      style={styles.button}
    >
      <FilterIcon width={24} height={24} color={colors.text.primary} />

      <CountBadge count={count} />
    </Pressable>
  );
};
