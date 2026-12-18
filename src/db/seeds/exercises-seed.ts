import { eq } from 'drizzle-orm';

// Deep import on purpose: the src/shared/utils barrel also exports createStyles, which pulls in
// the theme (ThemeProvider → src/shared/utils) and would create an import cycle with src/db.
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { db } from '../index';
import {
  disciplines,
  equipment,
  exerciseMuscles,
  exercises,
  muscles,
  trackingMetrics,
} from '../schema';

interface SeedExercise {
  name: string;
  discipline: string;
  equipment: string;
  muscles: string[];
  trackingMetric: string;
  description: string;
}

type SeedTuple = [string, string, string, string[], string];

const SEED_TUPLES: SeedTuple[] = [
  ['Barbell Bench Press', 'Fitness / Bodybuilding', 'Barbell', ['Upper Chest', 'Triceps'], 'reps'],
  [
    'Incline Dumbbell Press',
    'Fitness / Bodybuilding',
    'Dumbbell',
    ['Upper Chest', 'Front Deltoids'],
    'reps',
  ],
  ['Push-Up', 'Calisthenics', 'None', ['Chest', 'Triceps', 'Abdominals'], 'reps'],
  ['Barbell Back Squat', 'Powerlifting', 'Barbell', ['Quadriceps', 'Glutes'], 'reps'],
  ['Leg Press', 'Fitness / Bodybuilding', 'Leg Press Machine', ['Quadriceps', 'Glutes'], 'reps'],
  ['Bulgarian Split Squat', 'Fitness / Bodybuilding', 'Dumbbell', ['Quadriceps', 'Glutes'], 'reps'],
  [
    'Conventional Deadlift',
    'Powerlifting',
    'Barbell',
    ['Hamstrings', 'Glutes', 'Erector Spinae'],
    'reps',
  ],
  ['Romanian Deadlift', 'Fitness / Bodybuilding', 'Barbell', ['Hamstrings', 'Glutes'], 'reps'],
  ['Leg Curl', 'Fitness / Bodybuilding', 'Leg Curl Machine', ['Hamstrings'], 'reps'],
  ['Pull-Up', 'Calisthenics', 'None', ['Lats', 'Biceps'], 'reps'],
  ['Barbell Row', 'Fitness / Bodybuilding', 'Barbell', ['Lats', 'Biceps'], 'reps'],
  ['Lat Pulldown', 'Fitness / Bodybuilding', 'Cable Machine', ['Lats', 'Biceps'], 'reps'],
  ['Overhead Press', 'Powerlifting', 'Barbell', ['Front Deltoids', 'Triceps'], 'reps'],
  ['Dumbbell Lateral Raise', 'Fitness / Bodybuilding', 'Dumbbell', ['Side Deltoids'], 'reps'],
  [
    'Cable Face Pull',
    'Fitness / Bodybuilding',
    'Cable Machine',
    ['Rear Deltoids', 'Traps'],
    'reps',
  ],
  ['Barbell Bicep Curl', 'Fitness / Bodybuilding', 'Barbell', ['Biceps'], 'reps'],
  ['Dumbbell Hammer Curl', 'Fitness / Bodybuilding', 'Dumbbell', ['Biceps', 'Forearms'], 'reps'],
  [
    'Cable Overhead Tricep Extension',
    'Fitness / Bodybuilding',
    'Cable Machine',
    ['Triceps'],
    'reps',
  ],
  ['Tricep Rope Pushdown', 'Fitness / Bodybuilding', 'Cable Machine', ['Triceps'], 'reps'],
  ['Plank', 'Fitness / Bodybuilding', 'None', ['Abdominals'], 'time'],
  ['Hanging Knee Raise', 'Calisthenics', 'None', ['Abdominals', 'Hip Flexors'], 'reps'],
];

const SEED_EXERCISES: SeedExercise[] = SEED_TUPLES.map(
  ([name, discipline, equipmentName, targetMuscles, trackingMetric]) => ({
    name,
    discipline,
    equipment: equipmentName,
    muscles: targetMuscles,
    trackingMetric,
    description: '',
  }),
);

export const seedExercises = async (): Promise<void> => {
  if (storage.getBoolean(MMKV_KEYS.EXERCISES_SEEDED)) return;

  for (const seed of SEED_EXERCISES) {
    const discipline = (
      await db.select().from(disciplines).where(eq(disciplines.name, seed.discipline))
    )[0];
    const equipmentValue = (
      await db.select().from(equipment).where(eq(equipment.name, seed.equipment))
    )[0];
    const trackingMetric = (
      await db.select().from(trackingMetrics).where(eq(trackingMetrics.name, seed.trackingMetric))
    )[0];

    if (!discipline || !equipmentValue || !trackingMetric) {
      throw new Error(`Missing reference data for seeded exercise "${seed.name}"`);
    }

    const createdAt = Date.now();
    const exercise = (
      await db
        .insert(exercises)
        .values({
          name: seed.name,
          disciplineId: discipline.id,
          equipmentId: equipmentValue.id,
          trackingMetricId: trackingMetric.id,
          description: seed.description,
          createdAt,
          updatedAt: createdAt,
        })
        .returning()
    )[0];

    for (const muscleName of seed.muscles) {
      const muscle = (await db.select().from(muscles).where(eq(muscles.name, muscleName)))[0];

      if (!muscle) {
        throw new Error(`Missing seeded muscle "${muscleName}" for exercise "${seed.name}"`);
      }

      await db.insert(exerciseMuscles).values({ exerciseId: exercise.id, muscleId: muscle.id });
    }
  }

  storage.set(MMKV_KEYS.EXERCISES_SEEDED, true);
};
