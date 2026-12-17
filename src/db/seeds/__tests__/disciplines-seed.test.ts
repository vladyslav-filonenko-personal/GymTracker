import { db } from 'src/db/index';
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { seedDisciplines } from '../disciplines-seed';

jest.mock('src/db/index', () => ({
  db: { select: jest.fn(), from: jest.fn(), where: jest.fn(), insert: jest.fn() },
}));

jest.mock('src/shared/utils/mmkv-storage', () => ({
  storage: { getBoolean: jest.fn(), set: jest.fn() },
  MMKV_KEYS: { DISCIPLINES_SEEDED: 'disciplines_seeded' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;
const mockValues = jest.fn();

describe('seedDisciplines', () => {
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
    await seedDisciplines();

    // Assert
    expect(mockDb.insert).not.toHaveBeenCalled();
    expect(storage.set).not.toHaveBeenCalled();
  });

  it('should insert each missing discipline one row at a time and set the flag', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);

    // Act
    await seedDisciplines();

    // Assert
    expect(mockValues).toHaveBeenCalledWith({ name: 'Calisthenics' });
    expect(mockValues.mock.calls.every(([row]) => typeof row.name === 'string')).toBe(true);
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.DISCIPLINES_SEEDED, true);
  });

  it('should not insert disciplines that already exist', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    mockDb.where.mockResolvedValue([{ id: 1 }]);

    // Act
    await seedDisciplines();

    // Assert
    expect(mockDb.insert).not.toHaveBeenCalled();
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.DISCIPLINES_SEEDED, true);
  });
});
