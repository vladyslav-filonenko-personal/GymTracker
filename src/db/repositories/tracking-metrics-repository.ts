import { asc } from 'drizzle-orm';

import { db } from '../index';
import { trackingMetrics } from '../schema';
import type { TrackingMetric } from '../schema';

export const trackingMetricsRepository = {
  findAll: (): Promise<TrackingMetric[]> =>
    db.select().from(trackingMetrics).orderBy(asc(trackingMetrics.id)),
};
