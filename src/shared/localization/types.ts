// The plural forms of Ukrainian. English uses the same text for `few` and `many`.
// A type alias on purpose: i18next does not find the keys inside a named interface.
type PluralForms = {
  one: string;
  few: string;
  many: string;
};

export interface Translations {
  auth: {
    appName: string;
    createPin: string;
    confirmPin: string;
    enterPin: string;
  };
  settings: {
    title: string;
    preferences: string;
    darkMode: string;
  };
  exercises: {
    title: string;
    empty: string;
    listError: string;
    searchPlaceholder: string;
    clearSearch: string;
    noResults: string;
    showAll: string;
    filters: {
      title: string;
      active: string;
      clearAll: string;
      close: string;
      apply: string;
      expandGroup: string;
      collapseGroup: string;
      retry: string;
    };
    create: string;
    createTitle: string;
    name: string;
    discipline: string;
    muscles: string;
    musclesOptional: string;
    equipment: string;
    tracking: string;
    nameHint: string;
    saveExercise: string;
    back: string;
    closeSheet: string;
    confirmMuscles: string;
    noSelection: string;
    duplicate: string;
    saveError: string;
    loadError: string;
    trackingOptions: {
      reps: string;
      time: string;
      distance: string;
    };
  };
  workout: {
    title: string;
    empty: string;
    listError: string;
    create: string;
    stats: string;
    start: string;
    exercisesCount: PluralForms;
    lastDone: {
      notStarted: string;
      today: string;
      yesterday: string;
      daysAgo: PluralForms;
      weeksAgo: PluralForms;
    };
  };
  database: {
    error: string;
  };
  navigation: {
    workoutsTab: string;
    exercisesTab: string;
    settingsTab: string;
  };
}
