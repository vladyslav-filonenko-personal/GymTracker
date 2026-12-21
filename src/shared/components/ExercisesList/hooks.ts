import { useMemo, useState } from 'react';

import type { ExerciseWithDetails } from 'src/db/schema';

import { buildRows, groupByDiscipline } from './helpers';
import type { ExercisesListRow } from './types';

interface UseExercisesListResult {
  rows: ExercisesListRow[];
  toggleSection: (disciplineId: number) => void;
}

export const useExercisesList = (exercises: ExerciseWithDetails[]): UseExercisesListResult => {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<number>>(new Set());
  const sections = useMemo(() => groupByDiscipline(exercises), [exercises]);
  const rows = useMemo(() => buildRows(sections, expandedIds), [sections, expandedIds]);

  const toggleSection = (disciplineId: number): void => {
    setExpandedIds(current => {
      const next = new Set(current);

      if (!next.delete(disciplineId)) {
        next.add(disciplineId);
      }

      return next;
    });
  };

  return { rows, toggleSection };
};
