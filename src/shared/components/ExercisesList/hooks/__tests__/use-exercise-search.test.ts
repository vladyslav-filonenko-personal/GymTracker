import { act, renderHook } from '@testing-library/react-native';

import { useExerciseSearch } from '../use-exercise-search';

const renderSearch = () => {
  const onMatchesChange = jest.fn();
  const { result } = renderHook(() => useExerciseSearch(onMatchesChange));

  return { result, onMatchesChange };
};

describe('useExerciseSearch', () => {
  it('should start with an empty query', () => {
    // Arrange & Act
    const { result, onMatchesChange } = renderSearch();

    // Assert
    expect(result.current).toMatchObject({ query: '', normalizedQuery: '' });
    expect(onMatchesChange).not.toHaveBeenCalled();
  });

  it('should keep the raw query and its normalised form', () => {
    // Arrange
    const { result, onMatchesChange } = renderSearch();

    // Act
    act(() => result.current.changeQuery(' PRESS '));

    // Assert
    expect(result.current).toMatchObject({ query: ' PRESS ', normalizedQuery: 'press' });
    expect(onMatchesChange).toHaveBeenCalledTimes(1);
  });

  it('should not report a change of only letter case or outer spaces', () => {
    // Arrange
    const { result, onMatchesChange } = renderSearch();

    act(() => result.current.changeQuery('press'));
    onMatchesChange.mockClear();

    // Act
    act(() => result.current.changeQuery('Press '));

    // Assert
    expect(result.current.query).toBe('Press ');
    expect(onMatchesChange).not.toHaveBeenCalled();
  });

  it('should empty the query and report the change when it is cleared', () => {
    // Arrange
    const { result, onMatchesChange } = renderSearch();

    act(() => result.current.changeQuery('press'));
    onMatchesChange.mockClear();

    // Act
    act(() => result.current.clearQuery());

    // Assert
    expect(result.current).toMatchObject({ query: '', normalizedQuery: '' });
    expect(onMatchesChange).toHaveBeenCalledTimes(1);
  });

  it('should empty a query of only spaces without reporting a change', () => {
    // Arrange
    const { result, onMatchesChange } = renderSearch();

    act(() => result.current.changeQuery('  '));

    // Act
    act(() => result.current.clearQuery());

    // Assert
    expect(result.current.query).toBe('');
    expect(onMatchesChange).not.toHaveBeenCalled();
  });
});
