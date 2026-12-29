import { open } from '@op-engineering/op-sqlite';

import { runMigrations } from '../migrate';
import journal from '../migrations/meta/_journal.json';

// The real drizzle driver on a real in-memory SQLite: a mocked `db` cannot show whether a rollback works.
jest.mock('drizzle-orm/op-sqlite', () => jest.requireActual('drizzle-orm/op-sqlite'));

type Params = (string | number | null)[];

type Row = Record<string, string | number | null>;

interface Database {
  exec: (query: string) => void;
  prepare: (query: string) => {
    all: (...params: Params) => Row[];
    run: (...params: Params) => void;
  };
  close: () => void;
}

// Typed here because the project does not include Node types, which would also apply to the app code.
const { DatabaseSync } = jest.requireActual<{
  DatabaseSync: new (path: string, options: { enableForeignKeyConstraints: boolean }) => Database;
}>('node:sqlite');
const { readFileSync } = jest.requireActual<{
  readFileSync: (path: string, encoding: 'utf8') => string;
}>('fs');

const MIGRATIONS_DIR = 'src/db/migrations';
const FIRST = 'CREATE TABLE a (id integer PRIMARY KEY);';
const SECOND = `CREATE TABLE b (id integer PRIMARY KEY);
--> statement-breakpoint
INSERT INTO b (id) VALUES (1);`;

// Read before the mocks are cleared: the module opens the database once, on import.
const client = jest.mocked(open).mock.results[0].value;

let sqlite: Database;
// Throws before the matching statement, like an app that is killed there.
let failOn: string | null;

const buildConfig = (...queries: string[]) => ({
  journal: { entries: queries.map((_, idx) => ({ idx, when: (idx + 1) * 100, tag: `m${idx}` })) },
  migrations: Object.fromEntries(queries.map((query, idx) => [`m000${idx}`, query])),
});

const realConfig = () => {
  const { entries } = journal;

  return {
    journal: { entries },
    migrations: Object.fromEntries(
      entries.map(({ idx, tag }) => [
        `m${String(idx).padStart(4, '0')}`,
        readFileSync(`${MIGRATIONS_DIR}/${tag}.sql`, 'utf8'),
      ]),
    ),
  };
};

const select = (query: string) =>
  sqlite
    .prepare(query)
    .all()
    .map(row => ({ ...row }));

const tables = () =>
  select(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '\\_\\_%' ESCAPE '\\' ORDER BY name",
  ).map(({ name }) => name);

const records = () => select('SELECT id, hash, created_at FROM __drizzle_migrations');

const execute = async (query: string, params: Params = []) => {
  if (failOn && query.includes(failOn)) throw new Error('interrupted');

  if (params.length > 0) sqlite.prepare(query).run(...params);
  else sqlite.exec(query);

  return { rows: [], rowsAffected: 0 };
};

const executeRaw = async (query: string, params: Params = []) =>
  sqlite
    .prepare(query)
    .all(...params)
    .map(row => Object.values(row));

// Same order as op-sqlite: it waits for the callback, then commits, or rolls back on an error.
const transaction = async (work: () => Promise<void>) => {
  sqlite.exec('BEGIN TRANSACTION;');

  try {
    await work();
    sqlite.exec('COMMIT;');
  } catch (error) {
    sqlite.exec('ROLLBACK;');
    throw error;
  }
};

