import { open } from '@op-engineering/op-sqlite';

import { initializeDatabase, runInTransaction } from '../init';
import {
  seedDisciplines,
  seedEquipment,
  seedExercises,
  seedMuscles,
  seedTrackingMetrics,
  seedWorkouts,
} from '../seeds';

jest.mock('../seeds', () => ({
  seedDisciplines: jest.fn(),
  seedEquipment: jest.fn(),
  seedMuscles: jest.fn(),
  seedTrackingMetrics: jest.fn(),
  seedExercises: jest.fn(),
  seedWorkouts: jest.fn(),
}));

// Read before the mocks are cleared: the module opens the database once, on import.
const client = jest.mocked(open).mock.results[0].value;

describe('initializeDatabase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should turn foreign keys on, then run the seeds in dependency order', async () => {
    // Arrange
    const order: string[] = [];

    client.execute.mockImplementation(async (query: string) => order.push(query));
    (seedDisciplines as jest.Mock).mockImplementation(async () => order.push('disciplines'));
    (seedEquipment as jest.Mock).mockImplementation(async () => order.push('equipment'));
    (seedMuscles as jest.Mock).mockImplementation(async () => order.push('muscles'));
    (seedTrackingMetrics as jest.Mock).mockImplementation(async () => order.push('metrics'));
    (seedExercises as jest.Mock).mockImplementation(async () => order.push('exercises'));
    (seedWorkouts as jest.Mock).mockImplementation(async () => order.push('workouts'));

    // Act
    await initializeDatabase();

    // Assert
    expect(order).toEqual([
      'PRAGMA foreign_keys = ON',
      'disciplines',
      'equipment',
      'muscles',
      'metrics',
      'exercises',
      'workouts',
    ]);
  });

  it('should not seed when foreign keys cannot be turned on', async () => {
    // Arrange
    client.execute.mockRejectedValueOnce(new Error('pragma failed'));

    // Act & Assert
    await expect(initializeDatabase()).rejects.toThrow('pragma failed');
    expect(seedDisciplines).not.toHaveBeenCalled();
  });

  it('should propagate a seed failure', async () => {
    // Arrange
    (seedMuscles as jest.Mock).mockRejectedValue(new Error('seed failed'));

    // Act & Assert
    await expect(initializeDatabase()).rejects.toThrow('seed failed');
    expect(seedExercises).not.toHaveBeenCalled();
  });
});

describe('runInTransaction', () => {
  it('should finish the work inside an op-sqlite transaction and return its result', async () => {
    // Arrange
    const order: string[] = [];

    client.transaction.mockImplementation(async (callback: () => Promise<void>) => {
      order.push('begin');
      await callback();
      order.push('commit');
    });

    // Act
    const result = await runInTransaction(async () => {
      await Promise.resolve();
      order.push('work');

      return 7;
    });

    // Assert
    expect(result).toBe(7);
    expect(order).toEqual(['begin', 'work', 'commit']);
  });

  it('should pass an error of the work to op-sqlite, which rolls back, and to the caller', async () => {
    // Arrange
    let transactionError: unknown;

    client.transaction.mockImplementation((callback: () => Promise<void>) =>
      callback().catch(error => {
        transactionError = error;
        throw error;
      }),
    );
    const error = new Error('db');

    // Act & Assert
    await expect(runInTransaction(() => Promise.reject(error))).rejects.toBe(error);
    expect(transactionError).toBe(error);
  });
});
