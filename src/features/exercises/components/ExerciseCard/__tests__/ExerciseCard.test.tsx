import { render, screen } from '@testing-library/react-native';

import { ExerciseCard } from '../ExerciseCard';

describe('ExerciseCard', () => {
  const defaultProps = {
    name: 'Barbell Bench Press',
    muscles: ['Upper Chest', 'Triceps'],
    equipment: 'Barbell',
  };

  it('should render the exercise name', () => {
    // Arrange & Act
    render(<ExerciseCard {...defaultProps} />);

    // Assert
    expect(screen.getByText('Barbell Bench Press')).toBeTruthy();
  });

  it('should render muscles joined by comma', () => {
    // Arrange & Act
    render(<ExerciseCard {...defaultProps} />);

    // Assert
    expect(screen.getByText('Upper Chest, Triceps')).toBeTruthy();
  });

  it('should render equipment', () => {
    // Arrange & Act
    render(<ExerciseCard {...defaultProps} />);

    // Assert
    expect(screen.getByText('Barbell')).toBeTruthy();
  });

  it('should not render a muscles line when the list is empty', () => {
    // Arrange & Act
    render(<ExerciseCard {...defaultProps} muscles={[]} />);

    // Assert
    expect(screen.queryByText(/,/)).toBeNull();
    expect(screen.getByText('Barbell Bench Press')).toBeTruthy();
  });

  it('should not render an equipment line when equipment is empty', () => {
    // Arrange & Act
    render(<ExerciseCard {...defaultProps} equipment="" />);

    // Assert
    expect(screen.queryByText('Barbell')).toBeNull();
  });

  it('should match snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(<ExerciseCard {...defaultProps} />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
