import { eq } from 'drizzle-orm';

import { db } from 'src/db/index';
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { exercises } from '../../schema';
import { seedTrackingMetrics } from '../tracking-metrics-seed';

jest.mock('drizzle-orm', () => ({
  ...jest.requireActual('drizzle-orm'),
  eq: jest.fn((_column: unknown, value: unknown) => ({ value })),
}));

jest.mock('src/db/index', () => ({
  db: {
    select: jest.fn(),
    from: jest.fn(),
    where: jest.fn(),
    insert: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('src/shared/utils/mmkv-storage', () => ({
  storage: { getBoolean: jest.fn(), set: jest.fn() },
  MMKV_KEYS: { TRACKING_METRICS_SEEDED_V2: 'tracking_metrics_seeded_v2' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;
const mockValues = jest.fn();
const mockSet = jest.fn();
const mockUpdateWhere = jest.fn();
const mockDeleteWhere = jest.fn();

describe('seedTrackingMetrics', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDb.select.mockReturnValue(mockDb);
    mockDb.from.mockReturnValue(mockDb);
    mockDb.where.mockResolvedValue([]);
    mockDb.insert.mockReturnValue({ values: mockValues });
    mockDb.update.mockReturnValue({ set: mockSet });
    mockSet.mockReturnValue({ where: mockUpdateWhere });
    mockDb.delete.mockReturnValue({ where: mockDeleteWhere });
  });

  it('should skip seeding when the flag is already set', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(true);

    // Act
    await seedTrackingMetrics();

    // Assert
    expect(mockDb.insert).not.toHaveBeenCalled();
  });

  it('should insert all three metrics and set the flag', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);

    // Act
    await seedTrackingMetrics();

    // Assert
    expect(mockValues.mock.calls.map(([row]) => row.name)).toEqual(['reps', 'time', 'distance']);
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.TRACKING_METRICS_SEEDED_V2, true);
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

  it('should move exercises from "nothing" to "reps" and delete "nothing"', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    const rows: Record<string, { id: number }> = { reps: { id: 1 }, nothing: { id: 4 } };

    mockDb.where.mockImplementation(async ({ value }: { value: string }) =>
      rows[value] ? [rows[value]] : [],
    );

    // Act
    await seedTrackingMetrics();

    // Assert
    expect(mockSet).toHaveBeenCalledWith({ trackingMetricId: 1 });
    expect(eq).toHaveBeenCalledWith(exercises.trackingMetricId, 4);
    expect(mockDeleteWhere).toHaveBeenCalledWith({ value: 4 });
  });
});
