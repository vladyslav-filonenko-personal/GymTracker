import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { disciplines } from './disciplines';
import { equipment } from './equipment';
import type { Muscle } from './muscles';
import { trackingMetrics } from './tracking-metrics';

export const exercises = sqliteTable('exercises', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  disciplineId: integer('discipline_id')
    .notNull()
    .references(() => disciplines.id),
  equipmentId: integer('equipment_id')
    .notNull()
    .references(() => equipment.id),
  trackingMetricId: integer('tracking_metric_id')
    .notNull()
    .references(() => trackingMetrics.id),
  description: text('description'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export type Exercise = typeof exercises.$inferSelect;
export type NewExercise = typeof exercises.$inferInsert;

export interface ExerciseMuscleDetails extends Muscle {
  groupName: string; // name of the main muscle group; the muscle's own name when it is a main group
}

export interface ExerciseWithDetails extends Exercise {
  disciplineName: string;
  equipmentName: string;
  muscles: ExerciseMuscleDetails[];
}
