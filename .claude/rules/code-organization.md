---
paths:
  - "src/**/helpers.ts"
  - "src/**/utils/**"
  - "src/**/hooks.ts"
  - "src/**/hooks/**"
  - "src/**/constants.ts"
  - "src/**/constants/**"
---

# Helpers, Hooks & Constants

## Which kind of file
| Logic | Goes in |
|---|---|
| Format, calculate, transform, validate (pure: same input → same output) | helper |
| Read/write Zustand state, call a repository, side effects, form state | hook |
| Static value, or a name for a magic number/string | constant |

## Where to place
Start next to the single consumer; promote only when a **second consumer** appears.

| Used by | Helper | Hook | Constant |
|---|---|---|---|
| 1 component/screen | `<Component>/helpers.ts` | one hook: `<Component>/hooks.ts`; 2+ hooks: `<Component>/hooks/<use-kebab-name>.ts` | `<Component>/constants.ts` |
| 2+ components in one feature | `src/features/<name>/utils/<kebab-name>.ts` | `src/features/<name>/hooks/<use-kebab-name>.ts` | `src/features/<name>/constants.ts` |
| 2+ features | `src/shared/utils/<kebab-name>.ts` | `src/shared/hooks/<use-kebab-name>.ts` | `src/shared/constants.ts` |

`utils/` and `hooks/` folders re-export everything from an `index.ts`.

## Helpers
```ts
// src/shared/utils/format-weight.ts
export const formatWeight = (kg: number): string => `${kg} kg`;

export const formatDuration = (ms: number): string => {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);

  return `${minutes}m ${seconds}s`;
};
```
- Pure only — no side effects, no state, no imports from hooks or stores
- One job per helper; explicit param and return types

## Hooks
```ts
// src/features/workouts/hooks/use-workout-form.ts
import { useState } from 'react';

import { useWorkoutStore } from '../store';

export const useWorkoutForm = () => {
  const createWorkout = useWorkoutStore(state => state.createWorkout);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    try {
      await createWorkout(name.trim());
    } catch {
      setError('Failed to create workout');
    }
  };

  return { name, error, setName, submit };
};
```
- Name starts with `use`; call hooks only at the top level
- Screens and components stay thin: all non-JSX logic lives in a hook
- One concern per hook: when a component's hook handles several (e.g. search and filters), split it into a `hooks/` folder with one hook per file, and let one main hook (`use<Component>`) combine them for the component. Never keep both `hooks.ts` and `hooks/`
- Hooks may call repositories (or store actions) — components and screens never do; nothing outside `src/db/` imports `db`
- Async data in a hook uses `data` / `isLoading` / `error` state, with `isLoading` reset in `finally`

## Constants
```ts
// src/features/exercises/constants.ts
export const MAX_SETS = 20;

export const MUSCLE_GROUPS = {
  CHEST: 'CHEST',
  BACK: 'BACK',
  LEGS: 'LEGS',
} as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[keyof typeof MUSCLE_GROUPS];
```
- `SCREAMING_SNAKE_CASE` names; static literals or `as const` objects/arrays only — no computed values
- Never inline magic numbers or strings in components — reference a named constant
- Use `as const` objects instead of `enum`
- Start with one `constants.ts`; split into a `constants/` folder of `kebab-case.ts` files only when it holds several unrelated domains
- Static data files (`constants.ts`, `tokens.ts`, `colors.ts`) get no tests
