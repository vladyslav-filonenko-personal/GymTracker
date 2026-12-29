import { getLastDone, getPluralForm } from '../helpers';

const at = (year: number, month: number, day: number, hours = 12, minutes = 0): number =>
  new Date(year, month - 1, day, hours, minutes).getTime();

describe('getLastDone', () => {
  it('should return "notStarted" without a session', () => {
    // Arrange & Act
    const result = getLastDone(null, at(2026, 3, 10));

    // Assert
    expect(result).toEqual({ type: 'notStarted' });
  });

  it('should count calendar days, not hours', () => {
    // Arrange & Act
    const twentyMinutes = getLastDone(at(2026, 3, 9, 23, 50), at(2026, 3, 10, 0, 10));
    const wholeDay = getLastDone(at(2026, 3, 10, 0, 0), at(2026, 3, 10, 23, 59));

    // Assert
    expect(twentyMinutes).toEqual({ type: 'yesterday' });
    expect(wholeDay).toEqual({ type: 'today' });
  });

  it('should return "today" for a session in the future', () => {
    // Arrange & Act
    const result = getLastDone(at(2026, 3, 15), at(2026, 3, 10));

    // Assert
    expect(result).toEqual({ type: 'today' });
  });

  it.each([
    [2, { type: 'daysAgo', value: 2 }],
    [6, { type: 'daysAgo', value: 6 }],
    [7, { type: 'weeksAgo', value: 1 }],
    [13, { type: 'weeksAgo', value: 1 }],
    [14, { type: 'weeksAgo', value: 2 }],
    [60, { type: 'weeksAgo', value: 8 }],
  ])('should handle a session %i days ago', (days, expected) => {
    // Arrange
    const startedAt = at(2026, 6, 30 - days);

    // Act
    const result = getLastDone(startedAt, at(2026, 6, 30));

    // Assert
    expect(result).toEqual(expected);
  });

  // A whole year includes both clock changes of any time zone the tests run in.
  it.each([
    ['shortest', 23, 1],
    ['longest', 1, 23],
  ])('should count 2 days on every day of the year for the %s gap', (_gap, startHour, nowHour) => {
    // Arrange
    const days = Array.from({ length: 365 }, (_, index) => index + 1);

    // Act
    const results = days.map(day =>
      getLastDone(at(2026, 1, day, startHour), at(2026, 1, day + 2, nowHour)),
    );

    // Assert
    expect(results).toEqual(days.map(() => ({ type: 'daysAgo', value: 2 })));
  });
});

describe('getPluralForm', () => {
  it.each([
    [0, 'many'],
    [1, 'one'],
    [2, 'many'],
    [21, 'many'],
  ])('should return the English form of %i', (value, expected) => {
    // Arrange & Act
    const result = getPluralForm(value, 'en');

    // Assert
    expect(result).toBe(expected);
  });

  it.each([
    [0, 'many'],
    [1, 'one'],
    [2, 'few'],
    [4, 'few'],
    [5, 'many'],
    [11, 'many'],
    [12, 'many'],
    [14, 'many'],
    [21, 'one'],
    [22, 'few'],
    [111, 'many'],
    [112, 'many'],
  ])('should return the Ukrainian form of %i', (value, expected) => {
    // Arrange & Act
    const result = getPluralForm(value, 'ua');

    // Assert
    expect(result).toBe(expected);
  });
});
