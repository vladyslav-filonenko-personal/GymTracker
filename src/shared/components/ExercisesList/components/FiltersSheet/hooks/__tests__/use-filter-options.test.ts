import { act, renderHook, waitFor } from '@testing-library/react-native';

import { disciplinesRepository, equipmentRepository, musclesRepository } from 'src/db/repositories';

import { useFilterOptions } from '../use-filter-options';

jest.mock('src/db/repositories', () => ({
  disciplinesRepository: { findAll: jest.fn() },
  equipmentRepository: { findAll: jest.fn() },
  musclesRepository: { findAll: jest.fn() },
}));

describe('useFilterOptions', () => {
  beforeEach(() => {
    jest.mocked(disciplinesRepository.findAll).mockResolvedValue([{ id: 1, name: 'My sport' }]);
    jest.mocked(equipmentRepository.findAll).mockResolvedValue([{ id: 2, name: 'My gear' }]);
    jest
      .mocked(musclesRepository.findAll)
      .mockResolvedValue([{ id: 3, name: 'Neck', parentId: null }]);
  });

  it('should load the values of every type', async () => {
    // Arrange & Act
    const { result } = renderHook(() => useFilterOptions());

    // Assert
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current).toMatchObject({
      hasError: false,
      options: {
        disciplines: [{ id: 1, name: 'My sport' }],
        muscleGroups: [{ id: 3, name: 'Neck', muscles: [] }],
        equipment: [{ id: 2, name: 'My gear' }],
      },
    });
  });

  it('should report an error when loading fails', async () => {
    // Arrange
    jest.mocked(musclesRepository.findAll).mockRejectedValue(new Error('DB error'));

    // Act
    const { result } = renderHook(() => useFilterOptions());

    // Assert
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.hasError).toBe(true);
  });

  it('should load the values again on retry', async () => {
    // Arrange
    jest.mocked(musclesRepository.findAll).mockRejectedValueOnce(new Error('DB error'));
    const { result } = renderHook(() => useFilterOptions());

    await waitFor(() => expect(result.current.hasError).toBe(true));

    // Act
    act(() => result.current.retry());

    // Assert
    expect(result.current).toMatchObject({ isLoading: true, hasError: false });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.hasError).toBe(false);
    expect(result.current.options.equipment).toEqual([{ id: 2, name: 'My gear' }]);
  });

  it.each(['resolves', 'rejects'])(
    'should ignore a load that %s after the unmount',
    async outcome => {
      // Arrange
      let settle = (): void => undefined;

      jest.mocked(musclesRepository.findAll).mockReturnValue(
        new Promise((resolve, reject) => {
          settle = () => (outcome === 'resolves' ? resolve([]) : reject(new Error('DB error')));
        }),
      );
      const { result, unmount } = renderHook(() => useFilterOptions());
      const beforeUnmount = result.current;

      // Act
      unmount();
      await act(async () => settle());

      // Assert
      expect(result.current).toBe(beforeUnmount);
    },
  );
});
