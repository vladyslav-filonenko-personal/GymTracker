import { db } from 'src/db/index';

import { workoutsRepository } from '../workouts-repository';

jest.mock('src/db/index', () => ({ db: { delete: jest.fn() } }));

jest.mock('drizzle-orm', () => ({
  eq: jest.fn((col, val) => ({ eq: col, val })),
}));

jest.mock('src/db/schema', () => ({ workouts: { id: 'workouts.id' } }));

const where = jest.fn();

describe('workoutsRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (db.delete as jest.Mock).mockReturnValue({ where });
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
