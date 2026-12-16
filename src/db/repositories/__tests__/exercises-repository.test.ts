import { db } from 'src/db/index';

import { exercisesRepository } from '../exercises-repository';

jest.mock('src/db/index', () => ({
  db: {
    select: jest.fn(),
    from: jest.fn(),
    where: jest.fn(),
    orderBy: jest.fn(),
    insert: jest.fn(),
    values: jest.fn(),
    returning: jest.fn(),
    transaction: jest.fn(),
    update: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('drizzle-orm', () => ({
  desc: jest.fn(col => ({ desc: col })),
  eq: jest.fn((col, val) => ({ eq: col, val })),
}));

jest.mock('src/db/schema', () => ({
  exercises: { id: 'id', createdAt: 'createdAt' },
  exerciseMuscles: {},
}));

const mockDb = db as unknown as Record<string, jest.Mock>;

describe('exercisesRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDb.select.mockReturnValue(mockDb);
    mockDb.from.mockReturnValue(mockDb);
    mockDb.where.mockReturnValue(mockDb);
    mockDb.orderBy.mockResolvedValue([]);
    mockDb.insert.mockReturnValue({
      values: jest.fn().mockReturnValue({ returning: jest.fn().mockResolvedValue([]) }),
    });
  });

  it('returns exercises ordered by creation date', async () => {
    const expected = [{ id: 1, name: 'Plank' }];

    mockDb.orderBy.mockResolvedValue(expected);

    const result = await exercisesRepository.findAll();

    expect(result).toEqual(expected);
    expect(mockDb.orderBy).toHaveBeenCalled();
  });

  it('creates an exercise and unique muscle links in one transaction', async () => {
    const exercise = { id: 4, name: 'Plank' };
    const tx = {
      insert: jest.fn().mockReturnValue({
        values: jest.fn().mockReturnValue({ returning: jest.fn().mockResolvedValue([exercise]) }),
      }),
    };

    mockDb.transaction.mockImplementation(async (callback: (value: typeof tx) => unknown) =>
      callback(tx),
    );

    const result = await exercisesRepository.createWithMuscles(
      {
        name: 'Plank',
        disciplineId: 1,
        equipmentId: 2,
        trackingMetricId: 3,
        createdAt: 1,
        updatedAt: 1,
      },
      [3, 3, 4],
    );

    expect(result).toEqual(exercise);
    expect(tx.insert).toHaveBeenCalledTimes(3);
  });
});
