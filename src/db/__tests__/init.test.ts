import { initializeDatabase } from '../init';
import {
  seedDisciplines,
  seedEquipment,
  seedExercises,
  seedMuscles,
  seedTrackingMetrics,
} from '../seeds';

jest.mock('../seeds', () => ({
  seedDisciplines: jest.fn(),
  seedEquipment: jest.fn(),
  seedMuscles: jest.fn(),
  seedTrackingMetrics: jest.fn(),
  seedExercises: jest.fn(),
}));

describe('initializeDatabase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should run seeds in dependency order, lookup tables before exercises', async () => {
    // Arrange
    const order: string[] = [];

    (seedDisciplines as jest.Mock).mockImplementation(async () => order.push('disciplines'));
    (seedEquipment as jest.Mock).mockImplementation(async () => order.push('equipment'));
    (seedMuscles as jest.Mock).mockImplementation(async () => order.push('muscles'));
    (seedTrackingMetrics as jest.Mock).mockImplementation(async () => order.push('metrics'));
    (seedExercises as jest.Mock).mockImplementation(async () => order.push('exercises'));

    // Act
    await initializeDatabase();

    // Assert
    expect(order).toEqual(['disciplines', 'equipment', 'muscles', 'metrics', 'exercises']);
  });

  it('should propagate a seed failure', async () => {
    // Arrange
    (seedMuscles as jest.Mock).mockRejectedValue(new Error('seed failed'));

    // Act & Assert
    await expect(initializeDatabase()).rejects.toThrow('seed failed');
    expect(seedExercises).not.toHaveBeenCalled();
  });
});
