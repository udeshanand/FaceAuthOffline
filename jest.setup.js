/* global jest */

jest.mock('react-native-vision-camera', () => ({
  useCameraDevice: () => ({id: 'test-camera'}),
  useCameraPermission: () => ({
    hasPermission: true,
    requestPermission: jest.fn(),
  }),
  useFrameOutput: () => ({id: 'test-frame-output'}),
}));

jest.mock('react-native-vision-camera-face-detector', () => {
  const React = require('react');

  return {
    Camera: () => React.createElement('Camera'),
  };
});

jest.mock('react-native-vision-camera-resizer', () => ({
  isResizerAvailable: () => true,
  useResizer: () => ({
    state: 'ready',
    resizer: {
      resize: jest.fn(),
    },
  }),
}));

jest.mock('react-native-fast-tflite', () => ({
  loadTensorflowModel: jest.fn(async () => ({
    inputs: [{shape: [1, 128, 128, 3]}],
    outputs: [{shape: [1, 1]}],
    runSync: jest.fn(() => [new Float32Array([0.2]).buffer]),
  })),
}));

jest.mock('react-native-worklets-core', () => ({
  useRunOnJS: callback => callback,
  useSharedValue: initialValue => ({value: initialValue}),
}));
