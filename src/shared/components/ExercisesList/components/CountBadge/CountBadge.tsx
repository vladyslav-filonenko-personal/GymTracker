import { Text, View } from 'react-native';

import { useStyles } from './styles';

interface CountBadgeProps {
  count: number;
}

// Overlaps the top right corner of its parent; not rendered when there is nothing to count.
export const CountBadge = ({ count }: CountBadgeProps) => {
  const { styles } = useStyles();

  if (count === 0) return null;

  return (
    <View pointerEvents="none" style={styles.badge}>
      <Text style={styles.count}>{count}</Text>
    </View>
  );
};
