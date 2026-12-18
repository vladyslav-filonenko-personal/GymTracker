import {
  createNativeStackNavigator,
  createNativeStackScreen,
} from '@react-navigation/native-stack';

import { WorkoutListScreen } from 'src/features/workouts';

export const WorkoutsNavigator = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    WorkoutList: createNativeStackScreen({
      screen: WorkoutListScreen,
    }),
  },
});
