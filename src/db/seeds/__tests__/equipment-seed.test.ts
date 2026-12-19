import { eq } from 'drizzle-orm';

import { db } from 'src/db/index';
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { exercises } from '../../schema';
import { seedEquipment } from '../equipment-seed';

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
  MMKV_KEYS: { EQUIPMENT_SEEDED_V3: 'equipment_seeded_v3' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;
const mockValues = jest.fn();
const mockSet = jest.fn();
const mockUpdateWhere = jest.fn();
const mockDeleteWhere = jest.fn();

describe('seedEquipment', () => {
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
    expect(mockValues).toHaveBeenCalledWith({ name: 'Bodyweight' });
    expect(mockValues).not.toHaveBeenCalledWith({ name: 'None' });
    expect(mockDb.delete).not.toHaveBeenCalled();
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.EQUIPMENT_SEEDED_V3, true);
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

  it('should move exercises off legacy equipment to "Bodyweight" and delete it', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    const rows: Record<string, { id: number }> = {
      'No equipment': { id: 1 },
      None: { id: 28 },
      Bodyweight: { id: 29 },
    };

    mockDb.where.mockImplementation(async ({ value }: { value: string }) =>
      rows[value] ? [rows[value]] : [],
    );

    // Act
    await seedEquipment();

    // Assert
    expect(mockSet.mock.calls).toEqual([[{ equipmentId: 29 }], [{ equipmentId: 29 }]]);
    expect(eq).toHaveBeenCalledWith(exercises.equipmentId, 28);
    expect(eq).toHaveBeenCalledWith(exercises.equipmentId, 1);
    expect(mockDeleteWhere.mock.calls).toEqual([[{ value: 28 }], [{ value: 1 }]]);
  });
});
