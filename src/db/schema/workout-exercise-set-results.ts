import { integer, primaryKey, sqliteTable, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { workoutExercises } from './workout-exercises.ts';

export const workoutExerciseSetResults = sqliteTable(
  'workout_exercise_set_results',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    order: integer('order').notNull(),
    iteration: integer('iteration').notNull(),
    weight: integer('weight'),
    trackedValue: integer('tracked_value'),
    exerciseId: integer('exercise_id')
      .notNull()
      .references(() => workoutExercises.id, { onDelete: 'cascade' }),
  },
  table => [
    primaryKey({ columns: [table.exerciseId, table.id] }),
    // Ensures (exerciseId, order, iteration) must be unique together
    uniqueIndex('exercise_set_order_iteration_unique').on(
      table.exerciseId,
      table.order,
      table.iteration,
    ),
  ],
);

export type WorkoutExerciseSetResult = typeof workoutExerciseSetResults.$inferSelect;
export type NewWorkoutExerciseSetResult = typeof workoutExerciseSetResults.$inferInsert;
