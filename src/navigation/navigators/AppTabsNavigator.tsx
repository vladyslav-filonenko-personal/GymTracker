// import { Platform, View } from 'react-native';
//
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';

// import { PlatformPressable, Text } from '@react-navigation/elements';
// import { useLinkBuilder } from '@react-navigation/native';

//import { useTheme } from '../../shared/theme';
import { ExercisesNavigator } from './ExercisesNavigator';
//import { MyTabBar } from './MyTab.tsx';
import { SettingsNavigator } from './SettingsNavigator';
import { WorkoutsNavigator } from './WorkoutNavigator';

export const AppTabsNavigator = createNativeBottomTabNavigator({
  screenOptions: {
    headerShown: false,
    tabBarActiveTintColor: '#89ff00',
  },
  //tabBar: props => <MyTabBar {...props} />,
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
        tabBarIcon: ({ focused }) => ({
          type: 'sfSymbol',
          name: focused ? 'figure.run' : 'figure.run',
        }),
        // tabBarStyle: {
        //   backgroundColor: 'black',
        // },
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
