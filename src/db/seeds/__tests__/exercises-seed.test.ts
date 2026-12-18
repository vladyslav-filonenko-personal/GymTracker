import { db } from 'src/db/index';
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { seedExercises } from '../exercises-seed';

jest.mock('src/db/index', () => ({
  db: {
    select: jest.fn(),
    from: jest.fn(),
    where: jest.fn(),
    insert: jest.fn(),
  },
}));

jest.mock('src/shared/utils/mmkv-storage', () => ({
  storage: { getBoolean: jest.fn(), set: jest.fn() },
  MMKV_KEYS: { EXERCISES_SEEDED: 'exercises_seeded' },
}));

describe('seedExercises', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const mockDb = db as unknown as Record<string, jest.Mock>;

    mockDb.select.mockReturnValue(mockDb);
    mockDb.from.mockReturnValue(mockDb);
    mockDb.where.mockResolvedValue([{ id: 1, name: 'seeded' }]);
    mockDb.insert.mockReturnValue({
      values: jest.fn().mockReturnValue({ returning: jest.fn().mockResolvedValue([{ id: 1 }]) }),
    });
  });

  it('skips insertion when exercises are already seeded', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(true);

    // Act
    await seedExercises();

    // Assert
    expect(db.insert as jest.Mock).not.toHaveBeenCalled();
  });

  it('creates normalized exercises and sets the seeded flag', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);

    // Act
    await seedExercises();

    // Assert
    expect(db.insert as jest.Mock).toHaveBeenCalled();
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.EXERCISES_SEEDED, true);
  });

  it('throws when a seeded exercise references missing lookup data', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    const mockDb = db as unknown as Record<string, jest.Mock>;

    mockDb.where.mockResolvedValueOnce([{ id: 1 }]).mockResolvedValueOnce([]);

    // Act & Assert
    await expect(seedExercises()).rejects.toThrow(
      'Missing reference data for seeded exercise "Barbell Bench Press"',
    );
    expect(storage.set).not.toHaveBeenCalled();
  });
});
