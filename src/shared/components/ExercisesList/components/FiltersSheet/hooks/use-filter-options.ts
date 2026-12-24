import { useEffect, useState } from 'react';

import { disciplinesRepository, equipmentRepository, musclesRepository } from 'src/db/repositories';
import { groupMuscles } from 'src/shared/components/MuscleGroupCard';

import type { FilterOptions } from '../types';

export interface UseFilterOptionsResult {
  options: FilterOptions;
  isLoading: boolean;
  hasError: boolean;
  retry: () => void;
}

// Loaded each time the sheet opens, so values that the user has just created are included.
export const useFilterOptions = (): UseFilterOptionsResult => {
  const [options, setOptions] = useState<FilterOptions>({
    disciplines: [],
    muscleGroups: [],
    equipment: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    // Becomes false when the sheet is closed before the values arrive.
    let isCurrent = true;

    const load = async (): Promise<void> => {
      try {
        const [disciplines, muscles, equipment] = await Promise.all([
          disciplinesRepository.findAll(),
          musclesRepository.findAll(),
          equipmentRepository.findAll(),
        ]);

        if (!isCurrent) return;

        setOptions({ disciplines, muscleGroups: groupMuscles(muscles), equipment });
      } catch {
        if (isCurrent) {
          setHasError(true);
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  const retry = (): void => {
    setHasError(false);
    setIsLoading(true);
    setAttempt(current => current + 1);
  };

  return { options, isLoading, hasError, retry };
};
