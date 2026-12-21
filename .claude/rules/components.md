---
paths:
  - "src/**/*.tsx"
  - "src/**/components/**"
  - "src/**/screens/**"
---

# Component & Screen Instructions

> **Aesthetic:** Bold, athletic, performance-focused. Dark-mode first. Clean, high contrast, metrics-prominent.

## Folder Structure
Every component and screen lives in its own PascalCase folder. Create optional files only when needed — never empty files.

```
WorkoutCard/
  WorkoutCard.tsx     ← JSX + props (required)
  styles.ts           ← styles factory (if the component has styles)
  constants.ts        ← component-scoped constants
  helpers.ts          ← component-scoped pure helpers
  hooks.ts            ← the component-scoped hook; for 2+ hooks use a hooks/ folder instead (see code-organization.md)
  types.ts            ← complex internal / exported API types
  index.ts            ← re-export (required, always .ts)
  __tests__/
    WorkoutCard.test.tsx
    helpers.test.ts   ← only if helpers.ts exists
    hooks.test.ts     ← only if hooks.ts exists
```

| Type | Used by | Location |
|---|---|---|
| Component | 1 feature | `src/features/<name>/components/<ComponentName>/` |
| Component | 2+ features | `src/shared/components/<ComponentName>/` |
| Screen | — | `src/features/<name>/screens/<ScreenName>/` |

## Component File (`WorkoutCard.tsx`)
```tsx
import { Pressable, Text } from 'react-native';

import { useStyles } from './styles';

interface WorkoutCardProps {
  title: string;
  date: string;
  onPress: () => void;
}

export const WorkoutCard = ({ title, date, onPress }: WorkoutCardProps) => {
  const { styles } = useStyles();

  return (
    <Pressable style={styles.container} onPress={onPress}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.date}>{date}</Text>
    </Pressable>
  );
};
```

Theme values needed for logic (not styles) also come from `useStyles`: `const { styles, colors, isDark } = useStyles();`

## Styles File (`styles.ts`)
```ts
import { createStyles } from 'src/shared/utils';

export const useStyles = createStyles(({ colors, spacing, radius, typography }) => ({
  container: {
    backgroundColor: colors.background.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  title: {
    ...typography.body.lg,
  },
  date: {
    ...typography.body.sm,
    color: colors.text.secondary,
  },
}));
```

Runtime values (e.g. safe-area insets) go in as a typed second argument:
```ts
export const useStyles = createStyles(
  ({ colors }, { topInset }: { topInset: number }) => ({
    container: { flex: 1, backgroundColor: colors.background.primary, paddingTop: topInset },
  }),
);
// usage: const { styles } = useStyles({ topInset });
```

- `createStyles` calls `StyleSheet.create` itself — no `StyleSheet` import, no inline styles in `.tsx`
- Typography tokens already carry `color: colors.text.primary`; override `color` only when needed

## Rules
- One component per folder; `index.ts` re-exports it
- Business logic goes in `hooks.ts` or feature hooks — screens are thin
- No commented-out code
- **Lists**: `FlashList` from `@shopify/flash-list`, never `FlatList`; no `estimatedItemSize`; parent needs bounds (`flex: 1` or a fixed height)
- Screen horizontal padding: `spacing.lg`

## Component Guidelines
- **Buttons**: full-width on forms, 48px min height, `accent.primary` fill, `radius.lg`
- **Cards**: `background.card`, 1px `border`, `radius.lg`, padding `spacing.lg`
- **Inputs**: `surface` background, 48px height, `radius.md`
- **FAB**: 56px, `accent.primary`, shadow, bottom-right

## Common Tokens
Defined in `src/shared/theme/tokens.ts` and `src/shared/theme/colors.ts`.

| Token | Usage |
|---|---|
| `colors.background.primary` | Screen background |
| `colors.background.card` | Card background |
| `colors.text.primary` / `colors.text.secondary` | Main text / subtitles, metadata |
| `colors.accent.primary` | Buttons, highlights |
| `colors.border` | Borders, dividers |
| `spacing.lg` | Default padding |
| `radius.lg` / `radius.md` | Cards / inputs |
| `typography.display.sm` / `display.md` | Large hero text and numbers |
| `typography.heading.xl` … `heading.sm` | Screen titles → card headers |
| `typography.body.lg` / `body.md` / `body.sm` | Body text (`md` is default) |
| `typography.caption` | Fine print, metadata |
| `typography.label` | Section headers, uppercase labels |
