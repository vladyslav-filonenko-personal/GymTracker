import { eq } from 'drizzle-orm';

// Deep import on purpose: the src/shared/utils barrel also exports createStyles, which pulls in
// the theme (ThemeProvider → src/shared/utils) and would create an import cycle with src/db.
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { db, runInTransaction } from '../index';
import { exercises, workoutExercises, workoutExerciseSets, workouts } from '../schema';

interface SeedWorkout {
  name: string;
  exercises: [name: string, weight: number | null][]; // kilograms, null = bodyweight
}

const SETS_PER_EXERCISE = 3;
const REST_BETWEEN_SETS = 90; // seconds
const REST_AFTER_EXERCISE = 180; // seconds

const SEED_WORKOUTS: SeedWorkout[] = [
  {
    name: 'Push Day',
    exercises: [
      ['Barbell Bench Press', 40],
      ['Incline Dumbbell Press', 14],
      ['Overhead Press', 25],
      ['Dumbbell Lateral Raise', 6],
      ['Tricep Rope Pushdown', 15],
    ],
  },
  {
    name: 'Pull Day',
    exercises: [
      ['Pull-Up', null],
      ['Barbell Row', 40],
      ['Lat Pulldown', 40],
      ['Cable Face Pull', 15],
      ['Barbell Bicep Curl', 20],
    ],
  },
  {
    name: 'Leg Day',
    exercises: [
      ['Barbell Back Squat', 50],
      ['Romanian Deadlift', 50],
      ['Leg Press', 80],
      ['Leg Curl', 25],
    ],
  },
];

const createWorkout = async (seed: SeedWorkout): Promise<void> => {
  const createdAt = Date.now();
  const workout = (
    await db
      .insert(workouts)
      .values({ name: seed.name, createdAt, updatedAt: createdAt })
      .returning()
  )[0];

  for (const [exerciseOrder, [exerciseName, weight]] of seed.exercises.entries()) {
    const exercise = (await db.select().from(exercises).where(eq(exercises.name, exerciseName)))[0];

    if (!exercise) {
      throw new Error(`Missing exercise "${exerciseName}" for seeded workout "${seed.name}"`);
    }

    const workoutExercise = (
      await db
        .insert(workoutExercises)
        .values({ order: exerciseOrder, exerciseId: exercise.id, workoutId: workout.id })
        .returning()
    )[0];

    for (let order = 0; order < SETS_PER_EXERCISE; order++) {
      const isLastSet = order === SETS_PER_EXERCISE - 1;

      await db.insert(workoutExerciseSets).values({
        order,
        restTime: isLastSet ? REST_AFTER_EXERCISE : REST_BETWEEN_SETS,
        weight,
        workoutExerciseId: workoutExercise.id,
      });
    }
  }
};

export const seedWorkouts = async (): Promise<void> => {
  if (storage.getBoolean(MMKV_KEYS.WORKOUTS_SEEDED)) return;

  for (const seed of SEED_WORKOUTS) {
    // One transaction per workout: if the app closes halfway, a workout is either complete or absent,
    // so the check by name is enough for the next start to add only the missing ones.
    await runInTransaction(async () => {
      const existing = await db.select().from(workouts).where(eq(workouts.name, seed.name));

      if (!existing[0]) await createWorkout(seed);
    });
  }

  storage.set(MMKV_KEYS.WORKOUTS_SEEDED, true);
};
