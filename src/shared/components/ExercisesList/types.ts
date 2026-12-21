import type { ExerciseWithDetails } from 'src/db/schema';

import type { FILTER_TYPES } from './constants';

export type FilterType = (typeof FILTER_TYPES)[number];

// Ids of the selected values of each type.
export type ExerciseFilters = Readonly<Record<FilterType, ReadonlySet<number>>>;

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
