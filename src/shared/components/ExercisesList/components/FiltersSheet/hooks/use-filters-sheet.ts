import { useState } from 'react';

import { useSwipeToClose } from 'src/shared/components/BottomSheet';
import type { UseSwipeToCloseResult } from 'src/shared/components/BottomSheet';
import type { ExerciseFilters, FilterType } from 'src/shared/components/ExercisesList/types';
import { toggleId } from 'src/shared/utils';

import { useFilterDraft } from './use-filter-draft';
import type { UseFilterDraftResult } from './use-filter-draft';
import { useFilterOptions } from './use-filter-options';
import type { UseFilterOptionsResult } from './use-filter-options';

interface UseFiltersSheetParams {
  appliedFilters: ExerciseFilters;
  onApply: (filters: ExerciseFilters) => void;
  onClose: () => void;
}

interface UseFiltersSheetResult
  extends UseFilterDraftResult, UseFilterOptionsResult, Omit<UseSwipeToCloseResult, 'slideOut'> {
  activeTab: FilterType;
  setActiveTab: (tab: FilterType) => void;
  expandedGroupIds: ReadonlySet<number>;
  toggleGroupExpanded: (groupId: number) => void;
  apply: () => void;
  close: () => void;
}

export const useFiltersSheet = ({
  appliedFilters,
  onApply,
  onClose,
}: UseFiltersSheetParams): UseFiltersSheetResult => {
  const [activeTab, setActiveTab] = useState<FilterType>('discipline');
  // Kept here and not in the cards, so that it survives a change of tab.
  const [expandedGroupIds, setExpandedGroupIds] = useState<ReadonlySet<number>>(new Set());

  const draftState = useFilterDraft(appliedFilters);
  const optionsState = useFilterOptions();
  const { slideOut, sheetAnimatedStyle, swipeGesture } = useSwipeToClose(onClose);

  const toggleGroupExpanded = (groupId: number): void =>
    setExpandedGroupIds(current => toggleId(current, groupId));

  // Applies the selection of this moment: later taps during the animation do not change it.
  const apply = (): void => slideOut(() => onApply(draftState.draft));

  const close = (): void => slideOut(onClose);

  return {
    ...draftState,
    ...optionsState,
    sheetAnimatedStyle,
    swipeGesture,
    activeTab,
    setActiveTab,
    expandedGroupIds,
    toggleGroupExpanded,
    apply,
    close,
  };
};
