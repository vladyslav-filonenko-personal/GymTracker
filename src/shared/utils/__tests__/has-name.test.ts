import { hasName } from '../has-name';

describe('hasName', () => {
  const items = [{ name: 'Push-Up' }, { name: ' Присідання ' }];

  it.each([
    ['push-up', true],
    ['  Push-Up ', true],
    ['присідання', true],
    ['Push Up', false],
    ['Push', false],
    ['', false],
  ])('should compare "%s" ignoring letter case and surrounding spaces', (name, expected) => {
    // Arrange & Act
    const result = hasName(items, name);

    // Assert
    expect(result).toBe(expected);
  });

  it('should return false for an empty list', () => {
    // Arrange & Act
    const result = hasName([], 'Push-Up');

    // Assert
    expect(result).toBe(false);
  });
});
