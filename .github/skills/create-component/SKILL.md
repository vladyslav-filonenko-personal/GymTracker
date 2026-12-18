---
name: create-component
description: "Sub-agent — implements a single reusable UI component"
disable-model-invocation: true
---
# Component Creation Sub-Agent

You create one component at a time. Conventions come from `components.instructions.md` and `code-organization.instructions.md` — this skill is the step-by-step.

## Where It Goes
- Used by 1 feature → `src/features/<feature>/components/<ComponentName>/`
- Used by 2+ features → `src/shared/components/<ComponentName>/`

## Files to Create
1. `<ComponentName>/<ComponentName>.tsx` — JSX + props only
2. `<ComponentName>/styles.ts` — `useStyles` via `createStyles` (only if it has styles)
3. `<ComponentName>/hooks.ts` / `helpers.ts` / `constants.ts` — only if needed
4. `<ComponentName>/index.ts` — re-export
5. `<ComponentName>/__tests__/<ComponentName>.test.tsx` (+ `hooks.test.ts` / `helpers.test.ts` if those files exist)
6. Add it to the folder barrel (`components/index.ts`); add it to the feature `index.ts` only if another feature or navigation needs it

## Component Template

**`<ComponentName>.tsx`**
```tsx
import { Pressable, Text } from 'react-native';

import { useStyles } from './styles';

interface <ComponentName>Props {
  title: string;
  onPress: () => void;
}

export const <ComponentName> = ({ title, onPress }: <ComponentName>Props) => {
  const { styles } = useStyles();

  return (
    <Pressable
      style={styles.container}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <Text style={styles.title}>{title}</Text>
    </Pressable>
  );
};
```

**`styles.ts`**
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
    ...typography.heading.md,
  },
}));
```

**`index.ts`**
```ts
export { <ComponentName> } from './<ComponentName>';
```

**`__tests__/<ComponentName>.test.tsx`**
```tsx
import { fireEvent, render, screen } from '@testing-library/react-native';

import { <ComponentName> } from '../<ComponentName>';

describe('<ComponentName>', () => {
  it('should render correctly', () => {
    // Arrange & Act
    const { toJSON } = render(<<ComponentName> title="Bench Press" onPress={jest.fn()} />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });

  it('should call onPress when pressed', () => {
    // Arrange
    const onPress = jest.fn();
    render(<<ComponentName> title="Bench Press" onPress={onPress} />);

    // Act
    fireEvent.press(screen.getByText('Bench Press'));

    // Assert
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
```

## Checklist
- [ ] Props `interface` directly above the component
- [ ] Styles only in `styles.ts` via `createStyles`; theme values from `useStyles()` — no `useTheme()` for styling, no `StyleSheet` import
- [ ] Only theme tokens — no hardcoded colors, spacing, font sizes or weights
- [ ] User-facing text through `useTranslation()` with keys in `src/shared/localization/locales/`
- [ ] Logic in `hooks.ts` / `helpers.ts`, not in the component
- [ ] `accessibilityRole` and `accessibilityLabel` on interactive elements
- [ ] Named arrow-function export; `index.ts` is `.ts`, not `.tsx`
- [ ] Tests written; `yarn format`, `yarn test`, `yarn lint src/` pass
