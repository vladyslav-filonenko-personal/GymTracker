import '../AppTabsNavigator';
import { ExercisesNavigator } from '../ExercisesNavigator';
import { SettingsNavigator } from '../SettingsNavigator';
import { WorkoutsNavigator } from '../WorkoutsNavigator';

jest.mock('@react-navigation/bottom-tabs/unstable', () => ({
  createNativeBottomTabNavigator: jest.fn((config: unknown) => config),
}));

jest.mock('../WorkoutsNavigator', () => ({
  WorkoutsNavigator: 'WorkoutsNavigator',
}));

jest.mock('../ExercisesNavigator', () => ({
  ExercisesNavigator: 'ExercisesNavigator',
}));

jest.mock('../SettingsNavigator', () => ({
  SettingsNavigator: 'SettingsNavigator',
}));

interface TabIcon {
  type: string;
  name: string;
}

interface TabScreenConfig {
  screen: unknown;
  options: { tabBarIcon: (props: { focused: boolean }) => TabIcon };
}

interface TabsConfig {
  screenOptions: (props: { theme: { colors: { primary: string } } }) => {
    headerShown: boolean;
    tabBarActiveTintColor: string;
  };
  screens: Record<string, TabScreenConfig>;
}

const { createNativeBottomTabNavigator } = jest.requireMock<{
  createNativeBottomTabNavigator: jest.Mock<TabsConfig, [TabsConfig]>;
}>('@react-navigation/bottom-tabs/unstable');

const config = createNativeBottomTabNavigator.mock.calls[0][0];

describe('AppTabsNavigator', () => {
  it('should declare the Workouts, Exercises and Settings tabs in order', () => {
    // Arrange
    const expectedTabs = ['Workouts', 'Exercises', 'Settings'];

    // Act
    const tabs = Object.keys(config.screens);

    // Assert
    expect(tabs).toEqual(expectedTabs);
  });

  it('should hide the header for every tab', () => {
    // Arrange & Act
    const { headerShown } = config.screenOptions({ theme: { colors: { primary: 'accent' } } });

    // Assert
    expect(headerShown).toBe(false);
  });

  it('should tint the active tab with the theme primary color', () => {
    // Arrange
    const theme = { colors: { primary: 'accent-color' } };

    // Act
    const { tabBarActiveTintColor } = config.screenOptions({ theme });

    // Assert
    expect(tabBarActiveTintColor).toBe('accent-color');
  });

  it.each([
    ['Workouts', WorkoutsNavigator],
    ['Exercises', ExercisesNavigator],
    ['Settings', SettingsNavigator],
  ])('should render the %s tab with its feature navigator', (tab, navigator) => {
    // Arrange & Act
    const { screen } = config.screens[tab];

    // Assert
    expect(screen).toBe(navigator);
  });

  it.each([
    ['Workouts', true, 'list.clipboard.fill'],
    ['Workouts', false, 'list.clipboard'],
    ['Exercises', true, 'figure.run'],
    ['Exercises', false, 'figure.run'],
    ['Settings', true, 'gearshape.fill'],
    ['Settings', false, 'gearshape'],
  ])('should show the %s icon (focused: %s) as SF Symbol %s', (tab, focused, symbol) => {
    // Arrange
    const { tabBarIcon } = config.screens[tab].options;

    // Act
    const icon = tabBarIcon({ focused });

    // Assert
    expect(icon).toEqual({ type: 'sfSymbol', name: symbol });
  });
});
