import { db } from 'src/db/index';

import { equipmentRepository } from '../equipment-repository';

jest.mock('src/db/index', () => ({
  db: {
    select: jest.fn(),
    from: jest.fn(),
    orderBy: jest.fn(),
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
});
