import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const trackingMetrics = sqliteTable('tracking_metrics', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
});

export type TrackingMetric = typeof trackingMetrics.$inferSelect;
export type NewTrackingMetric = typeof trackingMetrics.$inferInsert;
