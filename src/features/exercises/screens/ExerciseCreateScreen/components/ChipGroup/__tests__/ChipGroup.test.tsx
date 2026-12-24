import { fireEvent, render, screen } from '@testing-library/react-native';

import { ChipGroup } from '../ChipGroup';

const options = [
  { id: 1, name: 'Reps' },
  { id: 2, name: 'Time' },
];

describe('ChipGroup', () => {
  it('should mark only the selected chip and report a tapped one', () => {
    // Arrange
    const onSelect = jest.fn();

    render(
      <ChipGroup accessibilityLabel="Track" options={options} selectedId={1} onSelect={onSelect} />,
    );

    // Act
    fireEvent.press(screen.getByRole('radio', { name: 'Time', checked: false }));

    // Assert
    expect(screen.getByRole('radio', { name: 'Reps', checked: true })).toBeTruthy();
    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(
      <ChipGroup
        accessibilityLabel="Track"
        options={options}
        selectedId={1}
        onSelect={jest.fn()}
      />,
    );

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
