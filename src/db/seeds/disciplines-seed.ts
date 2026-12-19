import { eq } from 'drizzle-orm';

// Deep import on purpose: the src/shared/utils barrel also exports createStyles, which pulls in
// the theme (ThemeProvider → src/shared/utils) and would create an import cycle with src/db.
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { db } from '../index';
import { disciplines, exercises } from '../schema';

const DISCIPLINES = [
  'Strength training',
  'Calisthenics',
  'Cardio',
  'Mobility / Stretching',
  'Other',
] as const;

// Names seeded by earlier versions, mapped to the discipline that replaces them.
const LEGACY_DISCIPLINES: Record<string, (typeof DISCIPLINES)[number]> = {
  'Fitness / Bodybuilding': 'Strength training',
  Powerlifting: 'Strength training',
  'Olympic Weightlifting / Strength': 'Strength training',
  'No discipline': 'Other',
};

const replaceLegacyDisciplines = async (): Promise<void> => {
  for (const [legacyName, name] of Object.entries(LEGACY_DISCIPLINES)) {
    const legacy = (await db.select().from(disciplines).where(eq(disciplines.name, legacyName)))[0];

    if (!legacy) continue;

    const replacement = (await db.select().from(disciplines).where(eq(disciplines.name, name)))[0];

    await db
      .update(exercises)
      .set({ disciplineId: replacement.id })
      .where(eq(exercises.disciplineId, legacy.id));
    await db.delete(disciplines).where(eq(disciplines.id, legacy.id));
  }
};

export const seedDisciplines = async (): Promise<void> => {
  if (storage.getBoolean(MMKV_KEYS.DISCIPLINES_SEEDED_V2)) return;

  for (const name of DISCIPLINES) {
    const existing = await db.select().from(disciplines).where(eq(disciplines.name, name));

    if (!existing[0]) {
      await db.insert(disciplines).values({ name });
    }
  }

  await replaceLegacyDisciplines();

  storage.set(MMKV_KEYS.DISCIPLINES_SEEDED_V2, true);
};
