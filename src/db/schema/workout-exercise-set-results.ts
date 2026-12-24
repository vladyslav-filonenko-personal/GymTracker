import { integer, real, sqliteTable, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { workoutExercises } from './workout-exercises';
import { workoutSessions } from './workout-sessions';

export const workoutExerciseSetResults = sqliteTable(
  'workout_exercise_set_results',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    order: integer('order').notNull(),
    weight: real('weight'), // kilograms, null = bodyweight
    trackedValue: integer('tracked_value'),
    sessionId: integer('session_id')
      .notNull()
      .references(() => workoutSessions.id, { onDelete: 'cascade' }),
    workoutExerciseId: integer('workout_exercise_id')
      .notNull()
      .references(() => workoutExercises.id, { onDelete: 'cascade' }),
  },
  table => [
    uniqueIndex('workout_exercise_set_results_session_exercise_order_unique').on(
      table.sessionId,
      table.workoutExerciseId,
      table.order,
    ),
  ],
);

export type WorkoutExerciseSetResult = typeof workoutExerciseSetResults.$inferSelect;
export type NewWorkoutExerciseSetResult = typeof workoutExerciseSetResults.$inferInsert;
