import { StyleSheet } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import i18next from 'i18next';

import {
  disciplinesRepository,
  equipmentRepository,
  exercisesRepository,
  musclesRepository,
  trackingMetricsRepository,
} from 'src/db/repositories';
import type { Exercise } from 'src/db/schema';
import { useExercisesStore } from 'src/features/exercises/store';
import { SHEET_ANIMATION_MS } from 'src/shared/components';
import 'src/shared/localization';
import { darkColors } from 'src/shared/theme';

import { ExerciseCreateScreen } from '../ExerciseCreateScreen';

jest.mock('src/db/repositories', () => ({
  disciplinesRepository: { findAll: jest.fn() },
  equipmentRepository: { findAll: jest.fn() },
  musclesRepository: { findAll: jest.fn() },
  trackingMetricsRepository: { findAll: jest.fn() },
  exercisesRepository: { findAll: jest.fn(), createWithMuscles: jest.fn() },
}));

const pushUp: Exercise = {
  id: 1,
  name: 'Push-Up',
  disciplineId: 1,
  equipmentId: 1,
  trackingMetricId: 1,
  description: null,
  createdAt: 1,
  updatedAt: 1,
};

const finishAnimation = () =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(SHEET_ANIMATION_MS * 2);
  });

const renderScreen = async () => {
  const view = render(<ExerciseCreateScreen />);

  await finishAnimation();

  return view;
};

const press = async (role: 'button' | 'radio' | 'checkbox', name: string) => {
  fireEvent.press(screen.getByRole(role, { name }));
  await finishAnimation();
};

const getSaveButton = () => screen.getByRole('button', { name: 'Save exercise' });

const fillRequired = async (name: string) => {
  fireEvent.changeText(screen.getByLabelText('Name'), name);
  await press('radio', 'Cardio');
  await press('button', 'Equipment');
  await press('radio', 'Barbell');
  await press('radio', 'Reps');
};

