import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';

import { ExercisesNavigator } from './ExercisesNavigator';
import { SettingsNavigator } from './SettingsNavigator';
import { WorkoutsNavigator } from './WorkoutsNavigator';

export const AppTabsNavigator = createNativeBottomTabNavigator({
  screenOptions: ({ theme }) => ({
    headerShown: false,
    tabBarActiveTintColor: theme.colors.primary,
  }),
  screens: {
    Workouts: {
      screen: WorkoutsNavigator,
      options: {
        tabBarIcon: ({ focused }) => ({
          type: 'sfSymbol',
          name: focused ? 'list.clipboard.fill' : 'list.clipboard',
        }),
      },
    },
    Exercises: {
      screen: ExercisesNavigator,
      options: {
        tabBarIcon: () => ({
          type: 'sfSymbol',
          name: 'figure.run',
        }),
      },
    },
    Settings: {
      screen: SettingsNavigator,
      options: {
        tabBarIcon: ({ focused }) => ({
          type: 'sfSymbol',
          name: focused ? 'gearshape.fill' : 'gearshape',
        }),
      },
    },
  },
});
