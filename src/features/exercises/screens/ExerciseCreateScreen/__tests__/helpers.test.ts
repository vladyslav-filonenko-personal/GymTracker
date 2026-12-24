import { createEmptyDraft, getSelectedMuscles, isDraftComplete } from '../helpers';

const completeDraft = {
  ...createEmptyDraft(),
  name: 'Plank',
  disciplineId: 1,
  equipmentId: 2,
  trackingMetricId: 3,
};

describe('isDraftComplete', () => {
  it('should not need muscles', () => {
    // Arrange & Act
    const result = isDraftComplete(completeDraft);

    // Assert
    expect(result).toBe(true);
  });

  it.each([
    ['an empty name', { name: '' }],
    ['a name with only spaces', { name: '   ' }],
    ['no sport', { disciplineId: null }],
    ['no equipment', { equipmentId: null }],
    ['no tracking metric', { trackingMetricId: null }],
  ])('should return false for %s', (_, changes) => {
    // Arrange & Act
    const result = isDraftComplete({ ...completeDraft, ...changes });

    // Assert
    expect(result).toBe(false);
  });
});

describe('getSelectedMuscles', () => {
  const groups = [
    { id: 1, name: 'Arms', muscles: [{ id: 2, name: 'Biceps', parentId: 1 }] },
    { id: 3, name: 'Neck', muscles: [] },
  ];

  it('should return only the selected ids with the name of their main group', () => {
    // Arrange & Act
    const result = getSelectedMuscles(groups, new Set([3, 2]));

    // Assert
    expect(result).toEqual([
      { id: 2, name: 'Biceps', groupName: 'Arms' },
      { id: 3, name: 'Neck', groupName: 'Neck' },
    ]);
  });

  it('should not add the specific muscles of a selected main group', () => {
    // Arrange & Act
    const result = getSelectedMuscles(groups, new Set([1]));

    // Assert
    expect(result).toEqual([{ id: 1, name: 'Arms', groupName: 'Arms' }]);
  });
});
