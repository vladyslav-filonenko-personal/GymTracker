import { getGroupIdsWithSelectedMuscles } from '../helpers';

const groups = [
  { id: 1, name: 'Arms', muscles: [{ id: 2, name: 'Biceps', parentId: 1 }] },
  { id: 3, name: 'Legs', muscles: [{ id: 4, name: 'Calves', parentId: 3 }] },
  { id: 5, name: 'Full Body', muscles: [] },
];

describe('getGroupIdsWithSelectedMuscles', () => {
  it.each([
    ['nothing is selected', [], []],
    ['only main groups are selected', [1, 5], []],
    ['a specific muscle is selected', [2], [1]],
    ['a main group and its muscle are selected', [1, 2], [1]],
    ['muscles of several groups are selected', [2, 4], [1, 3]],
  ])('should return the right groups when %s', (_, selectedIds, expected) => {
    // Arrange & Act
    const result = getGroupIdsWithSelectedMuscles(groups, new Set(selectedIds));

    // Assert
    expect([...result]).toEqual(expected);
  });
});
