import { eq } from 'drizzle-orm';

// Deep import on purpose: the src/shared/utils barrel also exports createStyles, which pulls in
// the theme (ThemeProvider → src/shared/utils) and would create an import cycle with src/db.
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { db } from '../index';
import { equipment } from '../schema';

const EQUIPMENT = [
  'Barbell',
  'Dumbbell',
  'Kettlebell',
  'Weight Plate',
  'Smith Machine',
  'Cable Machine',
  'Chest Press Machine',
  'Pec Delt Machine',
  'Lat Pulldown Machine',
  'Seated Row Machine',
  'Leg Extension Machine',
  'Leg Curl Machine',
  'Leg Press Machine',
  'Glute Ham Raise Machine',
  'Adductor Machine',
  'Abductor Machine',
  'Treadmill',
  'Stationary Bike',
  'Resistance Bands',
  'TRX',
  'Jump Rope',
  'Medicine Ball',
  'Battle Ropes',
  'Weighted Vest',
  'Ab Wheel',
  'Stability Ball',
  'Other',
  'None',
];

export const seedEquipment = async (): Promise<void> => {
  if (storage.getBoolean(MMKV_KEYS.EQUIPMENT_SEEDED)) return;

  for (const name of EQUIPMENT) {
    const existing = await db.select().from(equipment).where(eq(equipment.name, name));

    if (!existing[0]) {
      await db.insert(equipment).values({ name });
    }
  }

  storage.set(MMKV_KEYS.EQUIPMENT_SEEDED, true);
};
