import { Pressable, Text, View } from 'react-native';

import type { ExerciseWithDetails } from 'src/db/schema';
// Not from the src/shared/components barrel: it exports this component, which would be a cycle.
import { MuscleBadge } from 'src/shared/components/MuscleBadge';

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
