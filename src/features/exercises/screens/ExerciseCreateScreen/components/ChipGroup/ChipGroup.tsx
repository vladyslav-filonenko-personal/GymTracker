import { Pressable, Text, View } from 'react-native';

import { useStyles } from './styles';

interface ChipGroupProps {
  accessibilityLabel: string;
  options: { id: number; name: string }[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}

export const ChipGroup = ({
  accessibilityLabel,
  options,
  selectedId,
  onSelect,
}: ChipGroupProps) => {
  const { styles } = useStyles();

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="radiogroup"
      style={styles.container}
    >
      {options.map(({ id, name }) => {
        const isSelected = id === selectedId;

        return (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            onPress={() => onSelect(id)}
            style={[styles.chip, isSelected && styles.chipSelected]}
          >
            <Text style={[styles.label, isSelected && styles.labelSelected]}>{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
};
