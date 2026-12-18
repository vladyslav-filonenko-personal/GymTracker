import { useEffect, useState } from 'react';

import { useMigrations } from 'drizzle-orm/op-sqlite/migrator';

import { db, initializeDatabase, migrations } from 'src/db';

interface DatabaseSetupState {
  isReady: boolean;
  error: Error | null;
}

export const useDatabaseSetup = (): DatabaseSetupState => {
  const { success, error: migrationError } = useMigrations(db, migrations);
  const [isSeeded, setIsSeeded] = useState(false);
  const [seedError, setSeedError] = useState<Error | null>(null);

  useEffect(() => {
    if (!success) return;

    initializeDatabase()
      .then(() => setIsSeeded(true))
      .catch((e: unknown) => setSeedError(e instanceof Error ? e : new Error(String(e))));
  }, [success]);

  return { isReady: success && isSeeded, error: migrationError ?? seedError };
};
