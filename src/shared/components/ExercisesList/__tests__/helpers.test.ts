import type { ExerciseWithDetails } from 'src/db/schema';

import {
  areFiltersEqual,
  buildRows,
  countFilters,
  createEmptyFilters,
  filterByName,
  filterByValues,
  getExpandedMatches,
  getRowKey,
  groupByDiscipline,
  normalizeQuery,
  toggleId,
} from '../helpers';

const makeExercise = (
  id: number,
  name: string,
  disciplineId: number,
  disciplineName: string,
): ExerciseWithDetails => ({
  id,
  name,
  disciplineId,
  disciplineName,
  equipmentId: 1,
  equipmentName: 'Barbell',
  trackingMetricId: 1,
  description: null,
  createdAt: 1000,
  updatedAt: 1000,
  muscles: [],
});

describe('normalizeQuery', () => {
  it.each([
    ['  PRESS ', 'press'],
    ['bench press', 'bench press'],
    ['   ', ''],
    ['', ''],
  ])('should turn "%s" into "%s"', (query, expected) => {
    // Arrange & Act
    const result = normalizeQuery(query);

    // Assert
    expect(result).toBe(expected);
  });
});

describe('filterByName', () => {
  const exercises = [
    makeExercise(1, 'Bench Press', 1, 'Strength training'),
    makeExercise(2, 'Pressdown', 1, 'Strength training'),
    makeExercise(3, 'Жим лежачи', 1, 'Strength training'),
    makeExercise(4, 'Run', 2, 'Cardio'),
  ];

  it.each([
    ['press', [1, 2]],
    ['жим', [3]],
    ['', [1, 2, 3, 4]],
    ['cardio', []],
    ['.*', []],
  ])('should match "%s" anywhere in the name, ignoring case', (query, expected) => {
    // Arrange & Act
    const result = filterByName(exercises, query);

    // Assert
    expect(result.map(e => e.id)).toEqual(expected);
  });
});

describe('filters', () => {
  const CHEST = 10;
  const UPPER_CHEST = 11;
  const TRICEPS = 21;
  const chest = { id: CHEST, name: 'Chest', parentId: null, groupName: 'Chest' };
  const upperChest = { id: UPPER_CHEST, name: 'Upper Chest', parentId: CHEST, groupName: 'Chest' };
  const triceps = { id: TRICEPS, name: 'Triceps', parentId: 20, groupName: 'Arms' };
  const exercises: ExerciseWithDetails[] = [
    { ...makeExercise(1, 'Push-Up', 1, 'Calisthenics'), equipmentId: 1, muscles: [chest] },
    { ...makeExercise(2, 'Incline Press', 2, 'Strength'), equipmentId: 2, muscles: [upperChest] },
    { ...makeExercise(3, 'Pushdown', 2, 'Strength'), equipmentId: 3, muscles: [triceps] },
    { ...makeExercise(4, 'Run', 3, 'Cardio'), equipmentId: 1, muscles: [] },
  ];
  const makeFilters = (discipline: number[], muscle: number[], equipment: number[]) => ({
    discipline: new Set(discipline),
    muscle: new Set(muscle),
    equipment: new Set(equipment),
  });

  it.each([
    ['every exercise without values', makeFilters([], [], []), [1, 2, 3, 4]],
    ['any value within a type', makeFilters([1, 3], [], []), [1, 4]],
    ['every type with a selection', makeFilters([2], [], [2]), [2]],
    ['no exercise when one type fails', makeFilters([3], [], [2]), []],
    ['a main group with its specific muscles', makeFilters([], [CHEST], []), [1, 2]],
    ['only the specific muscle', makeFilters([], [UPPER_CHEST], []), [2]],
    [
      'a group plus its own muscle like the group',
      makeFilters([], [CHEST, UPPER_CHEST], []),
      [1, 2],
    ],
    ['a group or another specific muscle', makeFilters([], [CHEST, TRICEPS], []), [1, 2, 3]],
    ['all three types', makeFilters([1, 2], [CHEST], [1]), [1]],
  ])('should match %s', (_, filters, expected) => {
    // Arrange & Act
    const result = filterByValues(exercises, filters);

    // Assert
    expect(result.map(({ id }) => id)).toEqual(expected);
  });

  it('should count the values of all types', () => {
    // Arrange & Act & Assert
    expect(countFilters(createEmptyFilters())).toBe(0);
    expect(countFilters(makeFilters([1], [CHEST, UPPER_CHEST], [2]))).toBe(4);
  });

  it.each([
    ['the same values in another order', makeFilters([], [2, 1], []), true],
    ['other values', makeFilters([], [1, 3], []), false],
    ['fewer values', makeFilters([], [1], []), false],
    ['the same ids of another type', makeFilters([1, 2], [], []), false],
  ])('should compare filters with %s', (_, other, expected) => {
    // Arrange & Act
    const result = areFiltersEqual(makeFilters([], [1, 2], []), other);

    // Assert
    expect(result).toBe(expected);
  });
});

