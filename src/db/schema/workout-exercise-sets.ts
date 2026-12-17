import { integer, sqliteTable, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { exercises } from './exercises';

export const workoutExerciseSets = sqliteTable(
  'workout_exercise_sets',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    order: integer('order').notNull(),
    restTime: integer('rest_time'),
    timeLimit: integer('time_limit'),
    exerciseId: integer('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'cascade' }),
  },
  table => [
    uniqueIndex('workout_exercise_sets_exercise_order_unique').on(table.exerciseId, table.order),
  ],
);

export type WorkoutExerciseSet = typeof workoutExerciseSets.$inferSelect;
export type NewWorkoutExerciseSet = typeof workoutExerciseSets.$inferInsert;
