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
    description: string;
    discipline: string;
    equipment: string;
    muscles: string;
    tracking: string;
    steps: {
      name: string;
      discipline: string;
      muscles: string;
      equipment: string;
      tracking: string;
      review: string;
    };
    nameHint: string;
    nameDescription: string;
    sportDescription: string;
    musclesDescription: string;
    equipmentDescription: string;
    trackingDescription: string;
    reviewDescription: string;
    quickSuggestions: string;
    bodyweightEquipment: string;
    saveExercise: string;
    back: string;
    continue: string;
    stepOf: string;
    clearSelection: string;
    selectMuscleHint: string;
    save: string;
    cancel: string;
    addNew: string;
    noSelection: string;
    required: string;
    duplicate: string;
    saveError: string;
    loadError: string;
    addError: string;
    suggestions: {
      cableFly: string;
      nordicCurl: string;
      goodMorning: string;
      boxJump: string;
      hipThrust: string;
      arnoldPress: string;
    };
    trackingOptions: {
      reps: string;
      time: string;
      distance: string;
    };
  };
  workout: {
    title: string;
    empty: string;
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
