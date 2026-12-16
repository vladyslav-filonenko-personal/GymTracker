import { integer, primaryKey, sqliteTable } from 'drizzle-orm/sqlite-core';

import { exercises } from './exercises';

export const workoutExerciseSets = sqliteTable(
  'workout_exercise_sets',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    order: integer('order').notNull().unique(),
    restTime: integer('restTime'),
    timeLimit: integer('timeLimit'),
    exerciseId: integer('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'cascade' }),
  },
  table => [primaryKey({ columns: [table.exerciseId, table.id] })],
);

export type WorkoutExerciseSet = typeof workoutExerciseSets.$inferSelect;
export type NewWorkoutExerciseSet = typeof workoutExerciseSets.$inferInsert;
