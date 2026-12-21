import { useState } from 'react';

import { Keyboard } from 'react-native';

import { areFiltersEqual, countFilters, createEmptyFilters } from '../helpers';
import type { ExerciseFilters } from '../types';

interface UseExerciseFiltersResult {
  filters: ExerciseFilters;
  filtersCount: number;
  isFiltersSheetOpen: boolean;
  openFiltersSheet: () => void;
  closeFiltersSheet: () => void;
  applyFilters: (filters: ExerciseFilters) => void;
  clearFilters: () => void;
}

// Holds only the applied filters; the sheet keeps its own unapplied selection.
// `onMatchesChange` is called only when the applied filters really change.
export const useExerciseFilters = (onMatchesChange: () => void): UseExerciseFiltersResult => {
  const [filters, setFilters] = useState<ExerciseFilters>(createEmptyFilters);
  const [isFiltersSheetOpen, setIsFiltersSheetOpen] = useState(false);

  const changeFilters = (nextFilters: ExerciseFilters): void => {
    if (areFiltersEqual(filters, nextFilters)) return;

    setFilters(nextFilters);
    onMatchesChange();
  };

  const openFiltersSheet = (): void => {
    Keyboard.dismiss();
    setIsFiltersSheetOpen(true);
  };

  const closeFiltersSheet = (): void => setIsFiltersSheetOpen(false);

  const applyFilters = (nextFilters: ExerciseFilters): void => {
    changeFilters(nextFilters);
    closeFiltersSheet();
  };

  const clearFilters = (): void => changeFilters(createEmptyFilters());

  return {
    filters,
    filtersCount: countFilters(filters),
    isFiltersSheetOpen,
    openFiltersSheet,
    closeFiltersSheet,
    applyFilters,
    clearFilters,
  };
};
