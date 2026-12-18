import { eq } from 'drizzle-orm';

// Deep import on purpose: the src/shared/utils barrel also exports createStyles, which pulls in
// the theme (ThemeProvider → src/shared/utils) and would create an import cycle with src/db.
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { db } from '../index';
import { trackingMetrics } from '../schema';

const TRACKING_METRICS = ['reps', 'time', 'distance', 'nothing'] as const;

export const seedTrackingMetrics = async (): Promise<void> => {
  if (storage.getBoolean(MMKV_KEYS.TRACKING_METRICS_SEEDED)) return;

  for (const name of TRACKING_METRICS) {
    const existing = await db.select().from(trackingMetrics).where(eq(trackingMetrics.name, name));

    if (!existing[0]) {
      await db.insert(trackingMetrics).values({ name });
    }
  }

  storage.set(MMKV_KEYS.TRACKING_METRICS_SEEDED, true);
};
