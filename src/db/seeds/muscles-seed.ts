import { eq } from 'drizzle-orm';

// Deep import on purpose: the src/shared/utils barrel also exports createStyles, which pulls in
// the theme (ThemeProvider → src/shared/utils) and would create an import cycle with src/db.
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { db } from '../index';
import { muscles } from '../schema';

const MUSCLE_GROUPS = {
  Arms: ['Biceps', 'Triceps', 'Forearms'],
  Legs: ['Quadriceps', 'Hamstrings', 'Glutes', 'Calves', 'Hip Flexors'],
  Back: ['Lats', 'Traps', 'Erector Spinae'],
  Core: ['Abdominals', 'Obliques', 'Transverse Abdominis'],
  Chest: ['Upper Chest', 'Lower Chest', 'Serratus Anterior'],
  Shoulders: ['Front Deltoids', 'Side Deltoids', 'Rear Deltoids'],
  'Full Body': [],
  Neck: ['Sternocleidomastoid', 'Splenius'],
} as const;

export const seedMuscles = async (): Promise<void> => {
  if (storage.getBoolean(MMKV_KEYS.MUSCLES_SEEDED_V2)) return;

  for (const [parentName, children] of Object.entries(MUSCLE_GROUPS)) {
    const parent = await db
      .insert(muscles)
      .values({ name: parentName })
      .onConflictDoNothing()
      .returning();
    const existingParents = await db.select().from(muscles).where(eq(muscles.name, parentName));
    const parentId = parent[0]?.id ?? existingParents[0].id;

    for (const name of children) {
      await db.insert(muscles).values({ name, parentId }).onConflictDoNothing();
    }
  }

  storage.set(MMKV_KEYS.MUSCLES_SEEDED_V2, true);
};
