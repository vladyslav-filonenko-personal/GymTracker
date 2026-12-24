import { create } from 'zustand';

import { workoutsRepository } from 'src/db/repositories';
import type { WorkoutWithDetails } from 'src/db/schema';

interface WorkoutsState {
  workouts: WorkoutWithDetails[];
  isLoading: boolean;
  error: string | null;
  fetchWorkouts: () => Promise<void>;
}

export const useWorkoutsStore = create<WorkoutsState>(set => ({
  workouts: [],
  // True until the first fetch ends, so the empty message does not flash when the app opens.
  isLoading: true,
  error: null,
  fetchWorkouts: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await workoutsRepository.findAllWithDetails();

      set({ workouts: data, isLoading: false });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Unknown error', isLoading: false });
    }
  },
}));
