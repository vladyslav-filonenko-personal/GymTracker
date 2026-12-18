import { desc, eq } from 'drizzle-orm';

import { db } from '../index';
import { equipment, exerciseMuscles, exercises, muscles } from '../schema';
import type { Exercise, ExerciseWithDetails, NewExercise } from '../schema';

export const exercisesRepository = {
  findAll: (): Promise<Exercise[]> =>
    db.select().from(exercises).orderBy(desc(exercises.createdAt)),

  findAllWithDetails: async (): Promise<ExerciseWithDetails[]> => {
    const rows = await db
      .select({ exercise: exercises, equipmentName: equipment.name })
      .from(exercises)
      .innerJoin(equipment, eq(exercises.equipmentId, equipment.id))
      .orderBy(desc(exercises.createdAt));
    const muscleRows = await db
      .select({ exerciseId: exerciseMuscles.exerciseId, name: muscles.name })
      .from(exerciseMuscles)
      .innerJoin(muscles, eq(exerciseMuscles.muscleId, muscles.id));

    const musclesByExercise = new Map<number, string[]>();

    for (const { exerciseId, name } of muscleRows) {
      musclesByExercise.set(exerciseId, [...(musclesByExercise.get(exerciseId) ?? []), name]);
    }

    return rows.map(({ exercise, equipmentName }) => ({
      ...exercise,
      equipmentName,
      muscleNames: musclesByExercise.get(exercise.id) ?? [],
    }));
  },

  findById: (id: number): Promise<Exercise | undefined> =>
    db
      .select()
      .from(exercises)
      .where(eq(exercises.id, id))
      .then(r => r[0]),

  create: (data: NewExercise): Promise<Exercise> =>
    db
      .insert(exercises)
      .values(data)
      .returning()
      .then(r => r[0]),

  createWithMuscles: (data: NewExercise, muscleIds: number[]): Promise<Exercise> =>
    db.transaction(async tx => {
      const exercise = (await tx.insert(exercises).values(data).returning())[0];

      for (const muscleId of [...new Set(muscleIds)]) {
        await tx.insert(exerciseMuscles).values({ exerciseId: exercise.id, muscleId });
      }

      return exercise;
    }),

  update: (id: number, data: Partial<NewExercise>): Promise<Exercise> =>
    db
      .update(exercises)
      .set({ ...data, updatedAt: Date.now() })
      .where(eq(exercises.id, id))
      .returning()
      .then(r => r[0]),

  delete: (id: number): Promise<void> =>
    db
      .delete(exercises)
      .where(eq(exercises.id, id))
      .then(() => undefined),
};
