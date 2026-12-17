---
name: navigation
description: 'React Navigation v7 static API patterns, typing, and breaking changes vs v6. Use when creating navigators, adding screens, typing screen params, using navigation actions, or migrating v6 patterns.'
---

# React Navigation v7 — Static API

Navigators are declared as **config objects** (static API), never as JSX `<Stack.Screen>` children.

---

## Project Structure

```
src/navigation/
  index.ts                     ← re-exports navigators
  types.ts                     ← RootNavigator module augmentation (global typing)
  navigators/
    RootNavigator.tsx          ← RootStack + createStaticNavigation, auth gate via `if`
    AuthNavigator.tsx          ← unauthenticated stack
    AppTabsNavigator.tsx       ← native bottom tabs
    WorkoutsNavigator.tsx      ← workouts nested stack
    ExercisesNavigator.tsx     ← exercises nested stack
    SettingsNavigator.tsx      ← settings nested stack
```

---

## Declaring Navigators

```tsx
import {
  createNativeStackNavigator,
  createNativeStackScreen,
} from '@react-navigation/native-stack';

export const ExercisesNavigator = createNativeStackNavigator({
  screenOptions: { headerShown: false },
  screens: {
    ExercisesList: createNativeStackScreen({ screen: ExercisesListScreen }),
    ExerciseCreate: createNativeStackScreen({ screen: ExerciseCreateScreen }),
  },
});
```

Nested navigators are used directly as a `screen`. Tabs use `createNativeBottomTabNavigator` from `@react-navigation/bottom-tabs/unstable` (native tab bar, SF Symbol icons via `tabBarIcon: () => ({ type: 'sfSymbol', name: '...' })`).

**Auth gating** — the static `if` hook on root screens; only screens whose hook returns `true` are rendered:
```tsx
export const RootStack = createNativeStackNavigator({
  screens: {
    App: { if: useIsAuthenticated, screen: AppTabsNavigator },
    Auth: { if: useIsNotAuthenticated, screen: AuthNavigator },
  },
});

const StaticRootNavigator = createStaticNavigation(RootStack);

export const RootNavigator = () => {
  const { theme } = useTheme();

  return <StaticRootNavigator theme={theme === 'dark' ? DarkTheme : DefaultTheme} />;
};
```

---

## Typing

Param lists are **inferred** from the config — never written by hand. `src/navigation/types.ts` registers the root navigator once:
```ts
import { RootStack } from './navigators';

type RootStackType = typeof RootStack;

declare module '@react-navigation/native' {
  interface RootNavigator extends RootStackType {}
}
```

After this, `useNavigation()` is typed for the whole tree — never pass it a generic. If you need the param list type itself: `StaticParamList<typeof SomeNavigator>`.

---

## Screen Params

Declare params on the screen with `StaticScreenProps`; read them from the `route` prop:
```tsx
import type { StaticScreenProps } from '@react-navigation/native';

type ExerciseDetailScreenProps = StaticScreenProps<{ exerciseId: number }>;

export const ExerciseDetailScreen = ({ route }: ExerciseDetailScreenProps) => {
  const { exerciseId } = route.params;
};
```

Params must be serializable (ids, strings, numbers). Never pass callbacks through params — React Navigation warns about it and they break state persistence and deep links. Use a store or navigate back instead.

---

## Navigating

```tsx
const navigation = useNavigation();

navigation.navigate('App', {
  screen: 'Exercises',
  params: { screen: 'ExerciseCreate' },
});
```

## Navigation Actions — v7 Breaking Changes

```ts
// ❌ v6 — navigate would pop back to existing screen
// ✅ v7 — navigate always pushes; use popTo to go back
navigation.popTo('Home');
navigation.navigate('Home', undefined, { pop: true }); // explicit pop

// ❌ v6 — navigate('NestedScreen') was fragile
// ✅ v7 — must specify parent
navigation.navigate('ParentTab', { screen: 'NestedScreen' });

// popTo — go back to existing screen (or push if not present)
navigation.popTo('PreviousScreen', { foo: 42 });

// navigate no longer accepts a `key` option — use the `getId` screen config instead
```

---

## Native Stack — v7 Option Changes

| v6 | v7 |
|---|---|
| `customAnimationOnGesture` | `animationMatchesGesture` |
| `statusBarColor` | `statusBarBackgroundColor` (⚠️ deprecated Android SDK 35+) |
| `headerBackTitleVisible: false` | `headerBackButtonDisplayMode: 'minimal'` |
| `animationEnabled: false` | `animation: 'none'` |

**`headerBackButtonDisplayMode`** values: `'default'` · `'generic'` · `'minimal'`

**`formSheet` presentation** (native bottom sheet):
```ts
options: {
  presentation: 'formSheet',
  sheetAllowedDetents: [0.5, 1.0], // or 'fitToContents'
  sheetInitialDetentIndex: 0,
  sheetGrabberVisible: true,
  sheetCornerRadius: 16,
}
```

```ts
screenOptions: { freezeOnBlur: true } // prevent inactive screen re-renders
```

---

## Bottom Tabs (JS `createBottomTabNavigator`) — v7 Option Changes

The app uses native tabs (`createNativeBottomTabNavigator` from `bottom-tabs/unstable`); these options apply only to the JS tab navigator.

| v6 | v7 |
|---|---|
| `tabBarTestID` | `tabBarButtonTestID` |
| `sceneContainerStyle` prop | `screenOptions: { sceneStyle: ... }` |
| `unmountOnBlur` | `popToTopOnBlur` |

```ts
screenOptions: {
  tabBarPosition: 'bottom', // 'bottom' | 'top' | 'left' | 'right'
  tabBarVariant: 'uikit',   // 'uikit' | 'material'
  animation: 'fade',        // 'fade' | 'shift' | 'none'
  popToTopOnBlur: true,
  freezeOnBlur: true,
}
```

```ts
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
```

---

## Theme & State — v7 Changes

```ts
// theme now requires fonts
import { DefaultTheme } from '@react-navigation/native';
const theme = { colors: { ... }, fonts: DefaultTheme.fonts };

// navigation state is frozen in dev — never mutate
const state = navigation.getState();
state.routes[0].params = { ... }; // ❌ throws
```
