import { useState } from 'react';

import { Keyboard } from 'react-native';

import { useNavigation } from '@react-navigation/native';

import { hasName } from 'src/shared/utils';

import { getSelectedMuscles, isDraftComplete } from '../helpers';
import type { SheetType } from '../types';
import { useExerciseDraft } from './use-exercise-draft';
import { useFormOptions } from './use-form-options';
import { useSaveExercise } from './use-save-exercise';

export const useExerciseCreateScreen = () => {
  const navigation = useNavigation();
  const [openedSheet, setOpenedSheet] = useState<SheetType | null>(null);

  const { options, takenNames, addTakenName, isLoading, hasLoadError } = useFormOptions();
  const {
    draft,
    setName,
    selectDiscipline,
    selectEquipment: selectDraftEquipment,
    selectMuscles,
    selectTrackingMetric,
  } = useExerciseDraft();
  // A name taken after the form had loaded then shows the same error as typing a taken one.
  const { isSaving, hasSaveError, saveExercise } = useSaveExercise(addTakenName);

  const isDuplicateName = hasName(takenNames, draft.name);
  const canSave = isDraftComplete(draft) && !isDuplicateName && !isSaving;

  const openSheet = (sheet: SheetType): void => {
    Keyboard.dismiss();
    setOpenedSheet(sheet);
  };

  const closeSheet = (): void => setOpenedSheet(null);

  const confirmMuscles = (muscleIds: ReadonlySet<number>): void => {
    selectMuscles(muscleIds);
    closeSheet();
  };

  const selectEquipment = (equipmentId: number): void => {
    selectDraftEquipment(equipmentId);
    closeSheet();
  };

  const goBack = (): void => navigation.goBack();

  const save = async (): Promise<void> => {
    if (!canSave) return;

    await saveExercise(draft);
  };

  return {
    draft,
    options,
    selectedMuscles: getSelectedMuscles(options.muscleGroups, draft.muscleIds),
    selectedEquipment: options.equipment.find(({ id }) => id === draft.equipmentId),
    openedSheet,
    isLoading,
    hasLoadError,
    hasSaveError,
    isDuplicateName,
    canSave,
    setName,
    selectDiscipline,
    selectTrackingMetric,
    openSheet,
    closeSheet,
    confirmMuscles,
    selectEquipment,
    goBack,
    save,
  };
};
