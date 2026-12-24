import { open } from '@op-engineering/op-sqlite';
import { drizzle } from 'drizzle-orm/op-sqlite';

import * as schema from './schema';
import {
  seedDisciplines,
  seedEquipment,
  seedExercises,
  seedMuscles,
  seedTrackingMetrics,
  seedWorkouts,
} from './seeds';

const client = open({ name: 'gymtracker.db' });

export const db = drizzle(client, { schema });

// Not `db.transaction`: drizzle's op-sqlite driver does not wait for an async callback, so it commits
// before the writes finish and never rolls them back. op-sqlite waits, and runs one transaction at a time.
// Queries inside `work` use `db` as usual, because there is only one connection.
export const runInTransaction = <T>(work: () => Promise<T>): Promise<T> => {
  let result: T;

  return client
    .transaction(async () => {
      result = await work();
    })
    .then(() => result);
};

export const initializeDatabase = async (): Promise<void> => {
  // SQLite ignores this pragma inside a transaction, and with it on, a migration that recreates a table
  // could cascade-delete child rows. So it runs here: after the migrations and before any write.
  await client.execute('PRAGMA foreign_keys = ON');

  await seedDisciplines();
  await seedEquipment();
  await seedMuscles();
  await seedTrackingMetrics();
  await seedExercises();
  await seedWorkouts();
};
