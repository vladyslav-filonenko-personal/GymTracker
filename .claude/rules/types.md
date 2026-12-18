---
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
---

# Types Instructions

## Where to Define Types
| Scope | Location |
|---|---|
| Component props | `interface` directly above the component, same `.tsx` file |
| Complex internal or exported API types of one component | `<Component>/types.ts`, re-exported via its `index.ts` |
| Domain types used within 1 feature | `src/features/<name>/types.ts` |
| Domain types used by 2+ features | `src/shared/types/<kebab-name>.ts` |
| DB row types | Inferred in the schema file (`$inferSelect` / `$inferInsert`) — import from `src/db/schema`, never redefine |
| Third-party module augmentation | `declarations.d.ts` next to the code it concerns |

A type that describes a component's API (props, variants) stays with the component, even when the component is shared. `src/shared/types/` is only for domain types that belong to no single component or feature.

## Shared Domain Types
`src/shared/types/` doesn't exist yet — create it with the first type that a second feature needs. One domain per file, re-exported from `src/shared/types/index.ts`:
```ts
// src/shared/types/weight-unit.ts
import { WEIGHT_UNITS } from 'src/shared/constants';

export type WeightUnit = (typeof WEIGHT_UNITS)[keyof typeof WEIGHT_UNITS];

export interface WeightValue {
  amount: number;
  unit: WeightUnit;
}
```
```ts
// src/shared/types/index.ts
export type { WeightUnit, WeightValue } from './weight-unit';
```

## Literal Unions — no enums
Derive unions from `as const` constants; never use `enum`:
```ts
// src/features/exercises/constants.ts
export const MUSCLE_GROUPS = {
  CHEST: 'CHEST',
  BACK: 'BACK',
  LEGS: 'LEGS',
} as const;

// src/features/exercises/types.ts
export type MuscleGroup = (typeof MUSCLE_GROUPS)[keyof typeof MUSCLE_GROUPS];
```
For arrays: `export type Theme = (typeof THEMES)[number];`

## Declaration Files (`declarations.d.ts`)
Module augmentation goes in a `.d.ts` file, not `types.ts` — TypeScript picks it up globally through `tsconfig.json` `include`, so nothing imports it. Use only `import type` inside:
```ts
// src/shared/localization/declarations.d.ts
import type { en } from './locales/en';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof en };
  }
}
```

## Rules
- Strict mode: no `any` — use `unknown` when the type is truly unknown
- `interface` for object shapes, `type` for unions, aliases and mapped types
- No `I` prefix on interfaces; no `T` prefix except generic parameters
- Never silence errors with `as SomeType` — fix the types
- Export types with `export type`
- Explicit types on all function params and return values
