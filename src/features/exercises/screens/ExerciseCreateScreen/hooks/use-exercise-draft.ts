import { useState } from 'react';

import { createEmptyDraft } from '../helpers';
import type { ExerciseDraft } from '../types';

interface UseExerciseDraftResult {
  draft: ExerciseDraft;
  setName: (name: string) => void;
  selectDiscipline: (disciplineId: number) => void;
  selectEquipment: (equipmentId: number) => void;
  selectMuscles: (muscleIds: ReadonlySet<number>) => void;
  selectTrackingMetric: (trackingMetricId: number) => void;
}

// The values of the form. It starts empty each time the screen opens.
export const useExerciseDraft = (): UseExerciseDraftResult => {
  const [draft, setDraft] = useState<ExerciseDraft>(createEmptyDraft);

  const updateDraft = (changes: Partial<ExerciseDraft>): void =>
    setDraft(current => ({ ...current, ...changes }));

  return {
    draft,
    setName: name => updateDraft({ name }),
    selectDiscipline: disciplineId => updateDraft({ disciplineId }),
    selectEquipment: equipmentId => updateDraft({ equipmentId }),
    selectMuscles: muscleIds => updateDraft({ muscleIds }),
    selectTrackingMetric: trackingMetricId => updateDraft({ trackingMetricId }),
  };
};
