import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core';

export const muscles = sqliteTable(
  'muscles',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull().unique(),
    parentId: integer('parent_id').references((): AnySQLiteColumn => muscles.id),
  },
  table => [unique('muscles_name_parent_unique').on(table.name, table.parentId)],
);

export type Muscle = typeof muscles.$inferSelect;
export type NewMuscle = typeof muscles.$inferInsert;
