import { fireEvent, render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { MuscleGroupCard } from '../MuscleGroupCard';

const chest = {
  id: 10,
  name: 'Chest',
  muscles: [{ id: 11, name: 'Upper Chest', parentId: 10 }],
};

const defaultProps = {
  group: chest,
  selectedIds: new Set<number>(),
  isExpanded: false,
  onToggleMuscle: jest.fn(),
  onToggleExpanded: jest.fn(),
};

describe('MuscleGroupCard', () => {
  it('should hide the specific muscles until it is expanded', () => {
    // Arrange
    const onToggleExpanded = jest.fn();

    render(<MuscleGroupCard {...defaultProps} onToggleExpanded={onToggleExpanded} />);

    // Act
    fireEvent.press(screen.getByLabelText('Show specific muscles: Chest'));

    // Assert
    expect(screen.queryByText('Upper Chest')).toBeNull();
    expect(onToggleExpanded).toHaveBeenCalledTimes(1);
  });

  it('should have no expand arrow when the group has no specific muscles', () => {
    // Arrange & Act
    render(<MuscleGroupCard {...defaultProps} group={{ id: 1, name: 'Full Body', muscles: [] }} />);

    // Assert
    expect(screen.getByRole('checkbox', { name: 'Full Body' })).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('should select the group and its muscles independently', () => {
    // Arrange
    const onToggleMuscle = jest.fn();

    render(
      <MuscleGroupCard
        {...defaultProps}
        isExpanded
        selectedIds={new Set([11])}
        onToggleMuscle={onToggleMuscle}
      />,
    );

    // Act
    fireEvent.press(screen.getByRole('checkbox', { name: 'Chest', checked: false }));
    fireEvent.press(screen.getByRole('checkbox', { name: 'Upper Chest', checked: true }));

    // Assert
    expect(onToggleMuscle.mock.calls).toEqual([[10], [11]]);
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(
      <MuscleGroupCard {...defaultProps} isExpanded selectedIds={new Set([10])} />,
    );

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
