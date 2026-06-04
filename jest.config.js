module.exports = {
  preset: '@react-native/jest-preset',
  moduleNameMapper: {
    '\\.tflite$': '<rootDir>/__mocks__/tfliteMock.js',
  },
  setupFiles: ['<rootDir>/jest.setup.js'],
};
