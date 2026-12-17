import { hasName } from '../helpers';

describe('hasName', () => {
  const items = [{ name: 'Barbell' }, { name: 'Cable Machine' }];

  it('should return true for an exact match', () => {
    // Arrange & Act
    const result = hasName(items, 'Barbell');

    // Assert
    expect(result).toBe(true);
  });

  it('should ignore case and surrounding whitespace', () => {
    // Arrange & Act
    const result = hasName(items, '  cable machine ');

    // Assert
    expect(result).toBe(true);
  });

  it('should return false when there is no match', () => {
    // Arrange & Act
    const result = hasName(items, 'Kettlebell');

    // Assert
    expect(result).toBe(false);
  });

  it('should return false for an empty list', () => {
    // Arrange & Act
    const result = hasName([], 'Barbell');

    // Assert
    expect(result).toBe(false);
  });
});