describe('ExerciseCreateScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useExercisesStore.setState({ fetchExercises: jest.fn() });
    jest.mocked(disciplinesRepository.findAll).mockResolvedValue([
      { id: 1, name: 'Calisthenics' },
      { id: 2, name: 'Cardio' },
    ]);
    jest.mocked(equipmentRepository.findAll).mockResolvedValue([
      { id: 1, name: 'Barbell' },
      { id: 2, name: 'Bodyweight' },
    ]);
    jest.mocked(musclesRepository.findAll).mockResolvedValue([
      { id: 1, name: 'Arms', parentId: null },
      { id: 2, name: 'Biceps', parentId: 1 },
    ]);
    jest.mocked(trackingMetricsRepository.findAll).mockResolvedValue([
      { id: 1, name: 'reps' },
      { id: 2, name: 'time' },
      { id: 3, name: 'distance' },
    ]);
    jest.mocked(exercisesRepository.findAll).mockResolvedValue([pushUp]);
  });

  afterEach(async () => {
    jest.useRealTimers();
    await act(async () => {
      await i18next.changeLanguage('en');
    });
  });

  it('should open an empty form with every field and saving disabled', async () => {
    // Arrange & Act
    const { toJSON } = await renderScreen();

    // Assert
    expect(screen.getAllByRole('radio', { checked: false })).toHaveLength(5);
    expect(screen.getAllByText('Select an option')).toHaveLength(2);
    expect(screen.getByText('0/48')).toBeTruthy();
    expect(screen.getByLabelText('Name').props.maxLength).toBe(48);
    expect(getSaveButton()).toBeDisabled();
    expect(toJSON()).toMatchSnapshot();
  });

  it('should show all texts in Ukrainian', async () => {
    // Arrange
    await i18next.changeLanguage('ua');

    // Act
    await renderScreen();

    // Assert
    expect(screen.getByText('Нова вправа')).toBeTruthy();
    expect(screen.getByText('М’язи (необов’язково)')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Повторення' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Зберегти вправу' })).toBeTruthy();
  });

  it('should save without muscles and go back', async () => {
    // Arrange
    jest.mocked(exercisesRepository.createWithMuscles).mockResolvedValue(pushUp);
    await renderScreen();
    await fillRequired('Rowing');
    expect(screen.queryByTestId('muscle-badges')).toBeNull();

    // Act
    await press('button', 'Save exercise');

    // Assert
    expect(exercisesRepository.createWithMuscles).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Rowing',
        disciplineId: 2,
        equipmentId: 1,
        trackingMetricId: 1,
      }),
      [],
    );
    expect(useNavigation().goBack).toHaveBeenCalledTimes(1);
  });

  it('should replace the selected chip with the tapped one', async () => {
    // Arrange
    await renderScreen();
    await press('radio', 'Calisthenics');
    await press('radio', 'Reps');

    // Act
    await press('radio', 'Cardio');
    await press('radio', 'Time');

    // Assert
    const checked = screen.getAllByRole('radio', { checked: true });

    expect(checked).toHaveLength(2);
    expect(screen.getByRole('radio', { name: 'Cardio', checked: true })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Time', checked: true })).toBeTruthy();
  });

  it('should show the duplicate error under the name until the name is unique', async () => {
    // Arrange
    await renderScreen();
    await fillRequired(' push-up ');
    const getBorderColor = () =>
      StyleSheet.flatten(screen.getByLabelText('Name').props.style).borderColor;

    expect(screen.getByText('This name already exists')).toBeTruthy();
    expect(getBorderColor()).toBe(darkColors.status.error);
    expect(getSaveButton()).toBeDisabled();

    // Act
    fireEvent.changeText(screen.getByLabelText('Name'), 'Push Up');

    // Assert
    expect(screen.queryByText('This name already exists')).toBeNull();
    expect(getBorderColor()).toBe(darkColors.border);
    expect(getSaveButton()).toBeEnabled();
  });

  it('should show confirmed muscles as badges and discard unconfirmed ones', async () => {
    // Arrange
    await renderScreen();

    // Act & Assert
    await press('button', 'Muscles (optional)');
    await press('checkbox', 'Arms');
    await press('button', 'Confirm (1)');
    expect(screen.getByTestId('muscle-badges')).toHaveTextContent('Arms');

    await press('button', 'Muscles (optional)');
    expect(screen.getByRole('checkbox', { name: 'Arms', checked: true })).toBeTruthy();
    await press('checkbox', 'Arms');
    await press('button', 'Close');
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getByTestId('muscle-badges')).toHaveTextContent('Arms');
  });

  it('should show the selected equipment in the form and in the reopened sheet', async () => {
    // Arrange
    await renderScreen();

    // Act
    await press('button', 'Equipment');
    await press('radio', 'Bodyweight');

    // Assert
    expect(screen.getByText('Bodyweight')).toBeTruthy();
    expect(screen.queryByText('Barbell')).toBeNull();

    await press('button', 'Equipment');
    expect(screen.getByRole('radio', { name: 'Bodyweight', checked: true })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Barbell', checked: false })).toBeTruthy();
  });

  it('should show the save error and keep the form', async () => {
    // Arrange
    jest.mocked(exercisesRepository.createWithMuscles).mockRejectedValue(new Error('db'));
    await renderScreen();
    await fillRequired('Rowing');

    // Act
    await press('button', 'Save exercise');

    // Assert
    expect(screen.getByText('Could not save exercise. Please try again.')).toBeTruthy();
    expect(screen.getByLabelText('Name').props.value).toBe('Rowing');
    expect(useNavigation().goBack).not.toHaveBeenCalled();
  });

  it('should show the load error, with saving and the sheets disabled', async () => {
    // Arrange
    jest.mocked(equipmentRepository.findAll).mockRejectedValue(new Error('db'));

    // Act
    await renderScreen();

    // Assert
    expect(screen.getByText('Could not load exercise options.')).toBeTruthy();
    expect(getSaveButton()).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Equipment' })).toBeDisabled();
  });

  it('should go back from the header', async () => {
    // Arrange
    await renderScreen();

    // Act
    fireEvent.press(screen.getByLabelText('Back'));

    // Assert
    expect(useNavigation().goBack).toHaveBeenCalledTimes(1);
  });
});
