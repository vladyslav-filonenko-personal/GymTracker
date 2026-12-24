import type { ReactNode } from 'react';

import { Pressable, Text, View } from 'react-native';

import { ChevronDownIcon } from 'src/shared/icons';

import { useStyles } from './styles';

interface SelectFieldProps {
  accessibilityLabel: string;
  // Selected value as text; undefined shows the placeholder.
  value: string | undefined;
  placeholder: string;
  isDisabled: boolean;
  onPress: () => void;
  // Replaces the text of the selected value.
  children?: ReactNode;
}

export const SelectField = ({
  accessibilityLabel,
  value,
  placeholder,
  isDisabled,
  onPress,
  children,
}: SelectFieldProps) => {
  const { styles, colors } = useStyles();

  const renderValue = () => {
    if (value === undefined) return <Text style={styles.placeholder}>{placeholder}</Text>;

    return children ?? <Text style={styles.value}>{value}</Text>;
  };

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityValue={{ text: value ?? placeholder }}
      disabled={isDisabled}
      onPress={onPress}
      style={styles.container}
    >
      <View style={styles.content}>{renderValue()}</View>

      <ChevronDownIcon width={16} height={16} color={colors.text.secondary} />
    </Pressable>
  );
};
