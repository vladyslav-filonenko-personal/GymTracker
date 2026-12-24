import { Pressable, Text } from 'react-native';

import { Checkbox } from 'src/shared/components/Checkbox';

import { useStyles } from './styles';

interface OptionRowProps {
  name: string;
  isSelected: boolean;
  groupName?: string;
  // 'radio' when only one row can be selected.
  accessibilityRole?: 'checkbox' | 'radio';
  onPress: () => void;
}

export const OptionRow = ({
  name,
  isSelected,
  groupName,
  accessibilityRole = 'checkbox',
  onPress,
}: OptionRowProps) => {
  const { styles } = useStyles();

  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityState={{ checked: isSelected }}
      onPress={onPress}
      style={styles.row}
    >
      <Checkbox isChecked={isSelected} groupName={groupName} />

      <Text style={styles.name}>{name}</Text>
    </Pressable>
  );
};
