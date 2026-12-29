---
paths:
  - "**/__tests__/**"
  - "**/*.test.{ts,tsx}"
---

# Testing Instructions

## Stack
- **Jest** (`jest.config.js`) + **@testing-library/react-native** + **jest-extended**
- **`jest.setup.ts`** runs before every test file and globally mocks MMKV, Keychain, `@react-navigation/native`, biometrics, op-sqlite, drizzle's op-sqlite driver, safe-area-context, Reanimated and FlashList. Never re-mock those per file; add a global mock there only when most test files need it.

## What to Test
- **Test:** anything with logic, conditions, side effects or behaviour — stores, hooks, components, screens, helpers, repositories, migrations (`src/db/__tests__/migrate.test.ts` runs them on in-memory SQLite)
- **Don't test:** static data files with no logic (`constants.ts`, `tokens.ts`, `colors.ts`)

## Location
Tests live in a `__tests__/` folder next to the file under test:
```
src/features/auth/store/auth-store.ts
src/features/auth/store/__tests__/auth-store.test.ts
```

## Principles
- **AAA in every test** — `// Arrange`, `// Act`, `// Assert` comments (`// Arrange & Act` when combined)
- **Independent** — `beforeEach(() => jest.clearAllMocks())`, reset store state in `beforeEach`
- **Repeatable** — mock `Date.now()` and `Math.random()` when the code uses them
- **Fast** — mock all I/O (DB, MMKV, Keychain, biometrics)
- Every test has explicit `expect`s

```ts
it('should return formatted weight', () => {
  // Arrange
  const weightKg = 100;

  // Act
  const result = formatWeight(weightKg);

  // Assert
  expect(result).toBe('100 kg');
});
```

## By Test Type

**Components / screens** — `render` + `toMatchSnapshot()` for rendering, `fireEvent` for interactions:
```tsx
const { toJSON } = render(<WorkoutCard title="Push" date="Mon" onPress={jest.fn()} />);

expect(toJSON()).toMatchSnapshot();
```

**Hooks** — `renderHook` + `act`. Cover the initial state, each action, async loading transitions and error handling.

**Stores** — call actions inside `act`; reset with `setState` in `beforeEach`:
```ts
beforeEach(() => {
  jest.clearAllMocks();
  useExercisesStore.setState({ exercises: [], isLoading: false, error: null });
});
```

**Helpers** — happy path, edge cases (zero, empty, boundaries) and invalid input.

**Repositories** — `jest.mock('src/db/index', ...)` with a chainable `db` mock, plus `jest.mock('drizzle-orm', ...)` for operators like `eq` and `desc`; assert the query chain each method builds and what it returns.
