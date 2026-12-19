export const WIZARD_STEPS = {
  NAME: 0,
  DISCIPLINE: 1,
  MUSCLES: 2,
  EQUIPMENT: 3,
  TRACKING: 4,
  REVIEW: 5,
} as const;

export const STEP_COUNT = 6;

export const NAME_MAX_LENGTH = 48;

export const BODYWEIGHT_EQUIPMENT_NAME = 'Bodyweight';

export const SUGGESTION_KEYS = [
  'cableFly',
  'nordicCurl',
  'goodMorning',
  'boxJump',
  'hipThrust',
  'arnoldPress',
] as const;
