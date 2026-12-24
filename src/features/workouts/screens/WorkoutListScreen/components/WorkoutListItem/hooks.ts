import { useTranslation } from 'react-i18next';

import type { WorkoutWithDetails } from 'src/db/schema';

import { getLastDone, getPluralForm } from './helpers';

interface UseWorkoutListItemResult {
  lastDoneLabel: string;
  exercisesLabel: string;
}

export const useWorkoutListItem = (
  { exercisesCount, lastStartedAt }: WorkoutWithDetails,
  now: number,
): UseWorkoutListItemResult => {
  const { t, i18n } = useTranslation();
  const lastDone = getLastDone(lastStartedAt, now);

  const lastDoneLabel =
    'value' in lastDone
      ? t(`workout.lastDone.${lastDone.type}.${getPluralForm(lastDone.value, i18n.language)}`, {
          value: lastDone.value,
        })
      : t(`workout.lastDone.${lastDone.type}`);

  const exercisesLabel = t(
    `workout.exercisesCount.${getPluralForm(exercisesCount, i18n.language)}`,
    { value: exercisesCount },
  );

  return { lastDoneLabel, exercisesLabel };
};