describe('runMigrations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sqlite = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });
    failOn = null;
    Object.assign(client, { executeAsync: execute, executeRawAsync: executeRaw, transaction });
  });

  afterEach(() => {
    sqlite.close();
  });

  it('should apply every migration in order and record each one', async () => {
    // Arrange & Act
    await runMigrations(buildConfig(FIRST, SECOND));

    // Assert
    expect(tables()).toEqual(['a', 'b']);
    expect(select('SELECT id FROM b')).toEqual([{ id: 1 }]);
    expect(records()).toEqual([
      { id: null, hash: '', created_at: 100 },
      { id: null, hash: '', created_at: 200 },
    ]);
  });

  it('should skip applied migrations and run only the new ones', async () => {
    // Arrange
    await runMigrations(buildConfig(FIRST));

    // Act
    await runMigrations(buildConfig(FIRST, SECOND));
    await runMigrations(buildConfig(FIRST, SECOND));

    // Assert
    expect(tables()).toEqual(['a', 'b']);
    expect(records()).toHaveLength(2);
  });

  it('should roll back a failed migration, keep the earlier ones and not run the later ones', async () => {
    // Arrange
    const broken = `${SECOND}\n--> statement-breakpoint\nINSERT INTO missing VALUES (1);`;

    // Act & Assert
    await expect(
      runMigrations(buildConfig(FIRST, broken, 'CREATE TABLE c (id integer);')),
    ).rejects.toThrow();
    expect(tables()).toEqual(['a']);
    expect(records()).toHaveLength(1);
  });

  it.each(['INSERT INTO b', 'INSERT INTO __drizzle_migrations'])(
    'should apply a migration at the next start after it stopped at "%s"',
    async statement => {
      // Arrange
      await runMigrations(buildConfig(FIRST));
      failOn = statement;
      await expect(runMigrations(buildConfig(FIRST, SECOND))).rejects.toThrow();
      expect(tables()).toEqual(['a']);
      failOn = null;

      // Act
      await runMigrations(buildConfig(FIRST, SECOND));

      // Assert
      expect(tables()).toEqual(['a', 'b']);
      expect(records()).toHaveLength(2);
    },
  );

  it('should fail when the SQL of a journal entry is missing', async () => {
    // Arrange
    const config = { ...buildConfig(FIRST), migrations: {} };

    // Act & Assert
    await expect(runMigrations(config)).rejects.toThrow('Missing migration: m0');
    expect(records()).toEqual([]);
  });

  it('should keep child rows when a migration recreates their parent table', async () => {
    // Arrange
    const parent = `CREATE TABLE parent (id integer PRIMARY KEY);
      CREATE TABLE child (parent_id integer REFERENCES parent(id) ON DELETE CASCADE);
      INSERT INTO parent VALUES (1);
      INSERT INTO child VALUES (1);`;
    const recreate = `CREATE TABLE new_parent (id integer PRIMARY KEY, name text);
      INSERT INTO new_parent (id) SELECT id FROM parent;
      DROP TABLE parent;
      ALTER TABLE new_parent RENAME TO parent;`;

    await runMigrations(buildConfig(parent));

    // Act
    await runMigrations(buildConfig(parent, recreate));

    // Assert
    expect(select('SELECT * FROM child')).toEqual([{ parent_id: 1 }]);
    expect(select('PRAGMA foreign_key_check')).toEqual([]);
  });

  it('should turn foreign keys on after the migrations', async () => {
    // Arrange & Act
    await runMigrations(buildConfig(FIRST));

    // Assert
    expect(select('PRAGMA foreign_keys')).toEqual([{ foreign_keys: 1 }]);
  });

  describe('with the migrations of the app', () => {
    beforeEach(() => runMigrations(realConfig()));

    it('should create the seed data on a clean install', () => {
      // Assert
      const counts = ['disciplines', 'equipment', 'muscles', 'tracking_metrics', 'exercises'].map(
        table => select(`SELECT count(*) AS total FROM ${table}`)[0].total,
      );

      expect(counts).toEqual([5, 28, 30, 3, 31]);
      expect(
        select(`SELECT w.name, count(DISTINCT we.id) AS exercises, count(s.id) AS sets
          FROM workouts w
          JOIN workout_exercises we ON we.workout_id = w.id
          LEFT JOIN workout_exercise_sets s ON s.workout_exercise_id = we.id
          GROUP BY w.id`),
      ).toEqual([
        { name: 'Push Day', exercises: 5, sets: 15 },
        { name: 'Pull Day', exercises: 5, sets: 15 },
        { name: 'Leg Day', exercises: 4, sets: 12 },
      ]);
    });

    it('should leave no seeded exercise without muscles and no broken reference', () => {
      // Assert
      expect(
        select(
          'SELECT name FROM exercises WHERE id NOT IN (SELECT exercise_id FROM exercise_muscles)',
        ),
      ).toEqual([]);
      expect(select('PRAGMA foreign_key_check')).toEqual([]);
    });

    it('should not bring back seed data that the user deleted', async () => {
      // Arrange
      sqlite.exec("DELETE FROM exercises WHERE name = 'Plank'");

      // Act
      await runMigrations(realConfig());

      // Assert
      expect(select("SELECT id FROM exercises WHERE name = 'Plank'")).toEqual([]);
      expect(records()).toHaveLength(journal.entries.length);
    });
  });
});
