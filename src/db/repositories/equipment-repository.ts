import { asc } from 'drizzle-orm';

import { db } from '../index';
import { equipment } from '../schema';
import type { Equipment } from '../schema';

export const equipmentRepository = {
  findAll: (): Promise<Equipment[]> => db.select().from(equipment).orderBy(asc(equipment.name)),
};
