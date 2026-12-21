import { asc, desc, eq } from 'drizzle-orm';
import { alias } from 'drizzle-orm/sqlite-core';

import { db } from '../index';
import { disciplines, equipment, exerciseMuscles, exercises, muscles } from '../schema';
import type { Exercise, ExerciseMuscleDetails, ExerciseWithDetails, NewExercise } from '../schema';

const muscleGroups = alias(muscles, 'muscle_groups');

export const exercisesRepository = {
  findAll: (): Promise<Exercise[]> =>
    db.select().from(exercises).orderBy(desc(exercises.createdAt)),

  findAllWithDetails: async (): Promise<ExerciseWithDetails[]> => {
    const rows = await db
      .select({
        exercise: exercises,
        disciplineName: disciplines.name,
        equipmentName: equipment.name,
      })
      .from(exercises)
      .innerJoin(disciplines, eq(exercises.disciplineId, disciplines.id))
      .innerJoin(equipment, eq(exercises.equipmentId, equipment.id))
      .orderBy(desc(exercises.createdAt));
    const muscleRows = await db
      .select({
        exerciseId: exerciseMuscles.exerciseId,
        id: muscles.id,
        name: muscles.name,
        parentId: muscles.parentId,
        parentName: muscleGroups.name,
      })
      .from(exerciseMuscles)
      .innerJoin(muscles, eq(exerciseMuscles.muscleId, muscles.id))
      .leftJoin(muscleGroups, eq(muscles.parentId, muscleGroups.id))
      .orderBy(asc(muscles.id));

    const musclesByExercise = new Map<number, ExerciseMuscleDetails[]>();

    for (const { exerciseId, parentName, ...muscle } of muscleRows) {
      musclesByExercise.set(exerciseId, [
        ...(musclesByExercise.get(exerciseId) ?? []),
        { ...muscle, groupName: parentName ?? muscle.name },
      ]);
    }

    return rows.map(({ exercise, disciplineName, equipmentName }) => ({
      ...exercise,
      disciplineName,
      equipmentName,
      muscles: musclesByExercise.get(exercise.id) ?? [],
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
