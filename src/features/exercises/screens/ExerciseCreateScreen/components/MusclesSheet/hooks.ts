import { useState } from 'react';

import { useSwipeToClose } from 'src/shared/components';
import type { MuscleGroup, UseSwipeToCloseResult } from 'src/shared/components';
import { toggleId } from 'src/shared/utils';

import { getGroupIdsWithSelectedMuscles } from './helpers';

interface UseMusclesSheetParams {
  muscleGroups: MuscleGroup[];
  selectedIds: ReadonlySet<number>;
  onConfirm: (muscleIds: ReadonlySet<number>) => void;
  onClose: () => void;
}

interface UseMusclesSheetResult extends Omit<UseSwipeToCloseResult, 'slideOut'> {
  draftIds: ReadonlySet<number>;
  expandedGroupIds: ReadonlySet<number>;
  toggleMuscle: (id: number) => void;
  toggleGroupExpanded: (groupId: number) => void;
  confirm: () => void;
  close: () => void;
}

// The selection in the sheet starts from the one in the form and never changes it before "confirm".
export const useMusclesSheet = ({
  muscleGroups,
  selectedIds,
  onConfirm,
  onClose,
}: UseMusclesSheetParams): UseMusclesSheetResult => {
  const [draftIds, setDraftIds] = useState(selectedIds);
  const [expandedGroupIds, setExpandedGroupIds] = useState(() =>
    getGroupIdsWithSelectedMuscles(muscleGroups, selectedIds),
  );
  const { slideOut, sheetAnimatedStyle, swipeGesture } = useSwipeToClose(onClose);

  const toggleMuscle = (id: number): void => setDraftIds(current => toggleId(current, id));

  const toggleGroupExpanded = (groupId: number): void =>
    setExpandedGroupIds(current => toggleId(current, groupId));

  // Confirms the selection of this moment: later taps during the animation do not change it.
  const confirm = (): void => slideOut(() => onConfirm(draftIds));

  const close = (): void => slideOut(onClose);

  return {
    draftIds,
    expandedGroupIds,
    sheetAnimatedStyle,
    swipeGesture,
    toggleMuscle,
    toggleGroupExpanded,
    confirm,
    close,
  };
};
