import type { MuscleGroup } from 'src/shared/components';

import type { CompleteDraft, ExerciseDraft, SelectedMuscle } from './types';

export const createEmptyDraft = (): ExerciseDraft => ({
  name: '',
  disciplineId: null,
  equipmentId: null,
  muscleIds: new Set(),
  trackingMetricId: null,
});

// Muscles are optional.
export const isDraftComplete = (draft: ExerciseDraft): draft is CompleteDraft =>
  draft.name.trim() !== '' &&
  draft.disciplineId !== null &&
  draft.equipmentId !== null &&
  draft.trackingMetricId !== null;

// Each main group is followed by its specific muscles.
export const getSelectedMuscles = (
  groups: MuscleGroup[],
  selectedIds: ReadonlySet<number>,
): SelectedMuscle[] =>
  groups.flatMap(({ id: groupId, name: groupName, muscles }) =>
    [{ id: groupId, name: groupName }, ...muscles]
      .filter(({ id }) => selectedIds.has(id))
      .map(({ id, name }) => ({ id, name, groupName })),
  );
