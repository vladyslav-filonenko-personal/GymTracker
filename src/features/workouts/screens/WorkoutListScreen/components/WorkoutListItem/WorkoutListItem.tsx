import { Pressable, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import type { WorkoutWithDetails } from 'src/db/schema';
import { PlayIcon, StatsIcon } from 'src/shared/icons';

import { useWorkoutListItem } from './hooks';
import { useStyles } from './styles';

interface WorkoutListItemProps {
  workout: WorkoutWithDetails;
  now: number;
}

export const WorkoutListItem = ({ workout, now }: WorkoutListItemProps) => {
  const { t } = useTranslation();
  const { styles, colors } = useStyles();
  const { lastDoneLabel, exercisesLabel } = useWorkoutListItem(workout, now);

  return (
    <View style={styles.container}>
      <View style={styles.info}>
        <Text style={styles.lastDone}>{lastDoneLabel}</Text>

        <Text style={styles.name}>{workout.name}</Text>

        <Text style={styles.exercises}>{exercisesLabel}</Text>
      </View>

      {/* The buttons have no action yet: GT-16 adds the start, and no story covers stats so far. */}
      <Pressable
        accessibilityLabel={t('workout.stats', { name: workout.name })}
        accessibilityRole="button"
        style={styles.button}
      >
        <StatsIcon width={24} height={24} color={colors.text.primary} />
      </Pressable>

      <Pressable
        accessibilityLabel={t('workout.start', { name: workout.name })}
        accessibilityRole="button"
        style={[styles.button, styles.startButton]}
      >
        <PlayIcon width={24} height={24} color={colors.static.black} />
      </Pressable>
    </View>
  );
};
