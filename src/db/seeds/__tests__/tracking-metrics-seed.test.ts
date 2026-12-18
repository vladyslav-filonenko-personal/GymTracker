import { db } from 'src/db/index';
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { seedTrackingMetrics } from '../tracking-metrics-seed';

jest.mock('src/db/index', () => ({
  db: { select: jest.fn(), from: jest.fn(), where: jest.fn(), insert: jest.fn() },
}));

jest.mock('src/shared/utils/mmkv-storage', () => ({
  storage: { getBoolean: jest.fn(), set: jest.fn() },
  MMKV_KEYS: { TRACKING_METRICS_SEEDED: 'tracking_metrics_seeded' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;
const mockValues = jest.fn();

describe('seedTrackingMetrics', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDb.select.mockReturnValue(mockDb);
    mockDb.from.mockReturnValue(mockDb);
    mockDb.where.mockResolvedValue([]);
    mockDb.insert.mockReturnValue({ values: mockValues });
  });

  it('should skip seeding when the flag is already set', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(true);

    // Act
    await seedTrackingMetrics();

    // Assert
    expect(mockDb.insert).not.toHaveBeenCalled();
  });

  it('should insert all four metrics and set the flag', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);

    // Act
    await seedTrackingMetrics();

    // Assert
    expect(mockValues.mock.calls.map(([row]) => row.name)).toEqual([
      'reps',
      'time',
      'distance',
      'nothing',
    ]);
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.TRACKING_METRICS_SEEDED, true);
  });

  it('should not insert metrics that already exist', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    mockDb.where.mockResolvedValue([{ id: 1 }]);

    // Act
    await seedTrackingMetrics();

    // Assert
    expect(mockDb.insert).not.toHaveBeenCalled();
  });
});
