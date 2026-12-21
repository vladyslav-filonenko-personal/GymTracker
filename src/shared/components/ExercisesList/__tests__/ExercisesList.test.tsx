import { ActivityIndicator } from 'react-native';

import { FlashList } from '@shopify/flash-list';
import {
  fireEvent,
  render,
  screen,
  waitForElementToBeRemoved,
} from '@testing-library/react-native';

import { disciplinesRepository, equipmentRepository, musclesRepository } from 'src/db/repositories';
import type { ExerciseWithDetails } from 'src/db/schema';
import 'src/shared/localization';

import { ExercisesList } from '../ExercisesList';

jest.mock('src/db/repositories', () => ({
  disciplinesRepository: { findAll: jest.fn() },
  equipmentRepository: { findAll: jest.fn() },
  musclesRepository: { findAll: jest.fn() },
}));

const makeExercise = (
  id: number,
  name: string,
  disciplineId: number,
  disciplineName: string,
): ExerciseWithDetails => ({
  id,
  name,
  disciplineId,
  disciplineName,
  equipmentId: 1,
  equipmentName: 'Barbell',
  trackingMetricId: 1,
  description: null,
  createdAt: 1000,
  updatedAt: 1000,
  muscles: [],
});

const exercises = [
  makeExercise(1, 'Run', 1, 'Cardio'),
  makeExercise(2, 'Squat', 2, 'Strength training'),
];

