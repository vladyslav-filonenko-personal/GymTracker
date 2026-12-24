---
name: data-layer
description: 'drizzle-orm (0.45) + op-sqlite API reference. Use when writing schema columns, queries, joins, relations, transactions or repository methods. Trigger on: drizzle-orm, op-sqlite, schema, column, query, select, insert, update, delete, where, join, relations, db.query, findMany, findFirst, transaction, onConflictDoNothing, returning, insert fails, query fails, or any work inside src/db/.'
---

# drizzle-orm + op-sqlite — API Reference

**Versions:** `drizzle-orm@^0.45`, `drizzle-kit@^0.31`, `@op-engineering/op-sqlite@^11`

Project structure, migrations, seeds, `DatabaseGate` and the repository conventions are in the **data-layer rule** — read it first. This skill is only the drizzle API.

---

## 1. Columns

Column builders import from `'drizzle-orm/sqlite-core'` (**never** `'drizzle-orm/op-sqlite'`):

```ts
import { index, integer, real, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';
import type { AnySQLiteColumn } from 'drizzle-orm/sqlite-core';

export const muscles = sqliteTable(
  'muscles',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    parentId: integer('parent_id').references((): AnySQLiteColumn => muscles.id), // self-reference
  },
  table => [
    unique('muscles_name_parent_unique').on(table.name, table.parentId),
    index('muscles_name_idx').on(table.name),
  ],
);
```

### Modifiers
```ts
text('col').notNull()
text('col').default('value')
text('col').unique()
text('col').$type<MyUnion>()                                // narrow the TS type
integer('flag', { mode: 'boolean' }).notNull().default(false)
integer('ts').notNull().$defaultFn(() => Date.now())        // JS-side default
integer('ts').$onUpdateFn(() => Date.now())
real('weight').notNull()
integer('fk').notNull().references(() => other.id, { onDelete: 'cascade' })
```

---

## 2. Queries

```ts
import { and, asc, desc, eq, gt, inArray, isNull, like, or } from 'drizzle-orm';

// SELECT
await db.select().from(exercises).orderBy(desc(exercises.createdAt));
await db.select({ id: exercises.id, name: exercises.name }).from(exercises);
await db.select().from(exercises).where(eq(exercises.id, id)).then(r => r[0]);

// JOIN
await db
  .select({ exercise: exercises, discipline: disciplines.name })
  .from(exercises)
  .innerJoin(disciplines, eq(exercises.disciplineId, disciplines.id));

// INSERT — one row at a time for autoincrement PKs (batch emits VALUES (null, ...), op-sqlite rejects it)
const [created] = await db.insert(exercises).values(data).returning();
await db.insert(muscles).values({ name }).onConflictDoNothing();

// UPDATE
const [updated] = await db
  .update(exercises)
  .set({ name, updatedAt: Date.now() })
  .where(eq(exercises.id, id))
  .returning();

// DELETE
await db.delete(exercises).where(eq(exercises.id, id));

// WHERE operators
.where(and(eq(col, val), gt(col2, 0)))
.where(or(eq(col, 'a'), eq(col, 'b')))
.where(like(exercises.name, '%press%'))
.where(inArray(exercises.id, [1, 2, 3]))
.where(isNull(muscles.parentId))
```

---

## 3. Relations + Relational Queries (not set up yet)

The project doesn't define relations yet — joins use `select().innerJoin(...)`. If nested reads (`db.query.*` with `with`) become necessary, use the **0.45 per-table API** (`defineRelations` is the v1-beta API and does not exist in 0.45):

```ts
// src/db/schema/relations.ts — export it from schema/index.ts so drizzle({ schema }) picks it up
import { relations } from 'drizzle-orm';

import { exerciseMuscles } from './exercise-muscles';
import { exercises } from './exercises';
import { muscles } from './muscles';

export const exercisesRelations = relations(exercises, ({ many }) => ({
  exerciseMuscles: many(exerciseMuscles),
}));

export const exerciseMusclesRelations = relations(exerciseMuscles, ({ one }) => ({
  exercise: one(exercises, { fields: [exerciseMuscles.exerciseId], references: [exercises.id] }),
  muscle: one(muscles, { fields: [exerciseMuscles.muscleId], references: [muscles.id] }),
}));
```

```ts
const items = await db.query.exercises.findMany({
  orderBy: (t, { desc }) => [desc(t.createdAt)],
  with: { exerciseMuscles: { with: { muscle: true } } },
});

const one = await db.query.exercises.findFirst({
  where: (t, { eq }) => eq(t.id, id),
  columns: { id: true, name: true },
});
```

- Both sides need a relation: `many` on the parent, `one` (with `fields`/`references`) on the child
- `db.query.*` only works for tables and relations included in the `schema` passed to `drizzle()`

---

## 4. Transactions

Use one transaction for any write that touches several tables. Use `runInTransaction` from `src/db/init.ts`, **never** `db.transaction`: drizzle's op-sqlite driver commits without awaiting the async callback and never rolls back.
```ts
// src/db/repositories/<name>-repository.ts
import { db, runInTransaction } from '../index';

const exercise = await runInTransaction(async () => {
  const [created] = await db.insert(exercises).values(data).returning();

  for (const muscleId of muscleIds) {
    await db.insert(exerciseMuscles).values({ exerciseId: created.id, muscleId });
  }

  return created;
});
```

- There is no `tx`: queries inside use `db`, because there is only one connection
- `await` every query; an error thrown inside rolls everything back and reaches the caller
- Do not nest `runInTransaction`: the inner call waits for the outer one and never finishes

---

## 5. Common Mistakes

- Importing column builders from `'drizzle-orm/op-sqlite'` — use `'drizzle-orm/sqlite-core'`
- Batch `.values([...])` with autoincrement PKs — insert per row in a `for...of` loop
- Using `defineRelations` / `r.one` / `r.many` — that's drizzle v1 beta; 0.45 uses `relations()`
- Using `db.query.*` before relations exist in the schema
- Forgetting `.returning()` when the inserted/updated row is needed
- Forgetting `{ onDelete: 'cascade' }` on child FKs — leaves orphaned rows
- Changing the schema without running `npx drizzle-kit generate` (in a real terminal)
