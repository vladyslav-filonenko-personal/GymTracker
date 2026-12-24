import { useEffect, useState } from 'react';

import { initializeDatabase, migrations, runMigrations } from 'src/db';

interface DatabaseSetupState {
  isReady: boolean;
  error: Error | null;
}

export const useDatabaseSetup = (): DatabaseSetupState => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    runMigrations(migrations)
      .then(initializeDatabase)
      .then(() => setIsReady(true))
      .catch((e: unknown) => setError(e instanceof Error ? e : new Error(String(e))));
  }, []);

  return { isReady, error };
};
