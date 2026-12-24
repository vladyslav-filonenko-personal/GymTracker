import { db, runInTransaction } from 'src/db/index';

import { exercisesRepository } from '../exercises-repository';

jest.mock('src/db/index', () => ({
  db: {
    select: jest.fn(),
    from: jest.fn(),
    where: jest.fn(),
    innerJoin: jest.fn(),
    leftJoin: jest.fn(),
    orderBy: jest.fn(),
    insert: jest.fn(),
    update: jest.fn(),
    set: jest.fn(),
    returning: jest.fn(),
    delete: jest.fn(),
  },
  runInTransaction: jest.fn(),
}));

jest.mock('drizzle-orm', () => ({
  asc: jest.fn(col => ({ asc: col })),
  desc: jest.fn(col => ({ desc: col })),
  eq: jest.fn((col, val) => ({ eq: col, val })),
}));

jest.mock('drizzle-orm/sqlite-core', () => ({
  alias: jest.fn((_table: unknown, name: string) => ({ id: `${name}.id`, name: `${name}.name` })),
}));

jest.mock('src/db/schema', () => ({
  exercises: {
    id: 'id',
    name: 'name',
    createdAt: 'createdAt',
    disciplineId: 'disciplineId',
    equipmentId: 'equipmentId',
  },
  disciplines: { id: 'disciplines.id', name: 'disciplines.name' },
  equipment: { id: 'equipment.id', name: 'equipment.name' },
  exerciseMuscles: { exerciseId: 'em.exerciseId', muscleId: 'em.muscleId' },
  muscles: { id: 'muscles.id', name: 'muscles.name', parentId: 'muscles.parentId' },
}));

const mockDb = db as unknown as Record<string, jest.Mock>;

