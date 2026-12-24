import { integer, real, sqliteTable, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { workoutExercises } from './workout-exercises';

export const workoutExerciseSets = sqliteTable(
  'workout_exercise_sets',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    order: integer('order').notNull(),
    restTime: integer('rest_time'), // seconds
    timeLimit: integer('time_limit'), // seconds, null = no limit
    weight: real('weight'), // kilograms, null = bodyweight
    workoutExerciseId: integer('workout_exercise_id')
      .notNull()
      .references(() => workoutExercises.id, { onDelete: 'cascade' }),
  },
  table => [
    uniqueIndex('workout_exercise_sets_workout_exercise_order_unique').on(
      table.workoutExerciseId,
      table.order,
    ),
  ],
);

export type WorkoutExerciseSet = typeof workoutExerciseSets.$inferSelect;
export type NewWorkoutExerciseSet = typeof workoutExerciseSets.$inferInsert;
