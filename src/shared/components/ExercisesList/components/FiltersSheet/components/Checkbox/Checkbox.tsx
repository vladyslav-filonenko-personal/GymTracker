import { View } from 'react-native';

import { CheckIcon } from 'src/shared/icons';

import { useStyles } from './styles';

interface CheckboxProps {
  isChecked: boolean;
  // Main muscle group that gives the checkbox its colour; the accent colour is used without it.
  groupName?: string;
}

// Only the visual part: the row around it is the control that is tapped.
export const Checkbox = ({ isChecked, groupName }: CheckboxProps) => {
  const { styles, colors, isDark } = useStyles({ isChecked, groupName });
  // Muscle group colours are bright in the dark theme and deep in the light one.
  const checkColor = groupName && !isDark ? colors.static.white : colors.static.black;

  return (
    <View style={styles.circle}>
      {isChecked && <CheckIcon width={16} height={16} color={checkColor} />}
    </View>
  );
};
