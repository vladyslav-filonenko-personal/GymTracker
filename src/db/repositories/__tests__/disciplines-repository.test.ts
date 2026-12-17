import { db } from 'src/db/index';

import { disciplinesRepository } from '../disciplines-repository';

jest.mock('src/db/index', () => ({
  db: {
    select: jest.fn(),
    from: jest.fn(),
    where: jest.fn(),
    orderBy: jest.fn(),
    insert: jest.fn(),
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

  it('should return an existing discipline instead of inserting a case-insensitive duplicate', async () => {
    // Arrange
    const existing = { id: 2, name: 'Powerlifting' };

    mockDb.from.mockResolvedValue([existing]);

    // Act
    const result = await disciplinesRepository.create('  powerlifting ');

    // Assert
    expect(result).toEqual(existing);
    expect(mockDb.insert).not.toHaveBeenCalled();
  });

  it('should insert a trimmed new discipline', async () => {
    // Arrange
    const created = { id: 3, name: 'Yoga' };
    const values = jest.fn().mockReturnValue({ returning: jest.fn().mockResolvedValue([created]) });

    mockDb.from.mockResolvedValue([]);
    mockDb.insert.mockReturnValue({ values });

    // Act
    const result = await disciplinesRepository.create(' Yoga ');

    // Assert
    expect(result).toEqual(created);
    expect(values).toHaveBeenCalledWith({ name: 'Yoga' });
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
