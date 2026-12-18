---
paths:
  - "src/**/store/**"
  - "src/**/hooks.ts"
  - "src/**/hooks/**"
---

# Zustand Store Rules

- One slice per feature in `src/features/<feature>/store/<feature>-store.ts`, re-exported via `store/index.ts`
- Inside the feature, import from the store barrel: `import { useExercisesStore } from 'src/features/exercises/store'`; from other features or navigation, import from the feature barrel `'src/features/exercises'`
- **1 value** → plain selector; **2+ values** → wrap with `useShallow` from `zustand/react/shallow`
- Actions are stable — select them with a plain selector, never `useShallow`
- Never select the whole store (`useExercisesStore()`) — it re-renders on every change
- Actions call repositories, then update state
- Async state is flat fields in the slice: `<items>`, `isLoading: boolean`, `error: string | null` (e.g. `{ exercises: [], isLoading: false, error: null }`)
- See the `zustand` skill for the full slice template
