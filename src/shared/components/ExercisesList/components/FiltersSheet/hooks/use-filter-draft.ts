import { useState } from 'react';

import { countFilters, createEmptyFilters } from 'src/shared/components/ExercisesList/helpers';
import type { ExerciseFilters, FilterType } from 'src/shared/components/ExercisesList/types';
import { toggleId } from 'src/shared/utils';

export interface UseFilterDraftResult {
  draft: ExerciseFilters;
  draftCount: number;
  toggleValue: (type: FilterType, id: number) => void;
  clearDraft: () => void;
}

// The selection in the sheet. It starts from the applied filters and never changes them.
export const useFilterDraft = (appliedFilters: ExerciseFilters): UseFilterDraftResult => {
  const [draft, setDraft] = useState(appliedFilters);

  const toggleValue = (type: FilterType, id: number): void =>
    setDraft(current => ({ ...current, [type]: toggleId(current[type], id) }));

  const clearDraft = (): void => setDraft(createEmptyFilters());

  return { draft, draftCount: countFilters(draft), toggleValue, clearDraft };
};
