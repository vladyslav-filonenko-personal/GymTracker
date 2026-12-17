import { db } from 'src/db/index';
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { seedEquipment } from '../equipment-seed';

jest.mock('src/db/index', () => ({
  db: { select: jest.fn(), from: jest.fn(), where: jest.fn(), insert: jest.fn() },
}));

jest.mock('src/shared/utils/mmkv-storage', () => ({
  storage: { getBoolean: jest.fn(), set: jest.fn() },
  MMKV_KEYS: { EQUIPMENT_SEEDED: 'equipment_seeded' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;
const mockValues = jest.fn();

describe('seedEquipment', () => {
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
    await seedEquipment();

    // Assert
    expect(mockDb.insert).not.toHaveBeenCalled();
    expect(storage.set).not.toHaveBeenCalled();
  });

  it('should insert each missing item one row at a time and set the flag', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);

    // Act
    await seedEquipment();

    // Assert
    expect(mockValues).toHaveBeenCalledWith({ name: 'Barbell' });
    expect(mockValues).toHaveBeenCalledWith({ name: 'None' });
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.EQUIPMENT_SEEDED, true);
  });

  it('should not insert equipment that already exists', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    mockDb.where.mockResolvedValue([{ id: 1 }]);

    // Act
    await seedEquipment();

    // Assert
    expect(mockDb.insert).not.toHaveBeenCalled();
  });
});
