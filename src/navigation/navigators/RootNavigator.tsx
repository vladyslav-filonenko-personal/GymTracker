import { createStaticNavigation, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuthStore } from '../../features/auth';
import { useTheme } from '../../shared/theme';
import { AppTabsNavigator } from './AppTabsNavigator';
import { AuthNavigator } from './AuthNavigator';

const useIsAuthenticated = () => useAuthStore(state => state.isAuthenticated);

const useIsNotAuthenticated = () => useAuthStore(state => !state.isAuthenticated);

export const RootStack = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    App: {
      if: useIsAuthenticated,
      screen: AppTabsNavigator,
    },
    Auth: {
      if: useIsNotAuthenticated,
      screen: AuthNavigator,
    },
  },
});

export const StaticRootNavigator = createStaticNavigation(RootStack);

export const RootNavigator = () => {
  const { theme } = useTheme();

  return <StaticRootNavigator theme={theme === 'dark' ? DarkTheme : DefaultTheme} />;
};
