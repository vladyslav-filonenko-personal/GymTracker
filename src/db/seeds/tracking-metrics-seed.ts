import { eq } from 'drizzle-orm';

import { MMKV_KEYS, storage } from 'src/shared/utils/storage';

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
