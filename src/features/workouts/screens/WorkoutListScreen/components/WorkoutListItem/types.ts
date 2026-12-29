export type PluralForm = 'one' | 'few' | 'many';

export type LastDone =
  { type: 'notStarted' | 'today' | 'yesterday' } | { type: 'daysAgo' | 'weeksAgo'; value: number };
