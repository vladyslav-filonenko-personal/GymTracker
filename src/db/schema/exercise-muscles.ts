import { integer, primaryKey, sqliteTable } from 'drizzle-orm/sqlite-core';

import { exercises } from './exercises';
import { muscles } from './muscles';

export const exerciseMuscles = sqliteTable(
  'exercise_muscles',
  {
    exerciseId: integer('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'cascade' }),
    muscleId: integer('muscle_id')
      .notNull()
      .references(() => muscles.id, { onDelete: 'cascade' }),
  },
  table => [primaryKey({ columns: [table.exerciseId, table.muscleId] })],
);

export type ExerciseMuscle = typeof exerciseMuscles.$inferSelect;
export type NewExerciseMuscle = typeof exerciseMuscles.$inferInsert;
