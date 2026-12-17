import { eq } from 'drizzle-orm';

// Deep import on purpose: the src/shared/utils barrel also exports createStyles, which pulls in
// the theme (ThemeProvider → src/shared/utils) and would create an import cycle with src/db.
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { db } from '../index';
import { disciplines } from '../schema';

const DISCIPLINES = [
  'Fitness / Bodybuilding',
  'Calisthenics',
  'Powerlifting',
  'Olympic Weightlifting / Strength',
  'No discipline',
] as const;

export const seedDisciplines = async (): Promise<void> => {
  if (storage.getBoolean(MMKV_KEYS.DISCIPLINES_SEEDED)) return;

  for (const name of DISCIPLINES) {
    const existing = await db.select().from(disciplines).where(eq(disciplines.name, name));

    if (!existing[0]) {
      await db.insert(disciplines).values({ name });
    }
  }

  storage.set(MMKV_KEYS.DISCIPLINES_SEEDED, true);
};
