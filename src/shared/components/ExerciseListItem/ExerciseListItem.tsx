import { Pressable, Text, View } from 'react-native';

import type { ExerciseWithDetails } from 'src/db/schema';

import { MuscleBadge } from './components';
import { useStyles } from './styles';

interface ExerciseListItemProps {
  exercise: ExerciseWithDetails;
  onPress?: (exercise: ExerciseWithDetails) => void;
}

export const ExerciseListItem = ({ exercise, onPress }: ExerciseListItemProps) => {
  const { styles } = useStyles();

  const content = (
    <>
      <View style={styles.info}>
        <Text style={styles.name}>{exercise.name}</Text>

        {exercise.muscles.length > 0 && (
          <View testID="muscle-badges" style={styles.badges}>
            {exercise.muscles.map(({ id, name, groupName }) => (
              <MuscleBadge key={id} name={name} groupName={groupName} />
            ))}
          </View>
        )}
      </View>

      <Text style={styles.equipment}>{exercise.equipmentName}</Text>
    </>
  );

  if (!onPress) {
    return <View style={styles.container}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(exercise)}
      style={styles.container}
    >
      {content}
    </Pressable>
  );
};
