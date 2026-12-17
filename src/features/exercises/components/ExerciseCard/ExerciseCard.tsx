import { Text, View } from 'react-native';

import { DumbbellIcon } from 'src/shared/icons';

import { useStyles } from './styles';

interface ExerciseCardProps {
  name: string;
  muscles: string[];
  equipment: string;
}

export const ExerciseCard = ({ name, muscles, equipment }: ExerciseCardProps) => {
  const { styles, colors } = useStyles();

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <DumbbellIcon width={24} height={24} color={colors.accent.primary} />
      </View>

      <View style={styles.textBlock}>
        <Text style={styles.name}>{name}</Text>

        {equipment ? <Text style={styles.caption}>{equipment}</Text> : null}

        {muscles.length > 0 ? <Text style={styles.muscles}>{muscles.join(', ')}</Text> : null}
      </View>
    </View>
  );
};
