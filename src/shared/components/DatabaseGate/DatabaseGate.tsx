import { useEffect } from 'react';
import type { ReactNode } from 'react';

import { ActivityIndicator, View } from 'react-native';

import { useMigrations } from 'drizzle-orm/op-sqlite/migrator';

import { db, initializeDatabase, migrations } from 'src/db';

import { useStyles } from './styles';

interface DatabaseGateProps {
  children: ReactNode;
}

export const DatabaseGate = ({ children }: DatabaseGateProps) => {
  const { styles, colors } = useStyles();
  const { success, error } = useMigrations(db, migrations);

  useEffect(() => {
    if (success) {
      void initializeDatabase();
    }
  }, [success]);

  if (error) {
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.error('[DatabaseGate] Migration failed:', error.message);
    }

    return null;
  }

  if (!success) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={colors.accent.primary} />
      </View>
    );
  }

  return <>{children}</>;
};
