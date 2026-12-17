export const PIN_LENGTH = 4;

export const NUMPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'del'],
] as const;

export const NUMPAD_DELETE_KEY = 'del';

export const NUMPAD_EMPTY_KEY = '';

export const DOT_FILL_DURATION_MS = 150;

export const DOT_CLEAR_DURATION_MS = 100;

export const SHAKE_STEP_DURATION_MS = 60;

export const SHAKE_OFFSETS = [10, -10, 8, -8, 0] as const;

export const SHAKE_RESET_DELAY_MS = 400;

export const MISMATCH_RESET_DELAY_MS = 600;
