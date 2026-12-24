import { renderHook, waitFor } from '@testing-library/react-native';

import { initializeDatabase, migrations, runMigrations } from 'src/db';

import { useDatabaseSetup } from '../hooks';

jest.mock('src/db', () => ({
  migrations: {},
  runMigrations: jest.fn(),
  initializeDatabase: jest.fn(),
}));

describe('useDatabaseSetup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (runMigrations as jest.Mock).mockResolvedValue(undefined);
    (initializeDatabase as jest.Mock).mockResolvedValue(undefined);
  });

  it('should not be ready and not seed while migrations are pending', () => {
    // Arrange
    (runMigrations as jest.Mock).mockReturnValue(new Promise(() => {}));

    // Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
    expect(runMigrations).toHaveBeenCalledWith(migrations);
    expect(result.current.isReady).toBe(false);
    expect(initializeDatabase).not.toHaveBeenCalled();
  });

  it('should become ready only after seeding completes', async () => {
    // Arrange & Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
    expect(result.current.isReady).toBe(false);
    await waitFor(() => expect(result.current.isReady).toBe(true));
    expect(initializeDatabase).toHaveBeenCalledTimes(1);
    expect(result.current.error).toBeNull();
  });

  it('should expose a migration error and not seed', async () => {
    // Arrange
    const error = new Error('migration failed');

    (runMigrations as jest.Mock).mockRejectedValue(error);

    // Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
    await waitFor(() => expect(result.current.error).toBe(error));
    expect(result.current.isReady).toBe(false);
    expect(initializeDatabase).not.toHaveBeenCalled();
  });

  it('should expose a seeding error and stay not ready', async () => {
    // Arrange
    (initializeDatabase as jest.Mock).mockRejectedValue(new Error('seed failed'));

    // Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
    await waitFor(() => expect(result.current.error?.message).toBe('seed failed'));
    expect(result.current.isReady).toBe(false);
  });

  it('should wrap a non-Error seeding failure in an Error', async () => {
    // Arrange
    (initializeDatabase as jest.Mock).mockRejectedValue('boom');

    // Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
    await waitFor(() => expect(result.current.error).toEqual(new Error('boom')));
  });
});
