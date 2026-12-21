import { ActivityIndicator } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { ExercisesListScreen } from '../ExercisesListScreen';
import { useExercisesListScreen } from '../hooks';

jest.mock('../hooks', () => ({
  useExercisesListScreen: jest.fn(),
}));

const mockOpenCreate = jest.fn();

const mockHook = (overrides: Record<string, unknown> = {}) => {
  (useExercisesListScreen as jest.Mock).mockReturnValue({
    exercises: [],
    isLoading: false,
    error: null,
    openCreate: mockOpenCreate,
    ...overrides,
  });
};

const exercise = (id: number, name: string) => ({
  id,
  name,
  disciplineId: 1,
  equipmentId: 1,
  trackingMetricId: 1,
  description: null,
  createdAt: 1000,
  updatedAt: 1000,
  equipmentName: 'Barbell',
  disciplineName: 'Strength training',
  muscles: [{ id: 1, name: 'Lats', parentId: 2, groupName: 'Back' }],
});

describe('ExercisesListScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show ActivityIndicator when isLoading is true', () => {
    // Arrange
    mockHook({ isLoading: true });

    // Act
    const { UNSAFE_queryByType } = render(<ExercisesListScreen />);

    // Assert
    expect(UNSAFE_queryByType(ActivityIndicator)).toBeTruthy();
  });

  it('should show empty state message when exercises is empty and not loading', () => {
    // Arrange
    mockHook();

    // Act
    render(<ExercisesListScreen />);

    // Assert
    expect(screen.getByText('No exercises yet')).toBeTruthy();
  });

  it('should show an error message when loading failed', () => {
    // Arrange
    mockHook({ error: 'DB error' });

    // Act
    render(<ExercisesListScreen />);

    // Assert
    expect(screen.getByText('Could not load exercises. Please try again later.')).toBeTruthy();
  });

  it('should show exercises that are not tappable after their section is expanded', () => {
    // Arrange
    mockHook({ exercises: [exercise(1, 'Bench Press'), exercise(2, 'Pull-Up')] });
    render(<ExercisesListScreen />);

    // Act
    fireEvent.press(screen.getByText('Strength training'));

    // Assert
    expect(screen.getByText('Bench Press')).toBeTruthy();
    expect(screen.getByText('Pull-Up')).toBeTruthy();
    expect(screen.getAllByText('Lats')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /Bench Press/ })).toBeNull();
  });

  it('should render the "Exercises" header', () => {
    // Arrange
    mockHook();

    // Act
    render(<ExercisesListScreen />);

    // Assert
    expect(screen.getByText('Exercises')).toBeTruthy();
  });

  it('should call openCreate when the add button is pressed', () => {
    // Arrange
    mockHook();
    render(<ExercisesListScreen />);

    // Act
    fireEvent.press(screen.getByLabelText('Add exercise'));

    // Assert
    expect(mockOpenCreate).toHaveBeenCalledTimes(1);
  });

  it('should match the snapshot', () => {
    // Arrange
    mockHook();

    // Act
    const { toJSON } = render(<ExercisesListScreen />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