describe('exercisesRepository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDb.select.mockReturnValue(mockDb);
    mockDb.from.mockReturnValue(mockDb);
    mockDb.where.mockReturnValue(mockDb);
    mockDb.innerJoin.mockReturnValue(mockDb);
    mockDb.leftJoin.mockReturnValue(mockDb);
    mockDb.update.mockReturnValue(mockDb);
    mockDb.set.mockReturnValue(mockDb);
    mockDb.delete.mockReturnValue(mockDb);
    mockDb.orderBy.mockResolvedValue([]);
  });

  it('should return exercises ordered by creation date', async () => {
    // Arrange
    const expected = [{ id: 1, name: 'Plank' }];

    mockDb.orderBy.mockResolvedValue(expected);

    // Act
    const result = await exercisesRepository.findAll();

    // Assert
    expect(result).toEqual(expected);
    expect(mockDb.orderBy).toHaveBeenCalledWith({ desc: 'createdAt' });
  });

  it('should return exercises with discipline, equipment and grouped muscle details', async () => {
    // Arrange
    mockDb.orderBy.mockResolvedValueOnce([
      {
        exercise: { id: 1, name: 'Bench' },
        disciplineName: 'Strength training',
        equipmentName: 'Barbell',
      },
      {
        exercise: { id: 2, name: 'Plank' },
        disciplineName: 'Calisthenics',
        equipmentName: 'Bodyweight',
      },
    ]);
    mockDb.orderBy.mockResolvedValueOnce([
      { exerciseId: 1, id: 11, name: 'Upper Chest', parentId: 10, parentName: 'Chest' },
      { exerciseId: 1, id: 20, name: 'Arms', parentId: null, parentName: null },
    ]);

    // Act
    const result = await exercisesRepository.findAllWithDetails();

    // Assert
    expect(result).toEqual([
      {
        id: 1,
        name: 'Bench',
        disciplineName: 'Strength training',
        equipmentName: 'Barbell',
        muscles: [
          { id: 11, name: 'Upper Chest', parentId: 10, groupName: 'Chest' },
          { id: 20, name: 'Arms', parentId: null, groupName: 'Arms' },
        ],
      },
      {
        id: 2,
        name: 'Plank',
        disciplineName: 'Calisthenics',
        equipmentName: 'Bodyweight',
        muscles: [],
      },
    ]);
    expect(mockDb.innerJoin).toHaveBeenCalledWith(expect.anything(), {
      eq: 'disciplineId',
      val: 'disciplines.id',
    });
    expect(mockDb.leftJoin).toHaveBeenCalledWith(expect.anything(), {
      eq: 'muscles.parentId',
      val: 'muscle_groups.id',
    });
    expect(mockDb.orderBy).toHaveBeenLastCalledWith({ asc: 'muscles.id' });
  });

  it('should return the exercise found by id', async () => {
    // Arrange
    mockDb.where.mockResolvedValue([{ id: 7, name: 'Row' }]);

    // Act
    const result = await exercisesRepository.findById(7);

    // Assert
    expect(result).toEqual({ id: 7, name: 'Row' });
    expect(mockDb.where).toHaveBeenCalledWith({ eq: 'id', val: 7 });
  });

  it('should insert an exercise and return it', async () => {
    // Arrange
    const created = { id: 3, name: 'Squat' };
    const values = jest.fn().mockReturnValue({ returning: jest.fn().mockResolvedValue([created]) });

    mockDb.insert.mockReturnValue({ values });

    // Act
    const result = await exercisesRepository.create({
      name: 'Squat',
      disciplineId: 1,
      equipmentId: 1,
      trackingMetricId: 1,
      createdAt: 1,
      updatedAt: 1,
    });

    // Assert
    expect(result).toEqual(created);
    expect(values).toHaveBeenCalledWith(expect.objectContaining({ name: 'Squat' }));
  });

  describe('createWithMuscles', () => {
    const newExercise = {
      name: 'Присідання',
      disciplineId: 1,
      equipmentId: 2,
      trackingMetricId: 3,
      createdAt: 1,
      updatedAt: 1,
    };
    const created = { id: 4, ...newExercise };
    const values = jest.fn();

    beforeEach(() => {
      values.mockReturnValue({ returning: jest.fn().mockResolvedValue([created]) });
      mockDb.insert.mockReturnValue({ values });
      jest.mocked(runInTransaction).mockImplementation(work => work());
    });

    it('should create an exercise and unique muscle links in one transaction', async () => {
      // Arrange
      mockDb.from.mockResolvedValue([{ name: 'Push-Up' }]);

      // Act
      const result = await exercisesRepository.createWithMuscles(newExercise, [3, 3, 4]);

      // Assert
      expect(result).toEqual(created);
      expect(runInTransaction).toHaveBeenCalledTimes(1);
      expect(values.mock.calls).toEqual([
        [newExercise],
        [{ exerciseId: 4, muscleId: 3 }],
        [{ exerciseId: 4, muscleId: 4 }],
      ]);
    });

    it('should save nothing outside the transaction', async () => {
      // Arrange
      mockDb.from.mockResolvedValue([]);
      jest.mocked(runInTransaction).mockResolvedValue(null);

      // Act
      await exercisesRepository.createWithMuscles(newExercise, [3]);

      // Assert
      expect(mockDb.insert).not.toHaveBeenCalled();
    });

    it('should return null and insert nothing when the name is taken in another letter case', async () => {
      // Arrange
      mockDb.from.mockResolvedValue([{ name: 'присідання' }]);

      // Act
      const result = await exercisesRepository.createWithMuscles(newExercise, [3]);

      // Assert
      expect(result).toBeNull();
      expect(mockDb.insert).not.toHaveBeenCalled();
    });

    it('should let an error of a muscle link reach the transaction', async () => {
      // Arrange
      mockDb.from.mockResolvedValue([]);
      values.mockReturnValueOnce({ returning: jest.fn().mockResolvedValue([created]) });
      values.mockRejectedValueOnce(new Error('db'));

      // Act & Assert
      await expect(exercisesRepository.createWithMuscles(newExercise, [3])).rejects.toThrow('db');
    });
  });

  it('should update an exercise and refresh updatedAt', async () => {
    // Arrange
    jest.spyOn(Date, 'now').mockReturnValue(5000);
    mockDb.where.mockReturnValue({ returning: jest.fn().mockResolvedValue([{ id: 1 }]) });

    // Act
    const result = await exercisesRepository.update(1, { name: 'New' });

    // Assert
    expect(result).toEqual({ id: 1 });
    expect(mockDb.set).toHaveBeenCalledWith({ name: 'New', updatedAt: 5000 });
  });

  it('should delete an exercise by id', async () => {
    // Arrange
    mockDb.where.mockResolvedValue(undefined);

    // Act
    const result = await exercisesRepository.delete(9);

    // Assert
    expect(result).toBeUndefined();
    expect(mockDb.where).toHaveBeenCalledWith({ eq: 'id', val: 9 });
  });
});
