import { useEffect, useRef, useState } from 'react';

import { useNavigation } from '@react-navigation/native';

import { exercisesRepository } from 'src/db/repositories';
import { useExercisesStore } from 'src/features/exercises/store';

import type { CompleteDraft } from '../types';

interface UseSaveExerciseResult {
  isSaving: boolean;
  hasSaveError: boolean;
  saveExercise: (draft: CompleteDraft) => Promise<void>;
}

// Saves the exercise, refreshes the list and goes back to it.
// `onNameTaken` is called instead when another exercise already has the name.
export const useSaveExercise = (onNameTaken: (name: string) => void): UseSaveExerciseResult => {
  const navigation = useNavigation();
  const fetchExercises = useExercisesStore(state => state.fetchExercises);

  const [isSaving, setIsSaving] = useState(false);
  const [hasSaveError, setHasSaveError] = useState(false);
  // Changes at once, while the state changes only with the next render: stops a fast second tap.
  const isSavingRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const unlockSaving = (): void => {
    isSavingRef.current = false;
    setIsSaving(false);
  };

  const saveExercise = async (draft: CompleteDraft): Promise<void> => {
    if (isSavingRef.current) return;

    isSavingRef.current = true;
    setIsSaving(true);
    setHasSaveError(false);
    try {
      const name = draft.name.trim();
      const now = Date.now();
      const created = await exercisesRepository.createWithMuscles(
        {
          name,
          disciplineId: draft.disciplineId,
          equipmentId: draft.equipmentId,
          trackingMetricId: draft.trackingMetricId,
          createdAt: now,
          updatedAt: now,
        },
        [...draft.muscleIds],
      );

      if (!created) {
        onNameTaken(name);
        unlockSaving();
        return;
      }
    } catch {
      setHasSaveError(true);
      unlockSaving();
      return;
    }

    // Saving stays locked, so a tap while the screen is closing does nothing.
    void fetchExercises();

    // The user may have already gone back: a second `goBack` would leave the Exercises list.
    if (isMountedRef.current) {
      navigation.goBack();
    }
  };

  return { isSaving, hasSaveError, saveExercise };
};
