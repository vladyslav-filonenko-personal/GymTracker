import {
  createNativeStackNavigator,
  createNativeStackScreen,
} from '@react-navigation/native-stack';

import { SettingsScreen } from 'src/features/settings';

export const SettingsNavigator = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    Settings: createNativeStackScreen({
      screen: SettingsScreen,
    }),
  },
});
