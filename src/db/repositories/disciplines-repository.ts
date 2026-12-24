import { asc, eq } from 'drizzle-orm';

import { db } from '../index';
import { disciplines } from '../schema';
import type { Discipline } from '../schema';

export const disciplinesRepository = {
  findAll: (): Promise<Discipline[]> =>
    db.select().from(disciplines).orderBy(asc(disciplines.name)),

  findById: (id: number): Promise<Discipline | undefined> =>
    db
      .select()
      .from(disciplines)
      .where(eq(disciplines.id, id))
      .then(rows => rows[0]),
};
