import { fireEvent, render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { WIZARD_STEPS } from '../constants';
import { ExerciseCreateScreen } from '../ExerciseCreateScreen';
import { useExerciseCreateScreen } from '../hooks';

jest.mock('../hooks', () => ({
  useExerciseCreateScreen: jest.fn(),
}));

const actions = {
  setIsNameFocused: jest.fn(),
  setName: jest.fn(),
  setNewDiscipline: jest.fn(),
  setNewEquipment: jest.fn(),
  selectDiscipline: jest.fn(),
  selectEquipment: jest.fn(),
  selectTrackingMetric: jest.fn(),
  toggleMuscle: jest.fn(),
  toggleMuscleGroup: jest.fn(),
  clearMuscles: jest.fn(),
  addDiscipline: jest.fn(),
  addEquipment: jest.fn(),
  goBack: jest.fn(),
  submit: jest.fn(),
};

const mockHook = (overrides: Record<string, unknown> = {}) => {
  (useExerciseCreateScreen as jest.Mock).mockReturnValue({
    draft: {
      name: '',
      description: '',
      disciplineId: null,
      equipmentId: null,
      muscleIds: [],
      trackingMetricId: null,
    },
    disciplines: [{ id: 1, name: 'Strength training' }],
    equipment: [
      { id: 2, name: 'Barbell' },
      { id: 3, name: 'Bodyweight' },
    ],
    muscles: [{ id: 10, name: 'Arms', parentId: null }],
    trackingMetrics: [{ id: 4, name: 'reps' }],
    mainMuscles: [{ id: 10, name: 'Arms', parentId: null }],
    selectedDiscipline: undefined,
    selectedEquipment: undefined,
    selectedTrackingMetric: undefined,
    selectedMuscles: [],
    newDiscipline: '',
    newEquipment: '',
    error: null,
    isLoading: false,
    isSaving: false,
    step: WIZARD_STEPS.NAME,
    isLastStep: false,
    canContinue: true,
    isNameFocused: false,
    ...actions,
    ...overrides,
  });
};

describe('ExerciseCreateScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the name step with the step counter', () => {
    // Arrange
    mockHook();

    // Act
    render(<ExerciseCreateScreen />);

    // Assert
    expect(screen.getByText('New exercise')).toBeTruthy();
    expect(screen.getByText('Step 1 of 6')).toBeTruthy();
    expect(screen.getByText('0/48')).toBeTruthy();
  });

  it('should set the name from a translated suggestion', () => {
    // Arrange
    mockHook();
    render(<ExerciseCreateScreen />);

    // Act
    fireEvent.press(screen.getByText('Cable Fly'));

    // Assert
    expect(actions.setName).toHaveBeenCalledWith('Cable Fly');
  });

  it('should call goBack when the back button is pressed', () => {
    // Arrange
    mockHook();
    render(<ExerciseCreateScreen />);

    // Act
    fireEvent.press(screen.getByLabelText('Back'));

    // Assert
    expect(actions.goBack).toHaveBeenCalledTimes(1);
  });

  it('should call submit when Continue is pressed', () => {
    // Arrange
    mockHook();
    render(<ExerciseCreateScreen />);

    // Act
    fireEvent.press(screen.getByText('Continue'));

    // Assert
    expect(actions.submit).toHaveBeenCalledTimes(1);
  });

  it('should not submit when the step is invalid', () => {
    // Arrange
    mockHook({ canContinue: false });
    render(<ExerciseCreateScreen />);

    // Act
    fireEvent.press(screen.getByText('Continue'));

    // Assert
    expect(actions.submit).not.toHaveBeenCalled();
  });

  it('should select a discipline on the discipline step', () => {
    // Arrange
    mockHook({ step: WIZARD_STEPS.DISCIPLINE });
    render(<ExerciseCreateScreen />);

    // Act
    fireEvent.press(screen.getByText('Strength training'));

    // Assert
    expect(actions.selectDiscipline).toHaveBeenCalledWith(1);
  });

  it('should toggle a muscle group on the muscles step', () => {
    // Arrange
    mockHook({ step: WIZARD_STEPS.MUSCLES });
    render(<ExerciseCreateScreen />);

    // Act
    fireEvent.press(screen.getAllByText('Arms')[0]);

    // Assert
    expect(actions.toggleMuscleGroup).toHaveBeenCalledWith(10);
  });

  it('should show the translated label for the bodyweight equipment', () => {
    // Arrange
    mockHook({ step: WIZARD_STEPS.EQUIPMENT });

    // Act
    render(<ExerciseCreateScreen />);

    // Assert
    expect(screen.getByText('Bodyweight')).toBeTruthy();
  });

  it('should show the save label and selected values on the review step', () => {
    // Arrange
    mockHook({
      step: WIZARD_STEPS.REVIEW,
      isLastStep: true,
      draft: {
        name: 'Cable Fly',
        description: '',
        disciplineId: 1,
        equipmentId: 2,
        muscleIds: [],
        trackingMetricId: 4,
      },
      selectedDiscipline: { id: 1, name: 'Strength training' },
      selectedEquipment: { id: 2, name: 'Barbell' },
      selectedTrackingMetric: { id: 4, name: 'reps' },
    });

    // Act
    render(<ExerciseCreateScreen />);

    // Assert
    expect(screen.getByText('Save exercise')).toBeTruthy();
    expect(screen.getByText('Strength training')).toBeTruthy();
    expect(screen.getByText('Reps')).toBeTruthy();
  });

  it('should show the error message', () => {
    // Arrange
    mockHook({ error: 'Could not save exercise. Please try again.' });

    // Act
    render(<ExerciseCreateScreen />);

    // Assert
    expect(screen.getByText('Could not save exercise. Please try again.')).toBeTruthy();
  });

  it('should match the snapshot', () => {
    // Arrange
    mockHook();

    // Act
    const { toJSON } = render(<ExerciseCreateScreen />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
