import { useEffect } from 'react';

import { useNavigation } from '@react-navigation/native';
import { useShallow } from 'zustand/react/shallow';

import { useExercisesStore } from 'src/features/exercises/store';

export const useExercisesListScreen = () => {
  const navigation = useNavigation();
  const { exercises, isLoading, error } = useExercisesStore(
    useShallow(state => ({
      exercises: state.exercises,
      isLoading: state.isLoading,
      error: state.error,
    })),
  );
  const fetchExercises = useExercisesStore(state => state.fetchExercises);

  useEffect(() => {
    void fetchExercises();
  }, [fetchExercises]);

  const openCreate = (): void => {
    navigation.navigate('App', {
      screen: 'Exercises',
      params: { screen: 'ExerciseCreate' },
    });
  };

  return { exercises, isLoading, error, openCreate };
};
