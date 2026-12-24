import { open } from '@op-engineering/op-sqlite';
import { drizzle } from 'drizzle-orm/op-sqlite';

import * as schema from './schema';
import {
  seedDisciplines,
  seedEquipment,
  seedExercises,
  seedMuscles,
  seedTrackingMetrics,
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
  await seedDisciplines();
  await seedEquipment();
  await seedMuscles();
  await seedTrackingMetrics();
  await seedExercises();
};
