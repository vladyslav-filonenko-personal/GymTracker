import type { Muscle } from 'src/db/schema';

import type { MuscleGroup } from './types';

// Keeps the order of the muscles, for both the groups and the muscles inside them.
export const groupMuscles = (muscles: Muscle[]): MuscleGroup[] =>
  muscles
    .filter(({ parentId }) => parentId === null)
    .map(({ id, name }) => ({
      id,
      name,
      muscles: muscles.filter(({ parentId }) => parentId === id),
    }));
