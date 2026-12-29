import { sql } from 'drizzle-orm';

import { db, runInTransaction } from './init';

interface JournalEntry {
  idx: number;
  when: number;
  tag: string;
}

interface MigrationConfig {
  journal: { entries: JournalEntry[] };
  migrations: Record<string, string>;
}

const STATEMENT_BREAKPOINT = '--> statement-breakpoint';

// Same table, columns and values as drizzle's own migrator, so existing installs continue from their last record.
const createMigrationsTable = async (): Promise<void> => {
  await db.run(sql`CREATE TABLE IF NOT EXISTS __drizzle_migrations (
    id SERIAL PRIMARY KEY,
    hash text NOT NULL,
    created_at numeric
  )`);
};

const isApplied = async ({ when }: JournalEntry): Promise<boolean> => {
  const rows = await db.values<[number | string]>(
    sql`SELECT created_at FROM __drizzle_migrations ORDER BY created_at DESC LIMIT 1`,
  );

  return rows.length > 0 && Number(rows[0][0]) >= when;
};

const applyMigration = async (entry: JournalEntry, query: string | undefined): Promise<void> => {
  if (!query) throw new Error(`Missing migration: ${entry.tag}`);

  for (const statement of query.split(STATEMENT_BREAKPOINT)) {
    await db.run(sql.raw(statement));
  }

  await db.run(
    sql`INSERT INTO __drizzle_migrations ("hash", "created_at") VALUES ('', ${entry.when})`,
  );
};

// Not drizzle's `useMigrations`: it uses `db.transaction`, which commits after the first statement (see
// `runInTransaction`). Here a migration and its record are saved together or not at all, so an interrupted
// or failed migration runs again at the next start. The seed data is a migration too.
export const runMigrations = async ({ journal, migrations }: MigrationConfig): Promise<void> => {
  // With foreign keys on, a migration that recreates a table could cascade-delete child rows. The pragma is
  // set here because SQLite ignores it inside a transaction, so in a migration file it has no effect.
  await db.run(sql`PRAGMA foreign_keys = OFF`);
  await createMigrationsTable();

  for (const entry of journal.entries) {
    await runInTransaction(async () => {
      if (await isApplied(entry)) return;

      await applyMigration(entry, migrations[`m${String(entry.idx).padStart(4, '0')}`]);
    });
  }

  await db.run(sql`PRAGMA foreign_keys = ON`);
};
