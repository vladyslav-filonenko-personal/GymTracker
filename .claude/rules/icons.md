---
paths:
  - "src/**/*.tsx"
  - "src/shared/icons/**"
---

# Icons Instructions

Icons are SVG files in `src/shared/icons/`, exported as named React components from its `index.ts`. Check that barrel for what exists — no wrapper component.

## Adding a New Icon
1. Put the file in `src/shared/icons/<kebab-name>.svg` (e.g. `arrow-right.svg`)
2. Export it from `src/shared/icons/index.ts` as PascalCase + `Icon`:
   ```ts
   export { default as ArrowRightIcon } from './arrow-right.svg';
   ```

## Usage
```tsx
import { DumbbellIcon } from 'src/shared/icons';

const { colors } = useStyles();

<DumbbellIcon width={24} height={24} color={colors.accent.primary} />
```

## Rules
- Icons use `fill="currentColor"` — pass `color` from `useStyles` (or `useTheme()` when the component has no `styles.ts`), never a hex string
- Always pass `width` and `height` explicitly
- Square viewBox → equal `width`/`height`. Non-square viewBox → keep its aspect ratio, or the icon renders smaller than the box (SVGs default to `xMidYMid meet`)
