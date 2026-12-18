---
paths:
  - "src/features/**"
---

# Feature Instructions

A feature is a self-contained vertical slice in `src/features/<name>/`: it owns its UI, state and data access, and exposes itself only through its `index.ts` barrel.

## Folder Structure
Create only what is used — no empty files or folders.
```
src/features/<name>/
  components/       ← feature-scoped components, each in its own folder + index.ts
  screens/          ← screens, each in its own folder + index.ts
  hooks/            ← hooks used by 2+ components of this feature + index.ts
  utils/            ← helpers used by 2+ components of this feature + index.ts
  store/            ← Zustand slice + index.ts
  constants.ts      ← constants used by 2+ components of this feature
  types.ts          ← domain types local to this feature
  index.ts          ← public API of the feature
```

## Existing Features
| Feature | Responsibility |
|---|---|
| `auth` | PIN entry, biometric auth |
| `workouts` | Workout logging, set/rep tracking |
| `exercises` | Exercise library, custom exercises |
| `settings` | Theme, language, biometrics, PIN |

## Barrel Export (`index.ts`)
Export only what navigation or other features need:
```ts
// src/features/workouts/index.ts
export { WorkoutListScreen } from './screens';
export { useWorkoutStore } from './store';

export type { Workout } from './types';
```

## Rules
- Never import another feature's internals — only its `index.ts`
- Screens are thin — logic lives in hooks
