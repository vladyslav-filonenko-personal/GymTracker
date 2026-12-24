import { db } from 'src/db/index';

import { disciplinesRepository } from '../disciplines-repository';

jest.mock('src/db/index', () => ({
  db: {
    select: jest.fn(),
    from: jest.fn(),
    where: jest.fn(),
    orderBy: jest.fn(),
  },
}));

jest.mock('drizzle-orm', () => ({
  asc: jest.fn(col => ({ asc: col })),
  eq: jest.fn((col, val) => ({ eq: col, val })),
}));

jest.mock('src/db/schema', () => ({
  disciplines: { id: 'id', name: 'name' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;

describe('disciplinesRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDb.select.mockReturnValue(mockDb);
    mockDb.from.mockReturnValue(mockDb);
    mockDb.where.mockReturnValue(mockDb);
  });

  it('should return disciplines ordered by name', async () => {
    // Arrange
    const expected = [{ id: 1, name: 'Calisthenics' }];

    mockDb.orderBy.mockResolvedValue(expected);

    // Act
    const result = await disciplinesRepository.findAll();

    // Assert
    expect(result).toEqual(expected);
    expect(mockDb.orderBy).toHaveBeenCalledWith({ asc: 'name' });
  });

  it('should return the discipline found by id', async () => {
    // Arrange
    mockDb.where.mockResolvedValue([{ id: 4, name: 'Running' }]);

    // Act
    const result = await disciplinesRepository.findById(4);

    // Assert
    expect(result).toEqual({ id: 4, name: 'Running' });
    expect(mockDb.where).toHaveBeenCalledWith({ eq: 'id', val: 4 });
  });
});
