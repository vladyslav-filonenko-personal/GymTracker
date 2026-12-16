import {
  createNativeStackNavigator,
  createNativeStackScreen,
} from '@react-navigation/native-stack';

import { PincodeScreen } from 'src/features/auth';

export const AuthNavigator = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    Pincode: createNativeStackScreen({
      screen: PincodeScreen,
    }),
  },
});
