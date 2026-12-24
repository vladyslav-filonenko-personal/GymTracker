import { eq } from 'drizzle-orm';

import { db } from '../index';
import { workouts } from '../schema';

export const workoutsRepository = {
  // Its exercises, sets, sessions and results are deleted by the foreign key cascades.
  delete: (id: number): Promise<void> =>
    db
      .delete(workouts)
      .where(eq(workouts.id, id))
      .then(() => undefined),
};
