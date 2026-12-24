import { DAYS_PER_WEEK, MS_PER_DAY } from './constants';
import type { LastDone, PluralForm } from './types';

// The local calendar date as a day number. Going through UTC makes every day exactly 24 hours long,
// so a daylight saving change does not shift the count.
const getDayNumber = (timestamp: number): number => {
  const date = new Date(timestamp);

  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;
};

export const getLastDone = (startedAt: number | null, now: number): LastDone => {
  if (startedAt === null) return { type: 'notStarted' };

  const days = getDayNumber(now) - getDayNumber(startedAt);

  // Negative when the device clock was moved back after the session.
  if (days <= 0) return { type: 'today' };

  if (days === 1) return { type: 'yesterday' };

  if (days < DAYS_PER_WEEK) return { type: 'daysAgo', value: days };

  return { type: 'weeksAgo', value: Math.floor(days / DAYS_PER_WEEK) };
};

// i18next plurals are not used on purpose: they need Intl.PluralRules, which Hermes may not have,
// and the app's `ua` code is not a language that Intl knows (Ukrainian is `uk`).
export const getPluralForm = (value: number, language: string): PluralForm => {
  if (language !== 'ua') return value === 1 ? 'one' : 'many';

  const lastDigit = value % 10;
  const lastTwoDigits = value % 100;

  if (lastDigit === 1 && lastTwoDigits !== 11) return 'one';

  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) return 'few';

  return 'many';
};
