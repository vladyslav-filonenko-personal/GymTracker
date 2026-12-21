import type { Discipline, Equipment, Muscle } from 'src/db/schema';

export interface MuscleGroup {
  id: number;
  name: string;
  muscles: Muscle[];
}

export interface FilterOptions {
  disciplines: Discipline[];
  muscleGroups: MuscleGroup[];
  equipment: Equipment[];
}
