import { useEffect, useState } from 'react';

import {
  disciplinesRepository,
  equipmentRepository,
  exercisesRepository,
  musclesRepository,
  trackingMetricsRepository,
} from 'src/db/repositories';
import type { Discipline, Equipment, Muscle, TrackingMetric } from 'src/db/schema';

interface Draft {
  name: string;
  description: string;
  disciplineId: number | null;
  equipmentId: number | null;
  muscleIds: number[];
  trackingMetricId: number | null;
}

const initialDraft: Draft = {
  name: '',
  description: '',
  disciplineId: null,
  equipmentId: null,
  muscleIds: [],
  trackingMetricId: null,
};

export const useExerciseCreateScreen = (onSuccess: () => void) => {
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [trackingMetrics, setTrackingMetrics] = useState<TrackingMetric[]>([]);
  const [newDiscipline, setNewDiscipline] = useState('');
  const [newEquipment, setNewEquipment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async (): Promise<void> => {
      try {
        const [loadedDisciplines, loadedEquipment, loadedMuscles, loadedTrackingMetrics] =
          await Promise.all([
            disciplinesRepository.findAll(),
            equipmentRepository.findAll(),
            musclesRepository.findAll(),
            trackingMetricsRepository.findAll(),
          ]);

        setDisciplines(loadedDisciplines);
        setEquipment(loadedEquipment);
        setMuscles(loadedMuscles);
        setTrackingMetrics(loadedTrackingMetrics);
      } catch {
        setError('Could not load exercise options.');
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  const addDiscipline = async (): Promise<void> => {
    const name = newDiscipline.trim();

    if (!name) return;

    if (disciplines.some(item => item.name.toLowerCase() === name.toLowerCase())) {
      setError('This name already exists');
      return;
    }

    const created = await disciplinesRepository.create(name);

    setDisciplines(current => [...current, created]);
    setDraft(current => ({ ...current, disciplineId: created.id }));
    setNewDiscipline('');
    setError(null);
  };

  const addEquipment = async (): Promise<void> => {
    const name = newEquipment.trim();

    if (!name) return;

    if (equipment.some(item => item.name.toLowerCase() === name.toLowerCase())) {
      setError('This name already exists');
      return;
    }

    const created = await equipmentRepository.create(name);

    setEquipment(current => [...current, created]);
    setDraft(current => ({ ...current, equipmentId: created.id }));
    setNewEquipment('');
    setError(null);
  };

  const toggleMuscle = (id: number): void => {
    setDraft(current => ({
      ...current,
      muscleIds: current.muscleIds.includes(id)
        ? current.muscleIds.filter(muscleId => muscleId !== id)
        : [...current.muscleIds, id],
    }));
  };

  const save = async (): Promise<void> => {
    const name = draft.name.trim();

    if (
      !name ||
      draft.disciplineId === null ||
      draft.equipmentId === null ||
      draft.trackingMetricId === null
    ) {
      setError('Please complete all required fields.');
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const now = Date.now();

      await exercisesRepository.createWithMuscles(
        {
          name,
          disciplineId: draft.disciplineId,
          equipmentId: draft.equipmentId,
          trackingMetricId: draft.trackingMetricId,
          description: draft.description.trim() || null,
          createdAt: now,
          updatedAt: now,
        },
        draft.muscleIds,
      );
      onSuccess();
    } catch {
      setError('Could not save exercise. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return {
    draft,
    disciplines,
    equipment,
    muscles,
    trackingMetrics,
    newDiscipline,
    newEquipment,
    error,
    isLoading,
    isSaving,
    setDraft,
    setNewDiscipline,
    setNewEquipment,
    addDiscipline,
    addEquipment,
    toggleMuscle,
    save,
  };
};
