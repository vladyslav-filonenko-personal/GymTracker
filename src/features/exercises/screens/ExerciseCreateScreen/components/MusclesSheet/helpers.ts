import type { MuscleGroup } from 'src/shared/components';

// Groups with a selected specific muscle, which would be hidden while the group is collapsed.
export const getGroupIdsWithSelectedMuscles = (
  groups: MuscleGroup[],
  selectedIds: ReadonlySet<number>,
): ReadonlySet<number> =>
  new Set(
    groups
      .filter(({ muscles }) => muscles.some(({ id }) => selectedIds.has(id)))
      .map(({ id }) => id),
  );
