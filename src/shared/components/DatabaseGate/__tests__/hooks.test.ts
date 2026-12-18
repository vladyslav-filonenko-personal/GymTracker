import { renderHook, waitFor } from '@testing-library/react-native';
import { useMigrations } from 'drizzle-orm/op-sqlite/migrator';

import { initializeDatabase } from 'src/db';

import { useDatabaseSetup } from '../hooks';

jest.mock('src/db', () => ({
  db: {},
  migrations: {},
  initializeDatabase: jest.fn(),
}));

describe('useDatabaseSetup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useMigrations as jest.Mock).mockReturnValue({ success: true, error: undefined });
    (initializeDatabase as jest.Mock).mockResolvedValue(undefined);
  });

  it('should not be ready and not seed while migrations are pending', () => {
    // Arrange
    (useMigrations as jest.Mock).mockReturnValue({ success: false, error: undefined });

    // Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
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

  it('should expose a migration error', () => {
    // Arrange
    const error = new Error('migration failed');

    (useMigrations as jest.Mock).mockReturnValue({ success: false, error });

    // Act
    const { result } = renderHook(() => useDatabaseSetup());

    // Assert
    expect(result.current.error).toBe(error);
    expect(result.current.isReady).toBe(false);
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
