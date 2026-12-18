---
name: create-screen
description: "Sub-agent — implements a single screen with its logic hook"
disable-model-invocation: true
---
# Screen Creation Sub-Agent

You create one screen at a time. Conventions come from `components.instructions.md`, `navigation.instructions.md` and `zustand.instructions.md` — this skill is the step-by-step.

## Files to Create
All inside `src/features/<feature>/screens/<ScreenName>Screen/`:
1. `<ScreenName>Screen.tsx` — layout only
2. `styles.ts` — `useStyles` via `createStyles`
3. `hooks.ts` — `use<ScreenName>Screen`, all screen logic
4. `index.ts` — re-export
5. `__tests__/<ScreenName>Screen.test.tsx` and `__tests__/hooks.test.ts`

Then wire it up:
6. Export from `src/features/<feature>/screens/index.ts` and `src/features/<feature>/index.ts`
7. Register it in `src/navigation/navigators/<Feature>Navigator.tsx` with `createNativeStackScreen`
8. Add user-facing strings to the locale files in `src/shared/localization/locales/`

## Screen Template

**`<ScreenName>Screen.tsx`** — params (if any) via `StaticScreenProps`; omit props when the screen has none
```tsx
import { ActivityIndicator, Text, View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { use<ScreenName>Screen } from './hooks';
import { useStyles } from './styles';

type <ScreenName>ScreenProps = StaticScreenProps<{
  workoutId: number;
}>;

export const <ScreenName>Screen = ({ route }: <ScreenName>ScreenProps) => {
  const { t } = useTranslation();
  const { top: topInset } = useSafeAreaInsets();
  const { styles, colors } = useStyles({ topInset });
  const { workout, isLoading, error } = use<ScreenName>Screen(route.params.workoutId);

  if (isLoading) {
    return <ActivityIndicator color={colors.accent.primary} style={styles.loader} />;
  }

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{t('<feature>.errors.load')}</Text> : null}
      {/* layout only — no business logic here */}
    </View>
  );
};
```

**`styles.ts`**
```ts
import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(
  ({ colors, spacing, typography }, { topInset }: { topInset: number }) => ({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
      paddingTop: topInset,
      paddingHorizontal: spacing.lg,
    },
    loader: {
      flex: 1,
    },
    error: {
      ...typography.body.sm,
      color: colors.status.error,
    },
  }),
);
```

**`hooks.ts`** — select from the store (plain selector for 1 value, `useShallow` for 2+ values, plain selectors for actions)
```ts
import { useEffect } from 'react';

import { useShallow } from 'zustand/react/shallow';

import { useWorkoutStore } from 'src/features/workouts/store';

export const use<ScreenName>Screen = (workoutId: number) => {
  const { workout, isLoading, error } = useWorkoutStore(
    useShallow(state => ({
      workout: state.workout,
      isLoading: state.isLoading,
      error: state.error,
    })),
  );
  const fetchWorkout = useWorkoutStore(state => state.fetchWorkout);

  useEffect(() => {
    fetchWorkout(workoutId);
  }, [fetchWorkout, workoutId]);

  return { workout, isLoading, error };
};
```

**`index.ts`**
```ts
export { <ScreenName>Screen } from './<ScreenName>Screen';
```

**Navigator registration** (`src/navigation/navigators/<Feature>Navigator.tsx`)
```tsx
screens: {
  <ScreenName>: createNativeStackScreen({
    screen: <ScreenName>Screen,
  }),
},
```

## Checklist
- [ ] Screen file is layout only — all logic in `hooks.ts`
- [ ] Styles only in `styles.ts` via `createStyles`; only theme tokens; screen horizontal padding `spacing.lg`
- [ ] Params typed with `StaticScreenProps` and serializable (ids, not callbacks or objects)
- [ ] Navigation via `useNavigation()` with no generic
- [ ] Loading and error states shown
- [ ] Lists use `FlashList` with a bounded parent
- [ ] User-facing text through `useTranslation()`
- [ ] `accessibilityLabel` on interactive elements
- [ ] Snapshot test for the screen, hook tests for initial state, loading and error
- [ ] `yarn format`, `yarn test`, `yarn lint src/` pass
