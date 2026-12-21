import { Pressable, Text } from 'react-native';

import { ChevronDownIcon, ChevronUpIcon } from 'src/shared/icons';

import { useStyles } from './styles';

interface SectionHeaderProps {
  title: string;
  count: number;
  isExpanded: boolean;
  onPress: () => void;
}

export const SectionHeader = ({ title, count, isExpanded, onPress }: SectionHeaderProps) => {
  const { styles, colors } = useStyles();
  const ChevronIcon = isExpanded ? ChevronUpIcon : ChevronDownIcon;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: isExpanded }}
      onPress={onPress}
      style={styles.container}
    >
      <Text style={styles.title}>{title}</Text>

      <Text style={styles.count}>{count}</Text>

      <ChevronIcon width={16} height={16} color={colors.text.secondary} />
    </Pressable>
  );
};
