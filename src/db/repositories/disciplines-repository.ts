import { asc, eq } from 'drizzle-orm';

import { db } from '../index';
import { disciplines } from '../schema';
import type { Discipline } from '../schema';

export const disciplinesRepository = {
  findAll: (): Promise<Discipline[]> =>
    db.select().from(disciplines).orderBy(asc(disciplines.name)),

  create: async (name: string): Promise<Discipline> => {
    const normalizedName = name.trim();
    const existing = (await db.select().from(disciplines)).find(
      discipline => discipline.name.toLowerCase() === normalizedName.toLowerCase(),
    );

    if (existing) return existing;

    return (await db.insert(disciplines).values({ name: normalizedName }).returning())[0];
  },

  findById: (id: number): Promise<Discipline | undefined> =>
    db
      .select()
      .from(disciplines)
      .where(eq(disciplines.id, id))
      .then(rows => rows[0]),
};
