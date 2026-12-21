import { fireEvent, render, screen } from '@testing-library/react-native';

import 'src/shared/localization';

import { FilterTabs } from '../FilterTabs';

const filters = {
  discipline: new Set<number>(),
  muscle: new Set([1, 2]),
  equipment: new Set([1]),
};

describe('FilterTabs', () => {
  it('should mark the active tab and show a badge only on tabs with a selection', () => {
    // Arrange & Act
    render(<FilterTabs activeTab="muscle" filters={filters} onChange={jest.fn()} />);

    // Assert
    expect(screen.getByRole('tab', { name: 'Muscles', selected: true })).toBeTruthy();
    expect(screen.getAllByRole('tab', { selected: false })).toHaveLength(2);
    expect(screen.getByText('2')).toBeTruthy();
    expect(screen.getByText('1')).toBeTruthy();
    expect(screen.queryByText('0')).toBeNull();
  });

  it('should pass the tapped tab to onChange', () => {
    // Arrange
    const onChange = jest.fn();

    render(<FilterTabs activeTab="muscle" filters={filters} onChange={onChange} />);

    // Act
    fireEvent.press(screen.getByRole('tab', { name: 'Equipment' }));

    // Assert
    expect(onChange).toHaveBeenCalledWith('equipment');
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(
      <FilterTabs activeTab="muscle" filters={filters} onChange={jest.fn()} />,
    );

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
