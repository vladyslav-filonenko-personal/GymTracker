import { eq } from 'drizzle-orm';

import { db } from 'src/db/index';
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { exercises } from '../../schema';
import { seedDisciplines } from '../disciplines-seed';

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
  MMKV_KEYS: { DISCIPLINES_SEEDED_V2: 'disciplines_seeded_v2' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;
const mockValues = jest.fn();
const mockSet = jest.fn();
const mockUpdateWhere = jest.fn();
const mockDeleteWhere = jest.fn();

describe('seedDisciplines', () => {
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
    expect(mockValues.mock.calls.map(([row]) => row.name)).toEqual([
      'Strength training',
      'Calisthenics',
      'Cardio',
      'Mobility / Stretching',
      'Other',
    ]);
    expect(mockDb.delete).not.toHaveBeenCalled();
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.DISCIPLINES_SEEDED_V2, true);
  });

  it('should not insert disciplines that already exist', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    mockDb.where.mockResolvedValue([{ id: 1 }]);

    // Act
    await seedDisciplines();

    // Assert
    expect(mockDb.insert).not.toHaveBeenCalled();
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.DISCIPLINES_SEEDED_V2, true);
  });

  it('should move exercises off legacy disciplines and delete them', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    const rows: Record<string, { id: number }> = {
      'Strength training': { id: 10 },
      Other: { id: 11 },
      Powerlifting: { id: 3 },
      'No discipline': { id: 5 },
    };

    mockDb.where.mockImplementation(async ({ value }: { value: string }) =>
      rows[value] ? [rows[value]] : [],
    );

    // Act
    await seedDisciplines();

    // Assert
    expect(mockSet.mock.calls).toEqual([[{ disciplineId: 10 }], [{ disciplineId: 11 }]]);
    expect(eq).toHaveBeenCalledWith(exercises.disciplineId, 3);
    expect(eq).toHaveBeenCalledWith(exercises.disciplineId, 5);
    expect(mockDeleteWhere.mock.calls).toEqual([[{ value: 3 }], [{ value: 5 }]]);
  });
});
