import { useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';

import type { FlashListRef } from '@shopify/flash-list';

import type { ExerciseWithDetails } from 'src/db/schema';
import { toggleId } from 'src/shared/utils';

import {
  buildRows,
  filterByName,
  filterByValues,
  getExpandedMatches,
  groupByDiscipline,
} from '../helpers';
import type { ExerciseFilters, ExercisesListRow } from '../types';
import { useExerciseFilters } from './use-exercise-filters';
import { useExerciseSearch } from './use-exercise-search';

interface UseExercisesListResult {
  listRef: RefObject<FlashListRef<ExercisesListRow> | null>;
  rows: ExercisesListRow[];
  query: string;
  changeQuery: (query: string) => void;
  clearQuery: () => void;
  filters: ExerciseFilters;
  filtersCount: number;
  isFiltersSheetOpen: boolean;
  openFiltersSheet: () => void;
  closeFiltersSheet: () => void;
  applyFilters: (filters: ExerciseFilters) => void;
  showAll: () => void;
  toggleSection: (disciplineId: number) => void;
}

export const useExercisesList = (exercises: ExerciseWithDetails[]): UseExercisesListResult => {
  const listRef = useRef<FlashListRef<ExercisesListRow>>(null);
  // The user's own state of the full list. Searching and filtering never change it, so it returns afterwards.
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<number>>(new Set());
  // Sections collapsed by hand among the matches, which are all expanded by default.
  const [collapsedMatchIds, setCollapsedMatchIds] = useState<ReadonlySet<number>>(new Set());

  // For every change of what the list matches, whatever caused it.
  const resetMatchesView = (): void => {
    setCollapsedMatchIds(new Set());
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  };

  const { query, normalizedQuery, changeQuery, clearQuery } = useExerciseSearch(resetMatchesView);
  const {
    filters,
    filtersCount,
    isFiltersSheetOpen,
    openFiltersSheet,
    closeFiltersSheet,
    applyFilters,
    clearFilters,
  } = useExerciseFilters(resetMatchesView);
  const isNarrowed = normalizedQuery !== '' || filtersCount > 0;

  const sections = useMemo(
    () => groupByDiscipline(filterByName(filterByValues(exercises, filters), normalizedQuery)),
    [exercises, filters, normalizedQuery],
  );
  const rows = useMemo(
    () =>
      buildRows(
        sections,
        isNarrowed ? getExpandedMatches(sections, collapsedMatchIds) : expandedIds,
      ),
    [sections, isNarrowed, collapsedMatchIds, expandedIds],
  );

  const toggleSection = (disciplineId: number): void => {
    const setIds = isNarrowed ? setCollapsedMatchIds : setExpandedIds;

    setIds(current => toggleId(current, disciplineId));
  };

  const showAll = (): void => {
    clearQuery();
    clearFilters();
  };

  return {
    listRef,
    rows,
    query,
    changeQuery,
    clearQuery,
    filters,
    filtersCount,
    isFiltersSheetOpen,
    openFiltersSheet,
    closeFiltersSheet,
    applyFilters,
    showAll,
    toggleSection,
  };
};
