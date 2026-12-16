import { StatusBar } from 'react-native';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DatabaseGate } from 'src/shared/components';
import 'src/shared/localization';
import { ThemeProvider } from 'src/shared/theme';

import { RootNavigator } from './navigation';

export const App = () => (
  <SafeAreaProvider>
    <ThemeProvider>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <DatabaseGate>
        <RootNavigator />
      </DatabaseGate>
    </ThemeProvider>
  </SafeAreaProvider>
);
