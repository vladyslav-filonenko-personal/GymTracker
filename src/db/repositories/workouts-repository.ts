import { count, eq, max } from 'drizzle-orm';

import { db } from '../index';
import { workoutExercises, workouts, workoutSessions } from '../schema';
import type { WorkoutWithDetails } from '../schema';

export const workoutsRepository = {
  // Newest first by the last session start, or by the creation date when there are no sessions.
  findAllWithDetails: async (): Promise<WorkoutWithDetails[]> => {
    const rows = await db.select().from(workouts);
    const exerciseCounts = await db
      .select({ workoutId: workoutExercises.workoutId, total: count() })
      .from(workoutExercises)
      .groupBy(workoutExercises.workoutId);
    const lastSessions = await db
      .select({
        workoutId: workoutSessions.workoutId,
        startedAt: max(workoutSessions.startedAt),
      })
      .from(workoutSessions)
      .groupBy(workoutSessions.workoutId);

    const countByWorkout = new Map(exerciseCounts.map(r => [r.workoutId, r.total]));
    const lastStartByWorkout = new Map(lastSessions.map(r => [r.workoutId, r.startedAt]));

    return (
      rows
        .map(workout => ({
          ...workout,
          exercisesCount: countByWorkout.get(workout.id) ?? 0,
          lastStartedAt: lastStartByWorkout.get(workout.id) ?? null,
        }))
        // Seeded workouts can share a creation time, so the id keeps the order stable.
        .sort(
          (a, b) =>
            (b.lastStartedAt ?? b.createdAt) - (a.lastStartedAt ?? a.createdAt) || b.id - a.id,
        )
    );
  },

  // Its exercises, sets, sessions and results are deleted by the foreign key cascades.
  delete: (id: number): Promise<void> =>
    db
      .delete(workouts)
      .where(eq(workouts.id, id))
      .then(() => undefined),
};
