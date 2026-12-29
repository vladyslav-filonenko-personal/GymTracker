import type { Colors } from 'src/shared/theme';

// Keys are the names of the main muscle groups in the database (see the seed_data migration).
export const MUSCLE_GROUP_COLOR_KEYS: Partial<Record<string, keyof Colors['muscleGroup']>> = {
  Back: 'back',
  Chest: 'chest',
  Core: 'core',
  Arms: 'arms',
  Legs: 'legs',
  Shoulders: 'shoulders',
  Neck: 'neck',
  'Full Body': 'fullBody',
};
