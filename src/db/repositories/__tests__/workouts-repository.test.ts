import { db } from 'src/db/index';

import { workoutsRepository } from '../workouts-repository';

jest.mock('src/db/index', () => ({ db: { delete: jest.fn(), select: jest.fn() } }));

jest.mock('drizzle-orm', () => ({
  count: jest.fn(() => 'count'),
  eq: jest.fn((col, val) => ({ eq: col, val })),
  max: jest.fn(col => ({ max: col })),
}));

jest.mock('src/db/schema', () => ({
  workouts: { id: 'workouts.id' },
  workoutExercises: { workoutId: 'we.workoutId' },
  workoutSessions: { workoutId: 'ws.workoutId', startedAt: 'ws.startedAt' },
}));

const where = jest.fn();
const groupBy = jest.fn();

const workout = (id: number, createdAt: number) => ({
  id,
  name: `Workout ${id}`,
  createdAt,
  updatedAt: createdAt,
});

const mockRows = (workoutRows: unknown[], countRows: unknown[], sessionRows: unknown[]) => {
  (db.select as jest.Mock)
    .mockReturnValueOnce({ from: jest.fn().mockResolvedValue(workoutRows) })
    .mockReturnValue({ from: jest.fn(() => ({ groupBy })) });
  groupBy.mockResolvedValueOnce(countRows).mockResolvedValueOnce(sessionRows);
};

describe('workoutsRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (db.delete as jest.Mock).mockReturnValue({ where });
  });

  it('should return every workout once with its exercise count and newest session start', async () => {
    // Arrange
    mockRows([workout(1, 100)], [{ workoutId: 1, total: 5 }], [{ workoutId: 1, startedAt: 900 }]);

    // Act
    const result = await workoutsRepository.findAllWithDetails();

    // Assert
    expect(result).toEqual([{ ...workout(1, 100), exercisesCount: 5, lastStartedAt: 900 }]);
    expect(db.select).toHaveBeenCalledTimes(3);
    expect(db.select).toHaveBeenCalledWith({ workoutId: 'we.workoutId', total: 'count' });
    expect(db.select).toHaveBeenCalledWith({
      workoutId: 'ws.workoutId',
      startedAt: { max: 'ws.startedAt' },
    });
    expect(groupBy.mock.calls).toEqual([['we.workoutId'], ['ws.workoutId']]);
  });

  it('should return 0 exercises and no session start for an empty workout', async () => {
    // Arrange
    mockRows([workout(1, 100)], [], []);

    // Act
    const result = await workoutsRepository.findAllWithDetails();

    // Assert
    expect(result).toEqual([{ ...workout(1, 100), exercisesCount: 0, lastStartedAt: null }]);
  });

  it('should sort newest first by session start or creation date, then by id', async () => {
    // Arrange
    mockRows(
      [workout(1, 100), workout(2, 300), workout(3, 300), workout(4, 150)],
      [],
      [
        { workoutId: 1, startedAt: 400 },
        { workoutId: 4, startedAt: 200 },
      ],
    );

    // Act
    const result = await workoutsRepository.findAllWithDetails();

    // Assert
    expect(result.map(({ id }) => id)).toEqual([1, 3, 2, 4]);
  });

  it('should delete only the workout with the given id', async () => {
    // Arrange
    where.mockResolvedValue({ rowsAffected: 1 });

    // Act
    const result = await workoutsRepository.delete(9);

    // Assert
    expect(result).toBeUndefined();
    expect(db.delete).toHaveBeenCalledWith({ id: 'workouts.id' });
    expect(where).toHaveBeenCalledWith({ eq: 'workouts.id', val: 9 });
  });

  it('should let a database error reach the caller', async () => {
    // Arrange
    where.mockRejectedValue(new Error('db'));

    // Act & Assert
    await expect(workoutsRepository.delete(9)).rejects.toThrow('db');
  });
});
