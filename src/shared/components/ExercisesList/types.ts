import type { ExerciseWithDetails } from 'src/db/schema';

export interface ExercisesSection {
  disciplineId: number;
  title: string;
  exercises: ExerciseWithDetails[];
}

export interface SectionRow {
  type: 'section';
  disciplineId: number;
  title: string;
  count: number;
  isExpanded: boolean;
}

export interface ExerciseRow {
  type: 'exercise';
  exercise: ExerciseWithDetails;
}

export type ExercisesListRow = SectionRow | ExerciseRow;
