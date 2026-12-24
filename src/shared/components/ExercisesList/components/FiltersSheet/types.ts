import type { Discipline, Equipment } from 'src/db/schema';
import type { MuscleGroup } from 'src/shared/components/MuscleGroupCard';

export interface FilterOptions {
  disciplines: Discipline[];
  muscleGroups: MuscleGroup[];
  equipment: Equipment[];
}
