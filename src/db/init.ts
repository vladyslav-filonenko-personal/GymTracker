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

export const initializeDatabase = async (): Promise<void> => {
  await seedDisciplines();
  await seedEquipment();
  await seedMuscles();
  await seedTrackingMetrics();
  await seedExercises();
};
