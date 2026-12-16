import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const disciplines = sqliteTable('disciplines', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
});

export type Discipline = typeof disciplines.$inferSelect;
export type NewDiscipline = typeof disciplines.$inferInsert;
