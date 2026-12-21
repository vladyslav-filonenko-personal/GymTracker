import { useState } from 'react';

import { normalizeQuery } from '../helpers';

interface UseExerciseSearchResult {
  query: string;
  normalizedQuery: string;
  changeQuery: (query: string) => void;
  clearQuery: () => void;
}

// `onMatchesChange` is called only when the new query can change which exercises match.
export const useExerciseSearch = (onMatchesChange: () => void): UseExerciseSearchResult => {
  const [query, setQuery] = useState('');
  const normalizedQuery = normalizeQuery(query);

  const changeQuery = (nextQuery: string): void => {
    setQuery(nextQuery);

    // Spaces around the query or another letter case do not change the matches.
    if (normalizeQuery(nextQuery) !== normalizedQuery) {
      onMatchesChange();
    }
  };

  const clearQuery = (): void => changeQuery('');

  return { query, normalizedQuery, changeQuery, clearQuery };
};
