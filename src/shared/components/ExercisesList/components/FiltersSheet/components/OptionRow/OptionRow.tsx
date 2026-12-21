import { Pressable, Text } from 'react-native';

import { Checkbox } from 'src/shared/components/ExercisesList/components/FiltersSheet/components/Checkbox';

import { useStyles } from './styles';

interface OptionRowProps {
  name: string;
  isSelected: boolean;
  groupName?: string;
  onPress: () => void;
}

export const OptionRow = ({ name, isSelected, groupName, onPress }: OptionRowProps) => {
  const { styles } = useStyles();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isSelected }}
      onPress={onPress}
      style={styles.row}
    >
      <Checkbox isChecked={isSelected} groupName={groupName} />

      <Text style={styles.name}>{name}</Text>
    </Pressable>
  );
};
