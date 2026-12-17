import { db } from 'src/db/index';

import { equipmentRepository } from '../equipment-repository';

jest.mock('src/db/index', () => ({
  db: {
    select: jest.fn(),
    from: jest.fn(),
    orderBy: jest.fn(),
    insert: jest.fn(),
  },
}));

jest.mock('drizzle-orm', () => ({
  asc: jest.fn(col => ({ asc: col })),
}));

jest.mock('src/db/schema', () => ({
  equipment: { id: 'id', name: 'name' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;

describe('equipmentRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDb.select.mockReturnValue(mockDb);
    mockDb.from.mockReturnValue(mockDb);
  });

  it('should return equipment ordered by name', async () => {
    // Arrange
    const expected = [{ id: 1, name: 'Barbell' }];

    mockDb.orderBy.mockResolvedValue(expected);

    // Act
    const result = await equipmentRepository.findAll();

    // Assert
    expect(result).toEqual(expected);
    expect(mockDb.orderBy).toHaveBeenCalledWith({ asc: 'name' });
  });

  it('should return existing equipment instead of inserting a case-insensitive duplicate', async () => {
    // Arrange
    const existing = { id: 2, name: 'Dumbbell' };

    mockDb.from.mockResolvedValue([existing]);

    // Act
    const result = await equipmentRepository.create('DUMBBELL');

    // Assert
    expect(result).toEqual(existing);
    expect(mockDb.insert).not.toHaveBeenCalled();
  });

  it('should insert trimmed new equipment', async () => {
    // Arrange
    const created = { id: 3, name: 'Sandbag' };
    const values = jest.fn().mockReturnValue({ returning: jest.fn().mockResolvedValue([created]) });

    mockDb.from.mockResolvedValue([]);
    mockDb.insert.mockReturnValue({ values });

    // Act
    const result = await equipmentRepository.create(' Sandbag ');

    // Assert
    expect(result).toEqual(created);
    expect(values).toHaveBeenCalledWith({ name: 'Sandbag' });
  });
});
