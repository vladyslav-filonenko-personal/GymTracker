import { ActivityIndicator, Text } from 'react-native';

import { render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { DatabaseGate } from '../DatabaseGate';
import { useDatabaseSetup } from '../hooks';

jest.mock('../hooks', () => ({
  useDatabaseSetup: jest.fn(),
}));

const renderGate = () =>
  render(
    <DatabaseGate>
      <Text>APP_CONTENT</Text>
    </DatabaseGate>,
  );

describe('DatabaseGate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('should show a spinner and hide children while the database is not ready', () => {
    // Arrange
    (useDatabaseSetup as jest.Mock).mockReturnValue({ isReady: false, error: null });

    // Act
    const { UNSAFE_queryByType } = renderGate();

    // Assert
    expect(UNSAFE_queryByType(ActivityIndicator)).toBeTruthy();
    expect(screen.queryByText('APP_CONTENT')).toBeNull();
  });

  it('should render children once the database is ready', () => {
    // Arrange
    (useDatabaseSetup as jest.Mock).mockReturnValue({ isReady: true, error: null });

    // Act
    renderGate();

    // Assert
    expect(screen.getByText('APP_CONTENT')).toBeTruthy();
  });

  it('should show an error message instead of a blank screen when setup fails', () => {
    // Arrange
    (useDatabaseSetup as jest.Mock).mockReturnValue({
      isReady: false,
      error: new Error('migration failed'),
    });

    // Act
    renderGate();

    // Assert
    expect(
      screen.getByText('Could not prepare the database. Please restart the app.'),
    ).toBeTruthy();
    expect(screen.queryByText('APP_CONTENT')).toBeNull();
  });

  it('should match the snapshot while loading', () => {
    // Arrange
    (useDatabaseSetup as jest.Mock).mockReturnValue({ isReady: false, error: null });

    // Act
    const { toJSON } = renderGate();

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
