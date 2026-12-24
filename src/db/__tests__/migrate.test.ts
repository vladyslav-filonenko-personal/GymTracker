import { open } from '@op-engineering/op-sqlite';

import { runMigrations } from '../migrate';
import journal from '../migrations/meta/_journal.json';

// The real drizzle driver on a real in-memory SQLite: a mocked `db` cannot show whether a rollback works.
jest.mock('drizzle-orm/op-sqlite', () => jest.requireActual('drizzle-orm/op-sqlite'));
jest.mock('../seeds', () => ({}));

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

const realConfig = (count = journal.entries.length) => {
  const entries = journal.entries.slice(0, count);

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
    sqlite.exec('PRAGMA foreign_keys = ON');

    // Act
    await runMigrations(buildConfig(parent, recreate));

    // Assert
    expect(select('SELECT * FROM child')).toEqual([{ parent_id: 1 }]);
    expect(select('PRAGMA foreign_key_check')).toEqual([]);
  });

  describe('with the migrations of the app', () => {
    it('should upgrade an install made by the drizzle migrator without losing data', async () => {
      // Arrange
      const [first] = realConfig(1).journal.entries;

      sqlite.exec(realConfig(1).migrations.m0000);
      sqlite.exec(`CREATE TABLE __drizzle_migrations (
        id SERIAL PRIMARY KEY, hash text NOT NULL, created_at numeric);
        INSERT INTO __drizzle_migrations (hash, created_at) VALUES ('', ${first.when});
        INSERT INTO exercises VALUES (5, 'My press', 'Gym', 'Barbell', '["CHEST"]', NULL, 1, 2);`);

      // Act
      await runMigrations(realConfig());

      // Assert
      expect(records().map(({ created_at }) => created_at)).toEqual(
        journal.entries.map(({ when }) => when),
      );
      expect(
        select(`SELECT e.id, e.name, d.name AS discipline, q.name AS equipment, m.name AS muscle
          FROM exercises e
          JOIN disciplines d ON d.id = e.discipline_id
          JOIN equipment q ON q.id = e.equipment_id
          JOIN exercise_muscles em ON em.exercise_id = e.id
          JOIN muscles m ON m.id = em.muscle_id`),
      ).toEqual([
        { id: 5, name: 'My press', discipline: 'Gym', equipment: 'Barbell', muscle: 'Chest' },
      ]);
      expect(select('PRAGMA foreign_key_check')).toEqual([]);
    });

    it('should not change an up-to-date install', async () => {
      // Arrange
      await runMigrations(realConfig());
      const schema = select('SELECT name, sql FROM sqlite_master');

      // Act
      await runMigrations(realConfig());

      // Assert
      expect(select('SELECT name, sql FROM sqlite_master')).toEqual(schema);
      expect(records()).toHaveLength(journal.entries.length);
    });
  });
});
