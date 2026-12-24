import { act, renderHook, waitFor } from '@testing-library/react-native';

import { exercisesRepository, musclesRepository } from 'src/db/repositories';

import { useFormOptions } from '../use-form-options';

jest.mock('src/db/repositories', () => ({
  disciplinesRepository: { findAll: () => Promise.resolve([{ id: 1, name: 'Cardio' }]) },
  equipmentRepository: { findAll: () => Promise.resolve([{ id: 2, name: 'Barbell' }]) },
  musclesRepository: { findAll: jest.fn() },
  trackingMetricsRepository: { findAll: () => Promise.resolve([{ id: 3, name: 'reps' }]) },
  exercisesRepository: { findAll: jest.fn() },
}));

describe('useFormOptions', () => {
  beforeEach(() => {
    jest
      .mocked(musclesRepository.findAll)
      .mockResolvedValue([{ id: 4, name: 'Neck', parentId: null }]);
    jest.mocked(exercisesRepository.findAll).mockResolvedValue([]);
  });

  it('should load the options, then add a taken name', async () => {
    // Arrange
    const { result } = renderHook(() => useFormOptions());

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Act
    act(() => result.current.addTakenName('Plank'));

    // Assert
    expect(result.current).toMatchObject({
      hasLoadError: false,
      options: {
        disciplines: [{ id: 1, name: 'Cardio' }],
        equipment: [{ id: 2, name: 'Barbell' }],
        muscleGroups: [{ id: 4, name: 'Neck', muscles: [] }],
        trackingMetrics: [{ id: 3, name: 'reps' }],
      },
      takenNames: [{ name: 'Plank' }],
    });
  });

  it('should report an error and offer nothing when one list fails to load', async () => {
    // Arrange
    jest.mocked(musclesRepository.findAll).mockRejectedValue(new Error('db'));

    // Act
    const { result } = renderHook(() => useFormOptions());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Assert
    expect(result.current.hasLoadError).toBe(true);
    expect(result.current.options.disciplines).toEqual([]);
  });
});
