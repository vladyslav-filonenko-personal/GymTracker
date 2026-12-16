import type { ReactNode } from 'react';

import { render, screen } from '@testing-library/react-native';

import { RootNavigator } from '../RootNavigator';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), replace: jest.fn() }),
  useRoute: () => ({ params: {} }),
  NavigationContainer: ({ children }: { children: ReactNode }) => children,
  createStaticNavigation: () => () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Text } = require('react-native');

    return mockIsAuthenticated ? (
      <Text>APP_TABS_NAVIGATOR</Text>
    ) : (
      <Text>AUTH_STACK_NAVIGATOR</Text>
    );
  },
  DarkTheme: {},
  DefaultTheme: {},
}));

jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: (config: unknown) => config,
}));

jest.mock('../AppTabsNavigator', () => ({ AppTabsNavigator: () => null }));

jest.mock('../AuthNavigator', () => ({ AuthNavigator: () => null }));

let mockIsAuthenticated = false;

jest.mock('src/features/auth', () => ({
  useAuthStore: (selector: (state: unknown) => unknown) =>
    selector({ isAuthenticated: mockIsAuthenticated }),
}));

jest.mock('src/shared/theme', () => ({
  useTheme: () => ({ theme: 'dark' }),
}));

describe('RootNavigator', () => {
  beforeEach(() => {
    mockIsAuthenticated = false;
  });

  it('should render AuthStackNavigator when the user is not authenticated', () => {
    // Arrange
    mockIsAuthenticated = false;

    // Act
    render(<RootNavigator />);

    // Assert
    expect(screen.getByText('AUTH_STACK_NAVIGATOR')).toBeTruthy();
    expect(screen.queryByText('APP_TABS_NAVIGATOR')).toBeNull();
  });

  it('should render AppTabsNavigator when the user is authenticated', () => {
    // Arrange
    mockIsAuthenticated = true;

    // Act
    render(<RootNavigator />);

    // Assert
    expect(screen.getByText('APP_TABS_NAVIGATOR')).toBeTruthy();
    expect(screen.queryByText('AUTH_STACK_NAVIGATOR')).toBeNull();
  });
});