describe('toggleId', () => {
  it('should add a missing id and remove an existing one without changing the input', () => {
    // Arrange
    const ids = new Set([1]);

    // Act & Assert
    expect([...toggleId(ids, 2)]).toEqual([1, 2]);
    expect([...toggleId(ids, 1)]).toEqual([]);
    expect([...ids]).toEqual([1]);
  });
});

describe('getExpandedMatches', () => {
  it('should return every section except the collapsed ones', () => {
    // Arrange
    const sections = groupByDiscipline([
      makeExercise(1, 'Run', 1, 'Cardio'),
      makeExercise(2, 'Squat', 2, 'Strength training'),
    ]);

    // Act
    const result = getExpandedMatches(sections, new Set([2, 99]));

    // Assert
    expect([...result]).toEqual([1]);
  });
});

describe('groupByDiscipline', () => {
  it('should create one section per discipline that has exercises', () => {
    // Arrange
    const exercises = [
      makeExercise(1, 'Run', 2, 'Cardio'),
      makeExercise(2, 'Squat', 1, 'Strength training'),
      makeExercise(3, 'Bike', 2, 'Cardio'),
    ];

    // Act
    const result = groupByDiscipline(exercises);

    // Assert
    expect(result.map(s => [s.title, s.exercises.length])).toEqual([
      ['Cardio', 2],
      ['Strength training', 1],
    ]);
  });

  it('should sort sections A-Z ignoring case, with "Other" last', () => {
    // Arrange
    const exercises = [
      makeExercise(1, 'A', 1, 'Other'),
      makeExercise(2, 'B', 2, 'yoga'),
      makeExercise(3, 'C', 3, 'Strength training'),
      makeExercise(4, 'D', 4, 'boxing'),
      makeExercise(5, 'E', 5, 'Cardio'),
    ];

    // Act
    const result = groupByDiscipline(exercises);

    // Assert
    expect(result.map(s => s.title)).toEqual([
      'boxing',
      'Cardio',
      'Strength training',
      'yoga',
      'Other',
    ]);
  });

  it('should sort exercises A-Z ignoring case without changing the input', () => {
    // Arrange
    const exercises = [
      makeExercise(1, 'Squat', 1, 'Cardio'),
      makeExercise(2, 'bench', 1, 'Cardio'),
      makeExercise(3, 'Deadlift', 1, 'Cardio'),
    ];

    // Act
    const result = groupByDiscipline(exercises);

    // Assert
    expect(result[0].exercises.map(e => e.name)).toEqual(['bench', 'Deadlift', 'Squat']);
    expect(exercises.map(e => e.name)).toEqual(['Squat', 'bench', 'Deadlift']);
  });

  it('should return no sections when there are no exercises', () => {
    // Arrange & Act
    const result = groupByDiscipline([]);

    // Assert
    expect(result).toEqual([]);
  });
});

describe('buildRows', () => {
  const run = makeExercise(1, 'Run', 2, 'Cardio');
  const squat = makeExercise(2, 'Squat', 1, 'Strength training');
  const sections = groupByDiscipline([run, squat]);

  it('should return only headers when all sections are collapsed', () => {
    // Arrange & Act
    const result = buildRows(sections, new Set());

    // Assert
    expect(result).toEqual([
      { type: 'section', disciplineId: 2, title: 'Cardio', count: 1, isExpanded: false },
      { type: 'section', disciplineId: 1, title: 'Strength training', count: 1, isExpanded: false },
    ]);
  });

  it('should add exercise rows only below an expanded section', () => {
    // Arrange & Act
    const result = buildRows(sections, new Set([2]));

    // Assert
    expect(result).toEqual([
      { type: 'section', disciplineId: 2, title: 'Cardio', count: 1, isExpanded: true },
      { type: 'exercise', exercise: run },
      { type: 'section', disciplineId: 1, title: 'Strength training', count: 1, isExpanded: false },
    ]);
  });
});

describe('getRowKey', () => {
  it('should return different keys for a section and an exercise with the same id', () => {
    // Arrange
    const rows = buildRows(groupByDiscipline([makeExercise(1, 'Run', 1, 'Cardio')]), new Set([1]));

    // Act
    const keys = rows.map(getRowKey);

    // Assert
    expect(keys).toEqual(['section-1', 'exercise-1']);
  });
});
