import { Text, View } from 'react-native';

import { useStyles } from './styles';

interface MuscleBadgeProps {
  name: string;
  groupName: string;
}

export const MuscleBadge = ({ name, groupName }: MuscleBadgeProps) => {
  const { styles } = useStyles({ groupName });

  return (
    <View style={styles.badge}>
      <Text style={styles.name}>{name}</Text>
    </View>
  );
};
