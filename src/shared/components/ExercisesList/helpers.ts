import type { ExerciseWithDetails } from 'src/db/schema';

import { FILTER_TYPES, OTHER_DISCIPLINE_NAME } from './constants';
import type { ExerciseFilters, ExercisesListRow, ExercisesSection } from './types';

const compareNames = (a: string, b: string): number =>
  a.toLowerCase().localeCompare(b.toLowerCase());

const compareSections = (a: ExercisesSection, b: ExercisesSection): number => {
  if (a.title === OTHER_DISCIPLINE_NAME) return 1;

  if (b.title === OTHER_DISCIPLINE_NAME) return -1;

  return compareNames(a.title, b.title);
};

export const normalizeQuery = (query: string): string => query.trim().toLowerCase();

// Expects a query from `normalizeQuery`; an empty one matches every exercise.
export const filterByName = (
  exercises: ExerciseWithDetails[],
  normalizedQuery: string,
): ExerciseWithDetails[] =>
  exercises.filter(({ name }) => name.toLowerCase().includes(normalizedQuery));

export const createEmptyFilters = (): ExerciseFilters => ({
  discipline: new Set(),
  muscle: new Set(),
  equipment: new Set(),
});

export const countFilters = (filters: ExerciseFilters): number =>
  FILTER_TYPES.reduce((total, type) => total + filters[type].size, 0);

export const areFiltersEqual = (a: ExerciseFilters, b: ExerciseFilters): boolean =>
  FILTER_TYPES.every(
    type => a[type].size === b[type].size && [...a[type]].every(id => b[type].has(id)),
  );

// Any selected value of a type is enough (OR), but every type with a selection must match (AND).
export const filterByValues = (
  exercises: ExerciseWithDetails[],
  { discipline, muscle, equipment }: ExerciseFilters,
): ExerciseWithDetails[] =>
  exercises.filter(
    ({ disciplineId, equipmentId, muscles }) =>
      (discipline.size === 0 || discipline.has(disciplineId)) &&
      (equipment.size === 0 || equipment.has(equipmentId)) &&
      (muscle.size === 0 ||
        // A selected main group also matches its specific muscles.
        muscles.some(
          ({ id, parentId }) => muscle.has(id) || (parentId !== null && muscle.has(parentId)),
        )),
  );

export const toggleId = (ids: ReadonlySet<number>, id: number): ReadonlySet<number> => {
  const next = new Set(ids);

  if (!next.delete(id)) {
    next.add(id);
  }

  return next;
};

export const getExpandedMatches = (
  sections: ExercisesSection[],
  collapsedIds: ReadonlySet<number>,
): ReadonlySet<number> =>
  new Set(sections.map(({ disciplineId }) => disciplineId).filter(id => !collapsedIds.has(id)));

export const groupByDiscipline = (exercises: ExerciseWithDetails[]): ExercisesSection[] => {
  const sections = new Map<number, ExercisesSection>();

  for (const exercise of exercises) {
    const { disciplineId, disciplineName } = exercise;
    const section = sections.get(disciplineId);

    if (section) {
      section.exercises.push(exercise);
    } else {
      sections.set(disciplineId, { disciplineId, title: disciplineName, exercises: [exercise] });
    }
  }

  for (const section of sections.values()) {
    section.exercises.sort((a, b) => compareNames(a.name, b.name));
  }

  return [...sections.values()].sort(compareSections);
};

export const buildRows = (
  sections: ExercisesSection[],
  expandedIds: ReadonlySet<number>,
): ExercisesListRow[] =>
  sections.flatMap(({ disciplineId, title, exercises }): ExercisesListRow[] => {
    const isExpanded = expandedIds.has(disciplineId);
    const header: ExercisesListRow = {
      type: 'section',
      disciplineId,
      title,
      count: exercises.length,
      isExpanded,
    };

    if (!isExpanded) return [header];

    return [
      header,
      ...exercises.map((exercise): ExercisesListRow => ({ type: 'exercise', exercise })),
    ];
  });

export const getRowKey = (row: ExercisesListRow): string =>
  row.type === 'section' ? `section-${row.disciplineId}` : `exercise-${row.exercise.id}`;
