import { createStaticNavigation } from '@react-navigation/native';
import { render, renderHook } from '@testing-library/react-native';

jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: (config: unknown) => ({ config }),
}));

jest.mock('../AppTabsNavigator', () => ({ AppTabsNavigator: {} }));

jest.mock('../AuthNavigator', () => ({ AuthNavigator: {} }));

let mockIsAuthenticated = false;

jest.mock('src/features/auth', () => ({
  useAuthStore: (selector: (state: unknown) => unknown) =>
    selector({ isAuthenticated: mockIsAuthenticated }),
}));

let mockThemeName = 'dark';

jest.mock('src/shared/theme', () => ({
  useTheme: () => ({ theme: mockThemeName, colors: { accent: { primary: 'accent-color' } } }),
}));

const mockStaticNavigator = jest.fn((_props: { theme: unknown }) => null);

// RootNavigator calls createStaticNavigation at import time, so wire the stub up before loading it.
(createStaticNavigation as jest.Mock).mockReturnValue(mockStaticNavigator);
// eslint-disable-next-line @typescript-eslint/no-require-imports
const rootModule: typeof import('../RootNavigator') = require('../RootNavigator');

describe('RootNavigator', () => {
  beforeEach(() => {
    mockStaticNavigator.mockClear();
    mockIsAuthenticated = false;
    mockThemeName = 'dark';
  });

  it('should pass the dark navigation theme with the accent as primary color', () => {
    // Arrange
    mockThemeName = 'dark';

    // Act
    render(<rootModule.RootNavigator />);

    // Assert
    expect(mockStaticNavigator.mock.calls[0][0].theme).toEqual({
      dark: true,
      colors: { primary: 'accent-color' },
    });
  });

  it('should pass the light navigation theme when the light theme is active', () => {
    // Arrange
    mockThemeName = 'light';

    // Act
    render(<rootModule.RootNavigator />);

    // Assert
    expect(mockStaticNavigator.mock.calls[0][0].theme).toEqual({
      dark: false,
      colors: { primary: 'accent-color' },
    });
  });

  it('should show the Auth stack only when the user is not authenticated', () => {
    // Arrange
    mockIsAuthenticated = false;
    const { screens } = rootModule.RootStack.config;

    // Act
    const { result: app } = renderHook(() => screens.App.if?.());
    const { result: auth } = renderHook(() => screens.Auth.if?.());

    // Assert
    expect(app.current).toBe(false);
    expect(auth.current).toBe(true);
  });

  it('should show the App tabs only when the user is authenticated', () => {
    // Arrange
    mockIsAuthenticated = true;
    const { screens } = rootModule.RootStack.config;

    // Act
    const { result: app } = renderHook(() => screens.App.if?.());
    const { result: auth } = renderHook(() => screens.Auth.if?.());

    // Assert
    expect(app.current).toBe(true);
    expect(auth.current).toBe(false);
  });
});
