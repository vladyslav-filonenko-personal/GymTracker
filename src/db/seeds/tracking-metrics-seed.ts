import { eq } from 'drizzle-orm';

// Deep import on purpose: the src/shared/utils barrel also exports createStyles, which pulls in
// the theme (ThemeProvider → src/shared/utils) and would create an import cycle with src/db.
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { db } from '../index';
import { exercises, trackingMetrics } from '../schema';

const TRACKING_METRICS = ['reps', 'time', 'distance'] as const;

// Seeded by earlier versions, replaced by 'reps'.
const LEGACY_METRIC_NAME = 'nothing';

const replaceLegacyMetric = async (): Promise<void> => {
  const legacy = (
    await db.select().from(trackingMetrics).where(eq(trackingMetrics.name, LEGACY_METRIC_NAME))
  )[0];

  if (!legacy) return;

  const reps = (await db.select().from(trackingMetrics).where(eq(trackingMetrics.name, 'reps')))[0];

  await db
    .update(exercises)
    .set({ trackingMetricId: reps.id })
    .where(eq(exercises.trackingMetricId, legacy.id));
  await db.delete(trackingMetrics).where(eq(trackingMetrics.id, legacy.id));
};

export const seedTrackingMetrics = async (): Promise<void> => {
  if (storage.getBoolean(MMKV_KEYS.TRACKING_METRICS_SEEDED_V2)) return;

  for (const name of TRACKING_METRICS) {
    const existing = await db.select().from(trackingMetrics).where(eq(trackingMetrics.name, name));

    if (!existing[0]) {
      await db.insert(trackingMetrics).values({ name });
    }
  }

  await replaceLegacyMetric();

  storage.set(MMKV_KEYS.TRACKING_METRICS_SEEDED_V2, true);
};