describe('ExercisesList', () => {
  it('should show collapsed sections', () => {
    // Arrange & Act
    render(<ExercisesList exercises={exercises} />);

    // Assert
    expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(2);
    expect(screen.queryByText('Run')).toBeNull();
  });

  it('should toggle only the tapped section', () => {
    // Arrange
    render(<ExercisesList exercises={exercises} />);

    // Act & Assert
    fireEvent.press(screen.getByText('Cardio'));
    expect(screen.getByText('Run')).toBeTruthy();
    expect(screen.queryByText('Squat')).toBeNull();

    fireEvent.press(screen.getByText('Cardio'));
    expect(screen.queryByText('Run')).toBeNull();
  });

  it('should pass the tapped exercise to onExercisePress', () => {
    // Arrange
    const onExercisePress = jest.fn();

    render(<ExercisesList exercises={exercises} onExercisePress={onExercisePress} />);
    fireEvent.press(screen.getByText('Cardio'));

    // Act
    fireEvent.press(screen.getByText('Run'));

    // Assert
    expect(onExercisePress).toHaveBeenCalledTimes(1);
    expect(onExercisePress).toHaveBeenCalledWith(exercises[0]);
  });

  it('should show the loading indicator during the first load', () => {
    // Arrange & Act
    const { UNSAFE_queryByType } = render(<ExercisesList exercises={[]} isLoading />);

    // Assert
    expect(UNSAFE_queryByType(ActivityIndicator)).toBeTruthy();
    expect(screen.queryByText('No exercises yet')).toBeNull();
  });

  it('should keep showing the sections while refetching or after a failed refetch', () => {
    // Arrange
    const { rerender, UNSAFE_queryByType } = render(<ExercisesList exercises={exercises} />);

    fireEvent.press(screen.getByText('Cardio'));

    // Act & Assert
    rerender(<ExercisesList exercises={exercises} isLoading />);
    expect(UNSAFE_queryByType(ActivityIndicator)).toBeNull();
    expect(screen.getByText('Run')).toBeTruthy();

    rerender(<ExercisesList exercises={exercises} hasError />);
    expect(screen.getByText('Run')).toBeTruthy();
  });

  it('should show the empty message when there are no exercises', () => {
    // Arrange & Act
    render(<ExercisesList exercises={[]} />);

    // Assert
    expect(screen.getByText('No exercises yet')).toBeTruthy();
  });

  it('should show an error message instead of the empty one when loading fails', () => {
    // Arrange & Act
    render(<ExercisesList exercises={[]} hasError />);

    // Assert
    expect(screen.getByText('Could not load exercises. Please try again later.')).toBeTruthy();
    expect(screen.queryByText('No exercises yet')).toBeNull();
  });

  it('should filter by the query and restore the list when it is cleared', () => {
    // Arrange
    render(<ExercisesList exercises={exercises} />);

    // Act & Assert
    fireEvent.changeText(screen.getByLabelText('Search exercises'), 'RUN');
    expect(screen.getByText('Run')).toBeTruthy();
    expect(screen.queryByText('Strength training')).toBeNull();

    fireEvent.press(screen.getByLabelText('Clear search'));
    expect(screen.getByLabelText('Search exercises').props.value).toBe('');
    expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(2);
  });

  it('should replace the sections with "no results" and restore them with its button', () => {
    // Arrange
    render(<ExercisesList exercises={exercises} />);
    fireEvent.changeText(screen.getByLabelText('Search exercises'), 'zzz');
    expect(screen.getByText('No exercises found')).toBeTruthy();
    expect(screen.queryByText('Cardio')).toBeNull();

    // Act
    fireEvent.press(screen.getByText('Show all exercises'));

    // Assert
    expect(screen.queryByText('No exercises found')).toBeNull();
    expect(screen.getByText('Cardio')).toBeTruthy();
    expect(screen.getByLabelText('Search exercises').props.value).toBe('');
  });

  describe('filters', () => {
    beforeEach(() => {
      jest.mocked(disciplinesRepository.findAll).mockResolvedValue([
        { id: 1, name: 'Cardio' },
        { id: 3, name: 'Yoga' },
      ]);
      jest.mocked(musclesRepository.findAll).mockResolvedValue([]);
      jest.mocked(equipmentRepository.findAll).mockResolvedValue([]);
    });

    // The sheet slides out before it is removed.
    const waitForSheetToClose = () =>
      waitForElementToBeRemoved(() => screen.getByLabelText('Close filters'));

    const openSheet = () => fireEvent.press(screen.getByRole('button', { name: 'Filters' }));

    it('should change the list only after the filters are applied', async () => {
      // Arrange
      render(<ExercisesList exercises={exercises} />);
      openSheet();

      // Act & Assert
      fireEvent.press(await screen.findByRole('checkbox', { name: 'Cardio' }));
      expect(screen.getByText('Strength training')).toBeTruthy();

      fireEvent.press(screen.getByText('Apply filters (1)'));
      await waitForSheetToClose();
      expect(screen.queryByText('Strength training')).toBeNull();
      expect(screen.getByText('Run')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Filters', value: { text: '1' } })).toBeTruthy();
    });

    it('should discard unapplied changes when the sheet is closed', async () => {
      // Arrange
      render(<ExercisesList exercises={exercises} />);
      openSheet();
      fireEvent.press(await screen.findByRole('checkbox', { name: 'Cardio' }));

      // Act
      fireEvent.press(screen.getByLabelText('Close filters'));
      await waitForSheetToClose();
      openSheet();

      // Assert
      expect(await screen.findByRole('checkbox', { name: 'Cardio', checked: false })).toBeTruthy();
      expect(screen.getByText('0 active')).toBeTruthy();
      expect(screen.getByText('Strength training')).toBeTruthy();
    });

    it('should clear the filters with the button of "no results"', async () => {
      // Arrange
      render(<ExercisesList exercises={exercises} />);
      openSheet();
      fireEvent.press(await screen.findByRole('checkbox', { name: 'Yoga' }));
      fireEvent.press(screen.getByText('Apply filters (1)'));
      await waitForSheetToClose();
      expect(screen.getByText('No exercises found')).toBeTruthy();

      // Act
      fireEvent.press(screen.getByText('Show all exercises'));

      // Assert
      expect(screen.getByText('Cardio')).toBeTruthy();
      expect(screen.getByText('Strength training')).toBeTruthy();
    });
  });

  it('should let taps through and hide the keyboard on scroll', () => {
    // Arrange & Act
    const { UNSAFE_getByType } = render(<ExercisesList exercises={exercises} />);

    // Assert
    expect(UNSAFE_getByType(FlashList).props).toMatchObject({
      keyboardShouldPersistTaps: 'handled',
      keyboardDismissMode: 'on-drag',
    });
  });

  it('should match the snapshot of the empty state', () => {
    // Arrange & Act
    const { toJSON } = render(<ExercisesList exercises={[]} />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
