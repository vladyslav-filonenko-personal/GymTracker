import { groupMuscles } from '../helpers';

describe('groupMuscles', () => {
  it('should put specific muscles into their main groups and keep the order', () => {
    // Arrange
    const biceps = { id: 2, name: 'Biceps', parentId: 1 };
    const triceps = { id: 3, name: 'Triceps', parentId: 1 };

    // Act
    const result = groupMuscles([
      { id: 1, name: 'Arms', parentId: null },
      biceps,
      { id: 4, name: 'Full Body', parentId: null },
      triceps,
    ]);

    // Assert
    expect(result).toEqual([
      { id: 1, name: 'Arms', muscles: [biceps, triceps] },
      { id: 4, name: 'Full Body', muscles: [] },
    ]);
  });

  it('should return no groups when there are no muscles', () => {
    // Arrange & Act
    const result = groupMuscles([]);

    // Assert
    expect(result).toEqual([]);
  });
});
