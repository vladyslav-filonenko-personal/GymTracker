import { fireEvent, render, screen } from '@testing-library/react-native';

import type { ExerciseWithDetails } from 'src/db/schema';

import { ExerciseListItem } from '../ExerciseListItem';

const exercise: ExerciseWithDetails = {
  id: 1,
  name: 'Barbell Bench Press',
  disciplineId: 1,
  equipmentId: 1,
  trackingMetricId: 1,
  description: null,
  createdAt: 1000,
  updatedAt: 1000,
  disciplineName: 'Strength training',
  equipmentName: 'Barbell',
  muscles: [
    { id: 11, name: 'Upper Chest', parentId: 10, groupName: 'Chest' },
    { id: 21, name: 'Triceps', parentId: 20, groupName: 'Arms' },
  ],
};

describe('ExerciseListItem', () => {
  it('should show the name, a badge per muscle and the equipment', () => {
    // Arrange & Act
    render(<ExerciseListItem exercise={exercise} />);

    // Assert
    expect(screen.getByText('Barbell Bench Press')).toBeTruthy();
    expect(screen.getByText('Upper Chest')).toBeTruthy();
    expect(screen.getByText('Triceps')).toBeTruthy();
    expect(screen.getByText('Barbell')).toBeTruthy();
  });

  it('should not render the badge row when the exercise has no muscles', () => {
    // Arrange & Act
    render(<ExerciseListItem exercise={{ ...exercise, muscles: [] }} />);

    // Assert
    expect(screen.queryByTestId('muscle-badges')).toBeNull();
    expect(screen.getByText('Barbell Bench Press')).toBeTruthy();
  });

  it('should call onPress with the exercise when tapped', () => {
    // Arrange
    const onPress = jest.fn();

    render(<ExerciseListItem exercise={exercise} onPress={onPress} />);

    // Act
    fireEvent.press(screen.getByRole('button'));

    // Assert
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith(exercise);
  });

  it('should not be a button when onPress is not passed', () => {
    // Arrange & Act
    render(<ExerciseListItem exercise={exercise} />);

    // Assert
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(<ExerciseListItem exercise={exercise} />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
