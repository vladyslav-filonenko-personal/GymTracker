import type { Muscle } from 'src/db/schema';

export interface MuscleGroup {
  id: number;
  name: string;
  muscles: Muscle[];
}
