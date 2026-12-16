import { asc } from 'drizzle-orm';

import { db } from '../index';
import { muscles } from '../schema';
import type { Muscle } from '../schema';

export const musclesRepository = {
  findAll: (): Promise<Muscle[]> => db.select().from(muscles).orderBy(asc(muscles.name)),
};
