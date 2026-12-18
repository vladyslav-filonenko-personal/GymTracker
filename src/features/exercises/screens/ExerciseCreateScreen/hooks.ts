import { useEffect, useMemo, useState } from 'react';

import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import {
  disciplinesRepository,
  equipmentRepository,
  exercisesRepository,
  musclesRepository,
  trackingMetricsRepository,
} from 'src/db/repositories';
import type { Discipline, Equipment, Muscle, TrackingMetric } from 'src/db/schema';
import { useExercisesStore } from 'src/features/exercises/store';

import { WIZARD_STEPS } from './constants';
import { hasName } from './helpers';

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

export const useExerciseCreateScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const fetchExercises = useExercisesStore(state => state.fetchExercises);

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
  const [step, setStep] = useState<number>(WIZARD_STEPS.NAME);
  const [isNameFocused, setIsNameFocused] = useState(false);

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
        setError(t('exercises.loadError'));
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [t]);

  const selectedDiscipline = disciplines.find(item => item.id === draft.disciplineId);
  const selectedEquipment = equipment.find(item => item.id === draft.equipmentId);
  const selectedTrackingMetric = trackingMetrics.find(item => item.id === draft.trackingMetricId);
  const selectedMuscles = muscles.filter(item => draft.muscleIds.includes(item.id));
  const mainMuscles = useMemo(() => muscles.filter(item => item.parentId === null), [muscles]);

  const isLastStep = step === WIZARD_STEPS.REVIEW;

  const getCanContinue = (): boolean => {
    if (step === WIZARD_STEPS.NAME) return draft.name.trim().length > 0;

    if (step === WIZARD_STEPS.DISCIPLINE) return draft.disciplineId !== null;

    if (step === WIZARD_STEPS.EQUIPMENT) return draft.equipmentId !== null;

    if (step === WIZARD_STEPS.TRACKING) return draft.trackingMetricId !== null;

    return true;
  };

  const canContinue = getCanContinue();

  const goNext = (): void => {
    if (!canContinue) return;

    setStep(current => Math.min(current + 1, WIZARD_STEPS.REVIEW));
  };

  const goBack = (): void => {
    if (step === WIZARD_STEPS.NAME) {
      navigation.goBack();
      return;
    }

    setStep(current => current - 1);
  };

  const setName = (name: string): void => setDraft(current => ({ ...current, name }));

  const selectDiscipline = (id: number): void =>
    setDraft(current => ({ ...current, disciplineId: id }));

  const selectEquipment = (id: number): void =>
    setDraft(current => ({ ...current, equipmentId: id }));

  const selectTrackingMetric = (id: number): void =>
    setDraft(current => ({ ...current, trackingMetricId: id }));

  const clearMuscles = (): void => setDraft(current => ({ ...current, muscleIds: [] }));

  const toggleMuscle = (id: number): void => {
    setDraft(current => ({
      ...current,
      muscleIds: current.muscleIds.includes(id)
        ? current.muscleIds.filter(muscleId => muscleId !== id)
        : [...current.muscleIds, id],
    }));
  };

  const toggleMuscleGroup = (groupId: number): void => {
    const childIds = muscles.filter(item => item.parentId === groupId).map(item => item.id);

    setDraft(current => ({
      ...current,
      muscleIds: current.muscleIds.includes(groupId)
        ? current.muscleIds.filter(id => id !== groupId && !childIds.includes(id))
        : [...current.muscleIds, groupId],
    }));
  };

  const addDiscipline = async (): Promise<void> => {
    const name = newDiscipline.trim();

    if (!name) return;

    if (hasName(disciplines, name)) {
      setError(t('exercises.duplicate'));
      return;
    }

    try {
      const created = await disciplinesRepository.create(name);

      setDisciplines(current => [...current, created]);
      setDraft(current => ({ ...current, disciplineId: created.id }));
      setNewDiscipline('');
      setError(null);
    } catch {
      setError(t('exercises.addError'));
    }
  };

  const addEquipment = async (): Promise<void> => {
    const name = newEquipment.trim();

    if (!name) return;

    if (hasName(equipment, name)) {
      setError(t('exercises.duplicate'));
      return;
    }

    try {
      const created = await equipmentRepository.create(name);

      setEquipment(current => [...current, created]);
      setDraft(current => ({ ...current, equipmentId: created.id }));
      setNewEquipment('');
      setError(null);
    } catch {
      setError(t('exercises.addError'));
    }
  };

  const save = async (): Promise<void> => {
    const name = draft.name.trim();

    if (
      !name ||
      draft.disciplineId === null ||
      draft.equipmentId === null ||
      draft.trackingMetricId === null
    ) {
      setError(t('exercises.required'));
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
      void fetchExercises();
      navigation.goBack();
    } catch {
      setError(t('exercises.saveError'));
    } finally {
      setIsSaving(false);
    }
  };

  const submit = (): void => {
    if (isLastStep) {
      void save();
      return;
    }

    goNext();
  };

  return {
    draft,
    disciplines,
    equipment,
    muscles,
    trackingMetrics,
    mainMuscles,
    selectedDiscipline,
    selectedEquipment,
    selectedTrackingMetric,
    selectedMuscles,
    newDiscipline,
    newEquipment,
    error,
    isLoading,
    isSaving,
    step,
    isLastStep,
    canContinue,
    isNameFocused,
    setIsNameFocused,
    setName,
    setNewDiscipline,
    setNewEquipment,
    selectDiscipline,
    selectEquipment,
    selectTrackingMetric,
    toggleMuscle,
    toggleMuscleGroup,
    clearMuscles,
    addDiscipline,
    addEquipment,
    goBack,
    submit,
  };
};
