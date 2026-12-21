import type { Colors } from 'src/shared/theme';

import { MUSCLE_GROUP_COLOR_KEYS } from './constants';

export const getMuscleGroupColor = (groupName: string, colors: Colors): string => {
  const colorKey = MUSCLE_GROUP_COLOR_KEYS[groupName];

  return colorKey ? colors.muscleGroup[colorKey] : colors.text.secondary;
};
