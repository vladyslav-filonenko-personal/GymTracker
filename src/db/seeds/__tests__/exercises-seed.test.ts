import { db } from 'src/db/index';
import { MMKV_KEYS, storage } from 'src/shared/utils/mmkv-storage';

import { exerciseMuscles, exercises } from '../../schema';
import { seedExercises } from '../exercises-seed';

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
  MMKV_KEYS: { EXERCISES_SEEDED_V4: 'exercises_seeded_v4' },
}));

const mockValues = jest.fn();
const mockSet = jest.fn();
const mockDeleteWhere = jest.fn();

// Lookup tables always resolve; the exercises and exercise_muscles tables return the given rows.
const mockTables = (existingExercises: { id: number }[], muscleLinks: object[] = []) => {
  const mockDb = db as unknown as Record<string, jest.Mock>;
  const getRows = (table: unknown): object[] => {
    if (table === exerciseMuscles) return muscleLinks;

    if (table === exercises) return existingExercises;

    return [{ id: 1, name: 'seeded' }];
  };

  mockDb.from.mockImplementation((table: unknown) => ({
    where: jest.fn().mockImplementation(async () => getRows(table)),
  }));
};

describe('seedExercises', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const mockDb = db as unknown as Record<string, jest.Mock>;

    mockDb.select.mockReturnValue(mockDb);
    mockTables([]);
    mockDb.insert.mockReturnValue({
      values: mockValues.mockReturnValue({
        returning: jest.fn().mockResolvedValue([{ id: 1 }]),
        onConflictDoNothing: jest.fn(),
      }),
    });
    mockDb.update.mockReturnValue({ set: mockSet });
    mockSet.mockReturnValue({ where: jest.fn() });
    mockDb.delete.mockReturnValue({ where: mockDeleteWhere });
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
    const rows: { id: number }[] = [];

    mockTables(rows);
    (db.insert as jest.Mock).mockImplementation(() => ({
      values: mockValues.mockImplementation(({ name }: { name?: string }) => {
        if (name === "Farmer's Carry") rows.push({ id: 1 });

        return { returning: jest.fn().mockResolvedValue([{ id: 1 }]) };
      }),
    }));

    // Act
    await seedExercises();

    // Assert
    expect(mockValues).toHaveBeenCalledWith(expect.objectContaining({ name: 'Treadmill Run' }));
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.EXERCISES_SEEDED_V4, true);
  });

  it('does not duplicate exercises that already exist', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    mockTables([{ id: 7 }]);

    // Act
    await seedExercises();

    // Assert
    expect(db.insert as jest.Mock).not.toHaveBeenCalled();
    expect(storage.set).toHaveBeenCalledWith(MMKV_KEYS.EXERCISES_SEEDED_V4, true);
  });

  it('throws when a seeded exercise references missing lookup data', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    const mockDb = db as unknown as Record<string, jest.Mock>;

    mockDb.from.mockReturnValue({ where: jest.fn().mockResolvedValue([]) });

    // Act & Assert
    await expect(seedExercises()).rejects.toThrow(
      'Missing reference data for seeded exercise "Barbell Bench Press"',
    );
    expect(storage.set).not.toHaveBeenCalled();
  });

  it('corrects the Plank discipline and the Bench Press muscle on existing installs', async () => {
    // Arrange
    (storage.getBoolean as jest.Mock).mockReturnValue(false);
    mockTables([{ id: 7 }], [{ exerciseId: 7, muscleId: 1 }]);

    // Act
    await seedExercises();

    // Assert
    expect(mockSet).toHaveBeenCalledWith({ disciplineId: 1 });
    expect(mockValues).toHaveBeenCalledWith({ exerciseId: 7, muscleId: 1 });
    expect(mockDeleteWhere).toHaveBeenCalledTimes(1);
  });
});
