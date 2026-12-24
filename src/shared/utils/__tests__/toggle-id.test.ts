import { toggleId } from '../toggle-id';

describe('toggleId', () => {
  it('should add a missing id and remove an existing one without changing the input', () => {
    // Arrange
    const ids = new Set([1]);

    // Act & Assert
    expect([...toggleId(ids, 2)]).toEqual([1, 2]);
    expect([...toggleId(ids, 1)]).toEqual([]);
    expect([...ids]).toEqual([1]);
  });
});
