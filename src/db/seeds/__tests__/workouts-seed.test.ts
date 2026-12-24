import { db, runInTransaction } from 'src/db/index';
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { exercises, workoutExercises, workoutExerciseSets, workouts } from '../../schema';
import { seedWorkouts } from '../workouts-seed';

jest.mock('src/db/index', () => ({
  db: { select: jest.fn(), insert: jest.fn() },
  runInTransaction: jest.fn(),
}));

jest.mock('src/shared/utils/mmkv-storage', () => ({
  storage: { getBoolean: jest.fn(), set: jest.fn() },
  MMKV_KEYS: { WORKOUTS_SEEDED: 'workouts_seeded' },
}));

jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('drizzle-orm'),
  eq: jest.fn((_column: unknown, value: unknown) => value),
}));

interface Row {
  id: number;
  [key: string]: unknown;
}

const EXERCISE_NAMES = [
  'Barbell Bench Press',
  'Incline Dumbbell Press',
  'Overhead Press',
  'Dumbbell Lateral Raise',
  'Tricep Rope Pushdown',
  'Pull-Up',
  'Barbell Row',
  'Lat Pulldown',
  'Cable Face Pull',
  'Barbell Bicep Curl',
  'Barbell Back Squat',
  'Romanian Deadlift',
  'Leg Press',
  'Leg Curl',
];

// In-memory tables: `where` finds rows by name, `insert` adds a row with the next id.
let tables: Map<unknown, Row[]>;

const getRows = (table: unknown): Row[] => tables.get(table) ?? [];

const getSeeded = () =>
  getRows(workouts).map(workout => ({
    name: workout.name,
    exercises: getRows(workoutExercises)
      .filter(({ workoutId }) => workoutId === workout.id)
      .map(({ id, order, exerciseId }) => ({
        order,
        name: getRows(exercises).find(exercise => exercise.id === exerciseId)?.name,
        weights: getRows(workoutExerciseSets)
          .filter(({ workoutExerciseId }) => workoutExerciseId === id)
          .map(({ weight }) => weight),
      })),
  }));

const toExercises = (items: [string, number | null][]) =>
  items.map(([name, weight], order) => ({ order, name, weights: [weight, weight, weight] }));

describe('seedWorkouts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Date, 'now').mockReturnValue(1000);
    jest.mocked(storage.getBoolean).mockReturnValue(false);
    jest.mocked(runInTransaction).mockImplementation(work => work());
    tables = new Map([[exercises, EXERCISE_NAMES.map((name, index) => ({ id: index + 1, name }))]]);

    (db.select as jest.Mock).mockReturnValue({
      from: (table: unknown) => ({
        where: async (name: string) => getRows(table).filter(row => row.name === name),
      }),
    });
    (db.insert as jest.Mock).mockImplementation((table: unknown) => ({
      values: (data: object) => {
        const row = { ...data, id: getRows(table).length + 1 };

        tables.set(table, [...getRows(table), row]);

        return { returning: async () => [row] };
      },
    }));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should add nothing when the seed has already run', async () => {
    // Arrange
    jest.mocked(storage.getBoolean).mockReturnValue(true);

    // Act
    await seedWorkouts();

    // Assert
    expect(storage.getBoolean).toHaveBeenCalledWith(MMKV_KEYS.WORKOUTS_SEEDED);
    expect(runInTransaction).not.toHaveBeenCalled();
    expect(db.insert).not.toHaveBeenCalled();
  });

  it('should create 3 workouts with ordered exercises and 3 weighted sets each', async () => {
    // Arrange & Act
    await seedWorkouts();

    // Assert
    expect(getSeeded()).toEqual([
      {
        name: 'Push Day',
        exercises: toExercises([
          ['Barbell Bench Press', 40],
          ['Incline Dumbbell Press', 14],
          ['Overhead Press', 25],
          ['Dumbbell Lateral Raise', 6],
          ['Tricep Rope Pushdown', 15],
        ]),
      },
      {
        name: 'Pull Day',
        exercises: toExercises([
          ['Pull-Up', null],
          ['Barbell Row', 40],
          ['Lat Pulldown', 40],
          ['Cable Face Pull', 15],
          ['Barbell Bicep Curl', 20],
        ]),
      },
      {
        name: 'Leg Day',
        exercises: toExercises([
          ['Barbell Back Squat', 50],
          ['Romanian Deadlift', 50],
          ['Leg Press', 80],
          ['Leg Curl', 25],
        ]),
      },
    ]);
    expect(getRows(workouts)[0]).toMatchObject({ createdAt: 1000, updatedAt: 1000 });
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.WORKOUTS_SEEDED, true);
  });

  it('should rest 90 seconds between sets and 180 after the last one, without a time limit', async () => {
    // Arrange & Act
    await seedWorkouts();

    // Assert
    const sets = getRows(workoutExerciseSets);

    expect(sets).toHaveLength(EXERCISE_NAMES.length * 3);
    sets.forEach(({ order, restTime, timeLimit }) => {
      expect(restTime).toBe(order === 2 ? 180 : 90);
      expect(timeLimit).toBeUndefined();
    });
  });

  it('should add only the missing workouts after an interrupted seed', async () => {
    // Arrange
    tables.set(workouts, [{ id: 1, name: 'Push Day' }]);

    // Act
    await seedWorkouts();

    // Assert
    expect(getRows(workouts).map(({ name }) => name)).toEqual(['Push Day', 'Pull Day', 'Leg Day']);
    expect(getRows(workoutExercises).some(({ workoutId }) => workoutId === 1)).toBe(false);
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.WORKOUTS_SEEDED, true);
  });

  it('should write each workout in its own transaction', async () => {
    // Arrange
    jest.mocked(runInTransaction).mockResolvedValue(undefined);

    // Act
    await seedWorkouts();

    // Assert
    expect(runInTransaction).toHaveBeenCalledTimes(3);
    expect(db.insert).not.toHaveBeenCalled();
  });

  it('should link one exercise when a user exercise has the same name', async () => {
    // Arrange
    tables.set(exercises, [...getRows(exercises), { id: 99, name: 'Pull-Up' }]);

    // Act
    await seedWorkouts();

    // Assert
    expect(getSeeded()[1].exercises.filter(({ name }) => name === 'Pull-Up')).toHaveLength(1);
    expect(getRows(workoutExercises)).toHaveLength(EXERCISE_NAMES.length);
  });

  it('should fail without setting the flag when an exercise is missing', async () => {
    // Arrange
    tables.set(exercises, []);

    // Act & Assert
    await expect(seedWorkouts()).rejects.toThrow(
      'Missing exercise "Barbell Bench Press" for seeded workout "Push Day"',
    );
    expect(storage.set).not.toHaveBeenCalled();
  });
});
