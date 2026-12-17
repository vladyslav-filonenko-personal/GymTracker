import { db } from 'src/db/index';

import { musclesRepository } from '../muscles-repository';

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
  muscles: { id: 'id', name: 'name' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;

describe('musclesRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDb.select.mockReturnValue(mockDb);
    mockDb.from.mockReturnValue(mockDb);
  });

  it('should return muscles ordered by name', async () => {
    // Arrange
    const expected = [{ id: 1, name: 'Biceps', parentId: 2 }];

    mockDb.orderBy.mockResolvedValue(expected);

    // Act
    const result = await musclesRepository.findAll();

    // Assert
    expect(result).toEqual(expected);
    expect(mockDb.orderBy).toHaveBeenCalledWith({ asc: 'name' });
  });
});
