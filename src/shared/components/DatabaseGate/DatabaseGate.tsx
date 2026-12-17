import { useEffect } from 'react';
import type { ReactNode } from 'react';

import { ActivityIndicator, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { useDatabaseSetup } from './hooks';
import { useStyles } from './styles';

interface DatabaseGateProps {
  children: ReactNode;
}

export const DatabaseGate = ({ children }: DatabaseGateProps) => {
  const { t } = useTranslation();
  const { styles, colors } = useStyles();
  const { isReady, error } = useDatabaseSetup();

  useEffect(() => {
    if (error && __DEV__) {
      // eslint-disable-next-line no-console
      console.error('[DatabaseGate] Database setup failed:', error.message);
    }
  }, [error]);

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{t('database.error')}</Text>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={colors.accent.primary} />
      </View>
    );
  }

  return <>{children}</>;
};
