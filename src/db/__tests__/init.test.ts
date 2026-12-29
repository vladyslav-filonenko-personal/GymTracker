import { open } from '@op-engineering/op-sqlite';

import { runInTransaction } from '../init';

// Read before the mocks are cleared: the module opens the database once, on import.
const client = jest.mocked(open).mock.results[0].value;

describe('runInTransaction', () => {
  it('should finish the work inside an op-sqlite transaction and return its result', async () => {
    // Arrange
    const order: string[] = [];

    client.transaction.mockImplementation(async (callback: () => Promise<void>) => {
      order.push('begin');
      await callback();
      order.push('commit');
    });

    // Act
    const result = await runInTransaction(async () => {
      await Promise.resolve();
      order.push('work');

      return 7;
    });

    // Assert
    expect(result).toBe(7);
    expect(order).toEqual(['begin', 'work', 'commit']);
  });

  it('should pass an error of the work to op-sqlite, which rolls back, and to the caller', async () => {
    // Arrange
    let transactionError: unknown;

    client.transaction.mockImplementation((callback: () => Promise<void>) =>
      callback().catch(error => {
        transactionError = error;
        throw error;
      }),
    );
    const error = new Error('db');

    // Act & Assert
    await expect(runInTransaction(() => Promise.reject(error))).rejects.toBe(error);
    expect(transactionError).toBe(error);
  });
});
