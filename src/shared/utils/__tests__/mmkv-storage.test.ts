describe('storage', () => {
  it('should create an MMKV instance with id "gymtracker"', () => {
    // Arrange
    let capturedMMKV: jest.Mock | undefined;

    // Act
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      capturedMMKV = require('react-native-mmkv').MMKV;
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('../mmkv-storage');
    });

    // Assert
    expect(capturedMMKV).toHaveBeenCalledWith({ id: 'gymtracker' });
  });

  it('should expose a usable storage instance', () => {
    // Arrange
    // no additional arrangement needed

    // Act
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { storage } = require('../mmkv-storage');

    // Assert
    expect(storage).toBeDefined();
    expect(typeof storage.set).toBe('function');
    expect(typeof storage.getString).toBe('function');
  });
});
