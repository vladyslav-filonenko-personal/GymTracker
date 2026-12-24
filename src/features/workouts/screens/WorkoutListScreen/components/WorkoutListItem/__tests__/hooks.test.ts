import { renderHook } from '@testing-library/react-native';
import i18next from 'i18next';

import 'src/shared/localization';

import { useWorkoutListItem } from '../hooks';

const now = new Date(2026, 5, 30, 12).getTime();

const workout = (exercisesCount: number, daysAgo: number | null) => ({
  id: 1,
  name: 'Push Day',
  createdAt: 1000,
  updatedAt: 1000,
  exercisesCount,
  lastStartedAt: daysAgo === null ? null : new Date(2026, 5, 30 - daysAgo, 12).getTime(),
});

describe('useWorkoutListItem', () => {
  afterAll(async () => {
    await i18next.changeLanguage('en');
  });

  it.each([
    ['en', null, 'Not started yet'],
    ['en', 0, 'Today'],
    ['en', 1, 'Yesterday'],
    ['en', 6, '6 days ago'],
    ['en', 13, '1 week ago'],
    ['en', 60, '8 weeks ago'],
    ['ua', null, 'Ще не розпочато'],
    ['ua', 0, 'Сьогодні'],
    ['ua', 1, 'Вчора'],
    ['ua', 2, '2 дні тому'],
    ['ua', 5, '5 днів тому'],
    ['ua', 7, '1 тиждень тому'],
    ['ua', 14, '2 тижні тому'],
    ['ua', 35, '5 тижнів тому'],
    ['ua', 147, '21 тиждень тому'],
  ])('should return the last done label in "%s" for %p days', async (language, days, expected) => {
    // Arrange
    await i18next.changeLanguage(language);

    // Act
    const { result } = renderHook(() => useWorkoutListItem(workout(1, days), now));

    // Assert
    expect(result.current.lastDoneLabel).toBe(expected);
  });

  it.each([
    ['en', 0, '0 exercises'],
    ['en', 1, '1 exercise'],
    ['en', 5, '5 exercises'],
    ['ua', 0, '0 вправ'],
    ['ua', 1, '1 вправа'],
    ['ua', 3, '3 вправи'],
    ['ua', 5, '5 вправ'],
  ])('should return the exercises label in "%s" for %i', async (language, count, expected) => {
    // Arrange
    await i18next.changeLanguage(language);

    // Act
    const { result } = renderHook(() => useWorkoutListItem(workout(count, null), now));

    // Assert
    expect(result.current.exercisesLabel).toBe(expected);
  });
});
