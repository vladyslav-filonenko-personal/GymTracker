import { useEffect, useState } from 'react';

import {
  disciplinesRepository,
  equipmentRepository,
  exercisesRepository,
  musclesRepository,
  trackingMetricsRepository,
} from 'src/db/repositories';
import type { Discipline, Equipment, TrackingMetric } from 'src/db/schema';
import { groupMuscles } from 'src/shared/components';
import type { MuscleGroup } from 'src/shared/components';
import { compareNames } from 'src/shared/utils';

interface FormOptions {
  disciplines: Discipline[];
  equipment: Equipment[]; // sorted A-Z
  muscleGroups: MuscleGroup[];
  trackingMetrics: TrackingMetric[];
}

interface UseFormOptionsResult {
  options: FormOptions;
  takenNames: { name: string }[];
  addTakenName: (name: string) => void;
  isLoading: boolean;
  hasLoadError: boolean;
}

// Loads what the form can offer, and the names that a new exercise cannot use.
export const useFormOptions = (): UseFormOptionsResult => {
  const [options, setOptions] = useState<FormOptions>({
    disciplines: [],
    equipment: [],
    muscleGroups: [],
    trackingMetrics: [],
  });
  const [takenNames, setTakenNames] = useState<{ name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    const load = async (): Promise<void> => {
      try {
        const [disciplines, equipment, muscles, trackingMetrics, exercises] = await Promise.all([
          disciplinesRepository.findAll(),
          equipmentRepository.findAll(),
          musclesRepository.findAll(),
          trackingMetricsRepository.findAll(),
          exercisesRepository.findAll(),
        ]);

        setOptions({
          disciplines,
          // The database puts lower-case names last.
          equipment: [...equipment].sort((a, b) => compareNames(a.name, b.name)),
          muscleGroups: groupMuscles(muscles),
          trackingMetrics,
        });
        setTakenNames(exercises);
      } catch {
        setHasLoadError(true);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  const addTakenName = (name: string): void => setTakenNames(current => [...current, { name }]);

  return { options, takenNames, addTakenName, isLoading, hasLoadError };
};
