import { useEffect, useState } from 'react';

import { AppState } from 'react-native';

import { useShallow } from 'zustand/react/shallow';

import { useWorkoutsStore } from 'src/features/workouts/store';

export const useWorkoutListScreen = () => {
  const { workouts, isLoading, error } = useWorkoutsStore(
    useShallow(state => ({
      workouts: state.workouts,
      isLoading: state.isLoading,
      error: state.error,
    })),
  );
  const fetchWorkouts = useWorkoutsStore(state => state.fetchWorkouts);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    void fetchWorkouts();
  }, [fetchWorkouts]);

  // The screen stays mounted, so "Today" would be wrong when the app is reopened on another day.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', status => {
      if (status === 'active') setNow(Date.now());
    });

    return () => subscription.remove();
  }, []);

  const openCreate = (): void => {
    // Does nothing until the workout creation screen exists (GT-15).
  };

  return { workouts, isLoading, error, now, openCreate };
};
