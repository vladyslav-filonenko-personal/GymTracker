export interface ExerciseDraft {
  name: string;
  disciplineId: number | null;
  equipmentId: number | null;
  muscleIds: ReadonlySet<number>;
  trackingMetricId: number | null;
}

// A draft with every required choice made.
export interface CompleteDraft extends ExerciseDraft {
  disciplineId: number;
  equipmentId: number;
  trackingMetricId: number;
}

export interface SelectedMuscle {
  id: number;
  name: string;
  groupName: string;
}

export type SheetType = 'muscles' | 'equipment';
