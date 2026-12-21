import type { ExerciseWithDetails } from 'src/db/schema';

import {
  buildRows,
  filterByName,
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
