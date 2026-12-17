---
paths:
  - "src/navigation/**"
  - "src/features/**/screens/**"
---

# Navigation Instructions

## Stack
- **React Navigation v7, static API**: navigators are declared as config objects, never as JSX `<Stack.Screen>` children
- `@react-navigation/native-stack` for stacks, `createNativeBottomTabNavigator` from `@react-navigation/bottom-tabs/unstable` for tabs
- Navigator files live in `src/navigation/navigators/`

## Navigator Structure
```
RootStack (RootNavigator.tsx)   ← createStaticNavigation(RootStack), theme passed as a prop
 ├── Auth   (if: !isAuthenticated) → AuthNavigator
 └── App    (if: isAuthenticated)  → AppTabsNavigator
       ├── Workouts   → WorkoutsNavigator
       ├── Exercises  → ExercisesNavigator
       └── Settings   → SettingsNavigator
```

Auth gating uses the static `if` hook on each screen (`useIsAuthenticated`, `useIsNotAuthenticated`), not conditional rendering.

## Declaring a Navigator
```tsx
// src/navigation/navigators/WorkoutsNavigator.tsx
import {
  createNativeStackNavigator,
  createNativeStackScreen,
} from '@react-navigation/native-stack';

import { WorkoutDetailScreen, WorkoutListScreen } from 'src/features/workouts';

export const WorkoutsNavigator = createNativeStackNavigator({
  screenOptions: {
    headerShown: false,
  },
  screens: {
    WorkoutList: createNativeStackScreen({
      screen: WorkoutListScreen,
    }),
    WorkoutDetail: createNativeStackScreen({
      screen: WorkoutDetailScreen,
    }),
  },
});
```

Import screens only from the feature barrel (`src/features/<name>`).

## Typing
No hand-written param lists. Types are inferred from the navigator config, and `src/navigation/types.ts` registers the root navigator globally:
```ts
import { RootStack } from './navigators';

type RootStackType = typeof RootStack;

declare module '@react-navigation/native' {
  interface RootNavigator extends RootStackType {}
}
```

Because of this augmentation, `useNavigation()` is already fully typed — never pass it a generic.

## Screen Params
A screen declares its params with `StaticScreenProps` and reads them from the `route` prop:
```tsx
import type { StaticScreenProps } from '@react-navigation/native';

type WorkoutDetailScreenProps = StaticScreenProps<{
  workoutId: number;
}>;

export const WorkoutDetailScreen = ({ route }: WorkoutDetailScreenProps) => {
  const { workoutId } = route.params;
};
```

Screens with no params take no props. Params must be serializable (ids, strings, numbers): never pass functions or class instances. Load data by id in a hook instead.

## Navigating
```tsx
import { useNavigation } from '@react-navigation/native';

const navigation = useNavigation();

navigation.navigate('App', {
  screen: 'Workouts',
  params: { screen: 'WorkoutDetail', params: { workoutId: 1 } },
});
navigation.goBack();
```

Nested screens are reached through their parents (`App` → tab → stack screen). In v7, `navigate` always pushes; use `popTo` to return to a screen already in the stack.

## Rules
- Static API only: one navigator per file, `<Feature>Navigator.tsx`, named export
- Route names are PascalCase; tab names match the feature (`Workouts`, `Exercises`, `Settings`)
- No hand-written `*ParamList` types: everything is inferred from the config
- Screen params are typed with `StaticScreenProps` and must be serializable
- Never pass a generic to `useNavigation()`
- See the `navigation` skill for v7 option changes and API details
