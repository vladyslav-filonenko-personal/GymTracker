import { ActivityIndicator } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { useWorkoutListScreen } from '../hooks';
import { WorkoutListScreen } from '../WorkoutListScreen';

jest.mock('../hooks', () => ({
  useWorkoutListScreen: jest.fn(),
}));

const mockOpenCreate = jest.fn();

const mockHook = (overrides: Record<string, unknown> = {}) => {
  (useWorkoutListScreen as jest.Mock).mockReturnValue({
    workouts: [],
    isLoading: false,
    error: null,
    now: 5000,
    openCreate: mockOpenCreate,
    ...overrides,
  });
};

const workout = (id: number, name: string) => ({
  id,
  name,
  createdAt: 1000,
  updatedAt: 1000,
  exercisesCount: 5,
  lastStartedAt: null,
});

const seededWorkouts = [workout(3, 'Leg Day'), workout(2, 'Pull Day'), workout(1, 'Push Day')];

describe('WorkoutListScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show the workouts in the given order, all "Not started yet" without sessions', () => {
    // Arrange
    mockHook({ workouts: seededWorkouts });

    // Act
    render(<WorkoutListScreen />);

    // Assert
    expect(screen.getAllByText(/ Day$/).map(node => node.props.children)).toEqual([
      'Leg Day',
      'Pull Day',
      'Push Day',
    ]);
    expect(screen.getAllByText('Not started yet')).toHaveLength(3);
    expect(screen.queryByText('No workouts yet')).toBeNull();
  });

  it('should keep the list visible while it is refetched', () => {
    // Arrange
    mockHook({ workouts: seededWorkouts, isLoading: true });

    // Act
    const { UNSAFE_queryByType } = render(<WorkoutListScreen />);

    // Assert
    expect(screen.getByText('Push Day')).toBeTruthy();
    expect(UNSAFE_queryByType(ActivityIndicator)).toBeNull();
  });

  it('should show a loading indicator instead of the empty message on the first load', () => {
    // Arrange
    mockHook({ isLoading: true });

    // Act
    const { UNSAFE_queryByType } = render(<WorkoutListScreen />);

    // Assert
    expect(UNSAFE_queryByType(ActivityIndicator)).toBeTruthy();
    expect(screen.queryByText('No workouts yet')).toBeNull();
  });

  it('should show an error message instead of the list when loading failed', () => {
    // Arrange
    mockHook({ workouts: seededWorkouts, error: 'DB error' });

    // Act
    render(<WorkoutListScreen />);

    // Assert
    expect(screen.getByText('Could not load workouts. Please try again later.')).toBeTruthy();
    expect(screen.queryByText('Push Day')).toBeNull();
  });

  it('should render the "Workouts" header with an add button', () => {
    // Arrange
    mockHook();
    render(<WorkoutListScreen />);

    // Act
    fireEvent.press(screen.getByLabelText('Add workout'));

    // Assert
    expect(screen.getByText('Workouts')).toBeTruthy();
    expect(mockOpenCreate).toHaveBeenCalledTimes(1);
  });

  it('should render the empty state message', () => {
    // Arrange
    mockHook();

    // Act
    render(<WorkoutListScreen />);

    // Assert
    expect(screen.getByText('No workouts yet')).toBeTruthy();
  });

  it('should match the snapshot', () => {
    // Arrange
    mockHook();

    // Act
    const { toJSON } = render(<WorkoutListScreen />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
