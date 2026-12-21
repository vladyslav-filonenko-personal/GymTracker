import { render } from '@testing-library/react-native';

import { CountBadge } from '../CountBadge';

describe('CountBadge', () => {
  it('should not render when the count is 0', () => {
    // Arrange & Act
    const { toJSON } = render(<CountBadge count={0} />);

    // Assert
    expect(toJSON()).toBeNull();
  });

  it('should match the snapshot', () => {
    // Arrange & Act
    const { toJSON } = render(<CountBadge count={3} />);

    // Assert
    expect(toJSON()).toMatchSnapshot();
  });
});
