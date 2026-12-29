import { MMKV } from 'react-native-mmkv';

export const MMKV_KEYS = {
  THEME: 'theme',
  EXERCISES_SEEDED_V4: 'exercises_seeded_v4',
  DISCIPLINES_SEEDED_V2: 'disciplines_seeded_v2',
  EQUIPMENT_SEEDED_V3: 'equipment_seeded_v3',
  MUSCLES_SEEDED_V2: 'muscles_seeded_v2',
  TRACKING_METRICS_SEEDED_V2: 'tracking_metrics_seeded_v2',
  WORKOUTS_SEEDED: 'workouts_seeded',
} as const;

export const storage = new MMKV({ id: 'gymtracker' });
