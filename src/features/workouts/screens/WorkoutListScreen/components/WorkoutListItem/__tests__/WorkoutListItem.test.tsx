import { fireEvent, render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { WorkoutListItem } from '../WorkoutListItem';

const workout = {
  id: 1,
  name: 'Push Day',
  createdAt: 1000,
  updatedAt: 1000,
  exercisesCount: 5,
  lastStartedAt: null,
};

describe('WorkoutListItem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show the last done label, the name and the number of exercises', () => {
    // Arrange & Act
    const { toJSON } = render(<WorkoutListItem workout={workout} now={2000} />);

    // Assert
    expect(screen.getByText('Not started yet')).toBeTruthy();
    expect(screen.getByText('Push Day')).toBeTruthy();
    expect(screen.getByText('5 exercises')).toBeTruthy();
    expect(toJSON()).toMatchSnapshot();
  });

  it.each(['Workout stats: Push Day', 'Start workout: Push Day'])(
    'should show an enabled "%s" button',
    label => {
      // Arrange
      render(<WorkoutListItem workout={workout} now={2000} />);

      // Act
      const button = screen.getByRole('button', { name: label });

      fireEvent.press(button);

      // Assert
      expect(button).toBeEnabled();
    },
  );
});
