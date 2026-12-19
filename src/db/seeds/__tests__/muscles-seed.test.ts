import { db } from 'src/db/index';
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { seedMuscles } from '../muscles-seed';

jest.mock('src/db/index', () => ({
  db: { select: jest.fn(), from: jest.fn(), where: jest.fn(), insert: jest.fn() },
}));

jest.mock('src/shared/utils/mmkv-storage', () => ({
  storage: { getBoolean: jest.fn(), set: jest.fn() },
  MMKV_KEYS: { MUSCLES_SEEDED_V2: 'muscles_seeded_v2' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;
const mockValues = jest.fn();
const mockReturning = jest.fn();

describe('seedMuscles', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDb.select.mockReturnValue(mockDb);
    mockDb.from.mockReturnValue(mockDb);
    mockDb.where.mockResolvedValue([{ id: 99 }]);
    mockReturning.mockResolvedValue([{ id: 1 }]);
    mockValues.mockReturnValue({
      onConflictDoNothing: jest.fn().mockReturnValue({ returning: mockReturning }),
    });
    mockDb.insert.mockReturnValue({ values: mockValues });
  });

  it('should skip seeding when the flag is already set', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(true);

    // Act
    await seedMuscles();

    // Assert
    expect(mockDb.insert).not.toHaveBeenCalled();
  });

  it('should insert parent groups and link children to the inserted parent id', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);

    // Act
    await seedMuscles();

    // Assert
    expect(mockValues).toHaveBeenCalledWith({ name: 'Arms' });
    expect(mockValues).toHaveBeenCalledWith({ name: 'Full Body' });
    expect(mockValues).toHaveBeenCalledWith({ name: 'Biceps', parentId: 1 });
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.MUSCLES_SEEDED_V2, true);
  });

  it('should fall back to the existing parent id when the parent already exists', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    mockReturning.mockResolvedValue([]);

    // Act
    await seedMuscles();

    // Assert
    expect(mockValues).toHaveBeenCalledWith({ name: 'Biceps', parentId: 99 });
  });
});
