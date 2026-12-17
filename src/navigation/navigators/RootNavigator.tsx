import { createStaticNavigation, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuthStore } from 'src/features/auth';
import { useTheme } from 'src/shared/theme';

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

const StaticRootNavigator = createStaticNavigation(RootStack);

export const RootNavigator = () => {
  const { theme, colors } = useTheme();
  const baseTheme = theme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: { ...baseTheme.colors, primary: colors.accent.primary },
  };

  return <StaticRootNavigator theme={navigationTheme} />;
};
