import { renderHook, waitFor } from '@testing-library/react-native';

import { migrations, runMigrations } from 'src/db';

import { useDatabaseSetup } from '../hooks';

jest.mock('src/db', () => ({
  migrations: {},
  runMigrations: jest.fn(),
}));

describe('useDatabaseSetup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (runMigrations as jest.Mock).mockResolvedValue(undefined);
  });

  it('should not be ready while migrations are pending', () => {
    // Arrange
    (runMigrations as jest.Mock).mockReturnValue(new Promise(() => {}));

    // Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
    expect(runMigrations).toHaveBeenCalledWith(migrations);
    expect(result.current.isReady).toBe(false);
  });

  it('should become ready only after the migrations complete', async () => {
    // Arrange & Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
    expect(result.current.isReady).toBe(false);
    await waitFor(() => expect(result.current.isReady).toBe(true));
    expect(runMigrations).toHaveBeenCalledTimes(1);
    expect(result.current.error).toBeNull();
  });

  it('should expose a migration error and stay not ready', async () => {
    // Arrange
    const error = new Error('migration failed');

    (runMigrations as jest.Mock).mockRejectedValue(error);

    // Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
    await waitFor(() => expect(result.current.error).toBe(error));
    expect(result.current.isReady).toBe(false);
  });

  it('should wrap a non-Error failure in an Error', async () => {
    // Arrange
    (runMigrations as jest.Mock).mockRejectedValue('boom');

    // Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
    await waitFor(() => expect(result.current.error).toEqual(new Error('boom')));
  });
});
