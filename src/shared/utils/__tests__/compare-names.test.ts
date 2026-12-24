import { compareNames } from '../compare-names';

describe('compareNames', () => {
  it('should sort A-Z whatever the letter case', () => {
    // Arrange
    const names = ['TRX', 'treadmill', 'Barbell', 'ab wheel'];

    // Act
    const result = [...names].sort(compareNames);

    // Assert
    expect(result).toEqual(['ab wheel', 'Barbell', 'treadmill', 'TRX']);
  });
});
