import type { ExerciseWithDetails } from 'src/db/schema';

import { OTHER_DISCIPLINE_NAME } from './constants';
import type { ExercisesListRow, ExercisesSection } from './types';

const compareNames = (a: string, b: string): number =>
  a.toLowerCase().localeCompare(b.toLowerCase());

const compareSections = (a: ExercisesSection, b: ExercisesSection): number => {
  if (a.title === OTHER_DISCIPLINE_NAME) return 1;

  if (b.title === OTHER_DISCIPLINE_NAME) return -1;

  return compareNames(a.title, b.title);
};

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
