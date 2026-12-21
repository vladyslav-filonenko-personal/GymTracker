import { darkColors, lightColors } from 'src/shared/theme';

import { getMuscleGroupColor } from '../helpers';

describe('getMuscleGroupColor', () => {
  it.each([
    ['Back', 'back'],
    ['Chest', 'chest'],
    ['Core', 'core'],
    ['Arms', 'arms'],
    ['Legs', 'legs'],
    ['Shoulders', 'shoulders'],
    ['Neck', 'neck'],
    ['Full Body', 'fullBody'],
  ] as const)('should return the theme colour of the %s group', (groupName, key) => {
    // Arrange & Act
    const dark = getMuscleGroupColor(groupName, darkColors);
    const light = getMuscleGroupColor(groupName, lightColors);

    // Assert
    expect(dark).toBe(darkColors.muscleGroup[key]);
    expect(light).toBe(lightColors.muscleGroup[key]);
  });

  it('should return a neutral colour for an unknown group', () => {
    // Arrange & Act
    const result = getMuscleGroupColor('Custom group', darkColors);

    // Assert
    expect(result).toBe(darkColors.text.secondary);
  });
});
