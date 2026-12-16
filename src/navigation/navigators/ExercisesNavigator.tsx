import {
  createNativeStackNavigator,
  createNativeStackScreen,
} from '@react-navigation/native-stack';

import { ExerciseCreateScreen, ExercisesListScreen } from 'src/features/exercises';

export const ExercisesNavigator = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    ExercisesList: createNativeStackScreen({
      screen: ExercisesListScreen,
    }),
    ExerciseCreate: createNativeStackScreen({
      screen: ExerciseCreateScreen,
    }),
  },
});
