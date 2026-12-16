import { asc } from 'drizzle-orm';

import { db } from '../index';
import { equipment } from '../schema';
import type { Equipment } from '../schema';

export const equipmentRepository = {
  findAll: (): Promise<Equipment[]> => db.select().from(equipment).orderBy(asc(equipment.name)),

  create: async (name: string): Promise<Equipment> => {
    const normalizedName = name.trim();
    const existing = (await db.select().from(equipment)).find(
      item => item.name.toLowerCase() === normalizedName.toLowerCase(),
    );

    if (existing) return existing;

    return (await db.insert(equipment).values({ name: normalizedName }).returning())[0];
  },
};
