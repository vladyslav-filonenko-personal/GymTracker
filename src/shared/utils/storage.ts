import { MMKV } from 'react-native-mmkv';

export const MMKV_KEYS = {
  THEME: 'theme',
  EXERCISES_SEEDED: 'exercises_seeded',
  DISCIPLINES_SEEDED: 'disciplines_seeded',
  EQUIPMENT_SEEDED: 'equipment_seeded',
  MUSCLES_SEEDED: 'muscles_seeded',
  TRACKING_METRICS_SEEDED: 'tracking_metrics_seeded',
} as const;

export const storage = new MMKV({ id: 'gymtracker' });
