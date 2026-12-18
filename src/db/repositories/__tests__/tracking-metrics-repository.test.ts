import { db } from 'src/db/index';

import { trackingMetricsRepository } from '../tracking-metrics-repository';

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
  trackingMetrics: { id: 'id', name: 'name' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;

describe('trackingMetricsRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDb.select.mockReturnValue(mockDb);
    mockDb.from.mockReturnValue(mockDb);
  });

  it('should return tracking metrics ordered by id', async () => {
    // Arrange
    const expected = [{ id: 1, name: 'reps' }];

    mockDb.orderBy.mockResolvedValue(expected);

    // Act
    const result = await trackingMetricsRepository.findAll();

    // Assert
    expect(result).toEqual(expected);
    expect(mockDb.orderBy).toHaveBeenCalledWith({ asc: 'id' });
  });
});
