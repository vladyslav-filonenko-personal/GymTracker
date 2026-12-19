import { and, eq } from 'drizzle-orm';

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
  ['Barbell Bench Press', 'Strength training', 'Barbell', ['Chest', 'Triceps'], 'reps'],
  [
    'Incline Dumbbell Press',
    'Strength training',
    'Dumbbell',
    ['Upper Chest', 'Front Deltoids'],
    'reps',
  ],
  ['Push-Up', 'Calisthenics', 'Bodyweight', ['Chest', 'Triceps', 'Abdominals'], 'reps'],
  ['Barbell Back Squat', 'Strength training', 'Barbell', ['Quadriceps', 'Glutes'], 'reps'],
  ['Leg Press', 'Strength training', 'Leg Press Machine', ['Quadriceps', 'Glutes'], 'reps'],
  ['Bulgarian Split Squat', 'Strength training', 'Dumbbell', ['Quadriceps', 'Glutes'], 'reps'],
  [
    'Conventional Deadlift',
    'Strength training',
    'Barbell',
    ['Hamstrings', 'Glutes', 'Erector Spinae'],
    'reps',
  ],
  ['Romanian Deadlift', 'Strength training', 'Barbell', ['Hamstrings', 'Glutes'], 'reps'],
  ['Leg Curl', 'Strength training', 'Leg Curl Machine', ['Hamstrings'], 'reps'],
  ['Pull-Up', 'Calisthenics', 'Bodyweight', ['Lats', 'Biceps'], 'reps'],
  ['Barbell Row', 'Strength training', 'Barbell', ['Lats', 'Biceps'], 'reps'],
  ['Lat Pulldown', 'Strength training', 'Cable Machine', ['Lats', 'Biceps'], 'reps'],
  ['Overhead Press', 'Strength training', 'Barbell', ['Front Deltoids', 'Triceps'], 'reps'],
  ['Dumbbell Lateral Raise', 'Strength training', 'Dumbbell', ['Side Deltoids'], 'reps'],
  ['Cable Face Pull', 'Strength training', 'Cable Machine', ['Rear Deltoids', 'Traps'], 'reps'],
  ['Barbell Bicep Curl', 'Strength training', 'Barbell', ['Biceps'], 'reps'],
  ['Dumbbell Hammer Curl', 'Strength training', 'Dumbbell', ['Biceps', 'Forearms'], 'reps'],
  ['Cable Overhead Tricep Extension', 'Strength training', 'Cable Machine', ['Triceps'], 'reps'],
  ['Tricep Rope Pushdown', 'Strength training', 'Cable Machine', ['Triceps'], 'reps'],
  ['Plank', 'Calisthenics', 'Bodyweight', ['Abdominals'], 'time'],
  ['Hanging Knee Raise', 'Calisthenics', 'Bodyweight', ['Abdominals', 'Hip Flexors'], 'reps'],
  ['Bear Crawl', 'Calisthenics', 'Bodyweight', ['Full Body'], 'distance'],
  ['Treadmill Run', 'Cardio', 'Treadmill', ['Quadriceps', 'Hamstrings', 'Calves'], 'distance'],
  ['Outdoor Run', 'Cardio', 'Bodyweight', ['Quadriceps', 'Hamstrings', 'Calves'], 'distance'],
  ['Stationary Cycling', 'Cardio', 'Stationary Bike', ['Quadriceps', 'Calves'], 'time'],
  ['Jump Rope', 'Cardio', 'Jump Rope', ['Calves', 'Forearms'], 'time'],
  ['Burpee', 'Cardio', 'Bodyweight', ['Full Body'], 'reps'],
  ['Hip Flexor Stretch', 'Mobility / Stretching', 'Bodyweight', ['Hip Flexors'], 'time'],
  ['Standing Hamstring Stretch', 'Mobility / Stretching', 'Bodyweight', ['Hamstrings'], 'time'],
  ["World's Greatest Stretch", 'Mobility / Stretching', 'Bodyweight', ['Full Body'], 'reps'],
  ["Farmer's Carry", 'Other', 'Kettlebell', ['Full Body'], 'distance'],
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

// Earlier versions seeded Plank under 'Strength training'.
const correctPlankDiscipline = async (): Promise<void> => {
  const strength = (
    await db.select().from(disciplines).where(eq(disciplines.name, 'Strength training'))
  )[0];
  const calisthenics = (
    await db.select().from(disciplines).where(eq(disciplines.name, 'Calisthenics'))
  )[0];

  await db
    .update(exercises)
    .set({ disciplineId: calisthenics.id })
    .where(and(eq(exercises.name, 'Plank'), eq(exercises.disciplineId, strength.id)));
};

// Earlier versions seeded Barbell Bench Press with 'Upper Chest' instead of 'Chest'.
const correctBenchPressMuscle = async (): Promise<void> => {
  const benchPress = (
    await db.select().from(exercises).where(eq(exercises.name, 'Barbell Bench Press'))
  )[0];
  const upperChest = (await db.select().from(muscles).where(eq(muscles.name, 'Upper Chest')))[0];
  const chest = (await db.select().from(muscles).where(eq(muscles.name, 'Chest')))[0];
  const isUpperChestLink = and(
    eq(exerciseMuscles.exerciseId, benchPress.id),
    eq(exerciseMuscles.muscleId, upperChest.id),
  );
  const link = (await db.select().from(exerciseMuscles).where(isUpperChestLink))[0];

  if (!link) return;

  await db
    .insert(exerciseMuscles)
    .values({ exerciseId: benchPress.id, muscleId: chest.id })
    .onConflictDoNothing();
  await db.delete(exerciseMuscles).where(isUpperChestLink);
};

export const seedExercises = async (): Promise<void> => {
  if (storage.getBoolean(MMKV_KEYS.EXERCISES_SEEDED_V4)) return;

  for (const seed of SEED_EXERCISES) {
    const existing = await db.select().from(exercises).where(eq(exercises.name, seed.name));

    if (existing[0]) continue;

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

  await correctPlankDiscipline();
  await correctBenchPressMuscle();

  storage.set(MMKV_KEYS.EXERCISES_SEEDED_V4, true);
};
